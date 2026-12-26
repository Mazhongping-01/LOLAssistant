const https = require('https');
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const DEFAULT_AUGMENT_NAMES = [
  "风语者的祝福",
  "亮出你的剑",
  "灵魄炸弹",
  "艾卡西亚的陷落",
  "回归基本功",
  "蛋白粉奶昔",
  "死亡之环",
  "终极九头蛇",
  "科学狂人",
  "小丑学院",
  "全能龙魂",
  "沃格勒特的巫师帽",
  "踢踏舞",
  "泰坦的坚决",
  "质变：混沌",
  "信念者的强化",
  "升级：花晓之剑",
  "咒语裂变",
  "濒死悟道",
  "吃过路兵",
  "双发快射",
  "战争交响乐",
  "海牛阿福的勇士",
  "三重射击",
  "残忍",
  "属性叠属性叠属性！",
  "和我一起困在这里",
  "大地苏醒",
  "全凭身法",
  "扳机炼狱",
  "大法师",
  "飞升仪式",
  "精怪魔法",
  "针插垫",
  "神圣雪球",
  "终极刷新",
  "潘朵拉的盒子",
  "多重射击",
  "尊我为王",
  "男爵之手",
  "弹跳蜜蜂",
  "双刀流",
  "双刀",
  "双持",
  "特效流",
  "一起抱抱",
  "巨人杀手",
  "巨杀",
  "缩小",
  "至高天诺言",
  "歌利亚巨人",
  "歌利亚",
  "大巨人",
  "变大",
  "尤里卡",
  "灵光一闪",
  "无限循环往复",
  "炼狱导管",
  "导管",
  "炼狱",
  "烧烤",
  "最万用的瞄准镜",
  "万用瞄准镜",
  "瞄准镜",
  "夺金",
  "最终形态",
  "热舞怪兽",
  "秘术冲拳",
  "冲拳",
  "巨像的勇气",
  "巨像",
  "不祥契约",
  "利刃华尔兹",
  "华尔兹",
  "利刃",
  "剑姬老R",
  "大腕",
  "珠光护手",
  "宝石手套",
  "法爆",
  "珠光",
  "回响施放",
  "物法皆修",
  "双修大师",
  "伤不过三",
  "舞会女王",
  "史上最大雪球",
  "软弹啪叽抓",
  "死之舞",
  "你摸不到",
  "别想碰我",
  "无敌大招",
  "摸不到",
  "终极唤醒",
  "超负荷",
  "电涌力场",
  "登峰造极境",
  "玻璃大炮",
  "大炮",
  "脆皮炮台",
  "喂呜喂呜",
  "钢化你心",
  "坦克引擎",
  "全心为你",
  "会心治疗",
  "灵魂虹吸",
  "牙仙子",
  "狂徒豪气",
  "黎明使者的坚决",
  "更万用的瞄准镜",
  "溢流",
  "有始有终",
  "升级：贪欲九头蛇",
  "易损",
  "小小的额外帮助",
  "质变：棱彩阶",
  "神射法师",
  "属性叠属性！",
  "升级：无尽之刃",
  "急急小子",
  "回力OK镖",
  "仆从大师",
  "活力焕发",
  "贪欲束缚",
  "循环往复",
  "升级：耀光",
  "罪恶快感",
  "超坚定风采",
  "惊惧",
  "狙神飞星",
  "炽烈黎明",
  "面包和奶酪",
  "神圣干预",
  "鲨鱼诱饵",
  "面包和黄油",
  "面包和果酱",
  "威能之追求",
  "穿针引线",
  "急速之追求",
  "缩小射线",
  "快步",
  "弹球",
  "迷人蝴蝶",
  "咏叹奏鸣",
  "屹立不倒",
  "吞噬灵魂",
  "鼓声暴起 低音轰鸣",
  "命运之武器",
  "装甲冲击",
  "拯救",
  "吸元秘术",
  "邦！",
  "小蜜蜂！！！",
  "仁慈打击",
  "术士果汁盒",
  "将他们放倒倒倒",
  "超强大脑",
  "缩小引擎",
  "超凡邪恶",
  "虚幻武器",
  "技能特效",
  "生机迸发",
  "王冠之重",
  "高压锅",
  "星界躯体",
  "星界",
  "加血",
  "捐赠",
  "升级：风暴狂涌",
  "暴击律动",
  "珠光手镯",
  "过量延伸者",
  "魔法飞弹",
  "飞弹",
  "追踪导弹",
  "关键暴击",
  "无尽大杀四方",
  "翻倍时间",
  "反冲",
  "火上浇油",
  "自然即是治愈",
  "不动如山",
  "单曲红人",
  "地形专家",
  "罪恶快感！",
  "闪现向前",
  "尖端发明家",
  "发明家",
  "装备CD",
  "尖端",
  "深红钴蓝闪光",
  "老练狙神",
  "狙神",
  "夜狩",
  "豪猪",
  "升级：焚天",
  "杀戮时间到了",
  "杀戮时间",
  "劫大招",
  "奥术公理",
  "连锁反应",
  "黄铜爆音",
  "嗡嗡怪兽",
  "叠角龙",
  "史莱姆时间",
  "升级：献祭",
  "重量级打击手",
  "天音爆",
  "保持坚定",
  "家园卫士",
  "暗影疾奔",
  "会心防御",
  "旋转至胜",
  "渴血",
  "唯快不破",
  "练腿日",
  "海洋龙魂",
  "狂热者",
  "点亮他们！",
  "火狐",
  "扇巴掌",
  "升级：死亡之舞",
  "加固护盾",
  "质变：黄金阶",
  "虹吸",
  "属性！",
  "巫师式思考",
  "山脉龙魂",
  "升级：收集者",
  "升级：中娅",
  "纯粹主义者 - 术师",
  "冰寒",
  "注魔",
  "炼狱龙魂",
  "下雪天",
  "终极不可阻挡",
  "自适应防护",
  "转得我眩晕了",
  "闪光弹",
  "音之屏障",
  "蓝色屏障",
  "灵魂乐流",
  "逃跑计划",
  "急救用具",
  "大力",
  "魔法转物理",
  "法转物",
  "由心及物",
  "水果化",
  "侵蚀",
  "减双抗",
  "破甲",
  "灵巧",
  "快中求稳",
  "巫妖大脑",
  "别停止引导",
  "大师铸就",
  "没法力，没问题",
  "防护面纱",
  "孤勇者",
  "秘术卫士",
  "物理转魔法",
  "双生火焰",
  "坚不可破",
  "台风",
  "小飓风",
  "前进时间到",
  "杀意翻涌",
  "海克斯科技龙魂",
  "强力护盾",
  "溺水之赠礼",
  "俯冲轰炸",
  "自爆",
  "炸弹人",
  "可靠武器",
  "吵闹鬼",
  "终极循环往复",
  "远射天资",
  "闪闪现现"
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
