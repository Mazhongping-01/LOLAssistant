import { ANVIL_STAT_LABELS, ENEMY_COMP_LABELS } from '../types/index';
import { safeEnumLabel } from './schemaMigration';
import { searchAugments } from './search';
import type {
  AnvilStatRec,
  Augment,
  AugmentTier,
  Champion,
  ChampionBuild,
  ComboBuild,
  DecisionEvaluation,
  DecisionOptionScore,
  EnemyCompTag,
  ItemInfo,
  LiveSessionState,
} from '../types/index';

const ENEMY_COUNTER_AUGMENTS: Record<EnemyCompTag, { ids: string[]; bonus: number; reason: string }> = {
  tanks: {
    ids: ['giant_slayer', 'infernal_conduit', 'dual_wield', 'erosion', 'magic_missile', 'goliath'],
    bonus: 12,
    reason: '🎯 针对本局敌方【多坦克前排】提供强力融肉/削抗',
  },
  assassins: {
    ids: ['cant_touch_this', 'flashy', 'celestial_body', 'goliath', 'blade_waltz', 'adamant'],
    bonus: 11,
    reason: '🛡️ 针对本局敌方【多刺客爆发】提供关键容错与反制',
  },
  squishy: {
    ids: ['jeweled_gauntlet', 'its_killing_time', 'blade_waltz', 'glass_cannon', 'dive_bomber'],
    bonus: 10,
    reason: '💥 针对本局敌方【多脆皮/长手】大幅强化秒杀爆发',
  },
  healing: {
    ids: ['infernal_conduit', 'erosion', 'culling', 'its_killing_time'],
    bonus: 9,
    reason: '🩸 针对本局敌方【强回复奶妈】高频压血线并保持重伤覆盖',
  },
  immobile: {
    ids: ['infernal_conduit', 'magic_missile', 'eureka', 'jeweled_gauntlet'],
    bonus: 8,
    reason: '🎯 针对本局敌方【无位移笨重】远程持续折磨收益极高',
  },
  fighters: {
    ids: ['cant_touch_this', 'deft', 'flashy', 'giant_slayer', 'infernal_conduit'],
    bonus: 9,
    reason: '⚔️ 针对本局敌方【多战士突进】强化拉扯与持续作战',
  },
};

/**
 * 1. 3~4 选一决策评分引擎（支持特殊加成词条 + 已拿海克斯联动加分 + 敌方体系针对加分 + 刷新建议）
 */
