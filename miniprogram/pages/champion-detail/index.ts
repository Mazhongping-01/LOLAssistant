import {
  getChampionAvatarUrl,
  getChampionSplashUrl,
  getItemIconUrl,
} from '../../config/env';
import {
  getActiveCombos,
  getAllAugments,
  getChampionById,
  getItemMap,
} from '../../services/dataService';
import { computeLiveCompanion, rankAugmentsForPicker } from '../../services/engine';
import type { LiveCompanionResult, RankedPickerAugment } from '../../services/engine';
import { safeEnumLabel } from '../../services/schemaMigration';
import {
  clearLiveSession,
  getLiveSession,
  isFavorite,
  recordRecentChampion,
  saveLiveSession,
  toggleFavorite,
} from '../../services/userService';
import {
  AUGMENT_TIER_LABELS,
  ENEMY_COMP_LABELS,
  ROLE_LABELS,
} from '../../types/index';
import type {
  AnvilStatRec,
  Augment,
  AugmentTier,
  Champion,
  DataProvenance,
  EnemyCompTag,
  ItemInfo,
} from '../../types/index';
import { copyTextWithToast, triggerTapHaptic } from '../../utils/haptics';

interface ResolvedAugRec {
  augmentId: string;
  augment: Augment;
  priority: string;
  reason: string;
  winRateText: string;
  winRateTone: 'high' | 'mid' | 'low' | 'none';
}

interface ResolvedItem extends ItemInfo {
  iconUrl: string;
}

interface ResolvedBuild {
  id: string;
  name: string;
  styleTag: string;
  summary: string;
  winRateText: string;
  winRateTone: 'high' | 'mid' | 'low' | 'none';
  gamesText: string;
  boots: ResolvedItem | null;
  coreItems: ResolvedItem[];
  situationalItems: ResolvedItem[];
  counterText: string;
  avoidText: string;
  allyText: string;
  provenance: any;
}

interface MatchupHeroView {
  id: string;
  title: string;
  avatarUrl: string;
  winRateText: string;
}

type DetailViewMode = 'global' | 'combos' | 'live';

interface HeroComboView {
  id: string;
  name: string;
  coreDistinctionText: string;
  subtitle: string;
  styleTag: string;
  difficulty: string;
  coreAugments: Augment[];
  bonusAugments: Augment[];
  coreItems: ResolvedItem[];
  situationalItems: ResolvedItem[];
  anvilPriorities: AnvilStatRec[];
  gameplay: string[];
  counters: string;
  counterText: string;
  avoidText: string;
  allyText: string;
  provenance: DataProvenance;
}

interface EnemyCompView {
  key: EnemyCompTag;
  label: string;
  active: boolean;
}

const ENEMY_COMP_OPTIONS: Array<{ key: EnemyCompTag; label: string }> = [
  { key: 'tanks', label: '多坦克前排' },
  { key: 'fighters', label: '多战士突进' },
  { key: 'squishy', label: '多脆皮/长手' },
  { key: 'immobile', label: '无位移笨重' },
  { key: 'healing', label: '强回复奶妈' },
  { key: 'assassins', label: '多刺客爆发' },
];

function buildEnemyCompViews(selected: EnemyCompTag[]): EnemyCompView[] {
  return ENEMY_COMP_OPTIONS.map((opt) => ({
    ...opt,
    active: selected.includes(opt.key),
  }));
}

function areStringArraysEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

interface ChampionLoadInitState {
  championId: string;
  viewMode: DetailViewMode;
  explicitMode: boolean;
  boundToLiveSession: boolean;
  ownedAugmentIds: string[];
  selectedEnemyComps: EnemyCompTag[];
}

