const https = require('https');
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const DEFAULT_AUGMENT_NAMES = [
  "珠光护手",
  "宝石手套",
  "法爆",
  "珠光",
  "尤里卡",
  "灵光一闪",
  "你摸不到",
  "别想碰我",
  "无敌大招",
  "摸不到",
  "利刃华尔兹",
  "华尔兹",
  "利刃",
  "剑姬老R",
  "炼狱导管",
  "导管",
  "炼狱",
  "烧烤",
  "双刀流",
  "双刀",
  "双持",
  "特效流",
  "歌利亚巨人",
  "歌利亚",
  "大巨人",
  "变大",
  "巨人杀手",
  "巨杀",
  "缩小",
  "玻璃大炮",
  "大炮",
  "脆皮炮台",
  "砍伤",
  "真伤普攻",
  "尖端发明家",
  "发明家",
  "装备CD",
  "尖端",
  "杀戮时间到了",
  "杀戮时间",
  "劫大招",
  "吸血习性",
  "全能吸血",
  "吸血",
  "星界躯体",
  "星界",
  "加血",
  "魔法飞弹",
  "飞弹",
  "追踪导弹",
  "全能灵魂",
  "邪恶化身",
  "叠法强",
  "邪恶",
  "闪光侠",
  "三闪",
  "多段闪现",
  "作弊！我能回城",
  "回城",
  "作弊回城",
  "敏捷",
  "灵巧",
  "加攻速",
  "侵蚀",
  "减双抗",
  "破甲",
  "急救包",
  "治疗加成",
  "奶盾",
  "增益伙伴",
  "红蓝Buff",
  "双Buff",
  "钝击之力",
  "加攻击",
  "钝击",
  "攻防转化",
  "适应之力",
  "AD转AP",
  "双修",
  "俯冲轰炸",
  "自爆",
  "炸弹人",
  "坚定",
  "控加抗性",
  "秘术冲拳",
  "冲拳",
  "虚幻武器",
  "技能特效",
  "最万用的瞄准镜",
  "万用瞄准镜",
  "瞄准镜",
  "关键暴击",
  "老练狙神",
  "狙神",
  "台风",
  "小飓风",
  "物法皆修",
  "双修大师",
  "火上浇油",
  "魔法转物理",
  "法转物",
  "巨像的勇气",
  "巨像",
  "慢炖",
  "高压锅",
  "不动如山",
  "精准奇才",
  "自动弹幕",
  "法术苏醒",
  "地裂震波",
  "由心及物",
  "超强大脑",
  "加速巫术",
  "物理转魔法",
  "瞄准脑袋",
  "全心为你",
  "还有我的斧头！",
  "强化之能量",
  "回归基本功",
  "号令之旗",
  "血亲兄弟",
  "大力",
  "保镖",
  "勇中最勇",
  "面包和黄油",
  "面包和奶酪",
  "面包和果酱",
  "面包三明治",
  "霸符兄弟",
  "炮灰",
  "王车易位",
  "星原之准",
  "地狱三头犬",
  "专属司机",
  "死亡之环",
  "晾衣绳",
  "小丑学院",
  "连招大师",
  "职业杀手",
  "会心治疗",
  "黑暗赐福",
  "全凭身法",
  "黎明使者的坚决",
  "死亡触摸",
  "防御计略",
  "去质",
  "魔鬼之舞",
  "亵渎者",
  "剥夺",
  "择日赴死",
  "神圣干预",
  "唯快不破",
  "请勿追击",
  "末日预言者",
  "亮出你的剑",
  "恐惧使者",
  "大地苏醒",
  "能量充沛",
  "裁决使",
  "弹簧飞爪",
  "堕落圣盾",
  "连拨击锤",
  "感受燃烧",
  "精怪魔法",
  "火爆甩卖",
  "火狐",
  "急救用具",
  "闪现向前",
  "有始有终",
  "冰霜 幽灵",
  "你的劳动果实",
  "财运锻造器",
  "渴血",
  "烈性毒液",
  "恶趣味",
  "帽子戏法",
  "重量级打击手",
  "蜂巢思维",
  "纹丝不动",
  "圣火",
  "家园卫士",
  "双管齐下",
  "冰寒",
  "炼狱龙魂",
  "果汁盒",
  "基石法师",
  "镭射眼",
  "练腿日",
  "光明守望者",
  "点亮他们！",
  "闪电打击",
  "科学狂人",
  "魔法少女",
  "神射法师",
  "仆从大师",
  "镜花水月",
  "山脉龙魂",
  "套娃",
  "位移魔术",
  "疼痛钝感",
  "誓约者",
  "海洋龙魂",
  "回力OK镖",
  "全能龙魂",
  "轨道镭射",
  "狂徒豪气",
  "溢流",
  "潘朵拉的盒子",
  "避难所",
  "寄生突变",
  "寄生关系",
  "坚韧",
  "超凡邪恶",
  "棱彩蛋",
  "量子计算",
  "任务：惩戒天使",
  "任务：疯狂帽子人",
  "任务：熔铸之神的仪式",
  "任务：钢化你心",
  "任务：三圣宝",
  "任务：海牛阿福的勇士",
  "任务：沃格勒特的巫师帽",
  "古式佳酿",
  "副本BOSS",
  "循环往复",
  "退敌力场",
  "重启",
  "无休回复",
  "正义之怒",
  "炽烈黎明",
  "自我毁灭",
  "超越死亡的效劳",
  "暗影疾奔",
  "缩小射线",
  "银汤匙",
  "扇巴掌",
  "史莱姆时间",
  "天音爆",
  "灵魂虹吸",
  "旋转至胜",
  "灵魂连接",
  "叠角龙",
  "属性！",
  "属性叠属性！",
  "属性叠属性叠属性！",
  "召唤师革新",
  "召唤师峡谷的轮盘",
  "共生突变",
  "战争交响乐",
  "坦克引擎",
  "会心防守",
  "踢踏舞",
  "残暴之力",
  "穿针引线",
  "折磨之叉",
  "引路者",
  "质变：混沌",
  "质变：黄金阶",
  "质变：棱彩阶",
  "诡术恶魔",
  "接二连三",
  "终极刷新",
  "终极转盘",
  "终极不可阻挡",
  "不灭守护",
  "解脱者",
  "遁入暗影",
  "复仇",
  "易损",
  "热身动作",
  "我们马上就回来",
  "自愿牺牲",
  "时光之智慧",
  "巫师式思考",
  "急急小子"
];

