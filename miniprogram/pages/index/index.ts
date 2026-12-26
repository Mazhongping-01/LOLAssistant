import { getChampionAvatarUrl } from '../../config/env';
import {
  getActiveChampions,
  getActiveCombos,
  getAllAugments,
  getItemMap,
  getMetaBundleSync,
  preloadMetaData,
} from '../../services/dataService';
import { analyzeRollComparison, computeLiveCompanion } from '../../services/engine';
import { safeEnumLabel } from '../../services/schemaMigration';
import { searchChampions } from '../../services/search';
import {
  clearLiveSession,
  getLiveSession,
  getQuickAccessChampions,
} from '../../services/userService';
import { getRemovedRecords } from '../../services/voteService';
import { ROLE_LABELS } from '../../types/index';
import type { Champion, RoleType } from '../../types/index';
import { triggerTapHaptic } from '../../utils/haptics';
import { syncCustomTabBar } from '../../utils/tabBar';

interface ChampionItemView {
  id: string;
  title: string;
  name: string;
  tier: Champion['tier'];
  roles: RoleType[];
  winRate: number | null;
  funIndex: number | null;
  difficulty: Champion['difficulty'];
  aramBuff: {
    damageDealt: string;
    damageTaken: string;
  };
  avatarUrl: string;
  roleText: string;
  comboLineText: string;
  winRateText: string;
  winRateLabel: string;
  winRateTone: 'high' | 'mid' | 'low' | 'none';
  isCompareSelected: boolean;
}

interface QuickChampionView {
  id: string;
  title: string;
  avatarUrl: string;
  isFavorite: boolean;
  isCompareSelected: boolean;
}

interface LiveBannerView {
  championId: string;
  title: string;
  avatarUrl: string;
  augmentIdsParam: string;
  itemIdsParam: string;
  summaryText: string;
}

const ROLE_FILTERS: Array<{ key: 'all' | RoleType; label: string }> = [
  { key: 'all', label: '全部定位' },
  { key: 'marksman', label: '射手' },
  { key: 'mage', label: '法师' },
  { key: 'tank', label: '坦克' },
  { key: 'fighter', label: '战士' },
  { key: 'assassin', label: '刺客' },
  { key: 'support', label: '辅助' },
];