export function evaluateAugmentDecision(
  champion: Champion | null,
  candidateIds: string[],
  ownedAugmentIds: string[],
  allAugments: Augment[],
  enemyComps: EnemyCompTag[] = []
): DecisionEvaluation {
  const augMap = new Map(allAugments.map((a) => [a.id, a]));
  const ownedAugments = ownedAugmentIds
    .map((id) => augMap.get(id))
    .filter((a): a is Augment => Boolean(a));

  const candidates = candidateIds
    .map((id) => augMap.get(id))
    .filter((a): a is Augment => Boolean(a));

  const scored: DecisionOptionScore[] = candidates.map((aug) => {
    let score = Math.round(aug.baseScore * 0.65);
    const reasons: string[] = [];
    const synergyMatches: string[] = [];

    // 1) 英雄专属推荐加分
    if (champion) {
      const tierList = champion.recommendedAugments[aug.tier] || [];
      const exactRec = tierList.find((r) => r.augmentId === aug.id);
      if (exactRec) {
        const bonus =
          exactRec.priority === 'S+' ? 34 : exactRec.priority === 'S' ? 26 : exactRec.priority === 'A' ? 18 : 10;
        score += bonus;
        reasons.push(`${champion.title}专属 ${exactRec.priority} 级：${exactRec.reason}`);
      } else if (aug.bestChampionIds.includes(champion.id)) {
        score += 22;
        reasons.push(`高度契合 ${champion.title} 核心机制`);
      } else if (champion.roles.some((r) => aug.bestRoles.includes(r))) {
        score += 12;
        reasons.push(`符合 ${champion.title} 职业定位`);
      } else {
        score -= 8;
        reasons.push(`与 ${champion.title} 常规机制契合度一般`);
      }
    } else {
      score += Math.round(aug.baseScore * 0.28);
      reasons.push(`通用强度分 ${aug.baseScore}（选择当前英雄可获得更精准评分）`);
    }

    // 2) 与已拿海克斯的化学反应联动加分
    for (const owned of ownedAugments) {
      if (aug.synergyAugmentIds.includes(owned.id) || owned.synergyAugmentIds.includes(aug.id)) {
        score += 14;
        synergyMatches.push(owned.name);
        reasons.push(`⚡ 与已选【${owned.name}】触发强力联动`);
      }
    }

    // 3) 针对本局敌方阵容体系动态加分
    for (const enemyTag of enemyComps) {
      const rule = ENEMY_COUNTER_AUGMENTS[enemyTag];
      if (rule && rule.ids.includes(aug.id)) {
        score += rule.bonus;
        reasons.unshift(rule.reason);
      }
    }

    // 4) 特殊模式加成加分
    const hasSpecialBonus = Boolean(aug.specialBonuses && aug.specialBonuses.length > 0);
    if (aug.specialBonuses && aug.specialBonuses.length > 0) {
      const specialTotal = aug.specialBonuses.reduce((sum, s) => sum + s.scoreBonus, 0);
      score += specialTotal;
      reasons.push(`✨ ${aug.specialBonuses[0].modeTag}：${aug.specialBonuses[0].effect}`);
    }

    const totalScore = Math.max(30, Math.min(100, score));
    const grade: DecisionOptionScore['grade'] =
      totalScore >= 93 ? 'S+' : totalScore >= 85 ? 'S' : totalScore >= 75 ? 'A' : totalScore >= 64 ? 'B' : 'C';

    return {
      augmentId: aug.id,
      augment: aug,
      totalScore,
      grade,
      reasons,
      synergyMatches,
      hasSpecialBonus,
      isRecommended: false,
    };
  });

  scored.sort((a, b) => b.totalScore - a.totalScore);
  if (scored.length > 0) {
    scored[0].isRecommended = true;
  }

  const best = scored[0];
  let shouldReroll = false;
  let rerollAdvice = '请至少选择 2 张海克斯卡片进行对比。';

  if (best) {
    const sameTier = best.augment.tier;
    const unownedTopPool = champion
      ? (champion.recommendedAugments[sameTier] || []).filter(
          (r) =>
            (r.priority === 'S+' || r.priority === 'S') &&
            !ownedAugmentIds.includes(r.augmentId) &&
            !candidateIds.includes(r.augmentId)
        )
      : [];

    if (best.totalScore < 76 && unownedTopPool.length > 0) {
      shouldReroll = true;
      const topNames = unownedTopPool
        .slice(0, 2)
        .map((r) => augMap.get(r.augmentId)?.name)
        .filter(Boolean)
        .join(' / ');
      rerollAdvice = `当前最高仅 ${best.grade} 级，本阶卡池还有 ${unownedTopPool.length} 张核心神牌（如 ${topNames}）未出，建议点刷新！`;
    } else if (best.totalScore >= 90) {
      shouldReroll = false;
      rerollAdvice = `直接锁定【${best.augment.name}】（${best.grade} 级天胡牌），无需浪费刷新次数。`;
    } else {
      shouldReroll = false;
      rerollAdvice = `推荐拿【${best.augment.name}】（${best.grade} 级）；若刷新次数充裕也可搏更高上限。`;
    }
  }

  return {
    champion,
    ownedAugments,
    options: scored,
    bestAugmentId: best ? best.augment.id : '',
    shouldReroll,
    rerollAdvice,
  };
}

export interface LiveCompanionResult {
  nextRecommendedAugments: Array<{
    augmentId: string;
    augment: Augment;
    score: number;
    synergyTags: string[];
    reason: string;
  }>;
  morphedBuild: {
    baseBuild: ChampionBuild | null;
    coreItemIds: string[];
    patchNotes: string[];
    counterNotes: string[];
  };
  anvilPriorities: AnvilStatRec[];
}

