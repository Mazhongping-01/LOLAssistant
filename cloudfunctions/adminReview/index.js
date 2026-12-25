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
    { id: 'masteryi', keys: ['易', '无极剑圣', '剑圣', '易大师'] },
    { id: 'jax', keys: ['贾克斯', '武器大师', '武器'] },
    { id: 'caitlyn', keys: ['凯特琳', '皮城女警', '女警'] },
    { id: 'twitch', keys: ['图奇', '瘟疫之源', '老鼠'] },
    { id: 'kogmaw', keys: ['克格莫', '深渊巨口', '大嘴'] },
    { id: 'amumu', keys: ['阿木木', '殇之木乃伊', '木木'] },
    { id: 'sion', keys: ['塞恩', '亡灵战神', '老司机'] },
    { id: 'xerath', keys: ['泽拉斯', '远古巫灵', '法术炮台'] },
    { id: 'ziggs', keys: ['吉格斯', '爆破鬼才', '炸弹人'] },
    { id: 'veigar', keys: ['维迦', '邪恶小法师', '小法', '小法师'] },
    { id: 'syndra', keys: ['辛德拉', '暗黑元首', '球女'] },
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
    { id: 'phenomenal_evil', keys: ['邪恶化身', '全能灵魂', '超凡邪恶', '叠法强'] },
    { id: 'flashy', keys: ['闪光侠', '三闪'] },
    { id: 'cheating_recall', keys: ['作弊！我能回城', '作弊我能回城', '回城'] },
    { id: 'deft', keys: ['敏捷', '灵巧'] },
    { id: 'erosion', keys: ['侵蚀'] },
    { id: 'first_aid_kit', keys: ['急救包'] },
    { id: 'buff_buddies', keys: ['增益伙伴', '双buff', '红蓝buff'] },
    { id: 'blunt_force', keys: ['钝击之力'] },
    { id: 'adapt', keys: ['攻防转化', '适应之力', '物理转魔法', '物转法'] },
    { id: 'dive_bomber', keys: ['俯冲轰炸', '自爆'] },
    { id: 'adamant', keys: ['坚定'] },
    { id: 'mystic_punch', keys: ['秘术冲拳', '冲拳'] },
    { id: 'ethereal_weapon', keys: ['虚幻武器'] },
    { id: 'scopiest_weapons', keys: ['最万用的瞄准镜', '万用瞄准镜', '瞄准镜'] },
    { id: 'its_critical', keys: ['关键暴击'] },
    { id: 'skilled_sniper', keys: ['老练狙神', '狙神'] },
    { id: 'typhoon', keys: ['台风'] },
    { id: 'masterof_duality', keys: ['物法皆修'] },
    { id: 'firebrand', keys: ['火上浇油'] },
    { id: 'esc_apade', keys: ['魔法转物理', '法转物'] },
    { id: 'courageofthe_colossus', keys: ['巨像的勇气', '巨像'] },
    { id: 'slow_cooker', keys: ['慢炖'] },
    { id: 'impassable', keys: ['不动如山'] },
    { id: 'trueshot_prodigy', keys: ['精准奇才'] },
    { id: 'spellwake', keys: ['法术苏醒'] },
    { id: 'mindto_matter', keys: ['由心及物'] },
    { id: 'big_brain', keys: ['超强大脑'] },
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
    { id: '6333', keys: ['死亡之舞', '死舞'] },
    { id: '3748', keys: ['巨型九头蛇', '巨九'] },
    { id: '3161', keys: ['朔极之矛', '青龙刀'] },
    { id: '3094', keys: ['疾射火炮', '火炮'] },
    { id: '3072', keys: ['饮血剑', '饮血'] },
    { id: '4628', keys: ['视界专注', '视界'] },
    { id: '3003', keys: ['大天使之杖', '大天使', '炽天使'] },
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
  const rawDraft = (sub && (sub.extractedDraft || sub.extractedCombo)) || null;
  const draft = rawDraft && typeof rawDraft === 'object' ? rawDraft : {};
  const rawCorpus = `${(sub && sub.championHint) || ''} ${(sub && sub.rawText) || ''}`.trim();

  const championIds =
    Array.isArray(draft.championIds) && draft.championIds.length > 0
      ? draft.championIds
      : resolveIdsFromMentions(draft.championNames, rawCorpus, lexicon.champions, 5);
  const coreAugmentIds =
    Array.isArray(draft.coreAugmentIds) && draft.coreAugmentIds.length > 0
      ? draft.coreAugmentIds
      : resolveIdsFromMentions(draft.coreAugmentNames, rawCorpus, lexicon.augments, 4);
  const coreItemIds =
    Array.isArray(draft.coreItemIds) && draft.coreItemIds.length > 0
      ? draft.coreItemIds
      : resolveIdsFromMentions(draft.coreItemNames, rawCorpus, lexicon.items, 5);
  const bonusAugmentIds = Array.isArray(draft.bonusAugmentIds) ? draft.bonusAugmentIds : [];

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
    bonusAugmentIds,
    championIds,
    coreItemIds,
    situationalItemIds: Array.isArray(draft.situationalItemIds) ? draft.situationalItemIds : [],
    anvilPriorities: Array.isArray(draft.anvilPriorities) ? draft.anvilPriorities : [],
    allySynergy:
      Array.isArray(draft.allySynergy) && draft.allySynergy.length > 0
        ? draft.allySynergy
        : ['灵活百搭，根据阵容补控制或前排'],
    counterEnemyComps,
    avoidEnemyComps: Array.isArray(draft.avoidEnemyComps) ? draft.avoidEnemyComps : [],
    gameplay: gameplay.length > 0 ? gameplay : ['实战投喂精选构筑'],
    counters: draft.counters || '',
    provenance: {
      gamePatch: currentPatch,
      generatedAt: (sub && sub.generatedAt) || cst,
      verifiedAt: cst,
      freshness: 'current',
      sources:
        draft.provenance && Array.isArray(draft.provenance.sources) && draft.provenance.sources.length > 0
          ? draft.provenance.sources
          : [
              {
                type: 'user_submit',
                label: '社区投喂 / 多源采集 · 维护者审核上线',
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

const CLOUD_BOOT_IDS = new Set(['3020', '3006', '3158', '3047', '3111', '3009', '3117', '2422']);

function buildCloudSituationalClause(itemId, itemName) {
  if (['3157', '3026', '3053', '3102', '6333'].includes(itemId)) {
    return `敌方刺客或强突脸多时可替换【${itemName}】保命`;
  }
  if (['3165', '3033', '3075', '6609'].includes(itemId)) {
    return `敌方强回复奶妈多时可替换【${itemName}】挂重伤`;
  }
  if (['3135', '3036', '6694', '3071'].includes(itemId)) {
    return `敌方前排抗性成型时可补【${itemName}】破防`;
  }
  if (['3111', '3065', '3091', '3156', '4401'].includes(itemId)) {
    return `敌方法系爆发或控制多时可换【${itemName}】`;
  }
  if (['3158', '3009'].includes(itemId)) {
    return `追求技能循环或拉扯移速时鞋靴可换【${itemName}】`;
  }
  return `特定阵容下末位装备可替换为【${itemName}】`;
}

function mergeCloudComboIntoTarget(base, incoming, currentPatch, lexicon = BASE_LEXICON) {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const cst = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;

  const sharedCoreAugs = (base.coreAugmentIds || []).filter((id) =>
    (incoming.coreAugmentIds || []).includes(id)
  );
  const nextCoreAugs = sharedCoreAugs.length > 0 ? sharedCoreAugs : [...(base.coreAugmentIds || [])];
  const diffAugs = [...(base.coreAugmentIds || []), ...(incoming.coreAugmentIds || [])].filter(
    (id) => !nextCoreAugs.includes(id)
  );
  const nextBonusAugs = Array.from(
    new Set([...diffAugs, ...(base.bonusAugmentIds || []), ...(incoming.bonusAugmentIds || [])])
  )
    .filter((id) => !nextCoreAugs.includes(id))
    .slice(0, 5);

  const baseBoot = (base.coreItemIds || []).find((id) => CLOUD_BOOT_IDS.has(id)) || '';
  const incBoot = (incoming.coreItemIds || []).find((id) => CLOUD_BOOT_IDS.has(id)) || '';
  const primaryBoot = baseBoot || incBoot;
  const extraBoot = baseBoot && incBoot && baseBoot !== incBoot ? incBoot : '';

  const baseMajors = (base.coreItemIds || []).filter((id) => !CLOUD_BOOT_IDS.has(id));
  const incMajors = (incoming.coreItemIds || []).filter((id) => !CLOUD_BOOT_IDS.has(id));
  const sharedMajors = baseMajors.filter((id) => incMajors.includes(id));
  const baseOnly = baseMajors.filter((id) => !incMajors.includes(id));
  const incOnly = incMajors.filter((id) => !baseMajors.includes(id));

  const targetCount = Math.min(4, Math.max(sharedMajors.length, Math.min(baseMajors.length, 3)));
  const nextMajors = [...sharedMajors];
  for (const id of [...baseOnly, ...incOnly]) {
    if (nextMajors.length >= targetCount) break;
    if (!nextMajors.includes(id)) nextMajors.push(id);
  }
  const nextCoreItems = primaryBoot ? [primaryBoot, ...nextMajors] : nextMajors;
  const leftover = [...baseOnly, ...incOnly, ...(extraBoot ? [extraBoot] : [])].filter(
    (id) => !nextCoreItems.includes(id)
  );
  const nextSituationalItems = Array.from(
    new Set([...leftover, ...(base.situationalItemIds || []), ...(incoming.situationalItemIds || [])])
  )
    .filter((id) => !nextCoreItems.includes(id))
    .slice(0, 4);

  const itemNameMap = new Map(
    ((lexicon && lexicon.items) || []).map((entry) => [entry.id, (entry.keys && entry.keys[0]) || entry.id])
  );
  let nextCounters = base.counters || incoming.counters || '';
  for (const sitId of leftover) {
    const itemName = itemNameMap.get(sitId);
    if (itemName && !nextCounters.includes(itemName)) {
      const clause = buildCloudSituationalClause(sitId, itemName);
      nextCounters = nextCounters ? `${nextCounters}；${clause}` : clause;
    }
  }

  const nextChamps = Array.from(
    new Set([...(base.championIds || []), ...(incoming.championIds || [])])
  ).slice(0, 6);

  const seenSrc = new Set();
  const nextSources = [];
  for (const s of [...(base.provenance?.sources || []), ...(incoming.provenance?.sources || [])]) {
    if (!s) continue;
    const k = (s.refUrl || `${s.type}:${s.label}`).toLowerCase();
    if (!seenSrc.has(k)) {
      seenSrc.add(k);
      nextSources.push(s);
    }
  }

  return {
    ...base,
    coreAugmentIds: nextCoreAugs,
    bonusAugmentIds: nextBonusAugs,
    championIds: nextChamps,
    coreItemIds: nextCoreItems,
    situationalItemIds: nextSituationalItems,
    counters: nextCounters,
    provenance: {
      ...(base.provenance || {}),
      gamePatch: currentPatch,
      verifiedAt: cst,
      freshness: 'current',
      sources: nextSources,
    },
  };
}

exports.BASE_LEXICON = BASE_LEXICON;
exports.buildApprovedComboFromSubmission = buildApprovedComboFromSubmission;
exports.mergeCloudComboIntoTarget = mergeCloudComboIntoTarget;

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
    const {
      submissionId,
      decision,
      similarTargetId: explicitTargetId,
      submissionPayload,
      targetBaseCombo,
    } = event;
    if (!submissionId || !['approved', 'merged', 'rejected'].includes(decision)) {
      return { ok: false, message: '参数无效' };
    }

    let sub = null;
    try {
      const subSnap = await db.collection('combo_submissions').doc(submissionId).get();
      sub = subSnap && subSnap.data ? subSnap.data : null;
    } catch (e) {
      sub = null;
    }
    if (!sub && submissionPayload && typeof submissionPayload === 'object') {
      sub = submissionPayload;
    }

    try {
      await db.collection('combo_submissions').doc(submissionId).update({
        data: {
          auditStatus: decision,
          reviewedAt: db.serverDate(),
        },
      });
    } catch (e) {
      if (sub) {
        const { id: _ignoreId, _id: _ignoreDocId, ...restSub } = sub;
        await db.collection('combo_submissions').doc(submissionId).set({
          data: {
            ...restSub,
            auditStatus: decision,
            createdAt: db.serverDate(),
            reviewedAt: db.serverDate(),
          },
        });
      }
    }

    if (decision === 'rejected' || decision === 'merged') {
      try {
        await db.collection('approved_combos').doc(`usr_${submissionId}`).remove();
      } catch (e) {
        // ignore if standalone doc did not exist
      }
    }

    if ((decision === 'approved' || decision === 'merged') && sub) {
      const lexicon = await loadExtendedLexicon(globalCfg.bundleFileId);
      const comboDoc = buildApprovedComboFromSubmission(submissionId, sub, currentPatch, lexicon);
      const targetComboId = explicitTargetId || sub.similarTargetId || '';

      if (decision === 'merged' && targetComboId) {
        let baseCombo = null;
        try {
          const existingApproved = await db.collection('approved_combos').doc(targetComboId).get();
          if (existingApproved && existingApproved.data) {
            baseCombo = existingApproved.data;
          }
        } catch (e) {
          baseCombo = null;
        }
        if (!baseCombo && globalCfg.bundleFileId) {
          try {
            const fileRes = await cloud.downloadFile({ fileID: globalCfg.bundleFileId });
            const bundle = JSON.parse(fileRes.fileContent.toString('utf8'));
            baseCombo = (bundle.combos || []).find((c) => c.id === targetComboId) || null;
          } catch (e) {
            baseCombo = null;
          }
        }
        if (!baseCombo && targetBaseCombo && targetBaseCombo.id === targetComboId) {
          baseCombo = targetBaseCombo;
        }

        if (baseCombo) {
          const mergedDoc = mergeCloudComboIntoTarget(baseCombo, comboDoc, currentPatch, lexicon);
          await db.collection('approved_combos').doc(targetComboId).set({
            data: {
              ...mergedDoc,
              approvedAt: db.serverDate(),
            },
          });
          return { ok: true, mergedInto: targetComboId };
        }
      }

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
