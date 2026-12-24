const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { action } = event || {};

  if (!OPENID) {
    return { ok: false, message: '未获取到用户身份' };
  }

  if (action === 'getUserData') {
    let championIds = [];
    let favoritesUpdatedAt = 0;
    let matches = [];
    try {
      const favDoc = await db.collection('user_favorites').doc(OPENID).get();
      if (favDoc && favDoc.data) {
        championIds = Array.isArray(favDoc.data.championIds) ? favDoc.data.championIds : [];
        favoritesUpdatedAt = Number(favDoc.data.clientUpdatedAt || 0);
      }
    } catch (e) {
      championIds = [];
      favoritesUpdatedAt = 0;
    }

    try {
      const matchRes = await db
        .collection('match_records')
        .where({ openid: OPENID })
        .orderBy('createdAt', 'desc')
        .limit(100)
        .get();
      matches = matchRes.data || [];
    } catch (e) {
      matches = [];
    }

    return { ok: true, championIds, favoritesUpdatedAt, matches };
  }

  if (action === 'setFavorites') {
    await db.collection('user_favorites').doc(OPENID).set({
      data: {
        championIds: Array.isArray(event.championIds) ? event.championIds : [],
        clientUpdatedAt: Number(event.clientUpdatedAt || Date.now()),
        updatedAt: db.serverDate(),
      },
    });
    return { ok: true };
  }

  if (action === 'addMatch' && event.record && event.record.id) {
    const docId = `${OPENID}_${event.record.id}`;
    await db.collection('match_records').doc(docId).set({
      data: {
        ...event.record,
        openid: OPENID,
        updatedAt: db.serverDate(),
      },
    });
    return { ok: true };
  }

  if (action === 'deleteMatch' && event.matchId) {
    await db
      .collection('match_records')
      .where({
        id: event.matchId,
        openid: OPENID,
      })
      .remove();
    return { ok: true };
  }

  return { ok: false, message: '未知 action' };
};
