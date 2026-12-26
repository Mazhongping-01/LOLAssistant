import { getChampionAvatarUrl, getItemIconUrl } from '../../config/env';
import {
  getActiveChampions,
  getActiveCombos,
  getAllAugments,
  getItemMap,
  getMetaBundleSync,
} from '../../services/dataService';
import { evaluateComboLiveMatch } from '../../services/engine';
import { safeEnumLabel } from '../../services/schemaMigration';
import { searchCombos } from '../../services/search';
import { getLiveSession, saveLiveSession, submitUserCombo } from '../../services/userService';
import { AUGMENT_TIER_LABELS, ENEMY_COMP_LABELS } from '../../types/index';
import type {
  Augment,
  ComboBuild,
  EnemyCompTag,
  ItemInfo,
} from '../../types/index';
import { triggerTapHaptic } from '../../utils/haptics';
import { syncCustomTabBar } from '../../utils/tabBar';

interface ResolvedCombo extends ComboBuild {
  coreAugments: Augment[];
  bonusAugments: Augment[];
  coreDistinctionText: string;
  resolvedChampions: Array<{ id: string; title: string; avatarUrl: string }>;
  resolvedItems: Array<ItemInfo & { iconUrl: string }>;
  resolvedSituationalItems: Array<ItemInfo & { iconUrl: string }>;
  counterText: string;
  avoidText: string;
  allyText: string;
  liveProgressText: string;
  isFullCoreReady: boolean;
  matchScore: number;
  primaryChampionId: string;
}

const ENEMY_FILTERS: Array<{ key: 'all' | EnemyCompTag; label: string }> = [
  { key: 'all', label: '全部敌方体系' },
  { key: 'tanks', label: '🎯 打多坦克' },
  { key: 'squishy', label: '💥 打多脆皮' },
  { key: 'fighters', label: '⚔️ 打多战士' },
  { key: 'immobile', label: '🐢 打无位移' },
  { key: 'healing', label: '🩸 打强回复' },
  { key: 'assassins', label: '🗡️ 打多刺客' },
];