/**
 * 2. 实时对局模式动态变阵引擎
 *    根据「当前英雄 + 已拿海克斯 + 勾选的敌方体系」实时重算：
 *    ① 下一轮海克斯推荐排序
 *    ② 动态变阵出装
 *    ③ 金钱溢出后的锻体属性优先级
 */
export function computeLiveCompanion(
  champion: Champion,
  ownedAugmentIds: string[],
  enemyComps: EnemyCompTag[],
  allAugments: Augment[],
  _allItems: Record<string, ItemInfo>
): LiveCompanionResult {
  const augMap = new Map(allAugments.map((a) => [a.id, a]));
  const ownedAugments = ownedAugmentIds
    .map((id) => augMap.get(id))
    .filter((a): a is Augment => Boolean(a));

  // ① 重算下一轮推荐海克斯
  const candidateNext: LiveCompanionResult['nextRecommendedAugments'] = [];
  for (const aug of allAugments) {
    if (ownedAugmentIds.includes(aug.id)) continue;

    let score = 0;
    const synergyTags: string[] = [];
    let reason = aug.shortDesc;

    const allRecs = [
      ...champion.recommendedAugments.prismatic,
      ...champion.recommendedAugments.gold,
      ...champion.recommendedAugments.silver,
    ];
    const rec = allRecs.find((r) => r.augmentId === aug.id);
    if (rec) {
      score += rec.priority === 'S+' ? 85 : rec.priority === 'S' ? 75 : 65;
      reason = rec.reason;
    } else if (aug.bestChampionIds.includes(champion.id)) {
      score += 68;
    } else if (champion.roles.some((r) => aug.bestRoles.includes(r))) {
      score += 52;
    }

    // 已拿海克斯联动加分
    for (const owned of ownedAugments) {
      if (aug.synergyAugmentIds.includes(owned.id) || owned.synergyAugmentIds.includes(aug.id)) {
        score += 18;
        synergyTags.push(`⚡ 与【${owned.name}】绝配`);
      }
    }

    // 针对敌方体系加分
    if (enemyComps.includes('tanks') && ['giant_slayer', 'infernal_conduit', 'dual_wield', 'erosion', 'magic_missile'].includes(aug.id)) {
      score += 14;
      synergyTags.push('🎯 克制敌方多坦克');
    }
    if (enemyComps.includes('assassins') && ['cant_touch_this', 'flashy', 'celestial_body', 'goliath'].includes(aug.id)) {
      score += 12;
      synergyTags.push('🛡️ 防敌方刺客秒杀');
    }
    if (enemyComps.includes('squishy') && ['jeweled_gauntlet', 'its_killing_time', 'blade_waltz', 'glass_cannon'].includes(aug.id)) {
      score += 10;
      synergyTags.push('💥 爆杀敌方脆皮');
    }

    if (score >= 65) {
      candidateNext.push({
        augmentId: aug.id,
        augment: aug,
        score: Math.min(100, score),
        synergyTags,
        reason,
      });
    }
  }
  candidateNext.sort((a, b) => b.score - a.score);

  // ② 动态变阵出装
  let baseBuild: ChampionBuild | null = champion.builds[0] || null;
  if (champion.builds.length > 1 && enemyComps.length > 0) {
    // 优先选择最匹配敌方体系的基准出装
    let bestMatch = -1;
    for (const b of champion.builds) {
      const hits = b.counterEnemyComps.filter((tag) => enemyComps.includes(tag)).length;
      if (hits > bestMatch) {
        bestMatch = hits;
        baseBuild = b;
      }
    }
  }

  const priorityItemIds: string[] = [];
  const patchNotes: string[] = [];
  const counterNotes: string[] = [];

  for (const owned of ownedAugments) {
    if (owned.buildPatch) {
      patchNotes.push(owned.buildPatch.note);
      for (const itemId of owned.buildPatch.addItemIds) {
        priorityItemIds.push(itemId);
      }
    }
  }

  // 针对敌方体系追加针对装提醒（优先级高于常规基准装，防止被截断）
  const isAp = champion.roles.includes('mage') || champion.roles.includes('support');
  const isAd = champion.roles.includes('marksman') || champion.roles.includes('assassin') || champion.roles.includes('fighter');
  if (enemyComps.includes('healing')) {
    const antiHealId = isAp ? '3165' : isAd ? '3033' : '3075';
    priorityItemIds.push(antiHealId);
    counterNotes.push('针对敌方强回复体系：建议尽早补重伤装备（鬼书 / 凡性的提醒 / 反甲）');
  }
  if (enemyComps.includes('tanks')) {
    const antiTankId = isAp ? '6653' : '3036';
    priorityItemIds.push(antiTankId);
    counterNotes.push('针对敌方多坦克前排：优先补百分比灼烧或高额穿透装');
  }
  if (enemyComps.includes('assassins') && isAp) {
    priorityItemIds.push('3157');
    counterNotes.push('针对敌方多刺客突进：建议二/三件提前补【中娅沙漏】保命');
  }

  const mergedCoreItems = Array.from(
    new Set<string>([...priorityItemIds, ...(baseBuild ? baseBuild.coreItemIds : [])])
  ).slice(0, 5);

  // ③ 动态重排锻体（Anvil）属性优先级
  const anvilMap = new Map<string, AnvilStatRec>();
  for (const baseAnvil of champion.anvilPriorities) {
    anvilMap.set(baseAnvil.statKey, { ...baseAnvil, isDynamicBoost: false });
  }

  for (const owned of ownedAugments) {
    if (owned.buildPatch?.anvilBoosts) {
      for (const boost of owned.buildPatch.anvilBoosts) {
        anvilMap.set(boost.statKey, {
          statKey: boost.statKey,
          label: safeEnumLabel(ANVIL_STAT_LABELS, boost.statKey),
          tier: 'T1',
          reason: `【${owned.name}联动】${boost.reason}`,
          isDynamicBoost: true,
        });
      }
    }
  }

  if (enemyComps.includes('tanks')) {
    const existingPen = anvilMap.get('penetration');
    anvilMap.set('penetration', {
      statKey: 'penetration',
      label: ANVIL_STAT_LABELS.penetration,
      tier: 'T1',
      reason: existingPen
        ? `${existingPen.reason}（敌方多坦克，穿透升至最高优先级）`
        : '敌方多坦克前排，锻体优先抢双穿打肉',
      isDynamicBoost: true,
    });
  }

  const tierOrder = { T1: 0, T2: 1, T3: 2 };
  const anvilPriorities = Array.from(anvilMap.values()).sort((a, b) => {
    if (a.isDynamicBoost !== b.isDynamicBoost) return a.isDynamicBoost ? -1 : 1;
    return tierOrder[a.tier] - tierOrder[b.tier];
  });

  return {
    nextRecommendedAugments: candidateNext.slice(0, 8),
    morphedBuild: {
      baseBuild,
      coreItemIds: mergedCoreItems,
      patchNotes,
      counterNotes,
    },
    anvilPriorities,
  };
}

