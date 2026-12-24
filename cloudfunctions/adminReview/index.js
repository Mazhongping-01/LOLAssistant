const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 内置基础实体中文名/黑话 → 标准 ID 字典（当云存储有新版本包时会自动叠加扩展）
const BASE_LEXICON = {
  champions: [
    { id: 'brand', keys: ['布兰德', '复仇焰魂', '火男'] },
    { id: 'jinx', keys: ['金克丝', '暴走萝莉', '金克斯', '萝莉'] },
    { id: 'ezreal', keys: ['伊泽瑞尔', '探险家', 'ez', '小黄毛'] },
    { id: 'malphite', keys: ['墨菲特', '熔岩巨兽', '石头人', '混分巨兽'] },
    { id: 'lux', keys: ['拉克丝', '光辉女郎', '光辉'] },
    { id: 'vayne', keys: ['薇恩', '暗夜猎手', 'vn'] },
    { id: 'jayce', keys: ['杰斯', '未来守护者'] },
    { id: 'pyke', keys: ['派克', '血港鬼影', '水鬼'] },
    { id: 'yasuo', keys: ['亚索', '疾风剑豪', '风男', '快乐风男', '压缩'] },
    { id: 'sylas', keys: ['塞拉斯', '解脱者', '偷男'] },
    { id: 'katarina', keys: ['卡特琳娜', '不祥之刃', '卡特'] },
    { id: 'soraka', keys: ['索拉卡', '众星之子', '奶妈', '星妈'] },
  ],
  augments: [
    { id: 'jeweled_gauntlet', keys: ['珠光护手', '宝石手套', '法爆', '珠光'] },
    { id: 'eureka', keys: ['尤里卡', '灵光一闪'] },
    { id: 'cant_touch_this', keys: ['你摸不到', '别想碰我'] },
    { id: 'blade_waltz', keys: ['利刃华尔兹', '华尔兹'] },
    { id: 'infernal_conduit', keys: ['炼狱导管', '导管'] },
    { id: 'dual_wield', keys: ['双刀流', '双刀'] },
    { id: 'goliath', keys: ['歌利亚巨人', '歌利亚'] },
    { id: 'giant_slayer', keys: ['巨人杀手', '巨杀'] },
    { id: 'glass_cannon', keys: ['玻璃大炮'] },
    { id: 'culling', keys: ['砍伤'] },
    { id: 'apex_inventor', keys: ['尖端发明家', '发明家'] },
    { id: 'its_killing_time', keys: ['杀戮时间到了', '杀戮时间', '劫大招'] },
    { id: 'vampirism', keys: ['吸血习性', '全能吸血'] },
    { id: 'celestial_body', keys: ['星界躯体'] },
    { id: 'magic_missile', keys: ['魔法飞弹', '飞弹'] },
    { id: 'phenomenal_evil', keys: ['邪恶化身', '全能灵魂', '叠法强'] },
    { id: 'flashy', keys: ['闪光侠', '三闪'] },
    { id: 'cheating_recall', keys: ['作弊！我能回城', '作弊我能回城', '回城'] },
    { id: 'deft', keys: ['敏捷', '灵巧'] },
    { id: 'erosion', keys: ['侵蚀'] },
    { id: 'first_aid_kit', keys: ['急救包'] },
    { id: 'buff_buddies', keys: ['增益伙伴', '双buff', '红蓝buff'] },
    { id: 'blunt_force', keys: ['钝击之力'] },
    { id: 'adapt', keys: ['攻防转化', '适应之力'] },
    { id: 'dive_bomber', keys: ['俯冲轰炸', '自爆'] },
    { id: 'adamant', keys: ['坚定'] },
  ],
  items: [
    { id: '3020', keys: ['法师之靴', '法穿鞋'] },
    { id: '3006', keys: ['狂战士胫甲', '攻速鞋'] },
    { id: '3158', keys: ['明朗之靴', 'cd鞋', '明朗鞋'] },
    { id: '3047', keys: ['铁板靴', '布甲鞋'] },
    { id: '3111', keys: ['水银之靴', '魔抗鞋', '水银鞋'] },
    { id: '6653', keys: ['兰德里的折磨', '大面具', '面具'] },
    { id: '2503', keys: ['黯炎火炬', '黑火炬'] },
    { id: '4645', keys: ['影焰'] },
    { id: '3089', keys: ['灭世者的死亡之帽', '大帽', '帽子'] },
    { id: '3157', keys: ['中娅沙漏', '金身', '中娅'] },
    { id: '3116', keys: ['瑞莱的冰晶节杖', '冰杖'] },
    { id: '3135', keys: ['虚空之杖', '法穿棒'] },
    { id: '3165', keys: ['莫雷洛秘典', '鬼书'] },
    { id: '6655', keys: ['卢登的配枪', '卢登'] },
    { id: '3031', keys: ['无尽之刃', '无尽'] },
    { id: '6672', keys: ['海妖杀手', '海妖'] },
    { id: '3085', keys: ['卢安娜的飓风', '飓风'] },
    { id: '3036', keys: ['多米尼克领主的致意', '大穿甲'] },
    { id: '3033', keys: ['凡性的提醒', '重伤穿甲'] },
    { id: '3153', keys: ['破败王者之刃', '破败'] },
    { id: '3124', keys: ['鬼索的狂暴之刃', '羊刀'] },
    { id: '3091', keys: ['智慧末刃'] },
    { id: '3042', keys: ['魔宗', '魔切'] },
    { id: '3078', keys: ['三相之力', '三相'] },
    { id: '6694', keys: ['赛瑞尔达的怨恨', '赛瑞尔达'] },
    { id: '6676', keys: ['收集者'] },
    { id: '3142', keys: ['幽梦之灵', '幽梦'] },
    { id: '6698', keys: ['亵渎九头蛇'] },
    { id: '3084', keys: ['心之钢'] },
    { id: '2502', keys: ['无终恨意'] },
    { id: '3068', keys: ['日炎圣盾', '日炎'] },
    { id: '2501', keys: ['霸王血铠', '血铠'] },
    { id: '3065', keys: ['振奋盔甲', '绿甲'] },
    { id: '3075', keys: ['荆棘之甲', '反甲'] },
    { id: '6610', keys: ['焚天'] },
    { id: '3083', keys: ['狂徒铠甲', '狂徒'] },
    { id: '3504', keys: ['炽热香炉', '香炉'] },
    { id: '6617', keys: ['月石再生器', '月石'] },
    { id: '3107', keys: ['救赎'] },
  ],
};

