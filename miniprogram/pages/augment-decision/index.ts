import { getChampionAvatarUrl } from '../../config/env';
import { callCloudFunction, isCloudEnabled } from '../../services/cloud';
import {
  getActiveChampions,
  getActiveCombos,
  getAllAugments,
  getChampionById,
  getMetaBundleSync,
} from '../../services/dataService';
import { evaluateAugmentDecision, rankAugmentsForPicker } from '../../services/engine';
import type { RankedPickerAugment } from '../../services/engine';
import { fuzzyMatchAugmentFromOcr, searchChampions } from '../../services/search';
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
    frameGuides: [1, 2, 3] as number[],
    boundLiveHeroId: '',
    selectedChampion: null as (Champion & { avatarUrl: string }) | null,
    ownedAugmentIds: [] as string[],
    ownedAugments: [] as Augment[],
    selectedEnemyComps: [] as EnemyCompTag[],
    enemyCompViews: buildEnemyCompViews([]),
    slotAugmentIds: [] as string[],
    slotAugments: [] as Augment[],
    candScrollTarget: '',
    hasFilledCandidate: false,
    evaluation: null as DecisionEvaluation | null,

    cloudEnabled: false,
    showCameraOverlay: false,
    recognizing: false,
    recognizeEngineNote: '',

    showChampPicker: false,
    showAugPicker: false,
    pickingTarget: 'candidate' as 'candidate' | 'owned',
    pickingSlotIndex: -1,
    pickerQuery: '',
    pickerTierFilter: 'all' as 'all' | AugmentTier,
    pickerAutoTierTip: '',
    pickerAugments: [] as RankedPickerAugment[],

    tierLabels: AUGMENT_TIER_LABELS,
    catLabels: AUGMENT_CATEGORY_LABELS,
  },

  onLoad(query: Record<string, string | undefined> = {}) {
    if (query.championId) {
      (this as any)._initialChampionId = query.championId;
    }
    this.syncPageState(true);
  },

  onShow() {
    this.syncPageState(false);
  },

  buildDecisionPatch(
    selectedChampion: (Champion & { avatarUrl: string }) | null,
    slotAugmentIds: string[],
    ownedAugmentIds: string[],
    selectedEnemyComps: EnemyCompTag[],
    allAugs: Augment[] = getAllAugments()
  ) {
    const map = new Map(allAugs.map((a) => [a.id, a]));
    const filledIds = slotAugmentIds.filter(Boolean);
    const slotAugments = filledIds
      .map((id) => map.get(id))
      .filter((a): a is Augment => Boolean(a));
    const ownedAugments = ownedAugmentIds
      .map((id) => map.get(id))
      .filter((a): a is Augment => Boolean(a));

    const evaluation =
      filledIds.length > 0
        ? evaluateAugmentDecision(
            selectedChampion,
            filledIds,
            ownedAugmentIds,
            allAugs,
            selectedEnemyComps,
            getActiveCombos()
          )
        : null;

    return {
      slotAugments,
      ownedAugments,
      hasFilledCandidate: filledIds.length > 0,
      evaluation,
    };
  },

  syncPageState(force = false) {
    const app = getApp<{ selectedDecisionChampionId?: string }>();
    const pendingChampId =
      (this as any)._initialChampionId || app.globalData?.selectedDecisionChampionId || '';
    const liveSession = getLiveSession();

    const champId = pendingChampId || liveSession?.championId || this.data.selectedChampion?.id || '';
    if ((this as any)._initialChampionId) {
      (this as any)._initialChampionId = '';
    }
    if (app.globalData?.selectedDecisionChampionId) {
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
    const cloudEnabled = isCloudEnabled();
    const metaSig = `${bundle.patchVersion}|${bundle.updatedAt}|${allAugs.length}|${cloudEnabled ? 1 : 0}`;

    const decisionUnchanged =
      !force &&
      (this as any)._lastMetaSig === metaSig &&
      this.data.cloudEnabled === cloudEnabled &&
      this.data.boundLiveHeroId === nextBoundLiveHeroId &&
      (this.data.selectedChampion?.id || '') === nextChampId &&
      areStringArraysEqual(this.data.ownedAugmentIds, ownedIds) &&
      areStringArraysEqual(this.data.selectedEnemyComps, enemyComps);

    if (decisionUnchanged) return;

    const nextSelectedChampion = resolvedChamp
      ? { ...resolvedChamp, avatarUrl: getChampionAvatarUrl(resolvedChamp.ddragonKey) }
      : this.data.selectedChampion;

    (this as any)._lastMetaSig = metaSig;
    this.setData({
      cloudEnabled,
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
    this.setData({ showChampPicker: true });
  },

  onCloseChampPicker() {
    this.setData({ showChampPicker: false });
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

    this.setData({
      boundLiveHeroId: isSame ? champ.id : '',
      selectedChampion: nextChamp,
      ownedAugmentIds: ownedIds,
      selectedEnemyComps: enemyComps,
      enemyCompViews: buildEnemyCompViews(enemyComps),
      showChampPicker: false,
      ...this.buildDecisionPatch(nextChamp, this.data.slotAugmentIds, ownedIds, enemyComps),
    });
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
        this.data.pickingTarget === 'candidate' && this.data.pickingSlotIndex >= 0
          ? this.data.slotAugmentIds[this.data.pickingSlotIndex] || ''
          : '',
    });
    this.setData({ pickerAugments: list });
  },

  onOpenAddCandidatePicker() {
    triggerTapHaptic('light');
    const allAugs = getAllAugments();
    const augMap = new Map(allAugs.map((a) => [a.id, a]));
    let defaultTier: 'all' | AugmentTier = 'all';
    let autoTip = '';
    const firstFilledId = this.data.slotAugmentIds.find(Boolean);
    const refAug = firstFilledId ? augMap.get(firstFilledId) : undefined;
    if (refAug) {
      defaultTier = refAug.tier;
      autoTip = `已自动跟随同轮「${AUGMENT_TIER_LABELS[refAug.tier]}阶」，点「全部品阶」可解除`;
    }

    this.setData(
      {
        showAugPicker: true,
        pickingTarget: 'candidate',
        pickingSlotIndex: -1,
        pickerQuery: '',
        pickerTierFilter: defaultTier,
        pickerAutoTierTip: autoTip,
      },
      () => this.refreshPickerAugments()
    );
  },

  onOpenSlotPicker(e: WechatMiniprogram.TouchEvent<{ index: number }>) {
    triggerTapHaptic('light');
    const index = Number(e.currentTarget.dataset.index);
    const allAugs = getAllAugments();
    const augMap = new Map(allAugs.map((a) => [a.id, a]));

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
      () => this.refreshPickerAugments()
    );
  },

  onOpenAddOwnedPicker() {
    triggerTapHaptic('light');
    this.setData(
      {
        showAugPicker: true,
        pickingTarget: 'owned',
        pickerQuery: '',
        pickerTierFilter: 'all',
        pickerAutoTierTip: '',
      },
      () => this.refreshPickerAugments()
    );
  },

  onCloseAugPicker() {
    this.setData({ showAugPicker: false });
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
      if (!nextOwned.includes(augId)) {
        nextOwned.push(augId);
      }
      const nextBoundId = this.persistLiveContext(nextOwned, this.data.selectedEnemyComps);
      this.setData({
        boundLiveHeroId: nextBoundId,
        ownedAugmentIds: nextOwned,
        showAugPicker: false,
        ...this.buildDecisionPatch(
          this.data.selectedChampion,
          this.data.slotAugmentIds,
          nextOwned,
          this.data.selectedEnemyComps
        ),
      });
      return;
    }

    const nextIds = [...this.data.slotAugmentIds];
    const isAppend = this.data.pickingSlotIndex < 0 || this.data.pickingSlotIndex >= nextIds.length;
    if (isAppend) {
      if (!nextIds.includes(augId)) {
        nextIds.push(augId);
      }
    } else {
      nextIds[this.data.pickingSlotIndex] = augId;
    }
    this.setData({
      slotAugmentIds: nextIds,
      showAugPicker: false,
      ...(isAppend ? { candScrollTarget: 'cand-add-btn' } : {}),
      ...this.buildDecisionPatch(
        this.data.selectedChampion,
        nextIds,
        this.data.ownedAugmentIds,
        this.data.selectedEnemyComps
      ),
    });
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
    if (index >= 0 && index < nextIds.length) {
      nextIds.splice(index, 1);
    }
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
    const empty: string[] = [];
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

  onPhotoRecognize() {
    if (!isCloudEnabled()) {
      wx.showToast({
        title: '需接入微信云开发后开启拍照识别，请点击下方槽位手动选卡',
        icon: 'none',
        duration: 2400,
      });
      return;
    }
    triggerTapHaptic('light');
    const wxAny = wx as any;
    if (!wxAny.createCameraContext) {
      this.onPickFromAlbum();
      return;
    }
    this.setData({ showCameraOverlay: true });
  },

  onCloseCameraOverlay() {
    this.setData({ showCameraOverlay: false });
  },

  onCameraError() {
    this.setData({ showCameraOverlay: false });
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
        this.setData({ showCameraOverlay: false });
        if (res.tempImagePath) {
          this.processCapturedImage(res.tempImagePath);
        }
      },
      fail: () => {
        this.setData({ showCameraOverlay: false });
        this.onPickFromAlbum();
      },
    });
  },

  onPickFromAlbum() {
    this.setData({ showCameraOverlay: false });
    if (!isCloudEnabled()) {
      wx.showToast({
        title: '需接入微信云开发后开启识别，请点击下方槽位手动选卡',
        icon: 'none',
        duration: 2400,
      });
      return;
    }
    const wxAny = wx as any;
    if (!wxAny.chooseMedia) return;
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
          expectedCount: Math.max(3, this.data.slotAugmentIds.length || 3),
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

    this.handleCloudRecognizeFailure('未接入微信云开发，请点击下方槽位手动选择海克斯');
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

    this.setData({
      recognizing: false,
      boundLiveHeroId: nextBoundId,
      selectedChampion: nextChampion,
      ownedAugmentIds: nextOwnedIds,
      selectedEnemyComps: nextEnemies,
      enemyCompViews: buildEnemyCompViews(nextEnemies),
      slotAugmentIds: matchedIds,
      recognizeEngineNote:
        (engineUsed === 'gemini_vision'
          ? '已由 Gemini 视觉模型完成低置信度识别'
          : '已由 OCR + 海克斯词库核验完成极速识别') + heroAutoBoundText,
      ...this.buildDecisionPatch(nextChampion, matchedIds, nextOwnedIds, nextEnemies, allAugs),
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
    if (!owned.includes(augId)) {
      owned.push(augId);
    }
    this.persistLiveContext(owned, this.data.selectedEnemyComps);
    wx.showToast({ title: '已收入本局', icon: 'success', duration: 1200 });

    const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
    if (pages.length >= 2) {
      wx.navigateBack();
      return;
    }
    wx.redirectTo({
      url: `/pages/champion-detail/index?id=${champ.id}&mode=live`,
    });
  },

  onGoLiveCompanion() {
    const champ = this.data.selectedChampion;
    if (!champ) return;
    triggerTapHaptic('light');
    const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
    const prev = pages.length >= 2 ? pages[pages.length - 2] : null;
    if (
      prev &&
      String(prev.route || '').includes('champion-detail') &&
      (prev as any).data?.championId === champ.id
    ) {
      wx.navigateBack();
      return;
    }
    wx.navigateTo({
      url: `/pages/champion-detail/index?id=${champ.id}&mode=live`,
      fail: () => {
        wx.redirectTo({ url: `/pages/champion-detail/index?id=${champ.id}&mode=live` });
      },
    });
  },

  noop() {},
});
