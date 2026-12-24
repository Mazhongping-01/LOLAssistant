const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { clientPatchVersion = '' } = event || {};

  // 1. 读取全局热配置（版本号、云存储包 fileID、赞踩移除阈值）
  let config = {
    currentPatch: '16.24',
    minClientSchemaVersion: 1,
    updatedAt: '',
    bundleFileId: '',
    autoRemoveRule: { enabled: true, netDislikesThreshold: 50 },
  };
  try {
    const cfgRes = await db.collection('meta_config').doc('global').get();
    if (cfgRes && cfgRes.data) {
      config = { ...config, ...cfgRes.data };
    }
  } catch (e) {
    // 首次未初始化集合时返回默认配置
  }

  // 2. 获取当前版本的真实赞踩统计与已下架列表
  let statsSnapshot = [];
  let removedTargetIds = [];
  try {
    const statRes = await db
      .collection('feedback_stats')
      .where({ gamePatch: config.currentPatch })
      .limit(500)
      .get();
    statsSnapshot = (statRes.data || []).map((item) => ({
      targetId: item.targetId,
      targetType: item.targetType || 'combo',
      likes: item.likes || 0,
      dislikes: item.dislikes || 0,
      status: item.status === 'auto_removed' ? 'auto_removed' : 'active',
    }));
    removedTargetIds = statsSnapshot
      .filter((s) => s.status === 'auto_removed')
      .map((s) => s.targetId);
  } catch (e) {
    statsSnapshot = [];
    removedTargetIds = [];
  }

  // 3. 获取当前用户在本版本的投票记录
  let myVotes = [];
  if (OPENID) {
    try {
      const voteRes = await db
        .collection('user_votes')
        .where({ openid: OPENID, gamePatch: config.currentPatch })
        .limit(300)
        .get();
      myVotes = (voteRes.data || []).map((v) => ({
        targetId: v.targetId,
        vote: v.vote || 0,
      }));
    } catch (e) {
      myVotes = [];
    }
  }

  // 4. 获取维护者已审核通过的动态投喂套路
  let approvedCombos = [];
  try {
    const appRes = await db
      .collection('approved_combos')
      .orderBy('approvedAt', 'desc')
      .limit(100)
      .get();
    approvedCombos = appRes.data || [];
  } catch (e) {
    approvedCombos = [];
  }

  // 5. 如版本有更新且配置了云存储包，拉取最新 JSON 下发
  let bundle = null;
  if (config.bundleFileId && clientPatchVersion !== config.currentPatch) {
    try {
      const fileRes = await cloud.downloadFile({ fileID: config.bundleFileId });
      bundle = JSON.parse(fileRes.fileContent.toString('utf8'));
    } catch (e) {
      bundle = null;
    }
  }

  return {
    ok: true,
    patchVersion: config.currentPatch,
    minClientSchemaVersion: Number(config.minClientSchemaVersion || 1),
    updatedAt: config.updatedAt,
    netDislikesThreshold: config.autoRemoveRule?.netDislikesThreshold || 50,
    removedTargetIds,
    statsSnapshot,
    myVotes,
    approvedCombos,
    bundle,
  };
};