/**
 * 兼容 Node 16（无全局 fetch）与 Node 18+ 的 HTTPS JSON POST 请求
 */
function postJson(urlStr, headers, payload) {
  if (typeof globalThis.fetch === 'function') {
    return globalThis.fetch(urlStr, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    }).then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    });
  }

  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const bodyBuf = Buffer.from(JSON.stringify(payload), 'utf8');
    const req = https.request(
      {
        hostname: u.hostname,
        port: u.port || 443,
        path: u.pathname + u.search,
        method: 'POST',
        headers: {
          ...headers,
          'Content-Length': bodyBuf.length,
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`HTTP ${res.statusCode}: ${text.slice(0, 120)}`));
            return;
          }
          try {
            resolve(JSON.parse(text));
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    req.write(bodyBuf);
    req.end();
  });
}

function normalize(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[\s·•!！?？：:，,。.\-_\[\]【】()（）/]/g, '');
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * 对 OCR 返回的所有文本块进行海克斯词库匹配核验，剔除“刷新/金币/聊天/装备”等屏幕杂字
 */
function verifyOcrWithLexicon(rawTexts, knownNames, expectedCount = 3) {
  const lexicon = (Array.isArray(knownNames) && knownNames.length > 0
    ? knownNames
    : DEFAULT_AUGMENT_NAMES
  )
    .map((n) => ({ raw: n, norm: normalize(n) }))
    .filter((x) => x.norm.length >= 2);

  const matched = [];
  const usedNorms = new Set();

  for (const text of rawTexts || []) {
    const clean = normalize(text);
    if (clean.length < 2 || clean.length > 14) continue;

    let bestItem = null;
    let bestScore = 0;

    for (const entry of lexicon) {
      if (clean === entry.norm) {
        bestItem = entry;
        bestScore = 1.0;
        break;
      }
      if (clean.includes(entry.norm) || entry.norm.includes(clean)) {
        const ratio = Math.min(clean.length, entry.norm.length) / Math.max(clean.length, entry.norm.length);
        const sc = 0.8 + ratio * 0.2;
        if (sc > bestScore) {
          bestScore = sc;
          bestItem = entry;
        }
        continue;
      }
      const dist = levenshtein(clean, entry.norm);
      const sim = 1 - dist / Math.max(clean.length, entry.norm.length);
      if (sim > bestScore) {
        bestScore = sim;
        bestItem = entry;
      }
    }

    if (bestItem && bestScore >= 0.62 && !usedNorms.has(bestItem.norm)) {
      usedNorms.add(bestItem.norm);
      matched.push({ name: bestItem.raw, confidence: Number(bestScore.toFixed(2)) });
    }
  }

  const avgConfidence =
    matched.length > 0
      ? matched.reduce((sum, x) => sum + x.confidence, 0) / matched.length
      : 0;

  const isConfident =
    matched.length >= expectedCount || (matched.length >= 2 && avgConfidence >= 0.82);

  return {
    isConfident,
    matchedNames: matched.map((m) => m.name),
    avgConfidence: Number(avgConfidence.toFixed(2)),
  };
}