function isAuthorizedAdmin(openid) {
  const raw = process.env.ADMIN_OPENIDS || '';
  const allowList = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return allowList.length > 0 && allowList.includes(openid);
}

function resolveIdsFromMentions(nameList, rawCorpus, entries, maxCount = 6) {
  const found = [];
  const lowerCorpus = String(rawCorpus || '').toLowerCase();
  const normalizedNames = (Array.isArray(nameList) ? nameList : [])
    .map((s) => String(s || '').trim().toLowerCase())
    .filter(Boolean);

  // 1) 先按 AI 提取的明确名称匹配
  for (const targetName of normalizedNames) {
    for (const entry of entries) {
      if (found.includes(entry.id)) continue;
      const hit = entry.keys.some((k) => {
        const lk = k.toLowerCase();
        return targetName === lk || targetName.includes(lk) || lk.includes(targetName);
      });
      if (hit) {
        found.push(entry.id);
        break;
      }
    }
    if (found.length >= maxCount) return found;
  }

  // 2) 再从原始投喂文本中补充扫描关键词（即使未配 DeepSeek 也能提取出标准 ID）
  if (lowerCorpus) {
    for (const entry of entries) {
      if (found.includes(entry.id)) continue;
      if (entry.keys.some((k) => lowerCorpus.includes(k.toLowerCase()))) {
        found.push(entry.id);
        if (found.length >= maxCount) break;
      }
    }
  }

  return found;
}

/**
 * 将投喂记录（无论是否有 DeepSeek extractedDraft）转换为结构完整、带标准实体 ID 的 ComboBuild
 */
