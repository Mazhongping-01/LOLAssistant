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
    ids: ['cant_touch_this', 'flashy', 'celestial_body', 'goliath', 'blade_waltz', 'courageofthe_colossus'],
    bonus: 11,
    reason: '🛡️ 针对本局敌方【多刺客爆发】提供关键容错与反制',
  },
  squishy: {
    ids: ['jeweled_gauntlet', 'its_killing_time', 'blade_waltz', 'glass_cannon', 'dive_bomber'],
    bonus: 10,
    reason: '💥 针对本局敌方【多脆皮/长手】大幅强化秒杀爆发',
  },
  healing: {
    ids: ['infernal_conduit', 'erosion', 'giant_slayer', 'its_killing_time'],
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
  enemyComps: EnemyCompTag[] = [],
  activeCombos: ComboBuild[] = []
): DecisionEvaluation {
  const augMap = new Map(allAugments.map((a) => [a.id, a]));
  const ownedAugments = ownedAugmentIds
    .map((id) => augMap.get(id))
    .filter((a): a is Augment => Boolean(a));

  const candidates = candidateIds
    .map((id) => augMap.get(id))
    .filter((a): a is Augment => Boolean(a));
  const heroCombos = champion
    ? activeCombos.filter((cb) => (cb.championIds || []).includes(champion.id))
    : [];

  const scored: DecisionOptionScore[] = candidates.map((aug) => {
    let score = Math.round(aug.baseScore * 0.65);
    const reasons: string[] = [];
    const synergyMatches: string[] = [];
    const completingCombo = heroCombos.find(
      (cb) =>
        (cb.coreAugmentIds || []).includes(aug.id) &&
        (cb.coreAugmentIds || []).some((cid) => cid !== aug.id && ownedAugmentIds.includes(cid))
    );
    const starterCoreCombo = heroCombos.find((cb) => (cb.coreAugmentIds || []).includes(aug.id));
    const readyBonusCombo = heroCombos.find(
      (cb) =>
        (cb.bonusAugmentIds || []).includes(aug.id) &&
        (cb.coreAugmentIds || []).length > 0 &&
        (cb.coreAugmentIds || []).every((cid) => ownedAugmentIds.includes(cid))
    );

    // 1) 英雄专属推荐加分
    if (champion) {
      const tierList = champion.recommendedAugments[aug.tier] || [];
      const exactRec = tierList.find((r) => r.augmentId === aug.id);
      if (exactRec) {
        const bonus =
          exactRec.priority === 'S+' ? 34 : exactRec.priority === 'S' ? 26 : exactRec.priority === 'A' ? 18 : 10;
        score += bonus;
        reasons.push(`${champion.title}专属 ${exactRec.priority} 级：${exactRec.reason}`);
      } else if (starterCoreCombo) {
        score += 22;
        reasons.push(`★ ${champion.title}【${starterCoreCombo.name}】核心质变海克斯`);
      } else if (aug.bestChampionIds.includes(champion.id)) {
        score += 22;
        reasons.push(`高度契合 ${champion.title} 核心机制`);
      } else if (champion.roles.some((r) => aug.bestRoles.includes(r))) {
        score += 12;
        reasons.push(`符合 ${champion.title} 职业定位`);
      } else if (readyBonusCombo) {
        score += 14;
        reasons.push(`契合已激活【${readyBonusCombo.name}】体系补强`);
      } else {
        score -= 8;
        reasons.push(`与 ${champion.title} 常规机制契合度一般`);
      }
    } else {
      score += Math.round(aug.baseScore * 0.28);
      reasons.push(`通用强度分 ${aug.baseScore}（选择当前英雄可获得更精准评分）`);
    }

    // 2) 与已拿海克斯的化学反应联动加分
    if (completingCombo) {
      score += 22;
      reasons.push(`⚡ 凑齐【${completingCombo.name}】核心海克斯组合`);
    } else if (readyBonusCombo) {
      score += 12;
      reasons.push(`⚡ 放大已成型【${readyBonusCombo.name}】体系上限`);
    }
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
  _allItems: Record<string, ItemInfo>,
  activeCombos: ComboBuild[] = []
): LiveCompanionResult {
  const augMap = new Map(allAugments.map((a) => [a.id, a]));
  const ownedAugments = ownedAugmentIds
    .map((id) => augMap.get(id))
    .filter((a): a is Augment => Boolean(a));
  const heroCombos = activeCombos.filter((cb) => (cb.championIds || []).includes(champion.id));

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

    // 黑科技流派核心待追与成型补强加分
    const chaseCoreCombo = heroCombos.find(
      (cb) =>
        (cb.coreAugmentIds || []).includes(aug.id) &&
        (cb.coreAugmentIds || []).some((cid) => cid !== aug.id && ownedAugmentIds.includes(cid))
    );
    const readyBonusCombo = heroCombos.find(
      (cb) =>
        (cb.bonusAugmentIds || []).includes(aug.id) &&
        (cb.coreAugmentIds || []).length > 0 &&
        (cb.coreAugmentIds || []).every((cid) => ownedAugmentIds.includes(cid))
    );
    const starterCoreCombo = heroCombos.find((cb) => (cb.coreAugmentIds || []).includes(aug.id));
    if (chaseCoreCombo) {
      score = Math.max(score, 68) + 26;
      synergyTags.push(`⚡ 【${chaseCoreCombo.name}】核心待追`);
      reason = chaseCoreCombo.subtitle;
    } else if (readyBonusCombo) {
      score = Math.max(score, 62) + 18;
      synergyTags.push(`⚡ 【${readyBonusCombo.name}】补强`);
    } else if (starterCoreCombo && score < 70) {
      score = 72;
      reason = `【${starterCoreCombo.name}】核心：${starterCoreCombo.subtitle}`;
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

  // 识别当前出装路线的真实属性底色（优先依据当前激活的黑科技体系或基准出装的实际装备属性，避免双定位英雄混出四不像）
  const ownedIdSet = new Set(ownedAugmentIds);
  const fullReadyCombos = heroCombos
    .filter(
      (cb) =>
        (cb.coreAugmentIds || []).length > 0 &&
        (cb.coreAugmentIds || []).every((cid) => ownedIdSet.has(cid))
    )
    .sort((a, b) => {
      if (b.coreAugmentIds.length !== a.coreAugmentIds.length) {
        return b.coreAugmentIds.length - a.coreAugmentIds.length;
      }
      const bonusA = (a.bonusAugmentIds || []).filter((id) => ownedIdSet.has(id)).length;
      const bonusB = (b.bonusAugmentIds || []).filter((id) => ownedIdSet.has(id)).length;
      return bonusB - bonusA;
    });
  const matchedFullCombo = fullReadyCombos[0] || null;
  const activeSkeletonItemIds = matchedFullCombo
    ? (matchedFullCombo.coreItemIds || []).filter((iid) => Boolean(_allItems[iid]))
    : baseBuild
    ? baseBuild.coreItemIds
    : [];

  const hasAdToAp = ownedIdSet.has('adapt');
  const hasApToAd = ownedIdSet.has('esc_apade');
  const hasDrawSword =
    ownedIdSet.has('draw_your_sword') || ownedIdSet.has('aram_draw_your_sword');
  const baseCoreItems = activeSkeletonItemIds
    .map((iid) => _allItems[iid])
    .filter(Boolean);
  const baseItemTexts = baseCoreItems
    .map((it) => `${it.name} ${it.category || ''} ${it.desc || ''}`)
    .join(' ');
  const hasBaseItems = baseCoreItems.length > 0;
  const primaryRole = champion.roles[0];

  const profileAp =
    hasAdToAp ||
    (!hasApToAd &&
      (hasBaseItems ? /法术强度|法术穿透/.test(baseItemTexts) : primaryRole === 'mage'));
  const profileAd =
    hasApToAd ||
    (hasBaseItems
      ? /攻击力|穿甲|护甲穿透|暴击几率/.test(baseItemTexts)
      : primaryRole === 'marksman' || primaryRole === 'assassin' || primaryRole === 'fighter');
  const profileTank = hasBaseItems
    ? /心之钢|无终恨意|日炎|璀璨回响|狂徒|兰顿|自然之力|败魔|贾修|冰心|反甲|绿甲/.test(baseItemTexts) ||
      (!profileAp && !profileAd && primaryRole === 'tank')
    : primaryRole === 'tank';
  const profileHealShield =
    ownedIdSet.has('sonata') ||
    ownedIdSet.has('upgrade_sword_of_blossom') ||
    (hasBaseItems ? /治疗和护盾强度|软辅|群体回血/.test(baseItemTexts) : primaryRole === 'support');

  const isItemCompatibleWithChampion = (itemId: string, force?: boolean): boolean => {
    // 官方机制硬互斥：【亮出你的剑】变为近战后不可搭配远程专属【卢安娜的飓风 (3085)】
    if (hasDrawSword && itemId === '3085') return false;
    if (force) return true;
    const it = _allItems[itemId];
    if (!it) return false;
    // 无尽之刃对拥有【珠光护手 / 珠光手镯 / 易损】的法系暴击流同样合法生效
    if (
      itemId === '3031' &&
      (ownedIdSet.has('jeweled_gauntlet') ||
        ownedIdSet.has('jeweled_bracelet') ||
        ownedIdSet.has('vulnerability'))
    ) {
      return true;
    }
    const text = `${it.name} ${it.category || ''} ${it.desc || ''}`;
    const isHealShieldGear = /^(6617|3504|6616|6621|3222|3107|124011)$/.test(itemId);
    if (isHealShieldGear) return profileHealShield;
    const isHeavyTankGear = /^(3084|2502|3068|6664|3143|4401|6665|3119|3075)$/.test(itemId);
    if (isHeavyTankGear) return profileTank;
    const hasApStat = /法术强度|法术穿透/.test(text) && !/攻击力/.test(text);
    const hasAdStat = /攻击力|穿甲|护甲穿透/.test(text) && !/法术强度/.test(text);
    if (hasApStat && !profileAp) return false;
    if (hasAdStat && !profileAd) return false;
    return true;
  };

  if (matchedFullCombo) {
    const coreLabel = matchedFullCombo.coreAugmentIds
      .map((id) => augMap.get(id)?.name || id)
      .join(' + ');
    patchNotes.push(`⚡ 已凑齐【${matchedFullCombo.name}（${coreLabel}）】核心，切换专属构筑`);
  }

  for (const owned of ownedAugments) {
    if (owned.buildPatch) {
      const matchedAddIds = owned.buildPatch.addItemIds.filter((iid) =>
        isItemCompatibleWithChampion(iid, owned.buildPatch?.forceItems)
      );
      const effectiveAddIds = owned.buildPatch.forceItems
        ? matchedAddIds
        : matchedAddIds.slice(0, 2);
      if (effectiveAddIds.length > 0 || owned.buildPatch.addItemIds.length === 0) {
        patchNotes.push(owned.buildPatch.note);
      }
      for (const itemId of effectiveAddIds) {
        priorityItemIds.push(itemId);
      }
    }
  }

  // 针对敌方体系追加针对装提醒（优先级高于常规基准装，防止被截断）
  const counterItemIds: string[] = [];
  const isAp = matchedFullCombo
    ? profileAp
    : champion.roles.includes('mage') || champion.roles.includes('support');
  const isAd = matchedFullCombo
    ? profileAd
    : champion.roles.includes('marksman') ||
      champion.roles.includes('assassin') ||
      champion.roles.includes('fighter');
  if (enemyComps.includes('healing')) {
    const antiHealId = isAp ? '3165' : isAd ? '3033' : '3075';
    counterItemIds.push(antiHealId);
    counterNotes.push('针对敌方强回复体系：建议尽早补重伤装备（鬼书 / 凡性的提醒 / 反甲）');
  }
  if (enemyComps.includes('tanks')) {
    const antiTankId = isAp ? '6653' : '3036';
    counterItemIds.push(antiTankId);
    counterNotes.push('针对敌方多坦克前排：优先补百分比灼烧或高额穿透装');
  }
  if (enemyComps.includes('assassins') && isAp) {
    counterItemIds.push('3157');
    counterNotes.push('针对敌方多刺客突进：建议二/三件提前补【中娅沙漏】保命');
  }

  const mergedCoreItems = matchedFullCombo
    ? Array.from(
        new Set<string>([
          ...counterItemIds,
          ...activeSkeletonItemIds.filter((iid) => !hasDrawSword || iid !== '3085'),
          ...priorityItemIds,
        ])
      ).slice(0, 5)
    : Array.from(
        new Set<string>([
          ...priorityItemIds,
          ...counterItemIds,
          ...(baseBuild ? baseBuild.coreItemIds : []),
        ])
      ).slice(0, 5);

  // ③ 动态重排锻体（Anvil）属性优先级（基于英雄出装推导基线 + 全部已选海克斯联动标注/新增）
  const anvilMap = new Map<string, AnvilStatRec>();
  for (const baseAnvil of champion.anvilPriorities) {
    anvilMap.set(baseAnvil.statKey, { ...baseAnvil, isDynamicBoost: false });
  }

  const inferAnvilBoostsFromAugment = (
    aug: Augment
  ): Array<{ statKey: AnvilStatRec['statKey']; reason: string }> => {
    if (aug.buildPatch?.anvilBoosts && aug.buildPatch.anvilBoosts.length > 0) {
      return aug.buildPatch.anvilBoosts;
    }
    const txt = `${aug.name} ${aug.shortDesc || ''} ${aug.description || ''}`;
    const inferred: Array<{ statKey: AnvilStatRec['statKey']; reason: string }> = [];
    const pushUnique = (statKey: AnvilStatRec['statKey'], reason: string) => {
      if (!inferred.some((x) => x.statKey === statKey)) {
        inferred.push({ statKey, reason });
      }
    };
    if (/暴击几率|暴击伤害|技能可以暴击|暴击/.test(txt)) {
      pushUnique('crit', '触发暴击机制联动，锻体补暴击率/爆伤可放大收益');
    }
    if (/攻击速度|攻速|攻击特效|普攻触发/.test(txt)) {
      pushUnique('attack_speed', '依赖高攻速/特效触发频率，锻体抢攻速收益倍增');
    }
    if (/法术强度|法强/.test(txt)) {
      pushUnique('ap', '存在法强数值缩放或转化，锻体堆法强联动收益更高');
    }
    if (/攻击力/.test(txt)) {
      pushUnique('ad', '存在攻击力缩放或转化，锻体补攻击力放大输出');
    }
    if (/技能急速|冷却缩减|减少.*冷却/.test(txt)) {
      pushUnique('haste', '强化技能循环频率，锻体补急速进一步压缩真空期');
    }
    if (/最大生命值|生命值|体型/.test(txt)) {
      pushUnique('health', '具备最大生命值加成或缩放机制，锻体补生命值收益更高');
    }
    if (/护甲(?!穿透)|魔法抗性|魔抗|双抗/.test(txt)) {
      pushUnique('resist', '具备护甲/魔抗联动收益，锻体补双抗性价比极高');
    }
    if (/治疗和护盾|治疗量|护盾值|提供护盾|回复生命/.test(txt)) {
      pushUnique('heal_shield', '强化治疗与护盾循环，锻体补治疗护盾强度放大团队续航');
    }
    if (/法术穿透|护甲穿透|穿甲|削减.*抗性/.test(txt)) {
      pushUnique('penetration', '配合穿透/减抗机制，锻体补双穿直接打穿前排');
    }
    if (/全能吸血|生命偷取/.test(txt)) {
      pushUnique('omnivamp', '配合吸血续航机制，锻体补全能吸血增强持续站撸能力');
    }
    if (/移动速度|移速/.test(txt) && inferred.length === 0) {
      pushUnique('movespeed', '存在移速加成联动，锻体补移速放大机动与转化收益');
    }
    return inferred.slice(0, 2);
  };

  const boostSourcesByKey = new Map<string, { names: string[]; reason: string }>();
  for (const owned of ownedAugments) {
    const boosts = inferAnvilBoostsFromAugment(owned);
    for (const boost of boosts) {
      const prev = boostSourcesByKey.get(boost.statKey);
      if (prev) {
        if (!prev.names.includes(owned.name)) prev.names.push(owned.name);
      } else {
        boostSourcesByKey.set(boost.statKey, { names: [owned.name], reason: boost.reason });
      }
    }
  }

  for (const [statKey, info] of boostSourcesByKey.entries()) {
    const key = statKey as AnvilStatRec['statKey'];
    const tag = `【${info.names.join(' / ')}联动】`;
    anvilMap.set(key, {
      statKey: key,
      label: safeEnumLabel(ANVIL_STAT_LABELS, key),
      tier: 'T1',
      reason: `${tag}${info.reason}`,
      isDynamicBoost: true,
      boostType: 'augment',
      boostLabel: '⚡ 海克斯联动',
    });
  }

  if (matchedFullCombo) {
    for (const comboAnv of matchedFullCombo.anvilPriorities || []) {
      if (comboAnv.tier === 'T1') {
        anvilMap.set(comboAnv.statKey, {
          statKey: comboAnv.statKey,
          label: safeEnumLabel(ANVIL_STAT_LABELS, comboAnv.statKey),
          tier: 'T1',
          reason: `【${matchedFullCombo.name}】${comboAnv.reason}`,
          isDynamicBoost: true,
          boostType: 'augment',
          boostLabel: '⚡ 体系联动',
        });
      }
    }
  }

  if (enemyComps.includes('tanks')) {
    const existingPen = anvilMap.get('penetration');
    const isBoth = existingPen?.boostType === 'augment';
    anvilMap.set('penetration', {
      statKey: 'penetration',
      label: ANVIL_STAT_LABELS.penetration,
      tier: 'T1',
      reason: existingPen
        ? `${existingPen.reason}（敌方多坦克，穿透升至最高优先级）`
        : '敌方多坦克前排，锻体优先抢双穿打肉',
      isDynamicBoost: true,
      boostType: isBoth ? 'both' : 'counter',
      boostLabel: isBoth ? '⚡ 联动 + 针对' : '🎯 阵容针对',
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

export type RollComparisonHero = Pick<
  Champion,
  'id' | 'title' | 'tier' | 'roles' | 'winRate' | 'funIndex'
>;

/**
 * 3. 摇骰子英雄对比 + 阵容体检引擎
 */
export function analyzeRollComparison(
  candidates: RollComparisonHero[],
  allies: RollComparisonHero[]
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
    const funBonus = typeof c.funIndex === 'number' && c.funIndex > 0 ? c.funIndex * 2 : 0;
    let score = (tierScore[c.tier] || 10) + wr + funBonus;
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
  const funText =
    typeof bestChamp.funIndex === 'number' && bestChamp.funIndex > 0
      ? ` · 爽感 ${bestChamp.funIndex}/5`
      : '';
  const bestPickReason = `${bestChamp.title} 当前版本 ${bestChamp.tier}（${wrText}${funText}），综合赢面更高。`;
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
