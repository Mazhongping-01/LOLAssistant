import { APP_CONFIG, getChampionAvatarUrl, getItemIconUrl } from '../../config/env';
import {
  getAllAugments,
  getChampionById,
  getItemMap,
  getMetaBundleSync,
} from '../../services/dataService';
import { searchAugments } from '../../services/search';
import {
  addMatchRecord,
  clearLiveSession,
  computeFunTitle,
  getLiveSession,
  getMatchRecords,
} from '../../services/userService';
import type { Augment, Champion, ItemInfo } from '../../types/index';
import { AUGMENT_TIER_LABELS } from '../../types/index';
import { triggerTapHaptic } from '../../utils/haptics';

interface ResolvedItemView extends ItemInfo {
  iconUrl: string;
}

function resolveItemsByIds(ids: string[]): ResolvedItemView[] {
  const itemMap = getItemMap();
  return (ids || [])
    .map((id) => (itemMap[id] ? { ...itemMap[id], iconUrl: getItemIconUrl(id) } : null))
    .filter((x): x is ResolvedItemView => Boolean(x));
}

function getAllResolvedItems(query = ''): ResolvedItemView[] {
  const q = query.trim().toLowerCase();
  const all = Object.values(getItemMap()).map((it) => ({
    ...it,
    iconUrl: getItemIconUrl(it.id),
  }));
  if (!q) return all;
  return all.filter((it) =>
    `${it.name} ${it.shortTag} ${it.category || ''} ${it.note || ''}`.toLowerCase().includes(q)
  );
}

function resolveLocalImagePath(url: string): Promise<string> {
  if (!url || !/^https?:\/\//i.test(url) || !wx.getImageInfo) {
    return Promise.resolve(url);
  }
  return new Promise((resolve) => {
    wx.getImageInfo!({
      src: url,
      success: (res) => resolve(res.path || url),
      fail: () => resolve(''),
    });
  });
}

function loadCanvasImage(canvas: any, url: string, timeoutMs = 2200): Promise<any | null> {
  if (!url || !canvas?.createImage) return Promise.resolve(null);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val: any | null) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(val);
      }
    };
    const timer = setTimeout(() => finish(null), timeoutMs);

    resolveLocalImagePath(url).then((localSrc) => {
      if (!localSrc || settled) {
        finish(null);
        return;
      }
      const img = canvas.createImage();
      img.onload = () => finish(img);
      img.onerror = () => finish(null);
      img.src = localSrc;
    });
  });
}

