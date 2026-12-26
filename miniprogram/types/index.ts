export type AugmentTier = 'silver' | 'gold' | 'prismatic';
export type TierRank = 'T0' | 'T1' | 'T2' | 'T3';
export type RoleType = 'marksman' | 'mage' | 'fighter' | 'assassin' | 'tank' | 'support';
export type AugmentCategory = 'damage' | 'survivability' | 'haste' | 'onhit' | 'utility' | 'quest';
export type AugmentPriority = 'S+' | 'S' | 'A' | 'B';

export type EnemyCompTag =
  | 'tanks'
  | 'fighters'
  | 'squishy'
  | 'immobile'
  | 'healing'
  | 'assassins';

export type FreshnessStatus = 'current' | 'needs_review' | 'outdated' | 'deprecated';

export type SourceType =
  | 'official_data'
  | 'data_site'
  | 'youtube'
  | 'reddit'
  | 'bilibili'
  | 'xiaohongshu'
  | 'nga'
  | 'user_submit'
  | 'curator';

export interface DataSourceRef {
  type: SourceType;
  label: string;
  refUrl?: string;
}

export interface DataProvenance {
  gamePatch: string;
  generatedAt: string; // e.g. "2026-12-24 11:00 UTC+8"
  verifiedAt?: string;
  freshness: FreshnessStatus;
  patchImpactNote?: string;
  sources: DataSourceRef[];
}

export type AnvilStatKey =
  | 'ap'
  | 'ad'
  | 'haste'
  | 'attack_speed'
  | 'crit'
  | 'penetration'
  | 'health'
  | 'resist'
  | 'movespeed'
  | 'omnivamp'
  | 'heal_shield';

export interface AnvilStatRec {
  statKey: AnvilStatKey;
  label: string;
  tier: 'T1' | 'T2' | 'T3';
  reason: string;
  isDynamicBoost?: boolean;
  boostType?: 'augment' | 'counter' | 'both';
  boostLabel?: string;
}

export interface AugmentSpecialBonus {
  modeTag: string; // 如 "特殊局加成" / "海斗专属"
  effect: string;
  scoreBonus: number;
}

export interface AugmentBuildPatch {
  addItemIds: string[];
  note: string;
  /** 仅限装备任务/装备升级/属性跨界转化符文设为 true；常规机制联动按英雄自身定位/出装倾向安全过滤，防止张冠李戴 */
  forceItems?: boolean;
  anvilBoosts?: Array<{ statKey: AnvilStatKey; reason: string }>;
}

export interface Augment {
  id: string;
  name: string;
  enName: string;
  tier: AugmentTier;
  category: AugmentCategory;
  shortDesc: string;
  description: string;
  baseScore: number;
  winRate?: number | null;
  pickRate?: number | null;
  games?: number | null;
  tags: string[];
  aliases: string[];
  pinyin: string;
  tips: string;
  bestRoles: RoleType[];
  bestChampionIds: string[];
  synergyAugmentIds: string[];
  specialBonuses?: AugmentSpecialBonus[];
  buildPatch?: AugmentBuildPatch;
  iconUrl?: string;
}

export interface ChampionAugmentRec {
  augmentId: string;
  priority: AugmentPriority;
  reason: string;
  winRate?: number;
  pickRate?: number;
  games?: number;
}

export interface ItemInfo {
  id: string;
  name: string;
  shortTag: string;
  cost: number;
  note?: string;
  desc?: string;
  category?: string;
}

export interface ChampionBuild {
  id: string; // 用于独立赞踩与自动下架
  name: string;
  styleTag: string;
  bootsId: string;
  coreItemIds: string[];
  situationalItemIds: string[];
  winRate?: number;
  pickRate?: number;
  games?: number;
  summary: string;
  allySynergy: string[];
  counterEnemyComps: EnemyCompTag[];
  avoidEnemyComps: EnemyCompTag[];
  provenance: DataProvenance;
}

export interface ChampionMatchupItem {
  championId: string;
  winRate: number;
}

export interface Champion {
  id: string;
  ddragonKey: string;
  name: string;
  title: string;
  aliases: string[];
  pinyin: string;
  roles: RoleType[];
  tier: TierRank;
  winRate: number | null;
  pickRate: number | null;
  statsSource?: string;
  funIndex: number | null; // 1-5 爽感上限（无人工评级时为 null，页面不展示）
  difficulty: '简单' | '中等' | '较高';
  aramBuff: {
    damageDealt: string;
    damageTaken: string;
    extra?: string;
  };
  matchups?: {
    bestTeammates: ChampionMatchupItem[];
    bestMatchups: ChampionMatchupItem[];
    worstMatchups: ChampionMatchupItem[];
  };
  oneLiner: string;
  recommendedAugments: {
    prismatic: ChampionAugmentRec[];
    gold: ChampionAugmentRec[];
    silver: ChampionAugmentRec[];
  };
  builds: ChampionBuild[];
  anvilPriorities: AnvilStatRec[];
  comboIds: string[];
  tips: string[];
  pitfalls: string[];
  provenance: DataProvenance;
}

