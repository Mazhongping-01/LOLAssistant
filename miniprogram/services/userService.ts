import { APP_CONFIG } from '../config/env';
import { STAGED_SUBMISSIONS } from '../data/stagedSubmissions';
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
  let stored: ComboSubmission[] = [];
  try {
    const list = wx.getStorageSync<ComboSubmission[]>(APP_CONFIG.STORAGE_KEYS.SUBMISSIONS);
    if (Array.isArray(list)) {
      stored = list;
    }
  } catch {
    stored = [];
  }

  const stagedList = Array.isArray(STAGED_SUBMISSIONS) ? STAGED_SUBMISSIONS : [];
  const stagedById = new Map<string, ComboSubmission>();
  for (const staged of stagedList) {
    if (staged && staged.id) {
      stagedById.set(staged.id, staged);
    }
  }

  const byId = new Map<string, ComboSubmission>();
  const merged: ComboSubmission[] = [];

  for (const item of stored) {
    if (!item || !item.id) continue;
    if (item.id.startsWith('staged_')) {
      const stagedLatest = stagedById.get(item.id);
      if (item.status === 'pending_review') {
        // 若该待审草稿已被双源合流转正移出 STAGED_SUBMISSIONS，则自动清理陈旧待审缓存；若仍在队列中则以最新重算字段为准
        if (!stagedLatest) continue;
        merged.push(stagedLatest);
        byId.set(item.id, stagedLatest);
      } else {
        const preserved: ComboSubmission = stagedLatest
          ? { ...stagedLatest, ...item, status: item.status }
          : item;
        merged.push(preserved);
        byId.set(item.id, preserved);
      }
      continue;
    }

    const stagedMatch = stagedById.get(item.id);
    const resolvedItem =
      stagedMatch && item.status === 'pending_review' ? { ...item, ...stagedMatch } : item;
    merged.push(resolvedItem);
    byId.set(item.id, resolvedItem);
  }

  for (const staged of stagedList) {
    if (staged && staged.id && !byId.has(staged.id)) {
      merged.push(staged);
      byId.set(staged.id, staged);
    }
  }
  return merged;
}

