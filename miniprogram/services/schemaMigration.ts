import { APP_CONFIG } from '../config/env';
import type {
  AnvilStatRec,
  Augment,
  Champion,
  ChampionBuild,
  ComboBuild,
  ComboSubmission,
  DataProvenance,
  ItemInfo,
  LiveSessionState,
  MatchRecord,
  MetaBundle,
} from '../types/index';

function asArray<T>(val: unknown, fallback: T[] = []): T[] {
  return Array.isArray(val) ? val : fallback;
}

function asString(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function asNumber(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 枚举字典安全读取：当云端下发了新版本新增的枚举值（老版本小程序代码尚未收录）时，
 * 回退到原值或指定默认文案，避免出现 undefined 导致界面残缺或报错
 */
export function safeEnumLabel<K extends string>(
  dict: Record<K, string>,
  key: string,
  fallback?: string
): string {
  const hit = (dict as Record<string, string>)[key];
  if (typeof hit === 'string' && hit.length > 0) return hit;
  return fallback !== undefined ? fallback : key || '未知类型';
}

export function normalizeProvenance(raw: any, defaultPatch = APP_CONFIG.LOCAL_PATCH_VERSION): DataProvenance {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const validFreshness = ['current', 'needs_review', 'outdated', 'deprecated'];
  return {
    ...obj,
    gamePatch: asString(obj.gamePatch, defaultPatch),
    generatedAt: asString(obj.generatedAt, APP_CONFIG.LOCAL_UPDATED_AT_CST),
    verifiedAt: obj.verifiedAt ? asString(obj.verifiedAt) : undefined,
    freshness: validFreshness.includes(obj.freshness) ? obj.freshness : 'current',
    patchImpactNote: obj.patchImpactNote ? asString(obj.patchImpactNote) : undefined,
    sources: asArray(obj.sources).map((s: any) => ({
      ...s,
      type: asString(s?.type, 'curator') as any,
      label: asString(s?.label, '历史版本数据'),
      refUrl: s?.refUrl ? asString(s.refUrl) : undefined,
    })),
  };
}

export function normalizeAnvilList(raw: unknown): AnvilStatRec[] {
  return asArray(raw)
    .filter((item) => item && typeof item === 'object')
    .map((item: any) => ({
      ...item,
      statKey: asString(item.statKey, 'ap') as any,
      label: asString(item.label, asString(item.statKey, '属性强化')),
      tier: ['T1', 'T2', 'T3'].includes(item.tier) ? item.tier : 'T2',
      reason: asString(item.reason, ''),
      isDynamicBoost: Boolean(item.isDynamicBoost),
    }));
}

export function normalizeAugment(raw: any): Augment {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const validTiers = ['silver', 'gold', 'prismatic'];
  return {
    ...obj,
    id: asString(obj.id),
    name: asString(obj.name, asString(obj.id, '未知海克斯')),
    enName: asString(obj.enName),
    tier: validTiers.includes(obj.tier) ? obj.tier : 'gold',
    category: asString(obj.category, 'utility') as any,
    shortDesc: asString(obj.shortDesc, asString(obj.description)),
    description: asString(obj.description, asString(obj.shortDesc)),
    baseScore: asNumber(obj.baseScore, 75),
    tags: asArray<string>(obj.tags),
    aliases: asArray<string>(obj.aliases),
    pinyin: asString(obj.pinyin),
    tips: asString(obj.tips),
    bestRoles: asArray(obj.bestRoles),
    bestChampionIds: asArray<string>(obj.bestChampionIds),
    synergyAugmentIds: asArray<string>(obj.synergyAugmentIds),
    specialBonuses: obj.specialBonuses ? asArray(obj.specialBonuses) : undefined,
    buildPatch:
      obj.buildPatch && typeof obj.buildPatch === 'object'
        ? {
            ...obj.buildPatch,
            addItemIds: asArray<string>(obj.buildPatch.addItemIds),
            note: asString(obj.buildPatch.note),
            anvilBoosts: obj.buildPatch.anvilBoosts ? asArray(obj.buildPatch.anvilBoosts) : undefined,
          }
        : undefined,
  };
}

export function normalizeChampionBuild(raw: any, defaultPatch?: string): ChampionBuild {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    ...obj,
    id: asString(obj.id, `build_${asString(obj.name, 'default')}`),
    name: asString(obj.name, '推荐出装'),
    styleTag: asString(obj.styleTag, '常规'),
    bootsId: asString(obj.bootsId),
    coreItemIds: asArray<string>(obj.coreItemIds),
    situationalItemIds: asArray<string>(obj.situationalItemIds),
    summary: asString(obj.summary),
    allySynergy: asArray<string>(obj.allySynergy),
    counterEnemyComps: asArray(obj.counterEnemyComps),
    avoidEnemyComps: asArray(obj.avoidEnemyComps),
    provenance: normalizeProvenance(obj.provenance, defaultPatch),
  };
}

export function normalizeChampion(raw: any, defaultPatch?: string): Champion {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const rec = obj.recommendedAugments && typeof obj.recommendedAugments === 'object' ? obj.recommendedAugments : {};
  const buff = obj.aramBuff && typeof obj.aramBuff === 'object' ? obj.aramBuff : {};
  return {
    ...obj,
    id: asString(obj.id),
    ddragonKey: asString(obj.ddragonKey, asString(obj.id)),
    name: asString(obj.name, asString(obj.title)),
    title: asString(obj.title, asString(obj.name, '未知英雄')),
    aliases: asArray<string>(obj.aliases),
    pinyin: asString(obj.pinyin),
    roles: asArray(obj.roles, ['mage'] as any),
    tier: ['T0', 'T1', 'T2', 'T3'].includes(obj.tier) ? obj.tier : 'T2',
    winRate:
      typeof obj.winRate === 'number' && Number.isFinite(obj.winRate) && obj.winRate > 0
        ? obj.winRate
        : null,
    pickRate:
      typeof obj.pickRate === 'number' && Number.isFinite(obj.pickRate) && obj.pickRate > 0
        ? obj.pickRate
        : null,
    funIndex:
      typeof obj.funIndex === 'number' && Number.isFinite(obj.funIndex) && obj.funIndex > 0
        ? obj.funIndex
        : null,
    difficulty: ['简单', '中等', '较高'].includes(obj.difficulty) ? obj.difficulty : '中等',
    aramBuff: {
      ...buff,
      damageDealt: asString(buff.damageDealt, '0%'),
      damageTaken: asString(buff.damageTaken, '0%'),
    },
    oneLiner: asString(obj.oneLiner),
    recommendedAugments: {
      prismatic: asArray(rec.prismatic),
      gold: asArray(rec.gold),
      silver: asArray(rec.silver),
    },
    builds: asArray(obj.builds).map((b) => normalizeChampionBuild(b, defaultPatch)),
    anvilPriorities: normalizeAnvilList(obj.anvilPriorities),
    comboIds: asArray<string>(obj.comboIds),
    tips: asArray<string>(obj.tips),
    pitfalls: asArray<string>(obj.pitfalls),
    provenance: normalizeProvenance(obj.provenance, defaultPatch),
  };
}

export function normalizeCombo(raw: any, defaultPatch?: string): ComboBuild {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    ...obj,
    id: asString(obj.id, `combo_${Date.now()}`),
    name: asString(obj.name, '整活流派'),
    subtitle: asString(obj.subtitle),
    styleTag: asString(obj.styleTag, '整活黑科技') as any,
    difficulty: ['简单', '中等', '高上限'].includes(obj.difficulty) ? obj.difficulty : '中等',
    funScore: asNumber(obj.funScore, 5),
    winPower: asNumber(obj.winPower, 4),
    coreAugmentIds: asArray<string>(obj.coreAugmentIds),
    bonusAugmentIds: asArray<string>(obj.bonusAugmentIds),
    championIds: asArray<string>(obj.championIds),
    coreItemIds: asArray<string>(obj.coreItemIds),
    situationalItemIds: asArray<string>(obj.situationalItemIds),
    anvilPriorities: normalizeAnvilList(obj.anvilPriorities),
    allySynergy: asArray<string>(obj.allySynergy),
    counterEnemyComps: asArray(obj.counterEnemyComps),
    avoidEnemyComps: asArray(obj.avoidEnemyComps),
    gameplay: asArray<string>(obj.gameplay),
    counters: asString(obj.counters),
    provenance: normalizeProvenance(obj.provenance, defaultPatch),
  };
}