Page({
  data: {
    comboQuery: '',
    onlyMatchLive: false,
    hasLiveSession: false,
    liveHeroTitle: '',
    activeEnemyFilter: 'all' as 'all' | EnemyCompTag,
    enemyFilters: ENEMY_FILTERS,
    combos: [] as ResolvedCombo[],
    tierLabels: AUGMENT_TIER_LABELS,

    // 装备详情速览浮层
    showItemSheet: false,
    previewItem: null as ItemInfo | null,

    // 用户一键投喂弹窗
    showSubmitModal: false,
    submitChampionHint: '',
    submitSourceUrl: '',
    submitRawText: '',
    submitting: false,
  },

  onLoad() {
    this.refreshCombos();
  },

  onShow() {
    this.syncTabBar();
    this.refreshCombos();
  },

  syncTabBar() {
    syncCustomTabBar(this, 2, Boolean(this.data.showItemSheet || this.data.showSubmitModal));
  },

  refreshCombos(force = false) {
    const bundle = getMetaBundleSync();
    const allAugs = getAllAugments();
    const allChamps = getActiveChampions();
    const activeCombos = getActiveCombos();
    const session = getLiveSession();
    const champMap = new Map(allChamps.map((c) => [c.id, c]));

    const liveChamp = session?.championId ? champMap.get(session.championId) : undefined;
    const hasLiveSession = Boolean(
      session && (liveChamp || (session.ownedAugmentIds && session.ownedAugmentIds.length > 0))
    );
    const effectiveOnlyMatchLive = hasLiveSession ? this.data.onlyMatchLive : false;

    const nextSig = JSON.stringify([
      bundle.patchVersion,
      bundle.updatedAt,
      allChamps.length,
      allAugs.length,
      activeCombos.map(
        (c) =>
          `${c.id}:${c.provenance?.updatedAt || ''}:${c.provenance?.verifiedAt || ''}:${
            c.provenance?.freshness || ''
          }:${(c.coreItemIds || []).join(',')}:${(c.situationalItemIds || []).join(',')}:${
            (c.provenance?.sources || []).length
          }`
      ),
      session,
      this.data.comboQuery,
      this.data.activeEnemyFilter,
      effectiveOnlyMatchLive,
    ]);

    if (!force && (this as any)._lastRenderSig === nextSig) {
      return;
    }
    (this as any)._lastRenderSig = nextSig;

    const augMap = new Map(allAugs.map((a) => [a.id, a]));
    const itemMap = getItemMap();
    const nameCounts = new Map<string, number>();
    for (const c of activeCombos) {
      nameCounts.set(c.name, (nameCounts.get(c.name) || 0) + 1);
    }

    let list = searchCombos(activeCombos, this.data.comboQuery, champMap, augMap);
    if (this.data.activeEnemyFilter !== 'all') {
      const target = this.data.activeEnemyFilter;
      list = list.filter((c) => c.counterEnemyComps.includes(target));
    }

    let combos: ResolvedCombo[] = list.map((c) => {
      const resolvedChampions = c.championIds
        .map((id) => {
          const ch = champMap.get(id);
          return ch ? { id: ch.id, title: ch.title, avatarUrl: getChampionAvatarUrl(ch.ddragonKey) } : null;
        })
        .filter((x): x is { id: string; title: string; avatarUrl: string } => Boolean(x));

      const matchInfo = evaluateComboLiveMatch(c, session, augMap);
      const preferredChampId =
        session?.championId && c.championIds.includes(session.championId)
          ? session.championId
          : resolvedChampions[0]?.id || c.championIds[0] || '';
      const coreAugments = c.coreAugmentIds
        .map((id) => augMap.get(id))
        .filter((a): a is Augment => Boolean(a));
      const bonusAugments = (c.bonusAugmentIds || [])
        .map((id) => augMap.get(id))
        .filter((a): a is Augment => Boolean(a));
      const coreDistinctionText =
        (nameCounts.get(c.name) || 0) > 1 ? coreAugments.map((a) => a.name).join(' + ') : '';

      return {
        ...c,
        coreAugments,
        bonusAugments,
        coreDistinctionText,
        resolvedChampions,
        resolvedItems: c.coreItemIds
          .map((id) => (itemMap[id] ? { ...itemMap[id], iconUrl: getItemIconUrl(id) } : null))
          .filter((x): x is ItemInfo & { iconUrl: string } => Boolean(x)),
        resolvedSituationalItems: (c.situationalItemIds || [])
          .map((id) => (itemMap[id] ? { ...itemMap[id], iconUrl: getItemIconUrl(id) } : null))
          .filter((x): x is ItemInfo & { iconUrl: string } => Boolean(x)),
        counterText: c.counterEnemyComps.map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
        avoidText: c.avoidEnemyComps.map((k) => safeEnumLabel(ENEMY_COMP_LABELS, k)).join(' · '),
        allyText: c.allySynergy.join('；'),
        liveProgressText: matchInfo.progressText,
        isFullCoreReady:
          matchInfo.totalCoreCount > 0 && matchInfo.ownedCoreCount === matchInfo.totalCoreCount,
        matchScore: matchInfo.matchScore,
        primaryChampionId: preferredChampId,
      };
    });

    if (this.data.onlyMatchLive && hasLiveSession) {
      combos = combos.filter((c) => c.matchScore > 0);
      combos.sort((a, b) => b.matchScore - a.matchScore);
    }

    this.setData({
      combos,
      hasLiveSession,
      liveHeroTitle: liveChamp ? liveChamp.title : '',
      onlyMatchLive: hasLiveSession ? this.data.onlyMatchLive : false,
    });
  },

  onComboQueryInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ comboQuery: e.detail.value }, () => this.refreshCombos());
  },

  onClearComboQuery() {
    this.setData({ comboQuery: '' }, () => this.refreshCombos());
  },

  onToggleMatchLive() {
    if (!this.data.hasLiveSession) {
      wx.showToast({ title: '请先进入任意英雄实时对局或录入已拿海克斯', icon: 'none' });
      return;
    }
    triggerTapHaptic('light');
    this.setData({ onlyMatchLive: !this.data.onlyMatchLive }, () => this.refreshCombos());
  },

  onSelectEnemyFilter(e: WechatMiniprogram.TouchEvent<{ key: 'all' | EnemyCompTag }>) {
    triggerTapHaptic('light');
    this.setData({ activeEnemyFilter: e.currentTarget.dataset.key }, () => this.refreshCombos());
  },

  onTapChampion(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    triggerTapHaptic('light');
    wx.navigateTo({
      url: `/pages/champion-detail/index?id=${e.currentTarget.dataset.id}&mode=combos`,
    });
  },

  onTapItem(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const item = getItemMap()[e.currentTarget.dataset.id];
    if (!item) return;
    triggerTapHaptic('light');
    this.setData({ previewItem: item, showItemSheet: true }, () => this.syncTabBar());
  },

  onCloseItemSheet() {
    this.setData({ showItemSheet: false }, () => this.syncTabBar());
  },

  onLoadComboIntoLive(e: WechatMiniprogram.TouchEvent<{ id: string; champ: string }>) {
    const comboId = e.currentTarget.dataset.id;
    const champId = e.currentTarget.dataset.champ;
    if (!champId) {
      wx.showToast({ title: '该流派暂无绑定英雄', icon: 'none' });
      return;
    }
    triggerTapHaptic('medium');
    const combo = getActiveCombos().find((c) => c.id === comboId);
    const prev = getLiveSession();
    const keepOwned = prev && prev.championId === champId ? prev.ownedAugmentIds : [];
    const nextEnemies =
      prev && prev.championId === champId && prev.enemyComps.length > 0
        ? prev.enemyComps
        : (combo?.counterEnemyComps || []).slice(0, 2);

    saveLiveSession({
      championId: champId,
      ownedAugmentIds: keepOwned,
      enemyComps: nextEnemies,
    });

    wx.navigateTo({
      url: `/pages/champion-detail/index?id=${champId}&mode=live`,
    });
  },

  onComboRemoved() {
    this.refreshCombos(true);
  },

  onOpenSubmitModal() {
    triggerTapHaptic('light');
    this.setData({ showSubmitModal: true }, () => this.syncTabBar());
  },

  onCloseSubmitModal() {
    this.setData({ showSubmitModal: false }, () => this.syncTabBar());
  },

  onInputChampionHint(e: WechatMiniprogram.InputEvent) {
    this.setData({ submitChampionHint: e.detail.value });
  },

  onInputSourceUrl(e: WechatMiniprogram.InputEvent) {
    this.setData({ submitSourceUrl: e.detail.value });
  },

  onInputRawText(e: WechatMiniprogram.InputEvent) {
    this.setData({ submitRawText: e.detail.value });
  },

  async onConfirmSubmit() {
    const { submitRawText, submitSourceUrl, submitChampionHint } = this.data;
    if (!submitRawText.trim()) {
      wx.showToast({ title: '请粘贴或简述套路玩法', icon: 'none' });
      return;
    }

    triggerTapHaptic('medium');
    this.setData({ submitting: true });
    const res = await submitUserCombo({
      rawText: submitRawText.trim(),
      sourceUrl: submitSourceUrl.trim(),
      championHint: submitChampionHint.trim(),
    });
    this.setData(
      {
        submitting: false,
        showSubmitModal: false,
        submitChampionHint: '',
        submitSourceUrl: '',
        submitRawText: '',
      },
      () => this.syncTabBar()
    );

    wx.showToast({
      title: res.message,
      icon: res.ok ? 'success' : 'none',
      duration: 2400,
    });
  },

  noop() {},

  onShareAppMessage() {
    return {
      title: 'LOL 海克斯大乱斗黑科技流派库（按敌方阵容与已拿海克斯反查套路）',
      path: '/pages/combos/index',
    };
  },
});
