import { APP_CONFIG } from '../config/env';
import type {
  ComboBuild,
  ComboSubmission,
  EnemyCompTag,
  LiveSessionState,
  MatchRecord,
} from '../types/index';
import { formatUtc8Time } from '../utils/timeAndVersion';
import { callCloudFunction, isCloudEnabled } from './cloud';
import { getAugmentById, getMetaBundleSync } from './dataService';
import { normalizeCombo, normalizeLiveSession, normalizeMatchRecord } from './schemaMigration';

interface FavoritesMeta {
  initialized: boolean;
  updatedAt: number;
}

function getFavoritesMeta(): FavoritesMeta {
  try {
    const meta = wx.getStorageSync<FavoritesMeta>(APP_CONFIG.STORAGE_KEYS.FAVORITES_META);
    if (meta && typeof meta === 'object' && typeof meta.initialized === 'boolean') {
      return {
        initialized: meta.initialized,
        updatedAt: Number(meta.updatedAt || 0),
      };
    }
  } catch {
    // ignore
  }
  return { initialized: false, updatedAt: 0 };
}

export function getFavoriteIds(): string[] {
  try {
    const meta = getFavoritesMeta();
    const list = wx.getStorageSync<string[]>(APP_CONFIG.STORAGE_KEYS.FAVORITES);
    if (meta.initialized) {
      return Array.isArray(list) ? list : [];
    }
    return Array.isArray(list) && list.length > 0 ? list : ['brand', 'jinx', 'malphite'];
  } catch {
    return ['brand', 'jinx', 'malphite'];
  }
}

export function isFavorite(championId: string): boolean {
  return getFavoriteIds().includes(championId);
}

export async function toggleFavorite(championId: string): Promise<boolean> {
  const list = [...getFavoriteIds()];
  const idx = list.indexOf(championId);
  let favored = false;
  if (idx >= 0) {
    list.splice(idx, 1);
    favored = false;
  } else {
    list.unshift(championId);
    favored = true;
  }
  const now = Date.now();
  wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES, list);
  wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES_META, {
    initialized: true,
    updatedAt: now,
  });

  if (isCloudEnabled()) {
    await callCloudFunction('syncUserData', {
      action: 'setFavorites',
      championIds: list,
      clientUpdatedAt: now,
    });
  }
  return favored;
}

export function getMatchRecords(): MatchRecord[] {
  try {
    const list = wx.getStorageSync<any[]>(APP_CONFIG.STORAGE_KEYS.MATCH_RECORDS);
    return Array.isArray(list) ? list.map((m) => normalizeMatchRecord(m)) : [];
  } catch {
    return [];
  }
}

/**
 * 收藏按最后修改时间戳（updatedAt）双向同步（支持清空收藏不被云端旧数组还原），
 * 对局战绩按 id 去重并按 updatedAt 融合新旧字段
 */
export async function pullUserDataFromCloud(): Promise<void> {
  if (!isCloudEnabled()) return;
  const res = await callCloudFunction<{
    ok: boolean;
    championIds?: string[];
    favoritesUpdatedAt?: number;
    matches?: any[];
  }>('syncUserData', { action: 'getUserData' });

  if (!res || !res.ok) return;

  if (Array.isArray(res.championIds)) {
    const localMeta = getFavoritesMeta();
    const remoteTs = Number(res.favoritesUpdatedAt || 0);

    if (!localMeta.initialized && (res.championIds.length > 0 || remoteTs > 0)) {
      wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES, res.championIds);
      wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES_META, {
        initialized: true,
        updatedAt: remoteTs || Date.now(),
      });
    } else if (localMeta.initialized) {
      if (remoteTs > localMeta.updatedAt) {
        wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES, res.championIds);
        wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES_META, {
          initialized: true,
          updatedAt: remoteTs,
        });
      } else if (localMeta.updatedAt > remoteTs) {
        const localFavs = getFavoriteIds();
        await callCloudFunction('syncUserData', {
          action: 'setFavorites',
          championIds: localFavs,
          clientUpdatedAt: localMeta.updatedAt,
        });
      }
    }
  }

  if (Array.isArray(res.matches) && res.matches.length > 0) {
    const local = getMatchRecords();
    const mergedMap = new Map<string, MatchRecord>();

    for (const rm of res.matches) {
      if (!rm) continue;
      const normRemote = normalizeMatchRecord(rm);
      mergedMap.set(normRemote.id, normRemote);
    }

    for (const lm of local) {
      const existing = mergedMap.get(lm.id);
      if (!existing) {
        mergedMap.set(lm.id, lm);
      } else {
        const remoteTs = existing.updatedAt || existing.createdAt;
        const localTs = lm.updatedAt || lm.createdAt;
        const fused =
          localTs >= remoteTs
            ? normalizeMatchRecord({ ...existing, ...lm })
            : normalizeMatchRecord({ ...lm, ...existing });
        mergedMap.set(lm.id, fused);
      }
    }

    const merged = Array.from(mergedMap.values()).sort((a, b) => b.createdAt - a.createdAt);
    wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.MATCH_RECORDS, merged);
  }
}