export function buildComboFromLocalSubmission(sub: ComboSubmission): ComboBuild {
  const bundle = getMetaBundleSync();
  const preset = sub.extractedCombo && typeof sub.extractedCombo === 'object' ? sub.extractedCombo : null;
  const corpus = `${sub.championHint || ''} ${sub.rawText || ''}`.toLowerCase();

  const championIds: string[] =
    preset?.championIds && preset.championIds.length > 0 ? [...preset.championIds] : [];
  if (championIds.length === 0) {
    for (const ch of bundle.champions) {
      const keys = [ch.title, ch.name, ...ch.aliases].filter(Boolean);
      if (keys.some((k) => corpus.includes(k.toLowerCase()))) {
        championIds.push(ch.id);
        if (championIds.length >= 5) break;
      }
    }
  }

  const coreAugmentIds: string[] =
    preset?.coreAugmentIds && preset.coreAugmentIds.length > 0 ? [...preset.coreAugmentIds] : [];
  if (coreAugmentIds.length === 0) {
    for (const aug of bundle.augments) {
      const keys = [aug.name, ...aug.aliases].filter(Boolean);
      if (keys.some((k) => corpus.includes(k.toLowerCase()))) {
        coreAugmentIds.push(aug.id);
        if (coreAugmentIds.length >= 4) break;
      }
    }
  }

  const coreItemIds: string[] =
    preset?.coreItemIds && preset.coreItemIds.length > 0 ? [...preset.coreItemIds] : [];
  if (coreItemIds.length === 0) {
    for (const [id, it] of Object.entries(bundle.items)) {
      const shortClean = (it.shortTag || '').replace(/重伤|穿甲|斩杀/g, '').trim();
      const keys = [it.name, it.shortTag, shortClean.length >= 2 ? shortClean : ''].filter(Boolean);
      if (keys.some((k) => corpus.includes(k.toLowerCase()))) {
        coreItemIds.push(id);
        if (coreItemIds.length >= 5) break;
      }
    }
  }

  const counterEnemyComps: EnemyCompTag[] =
    preset?.counterEnemyComps && preset.counterEnemyComps.length > 0
      ? [...preset.counterEnemyComps]
      : [];
  if (counterEnemyComps.length === 0) {
    if (/肉|坦克|前排/.test(corpus)) counterEnemyComps.push('tanks');
    if (/脆皮|秒杀|核弹/.test(corpus)) counterEnemyComps.push('squishy');
    if (/奶|回复|回血/.test(corpus)) counterEnemyComps.push('healing');
    if (counterEnemyComps.length === 0) counterEnemyComps.push('squishy');
  }

  const nowCst = formatUtc8Time();
  const gameplay =
    preset?.gameplay && preset.gameplay.length > 0
      ? preset.gameplay
      : String(sub.rawText || '')
          .split(/[\n。；;]+/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 4);

  const presetSources = preset?.provenance?.sources;

  return normalizeCombo(
    {
      ...(preset || {}),
      id: `usr_${sub.id}`,
      name:
        preset?.name ||
        (sub.championHint ? `${sub.championHint}玩家精选黑科技` : '社区精选黑科技套路'),
      subtitle: preset?.subtitle || String(sub.rawText || '').slice(0, 44),
      styleTag: preset?.styleTag || '整活黑科技',
      difficulty: preset?.difficulty || '中等',
      funScore: preset?.funScore || 5,
      winPower: preset?.winPower || 4,
      coreAugmentIds,
      bonusAugmentIds: preset?.bonusAugmentIds || [],
      championIds,
      coreItemIds,
      situationalItemIds: preset?.situationalItemIds || [],
      anvilPriorities: preset?.anvilPriorities || [],
      allySynergy:
        preset?.allySynergy && preset.allySynergy.length > 0
          ? preset.allySynergy
          : ['灵活百搭，根据阵容补控制或前排'],
      counterEnemyComps,
      avoidEnemyComps: preset?.avoidEnemyComps || [],
      gameplay: gameplay.length > 0 ? gameplay : ['实战投喂精选构筑'],
      counters: preset?.counters || '',
      provenance: {
        gamePatch:
          preset?.provenance?.gamePatch || bundle.patchVersion || APP_CONFIG.LOCAL_PATCH_VERSION,
        generatedAt: preset?.provenance?.generatedAt || sub.createdAt || nowCst,
        verifiedAt: nowCst,
        freshness: 'current',
        patchImpactNote: preset?.provenance?.patchImpactNote,
        sources:
          presetSources && presetSources.length > 0
            ? presetSources
            : [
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

const BOOT_IDS = new Set(['3020', '3006', '3158', '3047', '3111', '3009', '3117', '2422']);

function buildSituationalReplacementClause(itemId: string, itemName: string): string {
  if (['3157', '3026', '3053', '3102', '6333'].includes(itemId)) {
    return `敌方刺客或强突脸多时可替换【${itemName}】保命`;
  }
  if (['3165', '3033', '3075', '6609'].includes(itemId)) {
    return `敌方强回复奶妈多时可替换【${itemName}】挂重伤`;
  }
  if (['3135', '3036', '6694', '3071'].includes(itemId)) {
    return `敌方前排抗性成型时可补【${itemName}】破防`;
  }
  if (['3111', '3065', '3091', '3156', '4401'].includes(itemId)) {
    return `敌方法系爆发或控制多时可换【${itemName}】`;
  }
  if (['3158', '3009'].includes(itemId)) {
    return `追求技能循环或拉扯移速时鞋靴可换【${itemName}】`;
  }
  return `特定阵容下末位装备可替换为【${itemName}】`;
}

export function mergeComboIntoExisting(base: ComboBuild, incoming: ComboBuild): ComboBuild {
  const bundle = getMetaBundleSync();
  const itemMap = bundle.items || {};
  const nowCst = formatUtc8Time();

  // 1. 海克斯合并：若有交集则取交集留核心、差集降为次选；若人工强制并入变体无交集则保留原核心并将新卡移入次选
  const sharedCoreAugs = base.coreAugmentIds.filter((id) => incoming.coreAugmentIds.includes(id));
  const nextCoreAugs = sharedCoreAugs.length > 0 ? sharedCoreAugs : [...base.coreAugmentIds];
  const diffAugs = [...base.coreAugmentIds, ...incoming.coreAugmentIds].filter(
    (id) => !nextCoreAugs.includes(id)
  );
  const nextBonusAugs = Array.from(
    new Set([...diffAugs, ...(base.bonusAugmentIds || []), ...(incoming.bonusAugmentIds || [])])
  )
    .filter((id) => !nextCoreAugs.includes(id))
    .slice(0, 5);

  // 2. 装备合并：单鞋去重 + 共有成装锁骨架 + 差异成装转局势备选装
  const baseBoot = base.coreItemIds.find((id) => BOOT_IDS.has(id)) || '';
  const incBoot = incoming.coreItemIds.find((id) => BOOT_IDS.has(id)) || '';
  const primaryBoot = baseBoot || incBoot;
  const extraBoot = baseBoot && incBoot && baseBoot !== incBoot ? incBoot : '';

  const isMajorItem = (id: string) => {
    if (BOOT_IDS.has(id)) return false;
    const cost = itemMap[id]?.cost;
    return cost === undefined || cost >= 1500;
  };
  const baseMajors = base.coreItemIds.filter(isMajorItem);
  const incMajors = incoming.coreItemIds.filter(isMajorItem);

  const sharedMajors = baseMajors.filter((id) => incMajors.includes(id));
  const baseOnlyMajors = baseMajors.filter((id) => !incMajors.includes(id));
  const incOnlyMajors = incMajors.filter((id) => !baseMajors.includes(id));

  const targetMajorCount = Math.min(4, Math.max(sharedMajors.length, Math.min(baseMajors.length, 3)));
  const nextCoreMajors = [...sharedMajors];
  for (const id of [...baseOnlyMajors, ...incOnlyMajors]) {
    if (nextCoreMajors.length >= targetMajorCount) break;
    if (!nextCoreMajors.includes(id)) nextCoreMajors.push(id);
  }

  const nextCoreItems = primaryBoot ? [primaryBoot, ...nextCoreMajors] : nextCoreMajors;
  const leftoverDiffItems = [...baseOnlyMajors, ...incOnlyMajors, ...(extraBoot ? [extraBoot] : [])].filter(
    (id) => !nextCoreItems.includes(id)
  );

  const nextSituationalItems = Array.from(
    new Set([
      ...leftoverDiffItems,
      ...(base.situationalItemIds || []),
      ...(incoming.situationalItemIds || []),
    ])
  )
    .filter((id) => !nextCoreItems.includes(id))
    .slice(0, 4);

  // 3. 为新增的差异备选装补充触发场景提示
  let nextCounters = base.counters || '';
  for (const sitId of leftoverDiffItems) {
    const info = itemMap[sitId];
    if (info && !nextCounters.includes(info.name)) {
      const clause = buildSituationalReplacementClause(sitId, info.name);
      nextCounters = nextCounters ? `${nextCounters}；${clause}` : clause;
    }
  }

  // 4. 合并英雄与多平台溯源
  const nextChamps = Array.from(
    new Set([...(base.championIds || []), ...(incoming.championIds || [])])
  ).slice(0, 6);

  const seenSource = new Set<string>();
  const nextSources = [];
  for (const s of [...(base.provenance?.sources || []), ...(incoming.provenance?.sources || [])]) {
    if (!s) continue;
    const key = (s.refUrl || `${s.type}:${s.label}`).toLowerCase();
    if (!seenSource.has(key)) {
      seenSource.add(key);
      nextSources.push(s);
    }
  }

  return normalizeCombo(
    {
      ...base,
      coreAugmentIds: nextCoreAugs,
      bonusAugmentIds: nextBonusAugs,
      championIds: nextChamps,
      coreItemIds: nextCoreItems,
      situationalItemIds: nextSituationalItems,
      counters: nextCounters,
      provenance: {
        ...base.provenance,
        gamePatch: bundle.patchVersion || base.provenance.gamePatch,
        verifiedAt: nowCst,
        freshness: 'current',
        sources: nextSources,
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
    const rawApproved = wx.getStorageSync<Array<ComboBuild & { _mergedFromSubIds?: string[] }>>(
      APP_CONFIG.STORAGE_KEYS.LOCAL_APPROVED_COMBOS
    );
    const approvedList = Array.isArray(rawApproved) ? [...rawApproved] : [];
    const standaloneComboId = `usr_${id}`;

    // 先清理该投喂条目此前产生过的独立上线卡或单独合并覆盖卡（若多条变体曾并入同一原流派，剔除本条后基于剩余变体重建）
    let filtered = approvedList
      .filter((c) => c && c.id !== standaloneComboId)
      .map((c) => {
        if (Array.isArray(c._mergedFromSubIds) && c._mergedFromSubIds.includes(id)) {
          const rest = c._mergedFromSubIds.filter((sid) => sid !== id);
          if (rest.length === 0) return null;
          const seedBase = getMetaBundleSync().combos.find((sc) => sc.id === c.id);
          if (!seedBase) return null;
          let rebuilt: ComboBuild = seedBase;
          for (const sid of rest) {
            const remainSub = list.find((s) => s.id === sid);
            if (remainSub) {
              rebuilt = mergeComboIntoExisting(rebuilt, buildComboFromLocalSubmission(remainSub));
            }
          }
          return { ...rebuilt, _mergedFromSubIds: rest };
        }
        return c;
      })
      .filter((c): c is ComboBuild & { _mergedFromSubIds?: string[] } => Boolean(c));

    if (status === 'approved' && targetSub) {
      filtered.unshift(buildComboFromLocalSubmission(targetSub));
    } else if (status === 'merged' && targetSub) {
      const targetId = targetSub.similarTargetId || '';
      const existingOverride = filtered.find((c) => c.id === targetId);
      const seedTarget = getMetaBundleSync().combos.find((c) => c.id === targetId);
      const baseCombo = existingOverride || seedTarget;

      if (baseCombo) {
        const incomingCombo = buildComboFromLocalSubmission(targetSub);
        const mergedCombo: ComboBuild & { _mergedFromSubIds?: string[] } = {
          ...mergeComboIntoExisting(baseCombo, incomingCombo),
          _mergedFromSubIds: Array.from(
            new Set([...((existingOverride && existingOverride._mergedFromSubIds) || []), id])
          ),
        };
        filtered = [mergedCombo, ...filtered.filter((c) => c.id !== targetId)];
      } else {
        // 若未找到指定原流派则安全退化为独立上线
        filtered.unshift(buildComboFromLocalSubmission(targetSub));
      }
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
