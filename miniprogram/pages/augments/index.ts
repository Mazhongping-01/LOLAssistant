import { getAllAugments, getMetaBundleSync } from '../../services/dataService';
import { searchAugments } from '../../services/search';
import { AUGMENT_TIER_LABELS } from '../../types/index';
import type { Augment, AugmentTier } from '../../types/index';
import { triggerTapHaptic } from '../../utils/haptics';
import { syncCustomTabBar } from '../../utils/tabBar';

Page({
  data: {
    codexQuery: '',
    codexTier: 'all' as 'all' | AugmentTier,
    onlySpecialBonus: false,
    codexList: [] as Augment[],
    tierLabels: AUGMENT_TIER_LABELS,
  },

  onLoad() {
    this.syncCodex(true);
  },

  onShow() {
    syncCustomTabBar(this, 1, false);
    this.syncCodex(false);
  },

  buildCodexList(
    codexQuery: string,
    codexTier: 'all' | AugmentTier,
    onlySpecialBonus: boolean,
    allAugs: Augment[] = getAllAugments()
  ): Augment[] {
    let list = searchAugments(allAugs, codexQuery);
    if (codexTier !== 'all') {
      list = list.filter((a) => a.tier === codexTier);
    }
    if (onlySpecialBonus) {
      list = list.filter((a) => Boolean(a.specialBonuses && a.specialBonuses.length > 0));
    }
    const order = { prismatic: 0, gold: 1, silver: 2 };
    list.sort(
      (a, b) =>
        order[a.tier] - order[b.tier] ||
        (b.winRate ?? -1) - (a.winRate ?? -1) ||
        b.baseScore - a.baseScore
    );
    return list;
  },

  syncCodex(force = false) {
    const bundle = getMetaBundleSync();
    const allAugs = getAllAugments();
    const codexSig = `${bundle.patchVersion}|${bundle.updatedAt}|${allAugs.length}|${this.data.codexQuery}|${this.data.codexTier}|${this.data.onlySpecialBonus}`;
    if (!force && (this as any)._lastCodexSig === codexSig && this.data.codexList.length > 0) {
      return;
    }
    (this as any)._lastCodexSig = codexSig;
    this.setData({
      codexList: this.buildCodexList(
        this.data.codexQuery,
        this.data.codexTier,
        this.data.onlySpecialBonus,
        allAugs
      ),
    });
  },

  onCodexInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ codexQuery: e.detail.value }, () => this.syncCodex(true));
  },

  onClearCodexQuery() {
    this.setData({ codexQuery: '' }, () => this.syncCodex(true));
  },

  onSelectCodexTier(e: WechatMiniprogram.TouchEvent<{ tier: 'all' | AugmentTier }>) {
    triggerTapHaptic('light');
    this.setData({ codexTier: e.currentTarget.dataset.tier }, () => this.syncCodex(true));
  },

  onToggleSpecialOnly() {
    triggerTapHaptic('light');
    this.setData({ onlySpecialBonus: !this.data.onlySpecialBonus }, () => this.syncCodex(true));
  },

  onShareAppMessage() {
    return {
      title: '海斗系统 · 全量海克斯强化图鉴',
      path: '/pages/augments/index',
    };
  },
});