async function callGeminiVision(imageBase64, expectedCount) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const prompt = [
    '你正在识别英雄联盟（LOL）海克斯大乱斗的强化符文选择弹窗截图。',
    `画面中通常有 3 张或 4 张并排的海克斯强化符文卡片（本次预期约 ${expectedCount} 张）。`,
    '请严格输出纯 JSON，不要包含 Markdown 代码块：',
    '{"detectedTexts":["卡片1中文标题","卡片2中文标题","卡片3中文标题"],"detectedChampionHint":"如果画面能看到左下角英雄名或头像可填中文名，否则留空"}',
  ].join('\n');

  const json = await postJson(
    url,
    { 'Content-Type': 'application/json' },
    {
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: 'image/jpeg', data: imageBase64 } },
          ],
        },
      ],
      generationConfig: { temperature: 0.1 },
    }
  );

  const text =
    (json &&
      json.candidates &&
      json.candidates[0] &&
      json.candidates[0].content &&
      json.candidates[0].content.parts &&
      json.candidates[0].content.parts[0] &&
      json.candidates[0].content.parts[0].text) ||
    '';
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

exports.verifyOcrWithLexicon = verifyOcrWithLexicon;

exports.main = async (event) => {
  const { imageBase64 = '', expectedCount = 3, knownAugmentNames = [] } = event || {};
  if (!imageBase64) {
    return { ok: false, message: '缺少图片数据' };
  }

  // 第一阶段：微信印刷体 OCR + 海克斯词库核验
  let rawOcrTexts = [];
  try {
    const buffer = Buffer.from(imageBase64, 'base64');
    const ocrRes = await cloud.openapi.ocr.printedText({
      type: 'photo',
      img: {
        contentType: 'image/jpeg',
        value: buffer,
      },
    });
    rawOcrTexts = (ocrRes.items || []).map((it) => (it.text || '').trim()).filter(Boolean);
  } catch (err) {
    rawOcrTexts = [];
  }

  const verified = verifyOcrWithLexicon(rawOcrTexts, knownAugmentNames, expectedCount);
  if (verified.isConfident) {
    return {
      ok: true,
      engineUsed: 'ocr',
      detectedTexts: verified.matchedNames,
      avgConfidence: verified.avgConfidence,
    };
  }

  // 第二阶段：OCR 有效命中海克斯不足（如反光、斜拍或字体遮挡），自动切换 Gemini 视觉模型
  try {
    const vision = await callGeminiVision(imageBase64, expectedCount);
    if (vision && Array.isArray(vision.detectedTexts) && vision.detectedTexts.length > 0) {
      return {
        ok: true,
        engineUsed: 'gemini_vision',
        detectedTexts: vision.detectedTexts,
        detectedChampionHint: vision.detectedChampionHint || '',
      };
    }
  } catch (err) {
    // 忽略视觉异常，回退已识别到的部分命中项
  }

  return {
    ok: verified.matchedNames.length > 0,
    engineUsed: 'ocr',
    detectedTexts: verified.matchedNames,
  };
};