Page({
  data: {
    replayMatchId: '',
    champion: null as (Champion & { avatarUrl: string }) | null,
    result: 'win' as 'win' | 'loss',
    kills: '14',
    deaths: '4',
    assists: '22',
    selectedAugmentIds: [] as string[],
    selectedAugments: [] as Augment[],
    itemIds: [] as string[],
    selectedItems: [] as ResolvedItemView[],
    note: '',

    showChampPicker: false,
    showAugPicker: false,
    augQuery: '',
    augList: [] as Augment[],
    showItemPicker: false,
    itemQuery: '',
    itemPickerList: [] as ResolvedItemView[],
    tierLabels: AUGMENT_TIER_LABELS,

    posterTempPath: '',
    generatingPoster: false,
  },

  onLoad(query: Record<string, string | undefined>) {
    const allAugs = getAllAugments();
    const map = new Map(allAugs.map((a) => [a.id, a]));

    if (query.replayMatchId) {
      const existing = getMatchRecords().find((m) => m.id === query.replayMatchId);
      if (existing) {
        const champ = getChampionById(existing.championId);
        const defaultItems = (champ?.builds?.[0]?.coreItemIds || []).slice(0, 5);
        const finalItemIds = (
          existing.itemIds && existing.itemIds.length > 0 ? existing.itemIds : defaultItems
        ).slice(0, 5);
        this.setData({
          replayMatchId: existing.id,
          champion: champ ? { ...champ, avatarUrl: getChampionAvatarUrl(champ.ddragonKey) } : null,
          result: existing.result,
          kills: String(existing.kills),
          deaths: String(existing.deaths),
          assists: String(existing.assists),
          selectedAugmentIds: existing.augmentIds,
          selectedAugments: existing.augmentIds
            .map((id) => map.get(id))
            .filter((a): a is Augment => Boolean(a)),
          itemIds: finalItemIds,
          selectedItems: resolveItemsByIds(finalItemIds),
          note: existing.note || '',
          augList: allAugs,
          itemPickerList: getAllResolvedItems(),
        });
        return;
      }
    }

    const champId = query.championId || 'brand';
    const champ = getChampionById(champId);
    const augIds = (query.augmentIds || '').split(',').filter(Boolean).slice(0, 4);
    const defaultBuildItems = (champ?.builds?.[0]?.coreItemIds || []).slice(0, 5);
    const itemIds = (query.itemIds || '').split(',').filter(Boolean).slice(0, 5);
    const finalItemIds = itemIds.length > 0 ? itemIds : defaultBuildItems;

    this.setData({
      champion: champ ? { ...champ, avatarUrl: getChampionAvatarUrl(champ.ddragonKey) } : null,
      selectedAugmentIds: augIds,
      selectedAugments: augIds.map((id) => map.get(id)).filter((a): a is Augment => Boolean(a)),
      itemIds: finalItemIds,
      selectedItems: resolveItemsByIds(finalItemIds),
      augList: allAugs,
      itemPickerList: getAllResolvedItems(),
    });
  },

  onReady() {
    if (this.data.replayMatchId && this.data.champion) {
      const { champion, result, kills, deaths, assists, selectedAugments, itemIds, note } = this.data;
      this.drawPoster({
        champTitle: champion.title,
        champAvatarUrl: champion.avatarUrl,
        result,
        k: Math.max(0, parseInt(kills, 10) || 0),
        d: Math.max(0, parseInt(deaths, 10) || 0),
        a: Math.max(0, parseInt(assists, 10) || 0),
        augments: selectedAugments,
        itemIds,
        note: note.trim() || '海克斯大乱斗，天胡就是这么不讲道理！',
      });
    }
  },

  onOpenChampPicker() {
    this.setData({ showChampPicker: true });
  },

  onCloseChampPicker() {
    this.setData({ showChampPicker: false });
  },

  onSelectChampion(e: WechatMiniprogram.CustomEvent<{ championId: string }>) {
    const champ = getChampionById(e.detail.championId);
    if (!champ) return;
    const nextItems = (champ.builds?.[0]?.coreItemIds || []).slice(0, 5);
    this.setData({
      champion: { ...champ, avatarUrl: getChampionAvatarUrl(champ.ddragonKey) },
      itemIds: nextItems,
      selectedItems: resolveItemsByIds(nextItems),
      showChampPicker: false,
    });
  },

  onSetResult(e: WechatMiniprogram.TouchEvent<{ res: 'win' | 'loss' }>) {
    this.setData({ result: e.currentTarget.dataset.res });
  },

  onInputField(e: WechatMiniprogram.InputEvent<{ field: string }>) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  onOpenAugPicker() {
    if (this.data.selectedAugmentIds.length >= 4) {
      wx.showToast({ title: '最多选择 4 个海克斯', icon: 'none' });
      return;
    }
    this.setData({ showAugPicker: true, augQuery: '', augList: getAllAugments() });
  },

  onCloseAugPicker() {
    this.setData({ showAugPicker: false });
  },

  onAugSearchInput(e: WechatMiniprogram.InputEvent) {
    const q = e.detail.value;
    this.setData({ augQuery: q, augList: searchAugments(getAllAugments(), q) });
  },

  onPickAugment(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    const ids = [...this.data.selectedAugmentIds];
    if (!ids.includes(id) && ids.length < 4) {
      ids.push(id);
    }
    const map = new Map(getAllAugments().map((a) => [a.id, a]));
    this.setData({
      selectedAugmentIds: ids,
      selectedAugments: ids.map((x) => map.get(x)).filter((a): a is Augment => Boolean(a)),
      showAugPicker: false,
    });
  },

  onRemoveAug(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    const ids = this.data.selectedAugmentIds.filter((x) => x !== id);
    const map = new Map(getAllAugments().map((a) => [a.id, a]));
    this.setData({
      selectedAugmentIds: ids,
      selectedAugments: ids.map((x) => map.get(x)).filter((a): a is Augment => Boolean(a)),
    });
  },

  onOpenItemPicker() {
    if (this.data.itemIds.length >= 5) {
      wx.showToast({ title: '战报海报最多展示 5 件核心装备', icon: 'none' });
      return;
    }
    triggerTapHaptic('light');
    this.setData({
      showItemPicker: true,
      itemQuery: '',
      itemPickerList: getAllResolvedItems(),
    });
  },

  onCloseItemPicker() {
    this.setData({ showItemPicker: false });
  },

  onItemSearchInput(e: WechatMiniprogram.InputEvent) {
    const q = e.detail.value;
    this.setData({
      itemQuery: q,
      itemPickerList: getAllResolvedItems(q),
    });
  },

  onPickItem(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const id = e.currentTarget.dataset.id;
    const ids = [...this.data.itemIds];
    if (!ids.includes(id) && ids.length < 5) {
      ids.push(id);
    }
    triggerTapHaptic('light');
    this.setData({
      itemIds: ids,
      selectedItems: resolveItemsByIds(ids),
      showItemPicker: false,
    });
  },

  onRemoveItem(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    triggerTapHaptic('light');
    const id = e.currentTarget.dataset.id;
    const ids = this.data.itemIds.filter((x) => x !== id);
    this.setData({
      itemIds: ids,
      selectedItems: resolveItemsByIds(ids),
    });
  },

  async onSaveAndGenerate() {
    const { champion, result, kills, deaths, assists, selectedAugmentIds, itemIds, note } = this.data;
    if (!champion) {
      wx.showToast({ title: '请先选择英雄', icon: 'none' });
      return;
    }

    const k = Math.max(0, parseInt(kills, 10) || 0);
    const d = Math.max(0, parseInt(deaths, 10) || 0);
    const a = Math.max(0, parseInt(assists, 10) || 0);

    triggerTapHaptic('medium');
    if (!this.data.replayMatchId) {
      await addMatchRecord({
        championId: champion.id,
        result,
        kills: k,
        deaths: d,
        assists: a,
        augmentIds: selectedAugmentIds,
        itemIds,
        note: note.trim(),
      });
      const activeLive = getLiveSession();
      if (activeLive && activeLive.championId === champion.id) {
        clearLiveSession();
      }
    }

    wx.showToast({
      title: this.data.replayMatchId ? '正在重绘战报海报...' : '已保存对局，正在绘制战报卡...',
      icon: 'none',
    });
    this.drawPoster({
      champTitle: champion.title,
      champAvatarUrl: champion.avatarUrl,
      result,
      k,
      d,
      a,
      augments: this.data.selectedAugments,
      itemIds,
      note: note.trim() || '海克斯大乱斗，天胡就是这么不讲道理！',
    });
  },

  drawPoster(payload: {
    champTitle: string;
    champAvatarUrl: string;
    result: 'win' | 'loss';
    k: number;
    d: number;
    a: number;
    augments: Augment[];
    itemIds: string[];
    note: string;
  }) {
    this.setData({ generatingPoster: true });
    const wxAny = wx as any;
    const query = wxAny.createSelectorQuery();
    query
      .select('#posterCanvas')
      .fields({ node: true, size: true })
      .exec(async (res: any) => {
        const canvas = res?.[0]?.node;
        if (!canvas) {
          this.setData({ generatingPoster: false });
          return;
        }
        const ctx = canvas.getContext('2d');
        const W = 640;
        const H = 960;
        canvas.width = W;
        canvas.height = H;

        // 预加载英雄头像与核心装备图标（带超时回退保护）
        const [avatarImg, ...itemImgs] = await Promise.all([
          loadCanvasImage(canvas, payload.champAvatarUrl),
          ...payload.itemIds.slice(0, 5).map((id) => loadCanvasImage(canvas, getItemIconUrl(id))),
        ]);

        // 1. 深蓝暗金海克斯背景
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, '#0B1930');
        bgGrad.addColorStop(0.5, '#070E1A');
        bgGrad.addColorStop(1, '#10223F');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = '#C8AA6E';
        ctx.lineWidth = 4;
        ctx.strokeRect(22, 22, W - 44, H - 44);

        ctx.fillStyle = '#0AC8B9';
        ctx.fillRect(22, 22, W - 44, 8);

        ctx.fillStyle = '#C8AA6E';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('LOL 海克斯大乱斗 · 天胡爽局战报', 54, 78);

        const liveBundle = getMetaBundleSync();
        const patchVer = liveBundle.patchVersion || APP_CONFIG.LOCAL_PATCH_VERSION;
        const patchTime = liveBundle.updatedAt || APP_CONFIG.LOCAL_UPDATED_AT_CST;
        ctx.fillStyle = '#6E7F96';
        ctx.font = '19px sans-serif';
        ctx.fillText(`v${patchVer} · ${patchTime}`, 54, 110);

        // 2. 英雄头像 + 名称 + 胜负
        if (avatarImg) {
          ctx.drawImage(avatarImg, 54, 138, 108, 108);
        } else {
          ctx.fillStyle = '#142542';
          ctx.fillRect(54, 138, 108, 108);
          ctx.fillStyle = '#C8AA6E';
          ctx.font = 'bold 42px sans-serif';
          ctx.fillText(payload.champTitle[0] || 'H', 88, 206);
        }
        ctx.strokeStyle = '#C8AA6E';
        ctx.lineWidth = 3;
        ctx.strokeRect(54, 138, 108, 108);

        ctx.fillStyle = '#F5E6C4';
        ctx.font = 'bold 46px sans-serif';
        ctx.fillText(payload.champTitle, 182, 190);

        ctx.fillStyle = payload.result === 'win' ? '#36F1A4' : '#FF6B81';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(payload.result === 'win' ? 'VICTORY · 胜利' : 'DEFEAT · 惜败', 182, 234);

        // 称号印章
        const { funTitle } = computeFunTitle({
          result: payload.result,
          kills: payload.k,
          deaths: payload.d,
          assists: payload.a,
          augmentIds: payload.augments.map((x) => x.id),
        });
        ctx.fillStyle = 'rgba(245, 207, 118, 0.16)';
        ctx.fillRect(380, 146, 206, 58);
        ctx.strokeStyle = '#F5CF76';
        ctx.lineWidth = 2;
        ctx.strokeRect(380, 146, 206, 58);
        ctx.fillStyle = '#F5CF76';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(funTitle, 400, 184);

        // 3. KDA 大字栏
        ctx.fillStyle = '#11203B';
        ctx.fillRect(54, 272, W - 108, 94);
        ctx.fillStyle = '#3EF0E0';
        ctx.font = 'bold 42px sans-serif';
        ctx.fillText(`${payload.k} / ${payload.d} / ${payload.a}`, 80, 334);
        ctx.fillStyle = '#8CA0BA';
        ctx.font = '22px sans-serif';
        ctx.fillText('本局 KDA', 450, 330);

        // 4. 海克斯强化组合
        ctx.fillStyle = '#C8AA6E';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('本局海克斯强化组合', 54, 412);

        const tierColor: Record<string, string> = {
          prismatic: '#E07BFF',
          gold: '#F5CF76',
          silver: '#C8D6E5',
        };
        payload.augments.forEach((aug, idx) => {
          const y = 434 + idx * 58;
          ctx.fillStyle = '#10203B';
          ctx.fillRect(54, y, W - 108, 46);
          ctx.strokeStyle = tierColor[aug.tier] || '#C8AA6E';
          ctx.lineWidth = 2;
          ctx.strokeRect(54, y, W - 108, 46);

          ctx.fillStyle = tierColor[aug.tier] || '#F5E6C4';
          ctx.font = 'bold 23px sans-serif';
          ctx.fillText(`[${AUGMENT_TIER_LABELS[aug.tier]}] ${aug.name}`, 74, y + 31);
        });

        // 5. 核心装备图标条
        const itemMap = getItemMap();
        const validIds = payload.itemIds.slice(0, 5);
        if (validIds.length > 0) {
          ctx.fillStyle = '#C8AA6E';
          ctx.font = 'bold 22px sans-serif';
          ctx.fillText('本局核心出装', 54, 704);

          validIds.forEach((id, idx) => {
            const x = 54 + idx * 106;
            const y = 720;
            const img = itemImgs[idx];
            if (img) {
              ctx.drawImage(img, x, y, 72, 72);
            } else {
              ctx.fillStyle = '#142542';
              ctx.fillRect(x, y, 72, 72);
            }
            ctx.strokeStyle = '#C8AA6E';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, 72, 72);

            const tag = itemMap[id]?.shortTag || '';
            ctx.fillStyle = '#CBD5E1';
            ctx.font = '17px sans-serif';
            ctx.fillText(tag.slice(0, 4), x, y + 94);
          });
        }

        // 6. 玩家骚话与底部标识
        ctx.fillStyle = '#F0E6D2';
        ctx.font = 'italic 22px sans-serif';
        ctx.fillText(`“${payload.note.slice(0, 26)}”`, 54, 858);

        ctx.fillStyle = '#0AC8B9';
        ctx.font = '19px sans-serif';
        ctx.fillText('微信搜索「海斗助手」一键抄本局海克斯与变阵出装', 54, 906);

        if (wx.canvasToTempFilePath) {
          wx.canvasToTempFilePath({
            canvas,
            success: (fileRes) => {
              this.setData({
                posterTempPath: fileRes.tempFilePath,
                generatingPoster: false,
              });
            },
            fail: () => {
              this.setData({ generatingPoster: false });
              wx.showToast({ title: '海报导出失败，请重试', icon: 'none' });
            },
          });
        } else {
          this.setData({ generatingPoster: false });
        }
      });
  },

  onSavePosterToAlbum() {
    if (!this.data.posterTempPath) return;
    const wxAny = wx as any;
    wxAny.saveImageToPhotosAlbum({
      filePath: this.data.posterTempPath,
      success: () => {
        wx.showToast({ title: '战报海报已保存到相册！', icon: 'success' });
      },
      fail: () => {
        wx.showToast({ title: '请先授权相册保存权限', icon: 'none' });
      },
    });
  },

  noop() {},

  onShareAppMessage() {
    const champ = this.data.champion;
    const augIds = this.data.selectedAugmentIds.join(',');
    const itemIds = this.data.itemIds.join(',');
    return {
      title: champ
        ? `我用【${champ.title}】打出天胡海斗爽局（KDA ${this.data.kills}/${this.data.deaths}/${this.data.assists}），点开抄作业！`
        : 'LOL 海克斯大乱斗天胡战报',
      path: `/pages/match-add/index?championId=${champ?.id || 'brand'}&augmentIds=${augIds}&itemIds=${itemIds}`,
      imageUrl: this.data.posterTempPath || undefined,
    };
  },
});