function buildApprovedComboFromSubmission(submissionId, sub, currentPatch = '16.24', lexicon = BASE_LEXICON) {
  const draft = (sub && sub.extractedDraft && typeof sub.extractedDraft === 'object') ? sub.extractedDraft : {};
  const rawCorpus = `${(sub && sub.championHint) || ''} ${(sub && sub.rawText) || ''}`.trim();

  const championIds = resolveIdsFromMentions(draft.championNames, rawCorpus, lexicon.champions, 5);
  const coreAugmentIds = resolveIdsFromMentions(draft.coreAugmentNames, rawCorpus, lexicon.augments, 4);
  const coreItemIds = resolveIdsFromMentions(draft.coreItemNames, rawCorpus, lexicon.items, 5);

  const validStyles = ['爆发', '无限火力', '特效机关枪', '不死战神', '整活黑科技', '刺客秒杀'];
  const styleTag = validStyles.includes(draft.styleTag) ? draft.styleTag : '整活黑科技';

  const validEnemyTags = ['tanks', 'fighters', 'squishy', 'immobile', 'healing', 'assassins'];
  const counterEnemyComps = Array.isArray(draft.counterEnemyComps)
    ? draft.counterEnemyComps.filter((t) => validEnemyTags.includes(t))
    : [];
  if (counterEnemyComps.length === 0) {
    if (/肉|坦克|前排/.test(rawCorpus)) counterEnemyComps.push('tanks');
    if (/脆皮|秒杀|核弹/.test(rawCorpus)) counterEnemyComps.push('squishy');
    if (/奶|回复|回血/.test(rawCorpus)) counterEnemyComps.push('healing');
    if (counterEnemyComps.length === 0) counterEnemyComps.push('squishy');
  }

  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const cst = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;

  const fallbackTitle =
    sub && sub.championHint
      ? `${sub.championHint}玩家精选黑科技`
      : '社区精选黑科技套路';

  const gameplay =
    Array.isArray(draft.gameplay) && draft.gameplay.length > 0
      ? draft.gameplay
      : String((sub && sub.rawText) || '')
          .split(/[\n。；;]+/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 4);

  return {
    id: `usr_${submissionId}`,
    name: draft.name || fallbackTitle,
    subtitle: draft.subtitle || String((sub && sub.rawText) || '').slice(0, 44),
    styleTag,
    difficulty: '中等',
    funScore: 5,
    winPower: 4,
    coreAugmentIds,
    bonusAugmentIds: [],
    championIds,
    coreItemIds,
    anvilPriorities: [],
    allySynergy:
      Array.isArray(draft.allySynergy) && draft.allySynergy.length > 0
        ? draft.allySynergy
        : ['灵活百搭，根据阵容补控制或前排'],
    counterEnemyComps,
    avoidEnemyComps: [],
    gameplay: gameplay.length > 0 ? gameplay : ['实战投喂精选构筑'],
    counters: '',
    provenance: {
      gamePatch: currentPatch,
      generatedAt: (sub && sub.generatedAt) || cst,
      verifiedAt: cst,
      freshness: 'current',
      sources: [
        {
          type: 'user_submit',
          label: '社区玩家投喂 · 维护者审核上线',
          refUrl: (sub && sub.sourceUrl) || '',
        },
      ],
    },
  };
}

async function getGlobalConfig() {
  const fallback = {
    currentPatch: '16.24',
    bundleFileId: '',
    autoRemoveRule: { enabled: true, netDislikesThreshold: 50 },
  };
  try {
    const cfg = await db.collection('meta_config').doc('global').get();
    if (cfg && cfg.data) {
      return { ...fallback, ...cfg.data };
    }
  } catch (e) {
    // ignore
  }
  return fallback;
}

async function loadExtendedLexicon(bundleFileId) {
  if (!bundleFileId) return BASE_LEXICON;
  try {
    const fileRes = await cloud.downloadFile({ fileID: bundleFileId });
    const bundle = JSON.parse(fileRes.fileContent.toString('utf8'));
    const champions = [...BASE_LEXICON.champions];
    for (const c of bundle.champions || []) {
      if (c && c.id && !champions.some((x) => x.id === c.id)) {
        champions.push({
          id: c.id,
          keys: [c.title, c.name, ...(c.aliases || [])].filter(Boolean),
        });
      }
    }
    const augments = [...BASE_LEXICON.augments];
    for (const a of bundle.augments || []) {
      if (a && a.id && !augments.some((x) => x.id === a.id)) {
        augments.push({
          id: a.id,
          keys: [a.name, ...(a.aliases || [])].filter(Boolean),
        });
      }
    }
    const items = [...BASE_LEXICON.items];
    for (const [id, it] of Object.entries(bundle.items || {})) {
      if (it && !items.some((x) => x.id === id)) {
        items.push({
          id,
          keys: [it.name, it.shortTag].filter(Boolean),
        });
      }
    }
    return { champions, augments, items };
  } catch (e) {
    return BASE_LEXICON;
  }
}