/**
 * 3. 摇骰子英雄对比 + 阵容体检引擎
 */
export function analyzeRollComparison(
  candidates: Champion[],
  allies: Champion[]
): {
  bestPickId: string;
  bestPickReason: string;
  teamWarnings: string[];
} {
  if (candidates.length === 0) {
    return { bestPickId: '', bestPickReason: '', teamWarnings: [] };
  }

  const teamWarnings: string[] = [];
  const allyRoles = allies.flatMap((c) => c.roles);
  const hasTank = allyRoles.includes('tank');
  const hasAp = allyRoles.includes('mage');
  const hasAd = allyRoles.includes('marksman') || allyRoles.includes('fighter') || allyRoles.includes('assassin');

  if (allies.length >= 2 && !hasTank) {
    teamWarnings.push('⚠️ 当前队友缺少前排开团坦克，候选里有肉盾可优先考虑');
  }
  if (allies.length >= 2 && hasAp && !hasAd) {
    teamWarnings.push('⚠️ 队伍目前偏纯 AP，建议补一位物理持续输出避免被魔抗克制');
  }
  if (allies.length >= 2 && hasAd && !hasAp) {
    teamWarnings.push('⚠️ 队伍目前偏纯 AD，建议补一位法师或消耗型英雄');
  }

  const tierScore: Record<string, number> = { T0: 30, T1: 22, T2: 14, T3: 8 };
  let bestChamp = candidates[0];
  let bestScore = -1;

  for (const c of candidates) {
    const wr = typeof c.winRate === 'number' && c.winRate > 0 ? c.winRate : 50;
    let score = (tierScore[c.tier] || 10) + wr + c.funIndex * 2;
    if (allies.length >= 2 && !hasTank && c.roles.includes('tank')) score += 8;
    if (allies.length >= 2 && hasAp && !hasAd && c.roles.includes('marksman')) score += 6;
    if (score > bestScore) {
      bestScore = score;
      bestChamp = c;
    }
  }

  const wrText =
    typeof bestChamp.winRate === 'number' && bestChamp.winRate > 0
      ? `胜率 ${bestChamp.winRate}%`
      : '胜率 暂无统计';
  const bestPickReason = `${bestChamp.title} 当前版本 ${bestChamp.tier}（${wrText} · 爽感 ${bestChamp.funIndex}/5），综合赢面与黑科技上限最高。`;
  return {
    bestPickId: bestChamp.id,
    bestPickReason,
    teamWarnings,
  };
}

