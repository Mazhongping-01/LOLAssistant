const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

/**
 * 赞踩投票云函数（数据库事务版）
 * - 使用 db.runTransaction 保证并发投票不丢票
 * - 当 dislikes - likes > netDislikesThreshold（默认 50）时置为 auto_removed 并锁定，
 *   锁定后仅维护者可通过 adminReview 恢复上架
 */
exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { targetId, targetType = 'combo', vote = 0, gamePatch = '16.24' } = event || {};

  if (!OPENID || !targetId || ![1, -1, 0].includes(vote)) {
    return { ok: false, message: '参数无效' };
  }

  let threshold = 50;
  let ruleEnabled = true;
  try {
    const cfg = await db.collection('meta_config').doc('global').get();
    if (cfg.data && cfg.data.autoRemoveRule) {
      threshold = Number(
        cfg.data.autoRemoveRule.netDislikesThreshold !== undefined
          ? cfg.data.autoRemoveRule.netDislikesThreshold
          : 50
      );
      ruleEnabled = cfg.data.autoRemoveRule.enabled !== false;
    }
  } catch (e) {
    // 默认阈值 50
  }

  const voteDocId = `${OPENID}_${targetId}_${gamePatch}`;
  const statsDocId = `${targetId}_${gamePatch}`;

  try {
    const result = await db.runTransaction(async (transaction) => {
      let statData = null;
      try {
        const statSnap = await transaction.collection('feedback_stats').doc(statsDocId).get();
        statData = statSnap.data || null;
      } catch (e) {
        statData = null;
      }

      // 若已锁定软下架，直接保持锁定，不再被普通点赞恢复
      if (statData && statData.status === 'auto_removed') {
        return {
          likes: statData.likes || 0,
          dislikes: statData.dislikes || 0,
          status: 'auto_removed',
          locked: true,
        };
      }

      let prevVote = 0;
      try {
        const prevSnap = await transaction.collection('user_votes').doc(voteDocId).get();
        prevVote = (prevSnap.data && prevSnap.data.vote) || 0;
      } catch (e) {
        prevVote = 0;
      }

      let likes = (statData && statData.likes) || 0;
      let dislikes = (statData && statData.dislikes) || 0;

      if (prevVote === 1) likes = Math.max(0, likes - 1);
      if (prevVote === -1) dislikes = Math.max(0, dislikes - 1);
      if (vote === 1) likes += 1;
      if (vote === -1) dislikes += 1;

      const shouldRemove = ruleEnabled && dislikes - likes > threshold;
      const status = shouldRemove ? 'auto_removed' : 'active';

      await transaction.collection('user_votes').doc(voteDocId).set({
        data: {
          openid: OPENID,
          targetId,
          targetType,
          gamePatch,
          vote,
          updatedAt: db.serverDate(),
        },
      });

      await transaction.collection('feedback_stats').doc(statsDocId).set({
        data: {
          targetId,
          targetType,
          gamePatch,
          likes,
          dislikes,
          status,
          removedReason: shouldRemove ? `net_dislikes_exceeded_${threshold}` : '',
          updatedAt: db.serverDate(),
        },
      });

      return { likes, dislikes, status, locked: false };
    });

    return {
      ok: true,
      likes: result.likes,
      dislikes: result.dislikes,
      status: result.status,
      locked: result.locked,
      threshold,
    };
  } catch (err) {
    return {
      ok: false,
      message: '投票繁忙，请重试',
      error: String(err && err.message ? err.message : err),
    };
  }
};