export function computeFunTitle(record: {
  result: 'win' | 'loss';
  kills: number;
  deaths: number;
  assists: number;
  augmentIds: string[];
}): { funRating: number; funTitle: string } {
  let prismaticCount = 0;
  let goldCount = 0;
  for (const id of record.augmentIds || []) {
    const aug = getAugmentById(id);
    if (aug?.tier === 'prismatic') prismaticCount++;
    if (aug?.tier === 'gold') goldCount++;
  }
  const kda = (record.kills + record.assists) / Math.max(1, record.deaths);
  if (prismaticCount >= 2 && record.result === 'win' && kda >= 3.5) {
    return { funRating: 5, funTitle: 'S+ 天胡战神' };
  }
  if (record.kills >= 18) {
    return { funRating: 5, funTitle: '人形自走核弹' };
  }
  if (prismaticCount >= 2) {
    return { funRating: 5, funTitle: '海克斯欧皇' };
  }
  if (record.result === 'win' && goldCount >= 2) {
    return { funRating: 4, funTitle: '节奏掌控者' };
  }
  if (record.result === 'win') {
    return { funRating: 4, funTitle: '非酋硬C王' };
  }
  return { funRating: 3, funTitle: '快乐整活大师' };
}

export async function addMatchRecord(
  input: Omit<MatchRecord, 'id' | 'createdAt' | 'funRating' | 'funTitle' | 'gamePatch'>
): Promise<MatchRecord> {
  const { funRating, funTitle } = computeFunTitle(input);
  const currentPatch = getMetaBundleSync().patchVersion || APP_CONFIG.LOCAL_PATCH_VERSION;
  const now = Date.now();
  const record: MatchRecord = normalizeMatchRecord({
    ...input,
    id: `m_${now}_${Math.random().toString(36).slice(2, 6)}`,
    funRating,
    funTitle,
    gamePatch: currentPatch,
    createdAt: now,
    updatedAt: now,
    schemaVersion: APP_CONFIG.CURRENT_SCHEMA_VERSION,
  });
  const list = getMatchRecords();
  list.unshift(record);
  wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.MATCH_RECORDS, list);

  if (isCloudEnabled()) {
    await callCloudFunction('syncUserData', { action: 'addMatch', record });
  }
  return record;
}

export async function deleteMatchRecord(id: string): Promise<MatchRecord[]> {
  const list = getMatchRecords().filter((r) => r.id !== id);
  wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.MATCH_RECORDS, list);
  if (isCloudEnabled()) {
    await callCloudFunction('syncUserData', { action: 'deleteMatch', matchId: id });
  }
  return list;
}

export function getLiveSession(): LiveSessionState | null {
  try {
    return normalizeLiveSession(wx.getStorageSync(APP_CONFIG.STORAGE_KEYS.LIVE_SESSION));
  } catch {
    return null;
  }
}

export function saveLiveSession(session: LiveSessionState): void {
  try {
    const norm = normalizeLiveSession(session);
    if (norm) {
      wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.LIVE_SESSION, norm);
    }
  } catch {
    // ignore
  }
}

export function clearLiveSession(): void {
  try {
    wx.removeStorageSync(APP_CONFIG.STORAGE_KEYS.LIVE_SESSION);
  } catch {
    // ignore
  }
}

export function getRecentChampionIds(): string[] {
  try {
    const list = wx.getStorageSync<string[]>(APP_CONFIG.STORAGE_KEYS.RECENT_CHAMPIONS);
    return Array.isArray(list) ? list.filter((id) => typeof id === 'string' && id.length > 0).slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function recordRecentChampion(championId: string): string[] {
  if (!championId) return getRecentChampionIds();
  const next = [championId, ...getRecentChampionIds().filter((id) => id !== championId)].slice(0, 8);
  try {
    wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.RECENT_CHAMPIONS, next);
  } catch {
    // ignore
  }
  return next;
}

export function getQuickAccessChampions(): Array<{ championId: string; isFavorite: boolean }> {
  const favs = getFavoriteIds();
  const favSet = new Set(favs);
  const recents = getRecentChampionIds();
  const seen = new Set<string>();
  const result: Array<{ championId: string; isFavorite: boolean }> = [];

  for (const id of [...favs, ...recents]) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    result.push({ championId: id, isFavorite: favSet.has(id) });
    if (result.length >= 8) break;
  }
  return result;
}

