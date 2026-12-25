import { getChampionAvatarUrl } from '../../config/env';
import { callCloudFunction, isCloudEnabled } from '../../services/cloud';
import {
  getActiveChampions,
  getAllAugments,
  getChampionById,
  getMetaBundleSync,
} from '../../services/dataService';
import { evaluateAugmentDecision, rankAugmentsForPicker } from '../../services/engine';
import type { RankedPickerAugment } from '../../services/engine';
import { fuzzyMatchAugmentFromOcr, searchAugments, searchChampions } from '../../services/search';
import {
  clearLiveSession,
  getLiveSession,
  recordRecentChampion,
  saveLiveSession,
} from '../../services/userService';
import { AUGMENT_CATEGORY_LABELS, AUGMENT_TIER_LABELS } from '../../types/index';
import type {
  Augment,
  AugmentTier,
  Champion,
  DecisionEvaluation,
  EnemyCompTag,
} from '../../types/index';
import { triggerTapHaptic } from '../../utils/haptics';
import { syncCustomTabBar } from '../../utils/tabBar';

interface EnemyCompView {
  key: EnemyCompTag;
  label: string;
  active: boolean;
}

const ENEMY_COMP_OPTIONS: Array<{ key: EnemyCompTag; label: string }> = [
  { key: 'tanks', label: '多坦克' },
  { key: 'fighters', label: '多战士' },
  { key: 'squishy', label: '多脆皮' },
  { key: 'immobile', label: '无位移' },
  { key: 'healing', label: '强回复' },
  { key: 'assassins', label: '多刺客' },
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

Page({
  data: {
    activeTab: 'decision' as 'decision' | 'codex',

    // 决策助手状态（支持 3 选 1 / 4 选 1 动态切换 + 本局已拿与敌方体系直改）
    slotCount: 3 as 3 | 4,
    frameGuides: [1, 2, 3] as number[],
    boundLiveHeroId: '',
    selectedChampion: null as (Champion & { avatarUrl: string }) | null,
    ownedAugmentIds: [] as string[],
    ownedAugments: [] as Augment[],
    selectedEnemyComps: [] as EnemyCompTag[],
    enemyCompViews: buildEnemyCompViews([]),
    slotAugmentIds: ['', '', ''] as string[],
    slotAugments: [null, null, null] as Array<Augment | null>,
    hasFilledCandidate: false,
    evaluation: null as DecisionEvaluation | null,

    // 自定义相机取景层 + 拍照混合识别状态
    showCameraOverlay: false,
    recognizing: false,
    recognizeEngineNote: '',

    // 弹窗控制（支持同品阶自动跟随 + 本英雄契合置顶 + 已占用防呆）
    showChampPicker: false,
    showAugPicker: false,
    pickingTarget: 'candidate' as 'candidate' | 'owned',
    pickingSlotIndex: 0,
    pickerQuery: '',
    pickerTierFilter: 'all' as 'all' | AugmentTier,
    pickerAutoTierTip: '',
    pickerAugments: [] as RankedPickerAugment[],

    // 图鉴状态
    codexQuery: '',
    codexTier: 'all' as 'all' | AugmentTier,
    onlySpecialBonus: false,
    codexList: [] as Augment[],

    tierLabels: AUGMENT_TIER_LABELS,
    catLabels: AUGMENT_CATEGORY_LABELS,
  },

  onLoad() {
    this.syncPageState(true);
  },

  onShow() {
    this.syncTabBar();
    this.syncPageState(false);
  },

  syncTabBar() {
    syncCustomTabBar(
      this,
      1,
      Boolean(this.data.showChampPicker || this.data.showAugPicker || this.data.showCameraOverlay)
    );
  },

  buildDecisionPatch(
    selectedChampion: (Champion & { avatarUrl: string }) | null,
    slotAugmentIds: string[],
    ownedAugmentIds: string[],
    selectedEnemyComps: EnemyCompTag[],
    allAugs: Augment[] = getAllAugments()
  ) {
    const map = new Map(allAugs.map((a) => [a.id, a]));
    const slotAugments = slotAugmentIds.map((id) => (id ? map.get(id) || null : null));
    const ownedAugments = ownedAugmentIds
      .map((id) => map.get(id))
      .filter((a): a is Augment => Boolean(a));
    const filledIds = slotAugmentIds.filter(Boolean);

    const evaluation =
      filledIds.length > 0
        ? evaluateAugmentDecision(
            selectedChampion,
            filledIds,
            ownedAugmentIds,
            allAugs,
            selectedEnemyComps
          )
        : null;

    return {
      slotAugments,
      ownedAugments,
      hasFilledCandidate: filledIds.length > 0,
      evaluation,
    };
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
    list.sort((a, b) => order[a.tier] - order[b.tier] || b.baseScore - a.baseScore);
    return list;
  },

  syncPageState(force = false) {
    const app = getApp<{ selectedDecisionChampionId?: string }>();
    const pendingChampId = app.globalData?.selectedDecisionChampionId || '';
    const liveSession = getLiveSession();

    const champId = pendingChampId || liveSession?.championId || this.data.selectedChampion?.id || '';
    if (pendingChampId && app.globalData) {
      app.globalData.selectedDecisionChampionId = '';
    }

    const isSameLiveHero = Boolean(liveSession && liveSession.championId === champId);
    const ownedIds = isSameLiveHero ? [...(liveSession!.ownedAugmentIds || [])] : [];
    const shouldClearStaleEnemies =
      !isSameLiveHero && (Boolean(this.data.boundLiveHeroId) || Boolean(pendingChampId));
    const enemyComps = isSameLiveHero
      ? [...(liveSession!.enemyComps || [])]
      : shouldClearStaleEnemies
      ? []
      : this.data.selectedEnemyComps;

    const resolvedChamp = champId ? getChampionById(champId) : undefined;
    const nextBoundLiveHeroId = resolvedChamp && isSameLiveHero ? champId : '';
    const nextChampId = resolvedChamp ? resolvedChamp.id : this.data.selectedChampion?.id || '';

    const bundle = getMetaBundleSync();
    const allAugs = getAllAugments();
    const metaSig = `${bundle.patchVersion}|${bundle.updatedAt}|${allAugs.length}`;
    const codexSig = `${metaSig}|${this.data.codexQuery}|${this.data.codexTier}|${this.data.onlySpecialBonus}`;

    const decisionUnchanged =
      !force &&
      (this as any)._lastMetaSig === metaSig &&
      this.data.boundLiveHeroId === nextBoundLiveHeroId &&
      (this.data.selectedChampion?.id || '') === nextChampId &&
      areStringArraysEqual(this.data.ownedAugmentIds, ownedIds) &&
      areStringArraysEqual(this.data.selectedEnemyComps, enemyComps);

    const codexUnchanged =
      !force &&
      (this as any)._lastCodexSig === codexSig &&
      this.data.codexList.length > 0;

    if (decisionUnchanged && codexUnchanged) {
      return;
    }

    const patch: Record<string, any> = {};

    if (!decisionUnchanged) {
      const nextSelectedChampion = resolvedChamp
        ? { ...resolvedChamp, avatarUrl: getChampionAvatarUrl(resolvedChamp.ddragonKey) }
        : this.data.selectedChampion;

      (this as any)._lastMetaSig = metaSig;
      Object.assign(patch, {
        boundLiveHeroId: nextBoundLiveHeroId,
        ...(resolvedChamp ? { selectedChampion: nextSelectedChampion } : {}),
        ownedAugmentIds: ownedIds,
        selectedEnemyComps: enemyComps,
        enemyCompViews: buildEnemyCompViews(enemyComps),
        ...this.buildDecisionPatch(
          nextSelectedChampion,
          this.data.slotAugmentIds,
          ownedIds,
          enemyComps,
          allAugs
        ),
      });
    }

    if (!codexUnchanged) {
      (this as any)._lastCodexSig = codexSig;
      patch.codexList = this.buildCodexList(
        this.data.codexQuery,
        this.data.codexTier,
        this.data.onlySpecialBonus,
        allAugs
      );
    }

    this.setData(patch);
  },

  persistLiveContext(nextOwnedIds: string[], nextEnemyComps: EnemyCompTag[]): string {
    const champ = this.data.selectedChampion;
    if (!champ) return this.data.boundLiveHeroId;
    const cleanOwned = nextOwnedIds.filter(Boolean);
    if (cleanOwned.length === 0 && nextEnemyComps.length === 0) {
      const curr = getLiveSession();
      if (curr && curr.championId === champ.id) {
        clearLiveSession();
      }
      return '';
    }
    saveLiveSession({
      championId: champ.id,
      ownedAugmentIds: cleanOwned,
      enemyComps: nextEnemyComps,
    });
    return champ.id;
  },

  onSwitchTab(e: WechatMiniprogram.TouchEvent<{ tab: 'decision' | 'codex' }>) {
    const nextTab = e.currentTarget.dataset.tab;
    if (nextTab === this.data.activeTab) return;
    triggerTapHaptic('light');
    this.setData({ activeTab: nextTab });
  },

  onSwitchSlotCount(e: WechatMiniprogram.TouchEvent<{ count: string }>) {
    const count = Number(e.currentTarget.dataset.count) as 3 | 4;
    if (count === this.data.slotCount) return;
    triggerTapHaptic('light');

    const nextIds = [...this.data.slotAugmentIds];
    while (nextIds.length < count) nextIds.push('');
    const trimmed = nextIds.slice(0, count);
    this.setData({
      slotCount: count,
      frameGuides: count === 4 ? [1, 2, 3, 4] : [1, 2, 3],
      slotAugmentIds: trimmed,
      ...this.buildDecisionPatch(
        this.data.selectedChampion,
        trimmed,
        this.data.ownedAugmentIds,
        this.data.selectedEnemyComps
      ),
    });
  },

  onOpenChampPicker() {
    triggerTapHaptic('light');
    this.setData({ showChampPicker: true }, () => this.syncTabBar());
  },

  onCloseChampPicker() {
    this.setData({ showChampPicker: false }, () => this.syncTabBar());
  },

  onSelectChampion(e: WechatMiniprogram.CustomEvent<{ championId: string }>) {
    const champ = getChampionById(e.detail.championId);
    if (!champ) return;
    triggerTapHaptic('medium');
    recordRecentChampion(champ.id);
    const live = getLiveSession();
    const isSame = Boolean(live && live.championId === champ.id);
    const ownedIds = isSame ? [...(live!.ownedAugmentIds || [])] : [];
    const enemyComps = isSame ? [...(live!.enemyComps || [])] : [];
    const nextChamp = { ...champ, avatarUrl: getChampionAvatarUrl(champ.ddragonKey) };

    this.setData(
      {
        boundLiveHeroId: isSame ? champ.id : '',
        selectedChampion: nextChamp,
        ownedAugmentIds: ownedIds,
        selectedEnemyComps: enemyComps,
        enemyCompViews: buildEnemyCompViews(enemyComps),
        showChampPicker: false,
        ...this.buildDecisionPatch(nextChamp, this.data.slotAugmentIds, ownedIds, enemyComps),
      },
      () => this.syncTabBar()
    );
  },

  refreshPickerAugments() {
    const list = rankAugmentsForPicker({
      allAugments: getAllAugments(),
      query: this.data.pickerQuery,
      tierFilter: this.data.pickerTierFilter,
      champion: this.data.selectedChampion,
      ownedIds: this.data.ownedAugmentIds,
      slotIds: this.data.pickingTarget === 'candidate' ? this.data.slotAugmentIds : [],
      currentSlotId:
        this.data.pickingTarget === 'candidate'
          ? this.data.slotAugmentIds[this.data.pickingSlotIndex] || ''
          : '',
    });
    this.setData({ pickerAugments: list });
  },

  onOpenSlotPicker(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    triggerTapHaptic('light');
    const index = Number(e.currentTarget.dataset.index);
    const allAugs = getAllAugments();
    const augMap = new Map(allAugs.map((a) => [a.id, a]));

    // 同轮海克斯必同品阶：若已有其他槽位选定了品阶，打开第 2~4 槽时默认跟随该品阶
    let defaultTier: 'all' | AugmentTier = 'all';
    let autoTip = '';
    const currentId = this.data.slotAugmentIds[index];
    if (currentId && augMap.get(currentId)) {
      defaultTier = augMap.get(currentId)!.tier;
    } else {
      const firstFilledId = this.data.slotAugmentIds.find((id, idx) => idx !== index && Boolean(id));
      const refAug = firstFilledId ? augMap.get(firstFilledId) : undefined;
      if (refAug) {
        defaultTier = refAug.tier;
        autoTip = `已自动跟随同轮「${AUGMENT_TIER_LABELS[refAug.tier]}阶」，点「全部品阶」可解除`;
      }
    }

    this.setData(
      {
        showAugPicker: true,
        pickingTarget: 'candidate',
        pickingSlotIndex: index,
        pickerQuery: '',
        pickerTierFilter: defaultTier,
        pickerAutoTierTip: autoTip,
      },
      () => {
        this.syncTabBar();
        this.refreshPickerAugments();
      }
    );
  },

  onOpenAddOwnedPicker() {
    if (this.data.ownedAugmentIds.length >= 4) {
      wx.showToast({ title: '本局最多录入 4 张已拿海克斯', icon: 'none' });
      return;
    }
    triggerTapHaptic('light');
    this.setData(
      {
        showAugPicker: true,
        pickingTarget: 'owned',
        pickerQuery: '',
        pickerTierFilter: 'all',
        pickerAutoTierTip: '',
      },
      () => {
        this.syncTabBar();
        this.refreshPickerAugments();
      }
    );
  },

  onCloseAugPicker() {
    this.setData({ showAugPicker: false }, () => this.syncTabBar());
  },

  onPickerQueryInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ pickerQuery: e.detail.value }, () => this.refreshPickerAugments());
  },

  onSelectPickerTier(e: WechatMiniprogram.TouchEvent<{ tier: 'all' | AugmentTier }>) {
    triggerTapHaptic('light');
    this.setData(
      {
        pickerTierFilter: e.currentTarget.dataset.tier,
        pickerAutoTierTip: '',
      },
      () => this.refreshPickerAugments()
    );
  },

  onPickAugment(e: WechatMiniprogram.TouchEvent<{ id: string; occupied?: boolean }>) {
    const augId = e.currentTarget.dataset.id;
    if (e.currentTarget.dataset.occupied) {
      wx.showToast({ title: '该海克斯已在本局或候选槽中', icon: 'none' });
      return;
    }
    triggerTapHaptic('medium');

    if (this.data.pickingTarget === 'owned') {
      const nextOwned = [...this.data.ownedAugmentIds];
      if (!nextOwned.includes(augId) && nextOwned.length < 4) {
        nextOwned.push(augId);
      }
      const nextBoundId = this.persistLiveContext(nextOwned, this.data.selectedEnemyComps);
      this.setData(
        {
          boundLiveHeroId: nextBoundId,
          ownedAugmentIds: nextOwned,
          showAugPicker: false,
          ...this.buildDecisionPatch(
            this.data.selectedChampion,
            this.data.slotAugmentIds,
            nextOwned,
            this.data.selectedEnemyComps
          ),
        },
        () => this.syncTabBar()
      );
      return;
    }

    const nextIds = [...this.data.slotAugmentIds];
    nextIds[this.data.pickingSlotIndex] = augId;
    this.setData(
      {
        slotAugmentIds: nextIds,
        showAugPicker: false,
        ...this.buildDecisionPatch(
          this.data.selectedChampion,
          nextIds,
          this.data.ownedAugmentIds,
          this.data.selectedEnemyComps
        ),
      },
      () => this.syncTabBar()
    );
  },

  onRemoveOwnedAugment(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    triggerTapHaptic('light');
    const id = e.currentTarget.dataset.id;
    const nextOwned = this.data.ownedAugmentIds.filter((x) => x !== id);
    const nextBoundId = this.persistLiveContext(nextOwned, this.data.selectedEnemyComps);
    this.setData({
      boundLiveHeroId: nextBoundId,
      ownedAugmentIds: nextOwned,
      ...this.buildDecisionPatch(
        this.data.selectedChampion,
        this.data.slotAugmentIds,
        nextOwned,
        this.data.selectedEnemyComps
      ),
    });
  },

  onToggleEnemyComp(e: WechatMiniprogram.TouchEvent<{ tag: EnemyCompTag }>) {
    triggerTapHaptic('light');
    const tag = e.currentTarget.dataset.tag;
    const next = [...this.data.selectedEnemyComps];
    const idx = next.indexOf(tag);
    if (idx >= 0) next.splice(idx, 1);
    else next.push(tag);
    const nextBoundId = this.persistLiveContext(this.data.ownedAugmentIds, next);
    this.setData({
      boundLiveHeroId: nextBoundId,
      selectedEnemyComps: next,
      enemyCompViews: buildEnemyCompViews(next),
      ...this.buildDecisionPatch(
        this.data.selectedChampion,
        this.data.slotAugmentIds,
        this.data.ownedAugmentIds,
        next
      ),
    });
  },

  onClearSlot(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    triggerTapHaptic('light');
    const index = Number(e.currentTarget.dataset.index);
    const nextIds = [...this.data.slotAugmentIds];
    nextIds[index] = '';
    this.setData({
      slotAugmentIds: nextIds,
      ...this.buildDecisionPatch(
        this.data.selectedChampion,
        nextIds,
        this.data.ownedAugmentIds,
        this.data.selectedEnemyComps
      ),
    });
  },

  onResetCandidateSlots() {
    triggerTapHaptic('light');
    const empty = this.data.slotCount === 4 ? ['', '', '', ''] : ['', '', ''];
    this.setData({
      slotAugmentIds: empty,
      recognizeEngineNote: '',
      ...this.buildDecisionPatch(
        this.data.selectedChampion,
        empty,
        this.data.ownedAugmentIds,
        this.data.selectedEnemyComps
      ),
    });
  },

  recomputeDecision() {
    this.setData(
      this.buildDecisionPatch(
        this.data.selectedChampion,
        this.data.slotAugmentIds,
        this.data.ownedAugmentIds,
        this.data.selectedEnemyComps
      )
    );
  },

  /**
   * 打开带 3~4 卡对齐虚线框的自定义取景层
   */
  onPhotoRecognize() {
    triggerTapHaptic('light');
    const wxAny = wx as any;
    if (!wxAny.createCameraContext) {
      this.onPickFromAlbum();
      return;
    }
    this.setData({ showCameraOverlay: true }, () => this.syncTabBar());
  },

  onCloseCameraOverlay() {
    this.setData({ showCameraOverlay: false }, () => this.syncTabBar());
  },

  onCameraError() {
    this.setData({ showCameraOverlay: false }, () => this.syncTabBar());
    wx.showToast({ title: '未授权相机，已切换相册选图', icon: 'none' });
    this.onPickFromAlbum();
  },

  onCaptureCameraPhoto() {
    triggerTapHaptic('medium');
    const wxAny = wx as any;
    const ctx = wxAny.createCameraContext && wxAny.createCameraContext();
    if (!ctx) {
      this.onPickFromAlbum();
      return;
    }
    ctx.takePhoto({
      quality: 'normal',
      success: (res: { tempImagePath: string }) => {
        this.setData({ showCameraOverlay: false }, () => this.syncTabBar());
        if (res.tempImagePath) {
          this.processCapturedImage(res.tempImagePath);
        }
      },
      fail: () => {
        this.setData({ showCameraOverlay: false }, () => this.syncTabBar());
        this.onPickFromAlbum();
      },
    });
  },

  onPickFromAlbum() {
    this.setData({ showCameraOverlay: false }, () => this.syncTabBar());
    const wxAny = wx as any;
    if (!wxAny.chooseMedia) {
      this.runDemoOcrRecognize();
      return;
    }
    wxAny.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res: any) => {
        const tempPath = res.tempFiles?.[0]?.tempFilePath;
        if (tempPath) {
          this.processCapturedImage(tempPath);
        }
      },
    });
  },

  /**
   * 使用离屏 Canvas 2D 将图片等比压缩至最大宽 1080px（JPEG quality 0.78），控制在 ~150KB 以内
   */
  compressImageToBase64(tempPath: string): Promise<string> {
    const wxAny = wx as any;
    return new Promise((resolve) => {
      const fallbackRead = () => {
        try {
          const fs = wxAny.getFileSystemManager();
          resolve(fs.readFileSync(tempPath, 'base64'));
        } catch {
          resolve('');
        }
      };

      if (!wxAny.getImageInfo || !wxAny.createSelectorQuery) {
        fallbackRead();
        return;
      }

      wxAny.getImageInfo({
        src: tempPath,
        success: (info: { width: number; height: number }) => {
          const maxW = 1080;
          const scale = info.width > maxW ? maxW / info.width : 1;
          const targetW = Math.max(1, Math.round(info.width * scale));
          const targetH = Math.max(1, Math.round(info.height * scale));

          wxAny
            .createSelectorQuery()
            .select('#ocrCompressCanvas')
            .fields({ node: true })
            .exec((res: any) => {
              const canvas = res?.[0]?.node;
              if (!canvas) {
                fallbackRead();
                return;
              }
              canvas.width = targetW;
              canvas.height = targetH;
              const ctx = canvas.getContext('2d');
              const img = canvas.createImage();
              img.onload = () => {
                ctx.drawImage(img, 0, 0, targetW, targetH);
                wxAny.canvasToTempFilePath({
                  canvas,
                  fileType: 'jpg',
                  quality: 0.78,
                  success: (out: { tempFilePath: string }) => {
                    try {
                      const fs = wxAny.getFileSystemManager();
                      resolve(fs.readFileSync(out.tempFilePath, 'base64'));
                    } catch {
                      fallbackRead();
                    }
                  },
                  fail: fallbackRead,
                });
              };
              img.onerror = fallbackRead;
              img.src = tempPath;
            });
        },
        fail: fallbackRead,
      });
    });
  },

  async processCapturedImage(tempPath: string) {
    this.setData({
      recognizing: true,
      recognizeEngineNote: '正在压缩图片（1080px）并识别 3~4 张海克斯卡片...',
    });

    if (isCloudEnabled() && wx.cloud) {
      try {
        const base64 = await this.compressImageToBase64(tempPath);
        if (!base64) {
          this.handleCloudRecognizeFailure('读取照片失败，请重新拍摄或从相册选择');
          return;
        }
        const knownAugmentNames = getAllAugments().flatMap((a) =>
          a.name.split('/').map((s) => s.trim()).filter(Boolean)
        );
        const cloudRes = await callCloudFunction<{
          ok: boolean;
          engineUsed: 'ocr' | 'gemini_vision';
          detectedTexts: string[];
          detectedChampionHint?: string;
        }>('recognizeAugments', {
          imageBase64: base64,
          expectedCount: this.data.slotCount,
          knownAugmentNames,
        });

        if (cloudRes && cloudRes.ok && cloudRes.detectedTexts?.length) {
          const matchedCount = this.applyOcrTexts(
            cloudRes.detectedTexts,
            cloudRes.engineUsed,
            cloudRes.detectedChampionHint
          );
          if (matchedCount === 0) {
            this.handleCloudRecognizeFailure('未匹配到有效海克斯名称，请靠近屏幕重拍或手动点选槽位');
          }
          return;
        }

        this.handleCloudRecognizeFailure('未识别到清晰的海克斯标题，请重拍或点击下方卡片手动选择');
        return;
      } catch (err) {
        console.warn('[recognizeAugments] cloud error:', err);
        this.handleCloudRecognizeFailure('识别服务请求超时，请重试或手动点选槽位');
        return;
      }
    }

    // 仅在未接入微信云开发的纯本地离线预览模式下运行示例识别
    this.runDemoOcrRecognize();
  },

  handleCloudRecognizeFailure(msg: string) {
    this.setData({
      recognizing: false,
      recognizeEngineNote: msg,
    });
    wx.showToast({
      title: msg,
      icon: 'none',
      duration: 2400,
    });
  },

  runDemoOcrRecognize() {
    const sampleTexts =
      this.data.slotCount === 4
        ? ['珠光护干', '尤里卡', '炼狱导管', '你摸不到']
        : ['珠光护干', '尤里卡', '玻璃大炮'];
    this.applyOcrTexts(sampleTexts, 'ocr', '');
    wx.showToast({
      title: '演示模式：已用模糊纠错识别卡片（配置云环境后识别真图）',
      icon: 'none',
      duration: 2400,
    });
  },

  applyOcrTexts(
    rawTexts: string[],
    engineUsed: 'ocr' | 'gemini_vision',
    detectedChampionHint?: string
  ): number {
    const allAugs = getAllAugments();
    const matchedIds: string[] = [];
    for (const txt of rawTexts) {
      const m = fuzzyMatchAugmentFromOcr(txt, allAugs);
      if (m.augment && !matchedIds.includes(m.augment.id)) {
        matchedIds.push(m.augment.id);
      }
    }

    if (matchedIds.length === 0) {
      this.setData({ recognizing: false });
      return 0;
    }

    let nextChampion = this.data.selectedChampion;
    let nextOwnedIds = this.data.ownedAugmentIds;
    let nextEnemies = this.data.selectedEnemyComps;
    let nextBoundId = this.data.boundLiveHeroId;
    let heroAutoBoundText = '';
    if (detectedChampionHint && detectedChampionHint.trim()) {
      const matchedChamps = searchChampions(getActiveChampions(), detectedChampionHint.trim());
      if (matchedChamps.length > 0 && (!nextChampion || matchedChamps.length === 1)) {
        const ch = matchedChamps[0];
        if (!nextChampion || nextChampion.id !== ch.id) {
          const live = getLiveSession();
          const isSame = Boolean(live && live.championId === ch.id);
          nextOwnedIds = isSame ? live!.ownedAugmentIds || [] : [];
          nextEnemies = isSame ? live!.enemyComps || [] : [];
          nextBoundId = isSame ? ch.id : '';
        }
        nextChampion = { ...ch, avatarUrl: getChampionAvatarUrl(ch.ddragonKey) };
        heroAutoBoundText = ` · 自动绑定英雄【${ch.title}】`;
      }
    }

    const nextCount: 3 | 4 = matchedIds.length >= 4 ? 4 : this.data.slotCount;
    const nextSlots: string[] = [];
    for (let i = 0; i < nextCount; i++) {
      nextSlots.push(matchedIds[i] || '');
    }

    this.setData({
      recognizing: false,
      boundLiveHeroId: nextBoundId,
      selectedChampion: nextChampion,
      ownedAugmentIds: nextOwnedIds,
      selectedEnemyComps: nextEnemies,
      enemyCompViews: buildEnemyCompViews(nextEnemies),
      slotCount: nextCount,
      frameGuides: nextCount === 4 ? [1, 2, 3, 4] : [1, 2, 3],
      slotAugmentIds: nextSlots,
      recognizeEngineNote:
        (engineUsed === 'gemini_vision'
          ? '已由 Gemini 视觉模型完成低置信度识别'
          : '已由 OCR + 海克斯词库核验完成极速识别') + heroAutoBoundText,
      ...this.buildDecisionPatch(nextChampion, nextSlots, nextOwnedIds, nextEnemies, allAugs),
    });
    return matchedIds.length;
  },

  onPickIntoLiveSession(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
    const augId = e.currentTarget.dataset.id;
    const champ = this.data.selectedChampion;
    if (!champ) {
      wx.showToast({ title: '请先在顶部选择当前英雄', icon: 'none' });
      return;
    }

    triggerTapHaptic('medium');
    const owned = [...this.data.ownedAugmentIds];
    if (!owned.includes(augId) && owned.length < 4) {
      owned.push(augId);
    }
    const nextBoundId = this.persistLiveContext(owned, this.data.selectedEnemyComps);

    const emptySlots = this.data.slotCount === 4 ? ['', '', '', ''] : ['', '', ''];
    this.setData({
      boundLiveHeroId: nextBoundId,
      ownedAugmentIds: owned,
      slotAugmentIds: emptySlots,
      recognizeEngineNote: '',
      ...this.buildDecisionPatch(champ, emptySlots, owned, this.data.selectedEnemyComps),
    });
    wx.showToast({ title: '已收入本局槽位，准备下一轮！', icon: 'success' });
  },

  onGoLiveCompanion() {
    const champ = this.data.selectedChampion;
    if (!champ) return;
    triggerTapHaptic('light');
    wx.navigateTo({
      url: `/pages/champion-detail/index?id=${champ.id}&mode=live`,
    });
  },

  refreshCodex() {
    const bundle = getMetaBundleSync();
    const all = getAllAugments();
    const { codexQuery, codexTier, onlySpecialBonus } = this.data;
    (this as any)._lastCodexSig = `${bundle.patchVersion}|${bundle.updatedAt}|${all.length}|${codexQuery}|${codexTier}|${onlySpecialBonus}`;
    const list = this.buildCodexList(codexQuery, codexTier, onlySpecialBonus, all);
    this.setData({ codexList: list });
  },

  onCodexInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ codexQuery: e.detail.value }, () => this.refreshCodex());
  },

  onSelectCodexTier(e: WechatMiniprogram.TouchEvent<{ tier: 'all' | AugmentTier }>) {
    triggerTapHaptic('light');
    this.setData({ codexTier: e.currentTarget.dataset.tier }, () => this.refreshCodex());
  },

  onToggleSpecialOnly() {
    triggerTapHaptic('light');
    this.setData({ onlySpecialBonus: !this.data.onlySpecialBonus }, () => this.refreshCodex());
  },

  noop() {},

  onShareAppMessage() {
    return {
      title: 'LOL 海克斯大乱斗 3~4 选一决策与全量图鉴',
      path: '/pages/augments/index',
    };
  },
});