export interface ComboBuild {
  id: string;
  name: string;
  subtitle: string;
  styleTag: '爆发' | '无限火力' | '特效机关枪' | '不死战神' | '整活黑科技' | '刺客秒杀';
  difficulty: '简单' | '中等' | '高上限';
  funScore: number;
  winPower: number;
  coreAugmentIds: string[];
  bonusAugmentIds: string[];
  championIds: string[];
  coreItemIds: string[];
  situationalItemIds?: string[];
  anvilPriorities: AnvilStatRec[];
  allySynergy: string[];
  counterEnemyComps: EnemyCompTag[];
  avoidEnemyComps: EnemyCompTag[];
  gameplay: string[];
  counters: string;
  provenance: DataProvenance;
}

export interface MatchRecord {
  id: string;
  championId: string;
  result: 'win' | 'loss';
  kills: number;
  deaths: number;
  assists: number;
  augmentIds: string[];
  itemIds: string[];
  funRating: number;
  funTitle: string;
  note: string;
  gamePatch: string;
  createdAt: number;
  updatedAt?: number;
  schemaVersion?: number;
}

export interface VoteRecord {
  targetId: string;
  targetType: 'combo' | 'build' | 'champion_rec';
  likes: number;
  dislikes: number;
  myVote: 1 | -1 | 0;
  status: 'active' | 'auto_removed';
}

export interface ComboSubmission {
  id: string;
  rawText: string;
  sourceUrl: string;
  championHint: string;
  status: 'pending_review' | 'approved' | 'merged' | 'rejected';
  createdAt: string;
  confidenceScore?: number;
  confidenceTier?: 'high' | 'medium' | 'low';
  riskFlags?: string[];
  scoreBreakdownText?: string;
  similarTargetId?: string;
  similarTargetName?: string;
  similarityScore?: number;
  extractedCombo?: Partial<ComboBuild>;
}

export interface MetaBundle {
  schemaVersion?: number;
  minClientSchemaVersion?: number;
  patchVersion: string;
  updatedAt: string;
  netDislikesThreshold: number;
  champions: Champion[];
  augments: Augment[];
  combos: ComboBuild[];
  items: Record<string, ItemInfo>;
}

export interface DecisionOptionScore {
  augmentId: string;
  augment: Augment;
  totalScore: number;
  grade: 'S+' | 'S' | 'A' | 'B' | 'C';
  reasons: string[];
  synergyMatches: string[];
  hasSpecialBonus: boolean;
  isRecommended: boolean;
}

export interface DecisionEvaluation {
  champion: Champion | null;
  ownedAugments: Augment[];
  options: DecisionOptionScore[];
  bestAugmentId: string;
  shouldReroll: boolean;
  rerollAdvice: string;
}

export interface LiveSessionState {
  championId: string;
  ownedAugmentIds: string[];
  enemyComps: EnemyCompTag[];
}

export const ROLE_LABELS: Record<RoleType, string> = {
  marksman: '射手',
  mage: '法师',
  fighter: '战士',
  assassin: '刺客',
  tank: '坦克',
  support: '辅助',
};

export const AUGMENT_TIER_LABELS: Record<AugmentTier, string> = {
  prismatic: '棱彩',
  gold: '黄金',
  silver: '白银',
};

export const AUGMENT_CATEGORY_LABELS: Record<AugmentCategory, string> = {
  damage: '输出爆发',
  survivability: '生存护盾',
  haste: '技能急速',
  onhit: '攻速特效',
  utility: '机制功能',
  quest: '成长任务',
};

export const ENEMY_COMP_LABELS: Record<EnemyCompTag, string> = {
  tanks: '多坦克前排',
  fighters: '多战士突进',
  squishy: '多脆皮/长手',
  immobile: '无位移笨重',
  healing: '强回复奶妈',
  assassins: '多刺客爆发',
};

export const ANVIL_STAT_LABELS: Record<AnvilStatKey, string> = {
  ap: '法术强度',
  ad: '攻击力',
  haste: '技能急速',
  attack_speed: '攻击速度',
  crit: '暴击几率/爆伤',
  penetration: '护甲/法术穿透',
  health: '最大生命值',
  resist: '护甲/魔抗双抗',
  movespeed: '移动速度',
  omnivamp: '全能吸血',
  heal_shield: '治疗与护盾强度',
};