export function getLocalSubmissions(): ComboSubmission[] {
  try {
    const list = wx.getStorageSync<ComboSubmission[]>(APP_CONFIG.STORAGE_KEYS.SUBMISSIONS);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function buildComboFromLocalSubmission(sub: ComboSubmission): ComboBuild {
  const bundle = getMetaBundleSync();
  const corpus = `${sub.championHint || ''} ${sub.rawText || ''}`.toLowerCase();

  const championIds: string[] = [];
  for (const ch of bundle.champions) {
    const keys = [ch.title, ch.name, ...ch.aliases].filter(Boolean);
    if (keys.some((k) => corpus.includes(k.toLowerCase()))) {
      championIds.push(ch.id);
      if (championIds.length >= 5) break;
    }
  }

  const coreAugmentIds: string[] = [];
  for (const aug of bundle.augments) {
    const keys = [aug.name, ...aug.aliases].filter(Boolean);
    if (keys.some((k) => corpus.includes(k.toLowerCase()))) {
      coreAugmentIds.push(aug.id);
      if (coreAugmentIds.length >= 4) break;
    }
  }

  const coreItemIds: string[] = [];
  for (const [id, it] of Object.entries(bundle.items)) {
    const shortClean = (it.shortTag || '').replace(/重伤|穿甲|斩杀/g, '').trim();
    const keys = [it.name, it.shortTag, shortClean.length >= 2 ? shortClean : ''].filter(Boolean);
    if (keys.some((k) => corpus.includes(k.toLowerCase()))) {
      coreItemIds.push(id);
      if (coreItemIds.length >= 5) break;
    }
  }

  const counterEnemyComps: EnemyCompTag[] = [];
  if (/肉|坦克|前排/.test(corpus)) counterEnemyComps.push('tanks');
  if (/脆皮|秒杀|核弹/.test(corpus)) counterEnemyComps.push('squishy');
  if (/奶|回复|回血/.test(corpus)) counterEnemyComps.push('healing');
  if (counterEnemyComps.length === 0) counterEnemyComps.push('squishy');

  const nowCst = formatUtc8Time();
  const gameplay = String(sub.rawText || '')
    .split(/[\n。；;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  return normalizeCombo(
    {
      id: `usr_${sub.id}`,
      name: sub.championHint ? `${sub.championHint}玩家精选黑科技` : '社区精选黑科技套路',
      subtitle: String(sub.rawText || '').slice(0, 44),
      styleTag: '整活黑科技',
      difficulty: '中等',
      funScore: 5,
      winPower: 4,
      coreAugmentIds,
      bonusAugmentIds: [],
      championIds,
      coreItemIds,
      anvilPriorities: [],
      allySynergy: ['灵活百搭，根据阵容补控制或前排'],
      counterEnemyComps,
      avoidEnemyComps: [],
      gameplay: gameplay.length > 0 ? gameplay : ['实战投喂精选构筑'],
      counters: '',
      provenance: {
        gamePatch: bundle.patchVersion || APP_CONFIG.LOCAL_PATCH_VERSION,
        generatedAt: sub.createdAt || nowCst,
        verifiedAt: nowCst,
        freshness: 'current',
        sources: [
          {
            type: 'user_submit',
            label: '社区玩家投喂 · 审核上线',
            refUrl: sub.sourceUrl || undefined,
          },
        ],
      },
    },
    bundle.patchVersion
  );
}

export function updateLocalSubmissionStatus(
  id: string,
  status: ComboSubmission['status']
): ComboSubmission[] {
  const list = getLocalSubmissions().map((item) =>
    item.id === id ? { ...item, status } : item
  );
  try {
    wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.SUBMISSIONS, list);

    const targetSub = list.find((item) => item.id === id);
    const rawApproved = wx.getStorageSync<ComboBuild[]>(
      APP_CONFIG.STORAGE_KEYS.LOCAL_APPROVED_COMBOS
    );
    const approvedList = Array.isArray(rawApproved) ? [...rawApproved] : [];
    const comboId = `usr_${id}`;
    const filtered = approvedList.filter((c) => c && c.id !== comboId);

    if (status === 'approved' && targetSub) {
      filtered.unshift(buildComboFromLocalSubmission(targetSub));
    }
    wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.LOCAL_APPROVED_COMBOS, filtered);
  } catch {
    // ignore
  }
  return list;
}

export async function submitUserCombo(input: {
  rawText: string;
  sourceUrl: string;
  championHint: string;
}): Promise<{ ok: boolean; submission: ComboSubmission; message: string }> {
  const cstText = formatUtc8Time();

  const submission: ComboSubmission = {
    id: `sub_${Date.now()}`,
    rawText: input.rawText,
    sourceUrl: input.sourceUrl,
    championHint: input.championHint,
    status: 'pending_review',
    createdAt: cstText,
  };

  if (isCloudEnabled()) {
    const res = await callCloudFunction<{ ok: boolean; message?: string }>('submitCombo', input);
    if (res && !res.ok) {
      return { ok: false, submission, message: res.message || '内容审核未通过，请修改后重试' };
    }
  }

  try {
    const existing = getLocalSubmissions();
    existing.unshift(submission);
    wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.SUBMISSIONS, existing);
  } catch {
    // ignore
  }

  return {
    ok: true,
    submission,
    message: '投喂成功！已进入 AI 结构化解析与审核队列',
  };
}