export function normalizeMatchRecord(raw: any): MatchRecord {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const createdAt = asNumber(obj.createdAt, Date.now());
  return {
    ...obj,
    id: asString(obj.id, `m_${createdAt}`),
    championId: asString(obj.championId, 'brand'),
    result: obj.result === 'loss' ? 'loss' : 'win',
    kills: asNumber(obj.kills, 0),
    deaths: asNumber(obj.deaths, 0),
    assists: asNumber(obj.assists, 0),
    augmentIds: asArray<string>(obj.augmentIds),
    itemIds: asArray<string>(obj.itemIds),
    funRating: asNumber(obj.funRating, 4),
    funTitle: asString(obj.funTitle, obj.result === 'loss' ? '快乐整活大师' : '非酋硬C王'),
    note: asString(obj.note),
    gamePatch: asString(obj.gamePatch, APP_CONFIG.LOCAL_PATCH_VERSION),
    createdAt,
    updatedAt: asNumber(obj.updatedAt, createdAt),
    schemaVersion: APP_CONFIG.CURRENT_SCHEMA_VERSION,
  };
}

export function normalizeLiveSession(raw: any): LiveSessionState | null {
  if (!raw || typeof raw !== 'object' || !raw.championId) return null;
  return {
    ...raw,
    championId: asString(raw.championId),
    ownedAugmentIds: asArray<string>(raw.ownedAugmentIds),
    enemyComps: asArray(raw.enemyComps),
  };
}