Page({
  data: {
    patchVersion: '',
    updatedAt: '',
    updatedAtShort: '',
    query: '',
    activeRole: 'all' as 'all' | RoleType,
    viewMode: 'tier' as 'tier' | 'grid',
    roleFilters: ROLE_FILTERS,
    champions: [] as ChampionItemView[],
    quickChampions: [] as QuickChampionView[],
    liveBanner: null as LiveBannerView | null,

    // 摇骰子对比模式（选 2~4 个候选英雄 + 可选添加队友阵容体检）
    compareMode: false,
    compareIds: [] as string[],
    compareList: [] as ChampionItemView[],
    allyIds: [] as string[],
    allyList: [] as ChampionItemView[],
    showAllyPicker: false,
    compareResult: {
      bestPickId: '',
      bestPickReason: '',
      teamWarnings: [] as string[],
    },
    showCompareModal: false,
  },

  onLoad() {
    this.refreshData();
  },

  onShow() {
    this.syncTabBar();
    this.refreshData();
  },

  syncTabBar() {
    syncCustomTabBar(this, 0, Boolean(this.data.showCompareModal || this.data.showAllyPicker));
  },

  async onPullDownRefresh() {
    await preloadMetaData(true);
    this.refreshData(true);
    wx.stopPullDownRefresh();
    wx.showToast({ title: '已同步最新版本数据', icon: 'none' });
  },

  refreshData(force = false) {
    const bundle = getMetaBundleSync();
    const quickRaw = getQuickAccessChampions();
    const session = getLiveSession();
    const removedSig = getRemovedRecords()
      .map((r) => r.targetId)
      .sort()
      .join(',');
    const activeCombos = getActiveCombos();
    const activeComboSig = activeCombos.map((c) => `${c.id}:${c.name}`).join('|');
    const { query, activeRole, compareMode, compareIds, allyIds } = this.data;

    const nextListSig = JSON.stringify([
      bundle.patchVersion,
      bundle.updatedAt,
      bundle.champions.length,
      activeComboSig,
      removedSig,
      query,
      activeRole,
      compareMode,
      compareIds,
    ]);

    const nextAuxSig = JSON.stringify([
      bundle.patchVersion,
      bundle.updatedAt,
      bundle.champions.length,
      activeComboSig,
      removedSig,
      compareMode,
      compareIds,
      allyIds,
      quickRaw.map((q) => `${q.championId}:${q.isFavorite ? 1 : 0}`),
      session,
    ]);

    const hasUnexpectedEmptyList =
      !query &&
      activeRole === 'all' &&
      bundle.champions.length > 0 &&
      (!Array.isArray(this.data.champions) || this.data.champions.length === 0);

    const needListUpdate =
      force || hasUnexpectedEmptyList || (this as any)._lastListSig !== nextListSig;
    const needAuxUpdate = force || (this as any)._lastAuxSig !== nextAuxSig;

    if (!needListUpdate && !needAuxUpdate) {
      return;
    }

    const all = getActiveChampions();
    const champMap = new Map(all.map((c) => [c.id, c]));

    const comboNamesByChampId = new Map<string, string[]>();
    if (needListUpdate || compareIds.length > 0 || allyIds.length > 0) {
      for (const combo of activeCombos) {
        for (const cid of combo.championIds || []) {
          const list = comboNamesByChampId.get(cid);
          if (list) {
            if (!list.includes(combo.name)) list.push(combo.name);
          } else {
            comboNamesByChampId.set(cid, [combo.name]);
          }
        }
      }
    }

    const toView = (c: Champion, selected: boolean): ChampionItemView => {
      const hasWr = typeof c.winRate === 'number' && c.winRate > 0;
      const winRateTone: ChampionItemView['winRateTone'] = !hasWr
        ? 'none'
        : c.winRate! >= 52
        ? 'high'
        : c.winRate! >= 48
        ? 'mid'
        : 'low';
      const comboNames = comboNamesByChampId.get(c.id) || [];
      return {
        id: c.id,
        title: c.title,
        name: c.name,
        tier: c.tier,
        roles: c.roles,
        winRate: c.winRate,
        funIndex: c.funIndex,
        difficulty: c.difficulty,
        aramBuff: {
          damageDealt: c.aramBuff.damageDealt,
          damageTaken: c.aramBuff.damageTaken,
        },
        avatarUrl: getChampionAvatarUrl(c.ddragonKey),
        roleText: c.roles.map((r) => safeEnumLabel(ROLE_LABELS, r)).join(' / '),
        comboLineText: comboNames.join(' · '),
        winRateText: hasWr ? `${c.winRate}%` : '--',
        winRateLabel: hasWr ? '胜率' : '暂无统计',
        winRateTone,
        isCompareSelected: selected,
      };
    };

    const patch: Record<string, any> = {};

    if (needListUpdate) {
      let filtered = searchChampions(all, query);
      if (activeRole !== 'all') {
        filtered = filtered.filter((c) => c.roles.includes(activeRole));
      }

      const tierOrder: Record<string, number> = { T0: 0, T1: 1, T2: 2, T3: 3 };
      filtered.sort((a, b) => {
        if (tierOrder[a.tier] !== tierOrder[b.tier]) {
          return tierOrder[a.tier] - tierOrder[b.tier];
        }
        return (b.winRate ?? -1) - (a.winRate ?? -1);
      });

      patch.patchVersion = bundle.patchVersion;
      patch.updatedAt = bundle.updatedAt;
      patch.updatedAtShort = String(bundle.updatedAt || '').replace(/\s*UTC\+8\s*$/i, '');
      patch.champions = filtered.map((c) => toView(c, compareIds.includes(c.id)));
    }

    if (needAuxUpdate) {
      const quickChampions: QuickChampionView[] = quickRaw
        .map((q) => {
          const ch = champMap.get(q.championId);
          if (!ch) return null;
          return {
            id: ch.id,
            title: ch.title,
            avatarUrl: getChampionAvatarUrl(ch.ddragonKey),
            isFavorite: q.isFavorite,
            isCompareSelected: compareIds.includes(ch.id),
          };
        })
        .filter((x): x is QuickChampionView => Boolean(x));

      let liveBanner: LiveBannerView | null = null;
      if (session && session.championId) {
        const allAugs = getAllAugments();
        const augMap = new Map(allAugs.map((a) => [a.id, a]));
        const liveChamp = champMap.get(session.championId);
        const activeAugIds = (session.ownedAugmentIds || []).filter(Boolean);
        const augNames = activeAugIds.map((id) => augMap.get(id)?.name).filter(Boolean);
        if (
          liveChamp &&
          (activeAugIds.length > 0 || (session.enemyComps && session.enemyComps.length > 0))
        ) {
          const liveComp = computeLiveCompanion(
            liveChamp,
            activeAugIds,
            session.enemyComps || [],
            allAugs,
            getItemMap(),
            activeCombos
          );
          liveBanner = {
            championId: liveChamp.id,
            title: liveChamp.title,
            avatarUrl: getChampionAvatarUrl(liveChamp.ddragonKey),
            augmentIdsParam: activeAugIds.join(','),
            itemIdsParam: liveComp.morphedBuild.coreItemIds.join(','),
            summaryText:
              augNames.length > 0
                ? `已选 ${augNames.length} 张：${augNames.join(' · ')}`
                : `已针对 ${session.enemyComps.length} 类敌方体系实时变阵`,
          };
        }
      }

      const compareList: ChampionItemView[] = compareIds
        .map((id) => champMap.get(id))
        .filter((c): c is Champion => Boolean(c))
        .map((c) => toView(c, true));

      const allyList: ChampionItemView[] = allyIds
        .map((id) => champMap.get(id))
        .filter((c): c is Champion => Boolean(c))
        .map((c) => toView(c, false));

      const compareResult =
        compareList.length >= 2
          ? analyzeRollComparison(compareList, allyList)
          : this.data.compareResult;

      patch.quickChampions = quickChampions;
      patch.liveBanner = liveBanner;
      patch.compareList = compareList;
      patch.allyList = allyList;
      patch.compareResult = compareResult;
    }

    if (needListUpdate) {
      (this as any)._lastListSig = nextListSig;
    }
    if (needAuxUpdate) {
      (this as any)._lastAuxSig = nextAuxSig;
    }

    this.setData(patch);
  },

  onResumeLiveMatch(e?: WechatMiniprogram.TouchEvent<{ id?: string }>) {
    const champId =
      e?.currentTarget?.dataset?.id ||
      this.data.liveBanner?.championId ||
      getLiveSession()?.championId ||
      '';
    if (!champId) return;
    triggerTapHaptic('light');
    const url = `/pages/champion-detail/index?id=${champId}&mode=live`;
    wx.navigateTo({
      url,
      fail: () => {
        wx.redirectTo({ url });
      },
    });
  },

  onSettleLiveMatch() {
    const banner = this.data.liveBanner;
    if (!banner) return;
    triggerTapHaptic('light');
    const url = `/pages/match-add/index?championId=${banner.championId}&augmentIds=${banner.augmentIdsParam}&itemIds=${banner.itemIdsParam}`;
    wx.navigateTo({
      url,
      fail: () => {
        wx.redirectTo({ url });
      },
    });
  },

  onEndLiveMatch() {
    triggerTapHaptic('medium');
    clearLiveSession();
    this.refreshData();
    wx.showToast({ title: '已结束本局实时跟踪', icon: 'none' });
  },

  onSearchInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ query: e.detail.value }, () => this.refreshData());
  },

  onClearSearch() {
    this.setData({ query: '' }, () => this.refreshData());
  },

  onSelectRole(e: WechatMiniprogram.TouchEvent<{ role: 'all' | RoleType }>) {
    triggerTapHaptic('light');
    this.setData({ activeRole: e.currentTarget.dataset.role }, () => this.refreshData());
  },

  onSwitchView(e: WechatMiniprogram.TouchEvent<{ mode: 'tier' | 'grid' }>) {
    const nextMode = e.currentTarget.dataset.mode;
    if (nextMode === this.data.viewMode) return;
    triggerTapHaptic('light');
    this.setData({ viewMode: nextMode });
  },

  onToggleCompareMode() {
    triggerTapHaptic('light');
    const next = !this.data.compareMode;
    this.setData(
      {
        compareMode: next,
        compareIds: next ? this.data.compareIds : [],
        allyIds: next ? this.data.allyIds : [],
        showCompareModal: false,
      },
      () => {
        this.syncTabBar();
        this.refreshData();
      }
    );
  },

  onTapChampion(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    triggerTapHaptic('light');
    if (this.data.compareMode) {
      const ids = [...this.data.compareIds];
      const idx = ids.indexOf(id);
      if (idx >= 0) {
        ids.splice(idx, 1);
      } else {
        if (ids.length >= 4) {
          wx.showToast({ title: '最多同时对比 4 个候选英雄', icon: 'none' });
          return;
        }
        ids.push(id);
      }
      this.setData({ compareIds: ids }, () => this.refreshData());
      return;
    }

    wx.navigateTo({
      url: `/pages/champion-detail/index?id=${id}`,
    });
  },

  onOpenCompareResult() {
    if (this.data.compareList.length < 2) {
      wx.showToast({ title: '请至少点选 2 个候选英雄', icon: 'none' });
      return;
    }
    triggerTapHaptic('medium');
    const result = analyzeRollComparison(this.data.compareList, this.data.allyList);
    this.setData(
      {
        compareResult: result,
        showCompareModal: true,
      },
      () => this.syncTabBar()
    );
  },

  onCloseCompareModal() {
    this.setData({ showCompareModal: false }, () => this.syncTabBar());
  },

  onOpenAllyPicker() {
    if (this.data.allyIds.length >= 4) {
      wx.showToast({ title: '最多添加 4 名队友', icon: 'none' });
      return;
    }
    this.setData({ showAllyPicker: true }, () => this.syncTabBar());
  },

  onCloseAllyPicker() {
    this.setData({ showAllyPicker: false }, () => this.syncTabBar());
  },

  onSelectAlly(e: WechatMiniprogram.CustomEvent<{ championId: string }>) {
    const id = e.detail.championId;
    const next = [...this.data.allyIds];
    if (!next.includes(id) && next.length < 4) {
      next.push(id);
    }
    triggerTapHaptic('light');
    this.setData({ allyIds: next, showAllyPicker: false }, () => {
      this.syncTabBar();
      this.refreshData();
    });
  },

  onRemoveAlly(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    const next = this.data.allyIds.filter((x) => x !== id);
    this.setData({ allyIds: next }, () => this.refreshData());
  },

  onJumpDetailFromCompare(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    triggerTapHaptic('medium');
    this.setData(
      { showCompareModal: false, compareMode: false, compareIds: [], allyIds: [] },
      () => this.syncTabBar()
    );
    wx.navigateTo({
      url: `/pages/champion-detail/index?id=${id}&mode=live`,
    });
  },

  onGoAugmentDecision() {
    triggerTapHaptic('light');
    wx.switchTab({ url: '/pages/augments/index' });
  },

  noop() {},

  onShareAppMessage() {
    return {
      title: `LOL 海克斯大乱斗英雄强度榜（v${this.data.patchVersion}）`,
      path: '/pages/index/index',
    };
  },
});
