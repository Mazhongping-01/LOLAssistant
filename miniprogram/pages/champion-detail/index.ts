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
  Augment,
  AugmentTier,
  Champion,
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

interface HeroComboView {
  id: string;
  name: string;
  subtitle: string;
  styleTag: string;
  coreAugments: Augment[];
  counterText: string;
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
  viewMode: 'global' | 'live';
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

    // 双模式：global（全局推荐） | live（实时对局）
    viewMode: 'global' as 'global' | 'live',

    // 全局推荐视图数据
    prismaticRecs: [] as ResolvedAugRec[],
    goldRecs: [] as ResolvedAugRec[],
    silverRecs: [] as ResolvedAugRec[],
    resolvedBuilds: [] as ResolvedBuild[],
    heroCombos: [] as HeroComboView[],

    // 实时对局模式状态
    boundToLiveSession: false,
    ownedAugmentIds: ['', '', '', ''] as string[],
    ownedAugmentSlots: [null, null, null, null] as Array<Augment | null>,
    enemyCompViews: buildEnemyCompViews([]),
    selectedEnemyComps: [] as EnemyCompTag[],
    liveResult: null as LiveCompanionResult | null,
    liveCoreItems: [] as ResolvedItem[],

    // 槽位海克斯选择弹窗（支持品阶过滤 + 契合置顶 + 已占用防呆）
    showAugPicker: false,
    pickingSlotIndex: 0,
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
    const initialMode = query.mode === 'live' ? 'live' : 'global';

    const savedSession = getLiveSession();
    const isBound = Boolean(savedSession && savedSession.championId === id);
    let ownedIds = ['', '', '', ''];
    let enemyComps: EnemyCompTag[] = [];
    if (isBound && savedSession) {
      ownedIds = [0, 1, 2, 3].map((i) => savedSession.ownedAugmentIds[i] || '');
      enemyComps = [...(savedSession.enemyComps || [])];
    }

    this.loadChampion({
      championId: id,
      viewMode: initialMode,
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
      const nextOwned = [0, 1, 2, 3].map((i) => saved.ownedAugmentIds[i] || '');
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
      const emptyOwned = ['', '', '', ''];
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

    const ownedSlots = ownedAugmentIds.map((id) => (id ? augMap.get(id) || null : null));
    const activeIds = ownedAugmentIds.filter(Boolean);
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
      itemMap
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
    const heroCombos: HeroComboView[] = getActiveCombos()
      .filter((cb) => heroComboIdSet.has(cb.id) || (cb.championIds || []).includes(champ.id))
      .map((cb) => ({
        id: cb.id,
        name: cb.name,
        subtitle: cb.subtitle,
        styleTag: cb.styleTag,
        coreAugments: cb.coreAugmentIds
          .map((id) => augMap.get(id))
          .filter((a): a is Augment => Boolean(a)),
        counterText: cb.counterEnemyComps.map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
      }));

    const livePatch = this.buildLiveStatePatch(
      champ,
      ownedAugmentIds,
      selectedEnemyComps,
      boundToLiveSession,
      false,
      { allAugs, augMap, itemMap }
    );

    this.setData({
      ...(initState
        ? {
            championId: initState.championId,
            viewMode: initState.viewMode,
            ownedAugmentIds,
            selectedEnemyComps,
            enemyCompViews: buildEnemyCompViews(selectedEnemyComps),
          }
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
      ...livePatch,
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
      currentSlotId: this.data.ownedAugmentIds[this.data.pickingSlotIndex] || '',
    });
    this.setData({ augPickerList: list });
  },

  onSwitchMode(e: WechatMiniprogram.TouchEvent<{ mode: 'global' | 'live' }>) {
    const nextMode = e.currentTarget.dataset.mode;
    if (nextMode === this.data.viewMode) return;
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
      wx.showToast({ title: '该海克斯已在本局槽位中', icon: 'none' });
      return;
    }
    const emptyIdx = nextIds.findIndex((x) => !x);
    if (emptyIdx === -1) {
      wx.showToast({ title: '4 个槽位已满，请先清理空位', icon: 'none' });
      return;
    }
    nextIds[emptyIdx] = augId;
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
    this.setData({ ownedAugmentIds: nextIds, viewMode: 'live', ...livePatch });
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
    wx.showToast({ title: `已按「${combo.name}」切入实时伴侣`, icon: 'none' });
  },

  onResetLiveMatch() {
    triggerTapHaptic('medium');
    clearLiveSession();
    const emptyOwned = ['', '', '', ''];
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

  onOpenSlotPicker(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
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
    nextIds[this.data.pickingSlotIndex] = augId;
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
      ...livePatch,
    });
  },

  onClearSlot(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    triggerTapHaptic('light');
    const index = Number(e.currentTarget.dataset.index);
    const nextIds = [...this.data.ownedAugmentIds];
    nextIds[index] = '';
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
    const app = getApp<{ selectedDecisionChampionId: string }>();
    app.globalData.selectedDecisionChampionId = this.data.champion.id;
    wx.switchTab({ url: '/pages/augments/index' });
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
        : 'LOL 海克斯大乱斗助手',
      path: `/pages/champion-detail/index?id=${this.data.championId}&mode=${this.data.viewMode}`,
    };
  },
});
