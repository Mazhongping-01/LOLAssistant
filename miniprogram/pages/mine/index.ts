import { getChampionAvatarUrl } from '../../config/env';
import { isCloudEnabled } from '../../services/cloud';
import {
  getActiveChampions,
  getAllAugments,
  getMetaBundleSync,
  preloadMetaData,
} from '../../services/dataService';
import {
  deleteMatchRecord,
  getFavoriteIds,
  getMatchRecords,
  pullUserDataFromCloud,
} from '../../services/userService';
import { getNetDislikesThreshold } from '../../services/voteService';
import type { Champion, MatchRecord } from '../../types/index';
import { triggerTapHaptic } from '../../utils/haptics';
import { syncCustomTabBar } from '../../utils/tabBar';

interface ResolvedMatch extends MatchRecord {
  champTitle: string;
  champAvatar: string;
  augmentNames: string[];
  timeText: string;
}

Page({
  data: {
    activeTab: 'favorites' as 'favorites' | 'matches',
    cloudEnabled: false,
    patchVersion: '',
    updatedAt: '',
    netDislikesThreshold: 50,

    favorites: [] as Array<Champion & { avatarUrl: string; winRateText: string }>,
    matches: [] as ResolvedMatch[],
    totalMatches: 0,
    winRateText: '--',
  },

  onLoad() {
    this.refreshAll();
  },

  async onShow() {
    syncCustomTabBar(this, 3, false);
    this.refreshAll();
    if (isCloudEnabled()) {
      await pullUserDataFromCloud();
      this.refreshAll();
    }
  },

  refreshAll(force = false) {
    const cloudEnabled = isCloudEnabled();
    const bundle = getMetaBundleSync();
    const threshold = getNetDislikesThreshold();
    const favIds = getFavoriteIds();
    const rawMatches = getMatchRecords();

    const nextSig = JSON.stringify([
      cloudEnabled,
      bundle.patchVersion,
      bundle.updatedAt,
      bundle.champions.length,
      threshold,
      favIds,
      rawMatches.map(
        (m) =>
          `${m.id}:${m.updatedAt || m.createdAt}:${m.result}:${m.kills}:${m.deaths}:${m.assists}:${m.note || ''}`
      ),
    ]);

    if (!force && (this as any)._lastRenderSig === nextSig) {
      return;
    }
    (this as any)._lastRenderSig = nextSig;

    const allChamps = getActiveChampions();
    const champMap = new Map(allChamps.map((c) => [c.id, c]));
    const augMap = new Map(getAllAugments().map((a) => [a.id, a]));

    const favorites = favIds
      .map((id) => champMap.get(id))
      .filter((c): c is Champion => Boolean(c))
      .map((c) => ({
        ...c,
        avatarUrl: getChampionAvatarUrl(c.ddragonKey),
        winRateText: typeof c.winRate === 'number' && c.winRate > 0 ? `${c.winRate}%` : '暂无统计',
      }));

    const wins = rawMatches.filter((m) => m.result === 'win').length;
    const winRateText = rawMatches.length > 0 ? `${Math.round((wins / rawMatches.length) * 100)}%` : '--';

    const matches: ResolvedMatch[] = rawMatches.map((m) => {
      const ch = champMap.get(m.championId);
      const d = new Date(m.createdAt);
      const pad = (n: number) => String(n).padStart(2, '0');
      const timeText = `${d.getMonth() + 1}-${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      return {
        ...m,
        champTitle: ch ? ch.title : m.championId,
        champAvatar: ch ? getChampionAvatarUrl(ch.ddragonKey) : '',
        augmentNames: m.augmentIds.map((id) => augMap.get(id)?.name || id),
        timeText,
      };
    });

    this.setData({
      cloudEnabled,
      patchVersion: bundle.patchVersion,
      updatedAt: bundle.updatedAt,
      netDislikesThreshold: threshold,
      favorites,
      matches,
      totalMatches: rawMatches.length,
      winRateText,
    });
  },

  onSwitchTab(e: WechatMiniprogram.TouchEvent<{ tab: 'favorites' | 'matches' }>) {
    const nextTab = e.currentTarget.dataset.tab;
    if (nextTab === this.data.activeTab) return;
    this.setData({ activeTab: nextTab });
  },

  onTapChampion(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    wx.navigateTo({ url: `/pages/champion-detail/index?id=${e.currentTarget.dataset.id}` });
  },

  onAddMatch() {
    triggerTapHaptic('light');
    wx.navigateTo({ url: '/pages/match-add/index' });
  },

  onReplayPoster(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    triggerTapHaptic('light');
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/match-add/index?replayMatchId=${id}` });
  },

  onDeleteMatch(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除对局记录',
      content: '确认删除这条海斗战绩记录吗？',
      success: async (res) => {
        if (res.confirm) {
          await deleteMatchRecord(id);
          this.refreshAll();
        }
      },
    });
  },

  async onForceSync() {
    wx.showLoading({ title: '检查更新中...' });
    await Promise.all([preloadMetaData(true), pullUserDataFromCloud()]);
    wx.hideLoading();
    this.refreshAll(true);
    wx.showToast({
      title: isCloudEnabled() ? '已同步云端最新数据与个人战绩' : '当前为本地模式（配置云环境后可跨设备同步）',
      icon: 'none',
    });
  },

  onGoAdminReview() {
    wx.navigateTo({ url: '/pages/admin-review/index' });
  },

  onShareAppMessage() {
    return {
      title: 'LOL 海克斯大乱斗极速实战与黑科技助手',
      path: '/pages/index/index',
    };
  },
});