export interface RankedPickerAugment {
  augmentId: string;
  augment: Augment;
  isHeroFit: boolean;
  isSynergyFit: boolean;
  fitBadge: string;
  isOccupied: boolean;
  occupiedLabel: string;
  sortWeight: number;
}

/**
 * 4. 海克斯弹窗智能排序与过滤（同品阶过滤 + 当前英雄专属/联动置顶 + 已占用防重选）
 */
export function rankAugmentsForPicker(params: {
  allAugments: Augment[];
  query?: string;
  tierFilter?: 'all' | AugmentTier;
  champion?: Champion | null;
  ownedIds?: string[];
  slotIds?: string[];
  currentSlotId?: string;
}): RankedPickerAugment[] {
  const {
    allAugments,
    query = '',
    tierFilter = 'all',
    champion = null,
    ownedIds = [],
    slotIds = [],
    currentSlotId = '',
  } = params;

  let pool = allAugments;
  if (tierFilter !== 'all') {
    pool = pool.filter((a) => a.tier === tierFilter);
  }
  pool = searchAugments(pool, query);

  const augMap = new Map(allAugments.map((a) => [a.id, a]));
  const activeOwned = ownedIds.filter(Boolean);
  const activeSlots = slotIds.filter(Boolean);
  const ownedObjs = activeOwned.map((id) => augMap.get(id)).filter((a): a is Augment => Boolean(a));

  const heroRecMap = new Map<string, string>();
  if (champion) {
    for (const r of [
      ...champion.recommendedAugments.prismatic,
      ...champion.recommendedAugments.gold,
      ...champion.recommendedAugments.silver,
    ]) {
      heroRecMap.set(r.augmentId, r.priority);
    }
  }

  const ranked: RankedPickerAugment[] = pool.map((aug) => {
    const isCurrent = Boolean(currentSlotId && aug.id === currentSlotId);
    const inOwned = !isCurrent && activeOwned.includes(aug.id);
    const inSlot = !isCurrent && activeSlots.includes(aug.id);
    const isOccupied = inOwned || inSlot;
    const occupiedLabel = inOwned ? '本局已拿' : inSlot ? '已在其他槽位' : '';

    const recPrio = heroRecMap.get(aug.id);
    const isBestChamp = Boolean(champion && aug.bestChampionIds.includes(champion.id));
    const isHeroFit = Boolean(recPrio || isBestChamp);

    const isSynergyFit = ownedObjs.some(
      (owned) => aug.synergyAugmentIds.includes(owned.id) || owned.synergyAugmentIds.includes(aug.id)
    );

    let fitBadge = '';
    if (recPrio) {
      fitBadge = `★ 本英雄 ${recPrio}`;
    } else if (isBestChamp) {
      fitBadge = '★ 本英雄契合';
    } else if (isSynergyFit) {
      fitBadge = '⚡ 联动已拿';
    }

    let sortWeight = aug.baseScore;
    if (recPrio === 'S+') sortWeight += 300;
    else if (recPrio === 'S') sortWeight += 240;
    else if (recPrio) sortWeight += 180;
    else if (isBestChamp) sortWeight += 150;
    if (isSynergyFit) sortWeight += 120;
    if (isOccupied) sortWeight -= 600;

    return {
      augmentId: aug.id,
      augment: aug,
      isHeroFit,
      isSynergyFit,
      fitBadge,
      isOccupied,
      occupiedLabel,
      sortWeight,
    };
  });

  ranked.sort((a, b) => b.sortWeight - a.sortWeight);
  return ranked;
}

