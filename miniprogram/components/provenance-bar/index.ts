import {
  getNetDislikesThreshold,
  getVoteState,
  submitVote,
  subscribeVoteChange,
} from '../../services/voteService';
import type { DataProvenance, VoteRecord } from '../../types/index';

Component({
  properties: {
    targetId: {
      type: String,
      value: '',
    },
    targetType: {
      type: String,
      value: 'combo',
    },
    provenance: {
      type: Object,
      value: null,
    },
    showVote: {
      type: Boolean,
      value: true,
    },
  },

  data: {
    vote: null as VoteRecord | null,
    freshnessLabel: '当前版本',
    freshnessClass: 'current',
    sourceText: '',
  },

  lifetimes: {
    attached() {
      this.syncVoteFromStore();
      (this as any)._unsubVote = subscribeVoteChange(() => {
        this.syncVoteFromStore(true);
      });
    },
    detached() {
      const unsub = (this as any)._unsubVote;
      if (typeof unsub === 'function') {
        unsub();
        (this as any)._unsubVote = null;
      }
    },
  },

  pageLifetimes: {
    show() {
      this.syncVoteFromStore();
    },
  },

  observers: {
    'targetId, targetType, provenance': function (
      targetId: string,
      targetType: VoteRecord['targetType'],
      provenance: DataProvenance | null
    ) {
      if (targetId) {
        const vote = getVoteState(targetId, targetType || 'combo');
        this.setData({ vote });
      }
      if (provenance) {
        const map: Record<string, { label: string; cls: string }> = {
          current: { label: `v${provenance.gamePatch} 当前版本`, cls: 'current' },
          needs_review: { label: `v${provenance.gamePatch} 变动待验证`, cls: 'review' },
          outdated: { label: `v${provenance.gamePatch} 跨版本`, cls: 'review' },
          deprecated: { label: `v${provenance.gamePatch} 已失效`, cls: 'deprecated' },
        };
        const info = map[provenance.freshness] || map.current;
        const sourceText = (provenance.sources || []).map((s) => s.label).join(' · ');
        this.setData({
          freshnessLabel: info.label,
          freshnessClass: info.cls,
          sourceText,
        });
      }
    },
  },

  methods: {
    syncVoteFromStore(emitIfRemoved = false) {
      const { targetId, targetType } = this.properties;
      if (!targetId) return;
      const latest = getVoteState(targetId, (targetType || 'combo') as VoteRecord['targetType']);
      this.setData({ vote: latest });
      if (emitIfRemoved && latest.status === 'auto_removed') {
        this.triggerEvent('removed', { targetId });
      }
    },

    async onVote(e: WechatMiniprogram.TouchEvent<{ val: string }>) {
      const val = Number(e.currentTarget.dataset.val) as 1 | -1;
      const { targetId, targetType, provenance } = this.properties;
      if (!targetId) return;

      const gamePatch = (provenance as DataProvenance | null)?.gamePatch || '16.24';
      const next = await submitVote(targetId, targetType as VoteRecord['targetType'], val, gamePatch);
      this.setData({ vote: next });

      if (next.status === 'auto_removed') {
        wx.showToast({
          title: `踩减赞超 ${getNetDislikesThreshold()}，已自动移除`,
          icon: 'none',
          duration: 2400,
        });
        this.triggerEvent('removed', { targetId });
      } else if (next.myVote === 1) {
        wx.showToast({ title: '已点赞', icon: 'none', duration: 900 });
      } else if (next.myVote === -1) {
        wx.showToast({ title: '已反馈点踩', icon: 'none', duration: 900 });
      }
    },
  },
});