exports.BASE_LEXICON = BASE_LEXICON;
exports.buildApprovedComboFromSubmission = buildApprovedComboFromSubmission;

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { action } = event || {};

  if (!isAuthorizedAdmin(OPENID)) {
    return {
      ok: false,
      isAdmin: false,
      message: `无维护者权限（请将你的 OpenID: ${OPENID || 'unknown'} 加入云函数环境变量 ADMIN_OPENIDS）`,
    };
  }

  const globalCfg = await getGlobalConfig();
  const currentPatch = globalCfg.currentPatch || '16.24';

  if (action === 'listDashboard') {
    const threshold = Number(
      (globalCfg.autoRemoveRule && globalCfg.autoRemoveRule.netDislikesThreshold) || 50
    );

    let submissions = [];
    try {
      const subRes = await db
        .collection('combo_submissions')
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();
      submissions = subRes.data || [];
    } catch (e) {
      submissions = [];
    }

    let removedTargets = [];
    try {
      const rmRes = await db
        .collection('feedback_stats')
        .where({ status: 'auto_removed', gamePatch: currentPatch })
        .limit(100)
        .get();
      removedTargets = (rmRes.data || []).map((item) => {
        const patch = item.gamePatch || currentPatch;
        return {
          ...item,
          gamePatch: patch,
          rowKey: item._id || `${item.targetId}_${patch}`,
        };
      });
    } catch (e) {
      removedTargets = [];
    }

    return {
      ok: true,
      isAdmin: true,
      threshold,
      submissions,
      removedTargets,
    };
  }

  if (action === 'updateThreshold') {
    const val = Number(event.threshold);
    if (!val || val < 1) {
      return { ok: false, message: '阈值必须是大于 0 的整数' };
    }
    try {
      await db.collection('meta_config').doc('global').update({
        data: {
          'autoRemoveRule.netDislikesThreshold': val,
          'autoRemoveRule.enabled': true,
        },
      });
    } catch (e) {
      await db.collection('meta_config').doc('global').set({
        data: {
          currentPatch,
          autoRemoveRule: { enabled: true, netDislikesThreshold: val },
        },
      });
    }
    return { ok: true, threshold: val };
  }

  if (action === 'reviewSubmission') {
    const { submissionId, decision } = event;
    if (!submissionId || !['approved', 'rejected'].includes(decision)) {
      return { ok: false, message: '参数无效' };
    }

    const subSnap = await db.collection('combo_submissions').doc(submissionId).get();
    const sub = subSnap.data;
    await db.collection('combo_submissions').doc(submissionId).update({
      data: {
        auditStatus: decision,
        reviewedAt: db.serverDate(),
      },
    });

    if (decision === 'approved' && sub) {
      const lexicon = await loadExtendedLexicon(globalCfg.bundleFileId);
      const comboDoc = buildApprovedComboFromSubmission(submissionId, sub, currentPatch, lexicon);
      await db.collection('approved_combos').doc(comboDoc.id).set({
        data: {
          ...comboDoc,
          approvedAt: db.serverDate(),
        },
      });
    }

    return { ok: true };
  }

  if (action === 'restoreTarget') {
    const { targetId } = event;
    const targetPatch = event.gamePatch || currentPatch;
    if (!targetId) return { ok: false, message: '缺少 targetId' };

    await db
      .collection('feedback_stats')
      .where({ targetId, gamePatch: targetPatch })
      .update({
        data: {
          status: 'active',
          likes: 0,
          dislikes: 0,
          removedReason: '',
          restoredAt: db.serverDate(),
        },
      });

    // 同步清理当前版本该条目的历史旧投票明细，避免旧点踩记录残留导致计数错位
    try {
      await db.collection('user_votes').where({ targetId, gamePatch: targetPatch }).remove();
    } catch (e) {
      // ignore if collection empty
    }

    return { ok: true };
  }

  return { ok: false, message: '未知管理操作' };
};
