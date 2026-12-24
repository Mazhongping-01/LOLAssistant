import { APP_CONFIG } from '../config/env';
import type { VoteRecord } from '../types/index';
import { callCloudFunction, isCloudEnabled } from './cloud';

type VoteMap = Record<string, VoteRecord>;
type VoteChangeListener = () => void;

export interface RemoteStatItem {
  targetId: string;
  targetType?: VoteRecord['targetType'];
  likes: number;
  dislikes: number;
  status: 'active' | 'auto_removed';
}

export interface RemoteMyVoteItem {
  targetId: string;
  vote: 1 | -1 | 0;
}

let netDislikesThreshold = APP_CONFIG.DEFAULT_NET_DISLIKES_THRESHOLD;
const listeners = new Set<VoteChangeListener>();

export function subscribeVoteChange(fn: VoteChangeListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function notifyVoteListeners(): void {
  for (const fn of Array.from(listeners)) {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  }
}

// 仅在未接入微信云开发的本地离线模式下使用演示基数；云开发启用时以云端真实票数为准
const LOCAL_DEMO_STATS: Record<string, { likes: number; dislikes: number }> = {
  combo_burn_conduit: { likes: 318, dislikes: 12 },
  combo_jeweled_nuke: { likes: 276, dislikes: 19 },
  combo_untouchable_engage: { likes: 245, dislikes: 15 },
  combo_immortal_steel: { likes: 289, dislikes: 22 },
  combo_dual_gatling: { likes: 264, dislikes: 11 },
  combo_eureka_urf: { likes: 192, dislikes: 28 },
  build_brand_burn: { likes: 184, dislikes: 9 },
  build_brand_crit: { likes: 142, dislikes: 14 },
  build_jinx_crit: { likes: 165, dislikes: 8 },
  build_malphite_tank: { likes: 203, dislikes: 12 },
};

export function setNetDislikesThreshold(threshold: number): void {
  if (typeof threshold === 'number' && threshold > 0) {
    netDislikesThreshold = threshold;
  }
}

export function getNetDislikesThreshold(): number {
  return netDislikesThreshold;
}

function loadVoteMap(): VoteMap {
  try {
    const cached = wx.getStorageSync<VoteMap>(APP_CONFIG.STORAGE_KEYS.VOTE_STATE);
    return cached && typeof cached === 'object' ? cached : {};
  } catch {
    return {};
  }
}

function saveVoteMap(map: VoteMap): void {
  try {
    wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.VOTE_STATE, map);
  } catch {
    // ignore storage errors
  }
}

export function getVoteState(
  targetId: string,
  targetType: VoteRecord['targetType'] = 'combo'
): VoteRecord {
  const map = loadVoteMap();
  if (map[targetId]) {
    return map[targetId];
  }
  const seed = isCloudEnabled()
    ? { likes: 0, dislikes: 0 }
    : LOCAL_DEMO_STATS[targetId] || { likes: 42, dislikes: 3 };
  return {
    targetId,
    targetType,
    likes: seed.likes,
    dislikes: seed.dislikes,
    myVote: 0,
    status: seed.dislikes - seed.likes > netDislikesThreshold ? 'auto_removed' : 'active',
  };
}

export function isTargetRemoved(targetId: string): boolean {
  const map = loadVoteMap();
  return map[targetId]?.status === 'auto_removed';
}

export function getRemovedRecords(): VoteRecord[] {
  const map = loadVoteMap();
  return Object.values(map).filter((v) => v.status === 'auto_removed');
}

export function restoreTargetLocal(targetId: string): void {
  const map = loadVoteMap();
  const existing = map[targetId];
  if (existing) {
    map[targetId] = {
      ...existing,
      likes: 0,
      dislikes: 0,
      myVote: 0,
      status: 'active',
    };
    saveVoteMap(map);
    notifyVoteListeners();
  }
}

