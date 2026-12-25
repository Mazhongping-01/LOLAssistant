import type { ComboSubmission } from '../types/index';

/**
 * 由仓库级 hextech-curator Skill 自动筛选写入的中等置信度待审草稿队列。
 * 本地与预览模式下会自动合并进「我的 → 维护者审核台」，点击通过后即时转正为完整黑科技流派。
 */
export const STAGED_SUBMISSIONS: ComboSubmission[] = [
  {
    id: 'curated_16_24_08742292ad97',
    championHint: '辛德拉 / 塞拉斯',
    rawText: '【千法物转法魔切青龙流】物理转魔法 + 由心及物，法师反出魔宗与朔极之矛突破千法面板\n核心海克斯：攻防转化 / 适应之力 + 由心及物\n核心出装：法师之靴 → 魔宗 → 朔极之矛 → 大天使之杖 → 灭世者的死亡之帽',
    sourceUrl: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGDJJ132MlG7YG0pw7fgMTBFB7NbkkMWJasDaH4hZP3i9NGUsHlxwcGJY_RMvpnInxAwWOVJRlr1iH529Av2xF0_DEqRXWGiL4uTem12gjVARnwsAOHt84tK6Xbr_QG',
    status: 'pending_review',
    createdAt: '2026-12-25 18:23 UTC+8',
    confidenceScore: 75,
    confidenceTier: 'medium',
    riskFlags: ['单一孤证'],
    scoreBreakdownText: '版本 30/30 · 词条 25/25 · 信源 4/20 · 联动 15/15 · 完整度 10/10（原始 84 分，因风险项封顶 75 分）',
    extractedCombo: {
      id: 'combo_syndra_adapt_mindto_matter',
      name: '千法物转法魔切青龙流',
      subtitle: '物理转魔法 + 由心及物，法师反出魔宗与朔极之矛突破千法面板',
      styleTag: '整活黑科技',
      difficulty: '高上限',
      funScore: 5,
      winPower: 4,
      coreAugmentIds: ['adapt', 'mindto_matter'],
      bonusAugmentIds: ['eureka', 'big_brain'],
      championIds: ['syndra', 'sylas'],
      coreItemIds: ['3020', '3042', '3161', '3003', '3089'],
      situationalItemIds: ['3135', '3157'],
      anvilPriorities: [
        {
          statKey: 'ap',
          label: '法术强度',
          tier: 'T1',
          reason: '享受物理转魔法百分比法强乘区与大帽双重放大',
        },
        {
          statKey: 'haste',
          label: '技能急速',
          tier: 'T1',
          reason: '叠加朔极之矛小技能急速高频触发魔切附伤',
        },
      ],
      allySynergy: ['前期双女神泪发育略慢，适合己方有清线稳场队友时成型接管后期'],
      counterEnemyComps: ['fighters', 'tanks'],
      avoidEnemyComps: ['assassins'],
      gameplay: [
        '核心机制：利用【物理转魔法】将【魔宗】与【朔极之矛】提供的高性价比攻击力面板高额转化为法术强度，并再享受15%总法强放大与青龙刀小技能增伤。',
        '搭配【由心及物】将海量最大法力值同时转化为额外生命值，中期成型后既有破千法强又有近三千血量。',
      ],
      counters: '需确认海克斯【物理转魔法】已到手再转型购买魔宗与朔极之矛，否则前期伤害断档。',
      provenance: {
        gamePatch: '16.24',
        generatedAt: '2026-12-25 18:23 UTC+8',
        verifiedAt: '2026-12-25 18:23 UTC+8',
        freshness: 'needs_review',
        patchImpactNote: '待审关注：单一孤证',
        sources: [
          {
            type: 'nga',
            label: 'NGA 海斗法师物转法出魔切青龙刀千法面板讨论',
            refUrl: 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGDJJ132MlG7YG0pw7fgMTBFB7NbkkMWJasDaH4hZP3i9NGUsHlxwcGJY_RMvpnInxAwWOVJRlr1iH529Av2xF0_DEqRXWGiL4uTem12gjVARnwsAOHt84tK6Xbr_QG',
          },
        ],
      },
    },
  },
];