/**
 * 将任意版本（旧缓存或新云端包）的 MetaBundle 归一化，
 * 若缓存缺少新版种子中新增的英雄或顶层新字段，自动与 seedBundle 无损合并补齐
 */
export function normalizeAndMergeMetaBundle(raw: any, seedBundle: MetaBundle): MetaBundle {
  if (!raw || typeof raw !== 'object') return seedBundle;
  const patch = asString(raw.patchVersion, seedBundle.patchVersion);

  const seedChampMap = new Map(seedBundle.champions.map((c) => [c.id, c]));
  const rawChamps = asArray(raw.champions);
  const mergedChamps: Champion[] = rawChamps.map((rc: any) => {
    const seedMatch = rc?.id ? seedChampMap.get(rc.id) : undefined;
    if (!seedMatch) {
      return normalizeChampion(rc, patch);
    }

    // 深合并 builds：按 build.id 对齐融合子字段，同时保留新版种子新增的第 2/3 套出装
    const seedBuildMap = new Map(seedMatch.builds.map((b) => [b.id, b]));
    const rawBuilds = Array.isArray(rc.builds) ? rc.builds : null;
    let mergedBuilds: any[];
    if (rawBuilds) {
      const seenBuildIds = new Set<string>();
      mergedBuilds = rawBuilds.map((rb: any) => {
        const sb = rb?.id ? seedBuildMap.get(rb.id) : undefined;
        if (rb?.id) seenBuildIds.add(rb.id);
        return sb ? { ...sb, ...rb } : rb;
      });
      for (const sb of seedMatch.builds) {
        if (!seenBuildIds.has(sb.id)) {
          mergedBuilds.push(sb);
        }
      }
    } else {
      mergedBuilds = seedMatch.builds;
    }

    // 深合并 recommendedAugments：仅覆盖显式提供的品阶，避免单品阶局部更新冲空其余品阶
    const rawRec =
      rc.recommendedAugments && typeof rc.recommendedAugments === 'object'
        ? rc.recommendedAugments
        : {};
    const mergedRec = {
      prismatic: Array.isArray(rawRec.prismatic) ? rawRec.prismatic : seedMatch.recommendedAugments.prismatic,
      gold: Array.isArray(rawRec.gold) ? rawRec.gold : seedMatch.recommendedAugments.gold,
      silver: Array.isArray(rawRec.silver) ? rawRec.silver : seedMatch.recommendedAugments.silver,
    };

    const mergedBuff =
      rc.aramBuff && typeof rc.aramBuff === 'object'
        ? { ...seedMatch.aramBuff, ...rc.aramBuff }
        : seedMatch.aramBuff;

    return normalizeChampion(
      {
        ...seedMatch,
        ...rc,
        aramBuff: mergedBuff,
        recommendedAugments: mergedRec,
        builds: mergedBuilds,
      },
      patch
    );
  });
  // 若新版代码内置了旧缓存没有的新英雄，自动补齐不丢失
  const existingChampIds = new Set(mergedChamps.map((c) => c.id));
  for (const sc of seedBundle.champions) {
    if (!existingChampIds.has(sc.id)) {
      mergedChamps.push(normalizeChampion(sc, patch));
    }
  }

  const seedAugMap = new Map(seedBundle.augments.map((a) => [a.id, a]));
  const mergedAugs: Augment[] = asArray(raw.augments).map((ra: any) => {
    const seedMatch = ra?.id ? seedAugMap.get(ra.id) : undefined;
    if (!seedMatch) return normalizeAugment(ra);
    const mergedPatch =
      ra.buildPatch && typeof ra.buildPatch === 'object'
        ? { ...(seedMatch.buildPatch || {}), ...ra.buildPatch }
        : seedMatch.buildPatch;
    return normalizeAugment({
      ...seedMatch,
      ...ra,
      buildPatch: mergedPatch,
    });
  });
  const existingAugIds = new Set(mergedAugs.map((a) => a.id));
  for (const sa of seedBundle.augments) {
    if (!existingAugIds.has(sa.id)) {
      mergedAugs.push(normalizeAugment(sa));
    }
  }

  const seedComboMap = new Map(seedBundle.combos.map((c) => [c.id, c]));
  const mergedCombos: ComboBuild[] = asArray(raw.combos).map((rc: any) => {
    const seedMatch = rc?.id ? seedComboMap.get(rc.id) : undefined;
    return normalizeCombo(seedMatch ? { ...seedMatch, ...rc } : rc, patch);
  });
  const existingComboIds = new Set(mergedCombos.map((c) => c.id));
  for (const sc of seedBundle.combos) {
    if (!existingComboIds.has(sc.id)) {
      mergedCombos.push(normalizeCombo(sc, patch));
    }
  }

  const rawItems = raw.items && typeof raw.items === 'object' ? raw.items : {};
  const mergedItems: Record<string, ItemInfo> = { ...seedBundle.items };
  for (const [id, info] of Object.entries(rawItems)) {
    if (info && typeof info === 'object') {
      const seedItem = seedBundle.items[id];
      const obj = info as any;
      mergedItems[id] = {
        ...(seedItem || {}),
        ...obj,
        id,
        name: asString(obj.name, seedItem?.name || id),
        shortTag: asString(obj.shortTag, seedItem?.shortTag || asString(obj.name, id).slice(0, 4)),
        cost: asNumber(obj.cost, seedItem?.cost || 0),
        note: obj.note !== undefined ? asString(obj.note) : seedItem?.note,
        desc: asString(obj.desc, seedItem?.desc || asString(obj.note, seedItem?.note || '')),
        category: asString(obj.category, seedItem?.category || '大乱斗装备'),
      };
    }
  }

  return {
    ...seedBundle,
    ...raw,
    schemaVersion: Math.max(asNumber(raw.schemaVersion, 1), APP_CONFIG.CURRENT_SCHEMA_VERSION),
    patchVersion: patch,
    updatedAt: asString(raw.updatedAt, seedBundle.updatedAt),
    netDislikesThreshold: asNumber(raw.netDislikesThreshold, seedBundle.netDislikesThreshold),
    champions: mergedChamps,
    augments: mergedAugs,
    combos: mergedCombos,
    items: mergedItems,
  };
}

