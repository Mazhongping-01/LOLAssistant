const https = require('https');
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const DEFAULT_AUGMENT_NAMES = [
  '珠光护手', '尤里卡', '你摸不到', '利刃华尔兹', '炼狱导管', '双刀流',
  '歌利亚巨人', '巨人杀手', '玻璃大炮', '砍伤', '尖端发明家', '杀戮时间到了',
  '吸血习性', '星界躯体', '魔法飞弹', '全能灵魂', '邪恶化身', '闪光侠',
  '作弊！我能回城', '敏捷', '侵蚀', '急救包', '增益伙伴', '钝击之力',
  '攻防转化', '适应之力', '俯冲轰炸', '坚定',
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