Page({
  data: {
    championId: '',
    champion: null as Champion | null,
    avatarUrl: '',
    splashUrl: '',
    roleText: '',
    winRateText: '暂无统计',
    favored: false,

    // 三分类模式：global（常规推荐） | combos（套路黑科技） | live（实时对局）
    viewMode: 'global' as DetailViewMode,

    // 全局推荐视图数据
    prismaticRecs: [] as ResolvedAugRec[],
    goldRecs: [] as ResolvedAugRec[],
    silverRecs: [] as ResolvedAugRec[],
    resolvedBuilds: [] as ResolvedBuild[],
    heroCombos: [] as HeroComboView[],
    bestMatchups: [] as MatchupHeroView[],
    worstMatchups: [] as MatchupHeroView[],
    bestTeammates: [] as MatchupHeroView[],
    hasMatchups: false,

    // 实时对局模式状态（支持任意数量海克斯横向排布与长按拖拽排序）
    boundToLiveSession: false,
    ownedAugmentIds: [] as string[],
    ownedAugmentSlots: [] as Augment[],
    augScrollTarget: '',
    draggingAug: false,
    dragIndex: -1,
    dragOffsetX: 0,
    enemyCompViews: buildEnemyCompViews([]),
    selectedEnemyComps: [] as EnemyCompTag[],
    liveResult: null as LiveCompanionResult | null,
    liveCoreItems: [] as ResolvedItem[],

    // 槽位海克斯选择弹窗（pickingSlotIndex === -1 表示末尾新增，>= 0 表示替换该位置）
    showAugPicker: false,
    pickingSlotIndex: -1,
    augSearchQuery: '',
    augTierFilter: 'all' as 'all' | AugmentTier,
    augPickerList: [] as RankedPickerAugment[],
    tierLabels: AUGMENT_TIER_LABELS,

    // 装备详情速览浮层
    showItemSheet: false,
    previewItem: null as ItemInfo | null,
  },

  onLoad(query: Record<string, string | undefined>) {
    const id = query.id || 'brand';
    const explicitMode =
      query.mode === 'live' || query.mode === 'combos' || query.mode === 'global';
    const initialMode: DetailViewMode =
      query.mode === 'live' ? 'live' : query.mode === 'combos' ? 'combos' : 'global';

    const savedSession = getLiveSession();
    const isBound = Boolean(savedSession && savedSession.championId === id);
    let ownedIds: string[] = [];
    let enemyComps: EnemyCompTag[] = [];
    if (isBound && savedSession) {
      ownedIds = (savedSession.ownedAugmentIds || []).filter(Boolean);
      enemyComps = [...(savedSession.enemyComps || [])];
    }

    this.loadChampion({
      championId: id,
      viewMode: initialMode,
      explicitMode,
      boundToLiveSession: isBound,
      ownedAugmentIds: ownedIds,
      selectedEnemyComps: enemyComps,
    });
  },

  onShow() {
    const champ = this.data.champion;
    if (!champ) return;
    const saved = getLiveSession();
    const nextFavored = isFavorite(champ.id);

    if (saved && saved.championId === this.data.championId) {
      const nextOwned = (saved.ownedAugmentIds || []).filter(Boolean);
      const nextEnemies = [...(saved.enemyComps || [])];
      const sessionUnchanged =
        this.data.boundToLiveSession === true &&
        areStringArraysEqual(this.data.ownedAugmentIds, nextOwned) &&
        areStringArraysEqual(this.data.selectedEnemyComps, nextEnemies);

      if (sessionUnchanged) {
        if (this.data.favored !== nextFavored) {
          this.setData({ favored: nextFavored });
        }
        return;
      }

      const livePatch = this.buildLiveStatePatch(champ, nextOwned, nextEnemies, true, false);
      this.setData({
        favored: nextFavored,
        ownedAugmentIds: nextOwned,
        selectedEnemyComps: nextEnemies,
        enemyCompViews: buildEnemyCompViews(nextEnemies),
        ...livePatch,
      });
    } else if (this.data.boundToLiveSession) {
      // 该英雄关联的对局已在战报页结算或外部清空，同步归零
      const emptyOwned: string[] = [];
      const emptyEnemies: EnemyCompTag[] = [];
      const livePatch = this.buildLiveStatePatch(champ, emptyOwned, emptyEnemies, false, false);
      this.setData({
        favored: nextFavored,
        ownedAugmentIds: emptyOwned,
        selectedEnemyComps: emptyEnemies,
        enemyCompViews: buildEnemyCompViews(emptyEnemies),
        ...livePatch,
      });
    } else if (this.data.favored !== nextFavored) {
      this.setData({ favored: nextFavored });
    }
  },

  buildLiveStatePatch(
    champ: Champion,
    ownedAugmentIds: string[],
    selectedEnemyComps: EnemyCompTag[],
    boundToLiveSession: boolean,
    shouldPersist = false,
    preloaded?: {
      allAugs: Augment[];
      augMap: Map<string, Augment>;
      itemMap: Record<string, ItemInfo>;
    }
  ) {
    const allAugs = preloaded ? preloaded.allAugs : getAllAugments();
    const augMap = preloaded ? preloaded.augMap : new Map(allAugs.map((a) => [a.id, a]));
    const itemMap = preloaded ? preloaded.itemMap : getItemMap();

    const activeIds = ownedAugmentIds.filter(Boolean);
    const ownedSlots = activeIds
      .map((id) => augMap.get(id))
      .filter((a): a is Augment => Boolean(a));
    let nextBound = boundToLiveSession;

    if (shouldPersist) {
      if (activeIds.length === 0 && selectedEnemyComps.length === 0) {
        const curr = getLiveSession();
        if (curr && curr.championId === champ.id) {
          clearLiveSession();
        }
        nextBound = false;
      } else {
        saveLiveSession({
          championId: champ.id,
          ownedAugmentIds: activeIds,
          enemyComps: selectedEnemyComps,
        });
        nextBound = true;
      }
    }

    const liveResult = computeLiveCompanion(
      champ,
      activeIds,
      selectedEnemyComps,
      allAugs,
      itemMap,
      getActiveCombos()
    );

    const liveCoreItems: ResolvedItem[] = liveResult.morphedBuild.coreItemIds
      .map((id) => (itemMap[id] ? { ...itemMap[id], iconUrl: getItemIconUrl(id) } : null))
      .filter((x): x is ResolvedItem => Boolean(x));

    return {
      boundToLiveSession: nextBound,
      ownedAugmentSlots: ownedSlots,
      liveResult,
      liveCoreItems,
    };
  },

  loadChampion(initState?: ChampionLoadInitState) {
    const targetChampionId = initState ? initState.championId : this.data.championId;
    const ownedAugmentIds = initState ? initState.ownedAugmentIds : this.data.ownedAugmentIds;
    const selectedEnemyComps = initState
      ? initState.selectedEnemyComps
      : this.data.selectedEnemyComps;
    const boundToLiveSession = initState
      ? initState.boundToLiveSession
      : this.data.boundToLiveSession;

    const champ = getChampionById(targetChampionId);
    if (!champ) {
      if (initState) {
        this.setData({
          championId: initState.championId,
          viewMode: initState.viewMode,
          boundToLiveSession: initState.boundToLiveSession,
          ownedAugmentIds: initState.ownedAugmentIds,
          selectedEnemyComps: initState.selectedEnemyComps,
          enemyCompViews: buildEnemyCompViews(initState.selectedEnemyComps),
        });
      }
      wx.showToast({ title: '未找到该英雄数据', icon: 'none' });
      return;
    }

    recordRecentChampion(champ.id);
    wx.setNavigationBarTitle({ title: `${champ.title} · ${champ.name}` });

    const allAugs = getAllAugments();
    const augMap = new Map(allAugs.map((a) => [a.id, a]));
    const itemMap = getItemMap();

    const getWrTone = (wr?: number): 'high' | 'mid' | 'low' | 'none' => {
      if (typeof wr !== 'number' || wr <= 0) return 'none';
      if (wr >= 52) return 'high';
      if (wr >= 48) return 'mid';
      return 'low';
    };

    const mapRecs = (list: Champion['recommendedAugments']['prismatic']): ResolvedAugRec[] =>
      list
        .map((r) => {
          const aug = augMap.get(r.augmentId);
          if (!aug) return null;
          const hasWr = typeof r.winRate === 'number' && r.winRate > 0;
          return {
            augmentId: aug.id,
            augment: aug,
            priority: r.priority,
            reason: r.reason,
            winRateText: hasWr ? `${r.winRate}%` : '',
            winRateTone: getWrTone(r.winRate),
          };
        })
        .filter((x): x is ResolvedAugRec => Boolean(x));

    const resolveItem = (id: string): ResolvedItem | null => {
      const info = itemMap[id];
      return info ? { ...info, iconUrl: getItemIconUrl(id) } : null;
    };

    const resolvedBuilds: ResolvedBuild[] = champ.builds.map((b) => {
      const hasWr = typeof b.winRate === 'number' && b.winRate > 0;
      const hasGames = typeof b.games === 'number' && b.games > 0;
      return {
        id: b.id,
        name: b.name,
        styleTag: b.styleTag,
        summary: b.summary,
        winRateText: hasWr ? `${b.winRate}%` : '',
        winRateTone: getWrTone(b.winRate),
        gamesText: hasGames ? `${b.games}局` : '',
        boots: resolveItem(b.bootsId),
        coreItems: b.coreItemIds.map(resolveItem).filter((x): x is ResolvedItem => Boolean(x)),
        situationalItems: b.situationalItemIds
          .map(resolveItem)
          .filter((x): x is ResolvedItem => Boolean(x)),
        counterText: b.counterEnemyComps.map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
        avoidText: b.avoidEnemyComps.map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
        allyText: b.allySynergy.join('；'),
        provenance: b.provenance,
      };
    });

    const heroComboIdSet = new Set(champ.comboIds || []);
    const activeCombos = getActiveCombos();
    const rawHeroCombos = activeCombos.filter(
      (cb) => heroComboIdSet.has(cb.id) || (cb.championIds || []).includes(champ.id)
    );
    const comboNameCounts = new Map<string, number>();
    for (const cb of activeCombos) {
      comboNameCounts.set(cb.name, (comboNameCounts.get(cb.name) || 0) + 1);
    }
    const heroCombos: HeroComboView[] = rawHeroCombos.map((cb) => {
      const coreAugments = cb.coreAugmentIds
        .map((id) => augMap.get(id))
        .filter((a): a is Augment => Boolean(a));
      const bonusAugments = (cb.bonusAugmentIds || [])
        .map((id) => augMap.get(id))
        .filter((a): a is Augment => Boolean(a));
      return {
        id: cb.id,
        name: cb.name,
        coreDistinctionText:
          (comboNameCounts.get(cb.name) || 0) > 1
            ? coreAugments.map((a) => a.name).join(' + ')
            : '',
        subtitle: cb.subtitle,
        styleTag: cb.styleTag,
        difficulty: cb.difficulty || '中等',
        coreAugments,
        bonusAugments,
        coreItems: (cb.coreItemIds || []).map(resolveItem).filter((x): x is ResolvedItem => Boolean(x)),
        situationalItems: (cb.situationalItemIds || [])
          .map(resolveItem)
          .filter((x): x is ResolvedItem => Boolean(x)),
        anvilPriorities: cb.anvilPriorities || [],
        gameplay: cb.gameplay || [],
        counters: cb.counters || '',
        counterText: cb.counterEnemyComps.map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
        avoidText: (cb.avoidEnemyComps || []).map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
        allyText: (cb.allySynergy || []).join('；'),
        provenance: cb.provenance,
      };
    });

    const resolveMatchups = (
      list?: Array<{ championId: string; winRate: number }>
    ): MatchupHeroView[] =>
      (list || [])
        .map((m) => {
          const target = getChampionById(m.championId);
          if (!target) return null;
          return {
            id: target.id,
            title: target.title,
            avatarUrl: getChampionAvatarUrl(target.ddragonKey),
            winRateText: `${m.winRate}%`,
          };
        })
        .filter((x): x is MatchupHeroView => Boolean(x));

    const bestMatchups = resolveMatchups(champ.matchups?.bestMatchups);
    const worstMatchups = resolveMatchups(champ.matchups?.worstMatchups);
    const bestTeammates = resolveMatchups(champ.matchups?.bestTeammates);
    const hasMatchups =
      bestMatchups.length > 0 || worstMatchups.length > 0 || bestTeammates.length > 0;

    const livePatch = this.buildLiveStatePatch(
      champ,
      ownedAugmentIds,
      selectedEnemyComps,
      boundToLiveSession,
      false,
      { allAugs, augMap, itemMap }
    );

    const hasCombos = heroCombos.length > 0;
    const resolvedViewMode: DetailViewMode = initState
      ? initState.explicitMode
        ? initState.viewMode === 'combos' && !hasCombos
          ? 'global'
          : initState.viewMode
        : hasCombos
        ? 'combos'
        : 'global'
      : this.data.viewMode === 'combos' && !hasCombos
      ? 'global'
      : this.data.viewMode;

    this.setData({
      ...(initState
        ? {
            championId: initState.championId,
            viewMode: resolvedViewMode,
            ownedAugmentIds,
            selectedEnemyComps,
            enemyCompViews: buildEnemyCompViews(selectedEnemyComps),
          }
        : resolvedViewMode !== this.data.viewMode
        ? { viewMode: resolvedViewMode }
        : {}),
      champion: champ,
      avatarUrl: getChampionAvatarUrl(champ.ddragonKey),
      splashUrl: getChampionSplashUrl(champ.ddragonKey),
      roleText: champ.roles.map((r) => safeEnumLabel(ROLE_LABELS, r)).join(' / '),
      winRateText:
        typeof champ.winRate === 'number' && champ.winRate > 0 ? `${champ.winRate}%` : '暂无统计',
      favored: isFavorite(champ.id),
      prismaticRecs: mapRecs(champ.recommendedAugments.prismatic),
      goldRecs: mapRecs(champ.recommendedAugments.gold),
      silverRecs: mapRecs(champ.recommendedAugments.silver),
      resolvedBuilds,
      heroCombos,
      bestMatchups,
      worstMatchups,
      bestTeammates,
      hasMatchups,
      ...livePatch,
    });
  },

  onTapRelatedChampion(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    if (!id || id === this.data.championId) return;
    triggerTapHaptic('light');
    const url = `/pages/champion-detail/index?id=${id}`;
    const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
    if (pages.length >= 9) {
      wx.redirectTo({ url });
      return;
    }
    wx.navigateTo({
      url,
      fail: () => {
        wx.redirectTo({ url });
      },
    });
  },

  recomputeLive(shouldPersist = false) {
    const champ = this.data.champion;
    if (!champ) return;
    const livePatch = this.buildLiveStatePatch(
      champ,
      this.data.ownedAugmentIds,
      this.data.selectedEnemyComps,
      this.data.boundToLiveSession,
      shouldPersist
    );
    this.setData(livePatch);
  },

  refreshAugPickerList() {
    const list = rankAugmentsForPicker({
      allAugments: getAllAugments(),
      query: this.data.augSearchQuery,
      tierFilter: this.data.augTierFilter,
      champion: this.data.champion,
      ownedIds: this.data.ownedAugmentIds,
      currentSlotId:
        this.data.pickingSlotIndex >= 0
          ? this.data.ownedAugmentIds[this.data.pickingSlotIndex] || ''
          : '',
    });
    this.setData({ augPickerList: list });
  },

  onSwitchMode(e: WechatMiniprogram.TouchEvent<{ mode: DetailViewMode }>) {
    const nextMode = e.currentTarget.dataset.mode;
    if (!nextMode || nextMode === this.data.viewMode) return;
    if (nextMode === 'combos' && this.data.heroCombos.length === 0) return;
    triggerTapHaptic('light');
    this.setData({ viewMode: nextMode });
  },

  async onToggleFav() {
    if (!this.data.champion) return;
    triggerTapHaptic('medium');
    const favored = await toggleFavorite(this.data.champion.id);
    this.setData({ favored });
    wx.showToast({ title: favored ? '已加入常用收藏' : '已取消收藏', icon: 'none' });
  },

  onTapItem(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    const item = getItemMap()[id];
    if (!item) return;
    triggerTapHaptic('light');
    this.setData({ previewItem: item, showItemSheet: true });
  },

  onCloseItemSheet() {
    this.setData({ showItemSheet: false });
  },

  onQuickAddRecToLive(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const augId = e.currentTarget.dataset.id;
    const nextIds = [...this.data.ownedAugmentIds];
    if (nextIds.includes(augId)) {
      if (this.data.viewMode !== 'live') {
        this.setData({ viewMode: 'live' });
      }
      wx.showToast({ title: '该海克斯已在本局列表中', icon: 'none' });
      return;
    }
    nextIds.push(augId);
    triggerTapHaptic('medium');
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          nextIds,
          this.data.selectedEnemyComps,
          this.data.boundToLiveSession,
          true
        )
      : {};
    this.setData({
      ownedAugmentIds: nextIds,
      viewMode: 'live',
      augScrollTarget: 'aug-add-btn',
      ...livePatch,
    });
    wx.showToast({ title: '已记入本局实时变阵', icon: 'none' });
  },

  onApplyComboToLive(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const comboId = e.currentTarget.dataset.id;
    const combo = getActiveCombos().find((c) => c.id === comboId);
    const champ = this.data.champion;
    if (!combo || !champ) return;
    triggerTapHaptic('medium');
    const nextEnemies =
      this.data.selectedEnemyComps.length > 0
        ? this.data.selectedEnemyComps
        : combo.counterEnemyComps.slice(0, 2);
    saveLiveSession({
      championId: champ.id,
      ownedAugmentIds: this.data.ownedAugmentIds.filter(Boolean),
      enemyComps: nextEnemies,
    });
    const livePatch = this.buildLiveStatePatch(
      champ,
      this.data.ownedAugmentIds,
      nextEnemies,
      true,
      false
    );
    this.setData({
      viewMode: 'live',
      selectedEnemyComps: nextEnemies,
      enemyCompViews: buildEnemyCompViews(nextEnemies),
      ...livePatch,
    });
    const allAugs = getAllAugments();
    const augMap = new Map(allAugs.map((a) => [a.id, a]));
    const coreLabel = combo.coreAugmentIds
      .map((id) => augMap.get(id)?.name)
      .filter(Boolean)
      .join(' + ');
    const displayLabel = coreLabel ? `${combo.name}（${coreLabel}）` : combo.name;
    wx.showToast({ title: `已按「${displayLabel}」切入实时对局`, icon: 'none' });
  },

  onResetOwnedAugments() {
    triggerTapHaptic('medium');
    const emptyOwned: string[] = [];
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          emptyOwned,
          this.data.selectedEnemyComps,
          this.data.boundToLiveSession,
          true
        )
      : { boundToLiveSession: false };
    this.setData({
      ownedAugmentIds: emptyOwned,
      ...livePatch,
    });
    wx.showToast({ title: '已重置本局已选海克斯', icon: 'none' });
  },

  onResetEnemyComps() {
    triggerTapHaptic('medium');
    const emptyEnemies: EnemyCompTag[] = [];
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          this.data.ownedAugmentIds,
          emptyEnemies,
          this.data.boundToLiveSession,
          true
        )
      : { boundToLiveSession: false };
    this.setData({
      selectedEnemyComps: emptyEnemies,
      enemyCompViews: buildEnemyCompViews(emptyEnemies),
      ...livePatch,
    });
    wx.showToast({ title: '已重置敌方阵容', icon: 'none' });
  },

  onResetLiveMatch() {
    triggerTapHaptic('medium');
    clearLiveSession();
    const emptyOwned: string[] = [];
    const emptyEnemies: EnemyCompTag[] = [];
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(champ, emptyOwned, emptyEnemies, false, false)
      : { boundToLiveSession: false };
    this.setData({
      ownedAugmentIds: emptyOwned,
      selectedEnemyComps: emptyEnemies,
      enemyCompViews: buildEnemyCompViews(emptyEnemies),
      ...livePatch,
    });
    wx.showToast({ title: '已重置本局海克斯与敌方体系', icon: 'none' });
  },

  onCopyLiveBuild() {
    const champ = this.data.champion;
    if (!champ || !this.data.liveResult) return;
    triggerTapHaptic('light');
    const ownedNames = this.data.ownedAugmentSlots
      .filter((a): a is Augment => Boolean(a))
      .map((a) => a.name);
    const itemNames = this.data.liveCoreItems.map((i) => i.name);
    const anvilTop = this.data.liveResult.anvilPriorities
      .slice(0, 3)
      .map((a) => `${a.tier}${a.label}`);
    const text = [
      `【海斗实时配装】${champ.title}（${champ.tier}）`,
      `已选海克斯：${ownedNames.length > 0 ? ownedNames.join(' + ') : '待录入'}`,
      `推荐出装：${itemNames.join(' → ')}`,
      `后期锻体：${anvilTop.join(' > ')}`,
    ].join('\n');
    copyTextWithToast(text, '已复制本局配装与锻体备忘');
  },

  onOpenAddAugPicker() {
    triggerTapHaptic('light');
    this.setData(
      {
        showAugPicker: true,
        pickingSlotIndex: -1,
        augSearchQuery: '',
        augTierFilter: 'all',
      },
      () => this.refreshAugPickerList()
    );
  },

  onOpenSlotPicker(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    if (this.data.draggingAug || Date.now() - ((this as any)._lastDragEndTs || 0) < 260) {
      return;
    }
    const index = Number(e.currentTarget.dataset.index);
    triggerTapHaptic('light');
    this.setData(
      {
        showAugPicker: true,
        pickingSlotIndex: index,
        augSearchQuery: '',
        augTierFilter: 'all',
      },
      () => this.refreshAugPickerList()
    );
  },

  onAugLongPress(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    const index = Number(e.currentTarget.dataset.index);
    if (index < 0 || index >= this.data.ownedAugmentIds.length) return;
    const touch = e.touches?.[0] || e.changedTouches?.[0];
    const wxAny = wx as any;
    const winW =
      (wxAny.getWindowInfo && wxAny.getWindowInfo()?.windowWidth) ||
      (wxAny.getSystemInfoSync && wxAny.getSystemInfoSync()?.windowWidth) ||
      375;
    (this as any)._dragStartX = touch ? touch.clientX : 0;
    (this as any)._dragStepPx = Math.max(76, Math.round((winW * 214) / 750));
    triggerTapHaptic('medium');
    this.setData({
      draggingAug: true,
      dragIndex: index,
      dragOffsetX: 0,
    });
  },

  onAugTouchMove(e: WechatMiniprogram.TouchEvent) {
    if (!this.data.draggingAug) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    const stepPx = (this as any)._dragStepPx || 105;
    let dx = touch.clientX - ((this as any)._dragStartX || 0);
    let idx = this.data.dragIndex;
    const ids = [...this.data.ownedAugmentIds];
    const slots = [...this.data.ownedAugmentSlots];
    let swapped = false;

    while (dx > stepPx * 0.55 && idx < ids.length - 1) {
      [ids[idx], ids[idx + 1]] = [ids[idx + 1], ids[idx]];
      [slots[idx], slots[idx + 1]] = [slots[idx + 1], slots[idx]];
      idx += 1;
      (this as any)._dragStartX = ((this as any)._dragStartX || 0) + stepPx;
      dx -= stepPx;
      swapped = true;
    }
    while (dx < -stepPx * 0.55 && idx > 0) {
      [ids[idx], ids[idx - 1]] = [ids[idx - 1], ids[idx]];
      [slots[idx], slots[idx - 1]] = [slots[idx - 1], slots[idx]];
      idx -= 1;
      (this as any)._dragStartX = ((this as any)._dragStartX || 0) - stepPx;
      dx += stepPx;
      swapped = true;
    }

    if (swapped) {
      triggerTapHaptic('light');
      this.setData({
        ownedAugmentIds: ids,
        ownedAugmentSlots: slots,
        dragIndex: idx,
        dragOffsetX: Math.round(dx),
      });
    } else {
      this.setData({ dragOffsetX: Math.round(dx) });
    }
  },

  onAugTouchEnd() {
    if (!this.data.draggingAug) return;
    (this as any)._lastDragEndTs = Date.now();
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          this.data.ownedAugmentIds,
          this.data.selectedEnemyComps,
          this.data.boundToLiveSession,
          true
        )
      : {};
    this.setData({
      draggingAug: false,
      dragIndex: -1,
      dragOffsetX: 0,
      ...livePatch,
    });
  },

  onCloseAugPicker() {
    this.setData({ showAugPicker: false });
  },

  onAugSearchInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ augSearchQuery: e.detail.value }, () => this.refreshAugPickerList());
  },

  onSelectAugTierFilter(e: WechatMiniprogram.TouchEvent<{ tier: 'all' | AugmentTier }>) {
    triggerTapHaptic('light');
    this.setData({ augTierFilter: e.currentTarget.dataset.tier }, () => this.refreshAugPickerList());
  },

  onPickAugmentForSlot(e: WechatMiniprogram.TouchEvent<{ id: string; occupied?: boolean }>) {
    const augId = e.currentTarget.dataset.id;
    if (e.currentTarget.dataset.occupied) {
      wx.showToast({ title: '该海克斯已在本局其他槽位中', icon: 'none' });
      return;
    }
    triggerTapHaptic('medium');
    const nextIds = [...this.data.ownedAugmentIds];
    const isAppend = this.data.pickingSlotIndex < 0 || this.data.pickingSlotIndex >= nextIds.length;
    if (isAppend) {
      if (!nextIds.includes(augId)) {
        nextIds.push(augId);
      }
    } else {
      nextIds[this.data.pickingSlotIndex] = augId;
    }
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          nextIds,
          this.data.selectedEnemyComps,
          this.data.boundToLiveSession,
          true
        )
      : {};
    this.setData({
      ownedAugmentIds: nextIds,
      showAugPicker: false,
      ...(isAppend ? { augScrollTarget: 'aug-add-btn' } : {}),
      ...livePatch,
    });
  },

  onClearSlot(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    triggerTapHaptic('light');
    const index = Number(e.currentTarget.dataset.index);
    const nextIds = [...this.data.ownedAugmentIds];
    if (index >= 0 && index < nextIds.length) {
      nextIds.splice(index, 1);
    }
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          nextIds,
          this.data.selectedEnemyComps,
          this.data.boundToLiveSession,
          true
        )
      : {};
    this.setData({ ownedAugmentIds: nextIds, ...livePatch });
  },

  onToggleEnemyComp(e: WechatMiniprogram.TouchEvent<{ tag: EnemyCompTag }>) {
    triggerTapHaptic('light');
    const tag = e.currentTarget.dataset.tag;
    const list = [...this.data.selectedEnemyComps];
    const idx = list.indexOf(tag);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(tag);
    const champ = this.data.champion;
    const livePatch = champ
      ? this.buildLiveStatePatch(
          champ,
          this.data.ownedAugmentIds,
          list,
          this.data.boundToLiveSession,
          true
        )
      : {};
    this.setData({
      selectedEnemyComps: list,
      enemyCompViews: buildEnemyCompViews(list),
      ...livePatch,
    });
  },

  onBuildRemoved() {
    this.loadChampion();
  },

  onGoDecisionWithChampion() {
    if (!this.data.champion) return;
    triggerTapHaptic('light');
    const url = `/pages/augment-decision/index?championId=${this.data.champion.id}`;
    wx.navigateTo({
      url,
      fail: () => {
        wx.redirectTo({ url });
      },
    });
  },

  onGoGenerateReport() {
    if (!this.data.champion) return;
    triggerTapHaptic('light');
    const activeIds = this.data.ownedAugmentIds.filter(Boolean).join(',');
    const itemIds = this.data.liveCoreItems.map((i) => i.id).join(',');
    wx.navigateTo({
      url: `/pages/match-add/index?championId=${this.data.champion.id}&augmentIds=${activeIds}&itemIds=${itemIds}`,
    });
  },

  noop() {},

  onShareAppMessage() {
    const champ = this.data.champion;
    return {
      title: champ
        ? `【海斗攻略】${champ.title} ${champ.tier} 海克斯出装与锻体推荐`
        : '海斗系统',
      path: `/pages/champion-detail/index?id=${this.data.championId}&mode=${this.data.viewMode}`,
    };
  },
});