/**
 * 启动时执行的本地存储无损迁移器：
 * 1) 自动把历史带 _v1 / _v2 后缀的旧数据合并迁移到永久稳定主键，绝不因升级丢数据
 * 2) 对所有存量战绩、投喂记录、实时会话原地补齐新版本新增字段并标记最新 schemaVersion
 */
export function runStorageMigrations(): void {
  try {
    const keys = APP_CONFIG.STORAGE_KEYS;
    const legacy = APP_CONFIG.LEGACY_STORAGE_KEYS;

    // 1. 收藏列表无损合并迁移
    const existingFavMeta = wx.getStorageSync<{ initialized?: boolean; updatedAt?: number }>(
      keys.FAVORITES_META
    );
    const favSet = new Set<string>(asArray<string>(wx.getStorageSync(keys.FAVORITES)));
    let migratedFromLegacyFav = false;
    for (const oldKey of legacy.FAVORITES) {
      const oldVal = wx.getStorageSync<string[]>(oldKey);
      if (Array.isArray(oldVal)) {
        for (const id of oldVal) if (id) favSet.add(id);
        wx.removeStorageSync(oldKey);
        migratedFromLegacyFav = true;
      }
    }
    if (migratedFromLegacyFav || (!existingFavMeta?.initialized && favSet.size > 0)) {
      wx.setStorageSync(keys.FAVORITES, Array.from(favSet));
      wx.setStorageSync(keys.FAVORITES_META, {
        initialized: true,
        updatedAt: existingFavMeta?.updatedAt || Date.now(),
      });
    }

    // 2. 历史对局战绩无损合并 + 字段补全归一化
    const matchMap = new Map<string, MatchRecord>();
    for (const m of asArray(wx.getStorageSync(keys.MATCH_RECORDS))) {
      const norm = normalizeMatchRecord(m);
      matchMap.set(norm.id, norm);
    }
    for (const oldKey of legacy.MATCH_RECORDS) {
      const oldList = wx.getStorageSync<any[]>(oldKey);
      if (Array.isArray(oldList)) {
        for (const m of oldList) {
          const norm = normalizeMatchRecord(m);
          const prev = matchMap.get(norm.id);
          matchMap.set(norm.id, prev ? normalizeMatchRecord({ ...norm, ...prev }) : norm);
        }
        wx.removeStorageSync(oldKey);
      }
    }
    if (matchMap.size > 0) {
      const sorted = Array.from(matchMap.values()).sort((a, b) => b.createdAt - a.createdAt);
      wx.setStorageSync(keys.MATCH_RECORDS, sorted);
    }

    // 3. 赞踩状态无损迁移
    const currVotes = wx.getStorageSync<Record<string, any>>(keys.VOTE_STATE) || {};
    let voteTouched = false;
    for (const oldKey of legacy.VOTE_STATE) {
      const oldVotes = wx.getStorageSync<Record<string, any>>(oldKey);
      if (oldVotes && typeof oldVotes === 'object') {
        for (const [targetId, rec] of Object.entries(oldVotes)) {
          if (!currVotes[targetId]) {
            currVotes[targetId] = rec;
            voteTouched = true;
          }
        }
        wx.removeStorageSync(oldKey);
      }
    }
    if (voteTouched) {
      wx.setStorageSync(keys.VOTE_STATE, currVotes);
    }

    // 4. 投喂草稿队列无损迁移
    const subMap = new Map<string, ComboSubmission>();
    for (const s of asArray<ComboSubmission>(wx.getStorageSync(keys.SUBMISSIONS))) {
      if (s && s.id) subMap.set(s.id, s);
    }
    for (const oldKey of legacy.SUBMISSIONS) {
      const oldSubs = wx.getStorageSync<ComboSubmission[]>(oldKey);
      if (Array.isArray(oldSubs)) {
        for (const s of oldSubs) if (s && s.id && !subMap.has(s.id)) subMap.set(s.id, s);
        wx.removeStorageSync(oldKey);
      }
    }
    if (subMap.size > 0) {
      wx.setStorageSync(keys.SUBMISSIONS, Array.from(subMap.values()));
    }

    // 5. 实时对局会话与静态包缓存迁移
    if (!wx.getStorageSync(keys.LIVE_SESSION)) {
      for (const oldKey of legacy.LIVE_SESSION) {
        const oldLive = normalizeLiveSession(wx.getStorageSync(oldKey));
        if (oldLive) {
          wx.setStorageSync(keys.LIVE_SESSION, oldLive);
          wx.removeStorageSync(oldKey);
          break;
        }
      }
    } else {
      const normLive = normalizeLiveSession(wx.getStorageSync(keys.LIVE_SESSION));
      if (normLive) wx.setStorageSync(keys.LIVE_SESSION, normLive);
    }

    if (!wx.getStorageSync(keys.META_CACHE)) {
      for (const oldKey of legacy.META_CACHE) {
        const oldBundle = wx.getStorageSync(oldKey);
        if (oldBundle && typeof oldBundle === 'object') {
          wx.setStorageSync(keys.META_CACHE, oldBundle);
          wx.removeStorageSync(oldKey);
          break;
        }
      }
    }

    wx.setStorageSync(keys.SCHEMA_META, {
      schemaVersion: APP_CONFIG.CURRENT_SCHEMA_VERSION,
      migratedAt: Date.now(),
    });
  } catch (err) {
    console.warn('[schemaMigration] migration warning:', err);
  }
}