export function hydrateRemoteVotes(
  statsSnapshot: RemoteStatItem[] = [],
  myVotes: RemoteMyVoteItem[] = [],
  removedIds?: string[]
): void {
  const map = loadVoteMap();
  const myVoteMap = new Map<string, 1 | -1 | 0>();
  for (const mv of myVotes) {
    myVoteMap.set(mv.targetId, mv.vote);
  }

  const snapshotIds = new Set<string>();
  for (const stat of statsSnapshot) {
    snapshotIds.add(stat.targetId);
    const prev = map[stat.targetId];
    map[stat.targetId] = {
      targetId: stat.targetId,
      targetType: stat.targetType || prev?.targetType || 'combo',
      likes: Number(stat.likes || 0),
      dislikes: Number(stat.dislikes || 0),
      myVote: myVoteMap.has(stat.targetId) ? (myVoteMap.get(stat.targetId) as 1 | -1 | 0) : prev?.myVote || 0,
      status: stat.status === 'auto_removed' ? 'auto_removed' : 'active',
    };
  }

  if (Array.isArray(removedIds)) {
    const removedSet = new Set<string>(removedIds);
    for (const id of removedIds) {
      const existing = map[id] || getVoteState(id, 'combo');
      map[id] = { ...existing, status: 'auto_removed' };
    }
    // 若云端已启用且某本地曾下架条目不再位于云端 removedSet 中（说明维护者已恢复），自动解锁恢复
    if (isCloudEnabled()) {
      for (const [id, rec] of Object.entries(map)) {
        if (rec.status === 'auto_removed' && !removedSet.has(id) && !snapshotIds.has(id)) {
          map[id] = { ...rec, likes: 0, dislikes: 0, myVote: 0, status: 'active' };
        }
      }
    }
  }

  saveVoteMap(map);
  notifyVoteListeners();
}

/**
 * 投票（赞 = 1，踩 = -1；重复点击同一项视为取消投票）
 * 规则：当 dislikes - likes > netDislikesThreshold（默认 50）时自动锁定为 auto_removed，
 * 锁定后仅维护者可在审核台手动恢复，不再因普通投票自动变回 active
 */
export async function submitVote(
  targetId: string,
  targetType: VoteRecord['targetType'],
  vote: 1 | -1,
  gamePatch: string
): Promise<VoteRecord> {
  const map = loadVoteMap();
  const current = getVoteState(targetId, targetType);

  if (current.status === 'auto_removed') {
    return current;
  }

  let likes = current.likes;
  let dislikes = current.dislikes;
  let nextMyVote: 1 | -1 | 0 = vote;

  if (current.myVote === vote) {
    nextMyVote = 0;
    if (vote === 1) likes = Math.max(0, likes - 1);
    else dislikes = Math.max(0, dislikes - 1);
  } else {
    if (current.myVote === 1) likes = Math.max(0, likes - 1);
    if (current.myVote === -1) dislikes = Math.max(0, dislikes - 1);
    if (vote === 1) likes += 1;
    else dislikes += 1;
  }

  const nextStatus: VoteRecord['status'] =
    dislikes - likes > netDislikesThreshold ? 'auto_removed' : 'active';

  const updated: VoteRecord = {
    targetId,
    targetType,
    likes,
    dislikes,
    myVote: nextMyVote,
    status: nextStatus,
  };

  map[targetId] = updated;
  saveVoteMap(map);
  notifyVoteListeners();

  if (isCloudEnabled()) {
    const remote = await callCloudFunction<{
      ok: boolean;
      likes: number;
      dislikes: number;
      status: 'active' | 'auto_removed';
    }>('voteTarget', {
      targetId,
      targetType,
      vote: nextMyVote,
      gamePatch,
    });
    if (remote && remote.ok) {
      updated.likes = remote.likes;
      updated.dislikes = remote.dislikes;
      updated.status = remote.status;
      map[targetId] = updated;
      saveVoteMap(map);
      notifyVoteListeners();
    }
  }

  return updated;
}
