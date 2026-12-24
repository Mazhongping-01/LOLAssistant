import { APP_CONFIG } from '../config/env';
import { SEED_META_BUNDLE } from '../data/meta';
import type { Augment, Champion, ComboBuild, ItemInfo, MetaBundle } from '../types/index';
import { comparePatchVersion } from '../utils/timeAndVersion';
import { callCloudFunction, isCloudEnabled } from './cloud';
import { normalizeAndMergeMetaBundle, normalizeCombo } from './schemaMigration';
import {
  hydrateRemoteVotes,
  isTargetRemoved,
  setNetDislikesThreshold,
} from './voteService';
import type { RemoteMyVoteItem, RemoteStatItem } from './voteService';

let memoryBundle: MetaBundle | null = null;
let dynamicApprovedCombos: ComboBuild[] = [];

function readCachedBundle(): any | null {
  try {
    const cached = wx.getStorageSync<any>(APP_CONFIG.STORAGE_KEYS.META_CACHE);
    if (cached && typeof cached === 'object' && Array.isArray(cached.champions)) {
      return cached;
    }
  } catch {
    // ignore
  }
  return null;
}

export function getMetaBundleSync(): MetaBundle {
  if (memoryBundle) return memoryBundle;
  const cached = readCachedBundle();
  if (cached && comparePatchVersion(cached.patchVersion, SEED_META_BUNDLE.patchVersion) >= 0) {
    // 即使命中旧结构缓存（如缺少本次发版新增字段），也会自动与新版种子无损合并补齐默认值并保留未知扩展字段
    memoryBundle = normalizeAndMergeMetaBundle(cached, SEED_META_BUNDLE);
  } else {
    memoryBundle = normalizeAndMergeMetaBundle(SEED_META_BUNDLE, SEED_META_BUNDLE);
  }
  setNetDislikesThreshold(memoryBundle.netDislikesThreshold || APP_CONFIG.DEFAULT_NET_DISLIKES_THRESHOLD);
  return memoryBundle;
}

export async function preloadMetaData(forceRefresh = false): Promise<MetaBundle> {
  const local = getMetaBundleSync();
  if (!isCloudEnabled()) {
    return local;
  }

  const remoteIndex = await callCloudFunction<{
    ok: boolean;
    patchVersion: string;
    updatedAt: string;
    minClientSchemaVersion?: number;
    netDislikesThreshold?: number;
    removedTargetIds?: string[];
    statsSnapshot?: RemoteStatItem[];
    myVotes?: RemoteMyVoteItem[];
    approvedCombos?: any[];
    bundle?: any;
  }>('getMetaIndex', {
    clientPatchVersion: forceRefresh ? '' : local.patchVersion,
    clientSchemaVersion: APP_CONFIG.CURRENT_SCHEMA_VERSION,
  });

  if (remoteIndex && remoteIndex.ok) {
    if (remoteIndex.netDislikesThreshold) {
      setNetDislikesThreshold(remoteIndex.netDislikesThreshold);
    }
    hydrateRemoteVotes(
      remoteIndex.statsSnapshot || [],
      remoteIndex.myVotes || [],
      remoteIndex.removedTargetIds || []
    );
    if (Array.isArray(remoteIndex.approvedCombos)) {
      // 对云数据库存量的历史过审套路执行读取归一化，确保缺少新字段的老记录依然正常生效
      dynamicApprovedCombos = remoteIndex.approvedCombos.map((c) =>
        normalizeCombo(c, remoteIndex.patchVersion || local.patchVersion)
      );
    }

    const minRequired = Number(remoteIndex.minClientSchemaVersion || 1);
    const schemaCompatible = APP_CONFIG.CURRENT_SCHEMA_VERSION >= minRequired;

    if (remoteIndex.bundle && schemaCompatible) {
      const normalized = normalizeAndMergeMetaBundle(remoteIndex.bundle, SEED_META_BUNDLE);
      memoryBundle = normalized;
      try {
        wx.setStorageSync(APP_CONFIG.STORAGE_KEYS.META_CACHE, normalized);
      } catch {
        // ignore
      }
      return normalized;
    }
  }

  return local;
}

export function getActiveChampions(): Champion[] {
  const bundle = getMetaBundleSync();
  return bundle.champions.map((champ) => ({
    ...champ,
    builds: (champ.builds || []).filter(
      (b) => b.provenance?.freshness !== 'deprecated' && !isTargetRemoved(b.id)
    ),
  }));
}

export function getChampionById(id: string): Champion | undefined {
  return getActiveChampions().find((c) => c.id === id);
}

export function getAllAugments(): Augment[] {
  return getMetaBundleSync().augments;
}

export function getAugmentById(id: string): Augment | undefined {
  return getMetaBundleSync().augments.find((a) => a.id === id);
}

export function getActiveCombos(): ComboBuild[] {
  const bundle = getMetaBundleSync();
  const mergedMap = new Map<string, ComboBuild>();
  for (const c of dynamicApprovedCombos) {
    mergedMap.set(c.id, c);
  }
  try {
    const localApproved = wx.getStorageSync<any[]>(APP_CONFIG.STORAGE_KEYS.LOCAL_APPROVED_COMBOS);
    if (Array.isArray(localApproved)) {
      for (const lc of localApproved) {
        if (lc && lc.id && !mergedMap.has(lc.id)) {
          mergedMap.set(lc.id, normalizeCombo(lc, bundle.patchVersion));
        }
      }
    }
  } catch {
    // ignore
  }
  for (const c of bundle.combos) {
    if (!mergedMap.has(c.id)) {
      mergedMap.set(c.id, c);
    }
  }
  return Array.from(mergedMap.values()).filter(
    (c) => c.provenance?.freshness !== 'deprecated' && !isTargetRemoved(c.id)
  );
}

export function getItemMap(): Record<string, ItemInfo> {
  return getMetaBundleSync().items;
}
