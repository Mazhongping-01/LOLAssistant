import { callCloudFunction, isCloudEnabled } from '../../services/cloud';
import { getMetaBundleSync, preloadMetaData } from '../../services/dataService';
import { getLocalSubmissions, updateLocalSubmissionStatus } from '../../services/userService';
import {
  getNetDislikesThreshold,
  getRemovedRecords,
  restoreTargetLocal,
  setNetDislikesThreshold,
} from '../../services/voteService';
import type { ComboSubmission } from '../../types/index';

interface RemovedItemView {
  rowKey: string;
  targetId: string;
  targetType: string;
  gamePatch: string;
  likes: number;
  dislikes: number;
}

Page({
  data: {
    cloudEnabled: false,
    isAdmin: true,
    authNote: '',
    thresholdInput: '50',
    submissions: [] as ComboSubmission[],
    removedList: [] as RemovedItemView[],
    loading: false,
  },

  onShow() {
    this.loadDashboard();
  },

  async loadDashboard() {
    const cloudOn = isCloudEnabled();
    this.setData({
      cloudEnabled: cloudOn,
      thresholdInput: String(getNetDislikesThreshold()),
      loading: true,
    });

    if (cloudOn) {
      const res = await callCloudFunction<{
        ok: boolean;
        isAdmin?: boolean;
        message?: string;
        threshold?: number;
        submissions?: any[];
        removedTargets?: RemovedItemView[];
      }>('adminReview', { action: 'listDashboard' });

      if (res && res.ok) {
        if (res.threshold) setNetDislikesThreshold(res.threshold);
        const mappedSubs: ComboSubmission[] = (res.submissions || []).map((s) => ({
          id: s._id || s.id,
          rawText: s.rawText || '',
          sourceUrl: s.sourceUrl || '',
          championHint: s.championHint || '',
          status: s.auditStatus || s.status || 'pending_review',
          createdAt: s.generatedAt || s.createdAt || '',
          confidenceScore:
            typeof s.confidenceScore === 'number' ? s.confidenceScore : undefined,
          confidenceTier: s.confidenceTier,
          riskFlags: Array.isArray(s.riskFlags) ? s.riskFlags : undefined,
          scoreBreakdownText: s.scoreBreakdownText || '',
          similarTargetId: s.similarTargetId || undefined,
          similarTargetName: s.similarTargetName || undefined,
          similarityScore:
            typeof s.similarityScore === 'number' ? s.similarityScore : undefined,
          extractedCombo: s.extractedDraft || s.extractedCombo,
        }));
        const cloudSubIds = new Set(mappedSubs.map((s) => s.id));
        const localStagedOrSubs = getLocalSubmissions().filter(
          (ls) => ls && ls.id && !cloudSubIds.has(ls.id)
        );
        const combinedSubs = [...mappedSubs, ...localStagedOrSubs];
        const currentPatch = getMetaBundleSync().patchVersion;
        const mappedRemoved: RemovedItemView[] = (res.removedTargets || []).map((r: any) => {
          const patch = r.gamePatch || currentPatch;
          return {
            rowKey: r.rowKey || `${r.targetId}_${patch}`,
            targetId: r.targetId,
            targetType: r.targetType || 'combo',
            gamePatch: patch,
            likes: Number(r.likes || 0),
            dislikes: Number(r.dislikes || 0),
          };
        });
        this.setData({
          isAdmin: true,
          authNote: '已通过云端维护者 OpenID 鉴权',
          thresholdInput: String(res.threshold || getNetDislikesThreshold()),
          submissions: combinedSubs,
          removedList: mappedRemoved,
          loading: false,
        });
        return;
      }

      if (res && res.isAdmin === false) {
        this.setData({
          isAdmin: false,
          authNote: res.message || '当前账号不在云函数 ADMIN_OPENIDS 白名单中',
          loading: false,
        });
        return;
      }
    }

    // 本地离线模式直接读取本地投喂队列与已锁定下架项
    const localPatch = getMetaBundleSync().patchVersion;
    const localRemoved: RemovedItemView[] = getRemovedRecords().map((r) => ({
      rowKey: `${r.targetId}_${localPatch}`,
      targetId: r.targetId,
      targetType: r.targetType,
      gamePatch: localPatch,
      likes: r.likes,
      dislikes: r.dislikes,
    }));
    this.setData({
      isAdmin: true,
      authNote: '本地管理预览模式（配置云开发 ADMIN_OPENIDS 后接管线上库）',
      submissions: getLocalSubmissions(),
      removedList: localRemoved,
      loading: false,
    });
  },

  onThresholdInput(e: WechatMiniprogram.InputEvent) {
    this.setData({ thresholdInput: e.detail.value });
  },

  async onSaveThreshold() {
    const val = parseInt(this.data.thresholdInput, 10);
    if (!val || val < 1) {
      wx.showToast({ title: '请输入大于 0 的整数阈值', icon: 'none' });
      return;
    }

    setNetDislikesThreshold(val);
    if (isCloudEnabled()) {
      const res = await callCloudFunction<{ ok: boolean; message?: string }>('adminReview', {
        action: 'updateThreshold',
        threshold: val,
      });
      if (res && !res.ok) {
        wx.showToast({ title: res.message || '更新云端阈值失败', icon: 'none' });
        return;
      }
    }

    wx.showToast({ title: `阈值已更新为 ${val}`, icon: 'success' });
  },

  async onReviewSub(
    e: WechatMiniprogram.TouchEvent<{
      id: string;
      decision: 'approved' | 'merged' | 'rejected';
      target?: string;
    }>
  ) {
    const { id, decision, target } = e.currentTarget.dataset;
    const toastTitle =
      decision === 'merged'
        ? '已并入原流派（备选装与信源已更新）'
        : decision === 'approved'
        ? '已审核上线（流派页即时可见）'
        : '已驳回';

    if (isCloudEnabled()) {
      const currentSub = this.data.submissions.find((s) => s.id === id);
      const targetId = target || currentSub?.similarTargetId || '';
      const targetBaseCombo = targetId
        ? getMetaBundleSync().combos.find((c) => c.id === targetId)
        : undefined;
      const res = await callCloudFunction<{ ok: boolean; message?: string }>('adminReview', {
        action: 'reviewSubmission',
        submissionId: id,
        decision,
        similarTargetId: targetId,
        submissionPayload: currentSub,
        targetBaseCombo,
      });
      if (res && res.ok) {
        updateLocalSubmissionStatus(id, decision);
        await preloadMetaData(true);
        wx.showToast({ title: toastTitle, icon: decision === 'rejected' ? 'none' : 'success' });
        this.loadDashboard();
        return;
      }
    }

    updateLocalSubmissionStatus(id, decision);
    wx.showToast({
      title: toastTitle,
      icon: decision === 'rejected' ? 'none' : 'success',
    });
    this.loadDashboard();
  },

  async onRestoreRemoved(e: WechatMiniprogram.TouchEvent<{ id: string; patch?: string }>) {
    const targetId = e.currentTarget.dataset.id;
    const gamePatch = e.currentTarget.dataset.patch || getMetaBundleSync().patchVersion;
    restoreTargetLocal(targetId);

    if (isCloudEnabled()) {
      await callCloudFunction('adminReview', {
        action: 'restoreTarget',
        targetId,
        gamePatch,
      });
      await preloadMetaData(true);
    }

    wx.showToast({ title: '已解除锁定并恢复上架', icon: 'success' });
    this.loadDashboard();
  },
});