export interface ComboLiveMatchInfo {
  isMatched: boolean;
  isHeroMatch: boolean;
  ownedCoreCount: number;
  totalCoreCount: number;
  ownedBonusCount: number;
  enemyCounterHits: number;
  missingCoreNames: string[];
  progressText: string;
  matchScore: number;
}

/**
 * 5. 计算黑科技流派与当前实时对局（LiveSession）的成型进度与契合度
 */
export function evaluateComboLiveMatch(
  combo: ComboBuild,
  session: LiveSessionState | null,
  augMap: Map<string, Augment>
): ComboLiveMatchInfo {
  const totalCoreCount = (combo.coreAugmentIds || []).length;
  if (!session || (!session.championId && (!session.ownedAugmentIds || session.ownedAugmentIds.length === 0))) {
    return {
      isMatched: false,
      isHeroMatch: false,
      ownedCoreCount: 0,
      totalCoreCount,
      ownedBonusCount: 0,
      enemyCounterHits: 0,
      missingCoreNames: [],
      progressText: '',
      matchScore: 0,
    };
  }

  const isHeroMatch = Boolean(session.championId && (combo.championIds || []).includes(session.championId));
  const ownedSet = new Set((session.ownedAugmentIds || []).filter(Boolean));
  const ownedCoreIds = (combo.coreAugmentIds || []).filter((id) => ownedSet.has(id));
  const missingCoreNames = (combo.coreAugmentIds || [])
    .filter((id) => !ownedSet.has(id))
    .map((id) => augMap.get(id)?.name || id);
  const ownedBonusCount = (combo.bonusAugmentIds || []).filter((id) => ownedSet.has(id)).length;
  const enemyCounterHits = (session.enemyComps || []).filter((tag) =>
    (combo.counterEnemyComps || []).includes(tag)
  ).length;

  const isMatched = isHeroMatch || ownedCoreIds.length > 0;
  const matchScore =
    (isHeroMatch ? 50 : 0) +
    ownedCoreIds.length * 40 +
    ownedBonusCount * 15 +
    enemyCounterHits * 10 +
    (enemyCounterHits > 0 ? 0 : 0);

  let progressText = '';
  if (totalCoreCount > 0 && ownedCoreIds.length === totalCoreCount) {
    progressText = `⚡ 核心已凑齐 (${ownedCoreIds.length}/${totalCoreCount}) · 直接成型！`;
  } else if (ownedCoreIds.length > 0) {
    progressText = `⚡ 已凑 ${ownedCoreIds.length}/${totalCoreCount} 核心 · 还需：${missingCoreNames.join(' / ')}`;
  } else if (isHeroMatch) {
    const chaseText = missingCoreNames.slice(0, 2).join(' / ');
    progressText = chaseText ? `★ 适配本局英雄 · 待追：${chaseText}` : '★ 适配本局英雄';
  }

  return {
    isMatched,
    isHeroMatch,
    ownedCoreCount: ownedCoreIds.length,
    totalCoreCount,
    ownedBonusCount,
    enemyCounterHits,
    missingCoreNames,
    progressText,
    matchScore,
  };
}

export function formatEnemyCompsSummary(tags: EnemyCompTag[]): string {
  return (tags || []).map((t) => safeEnumLabel(ENEMY_COMP_LABELS, t)).join(' · ');
}
