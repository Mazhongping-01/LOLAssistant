const https = require('https');
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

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
            reject(new Error(`HTTP ${res.statusCode}`));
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

async function extractWithDeepSeek(rawText, championHint) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return null;

  const data = await postJson(
    'https://api.deepseek.com/v1/chat/completions',
    {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    {
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
      temperature: 0.2,
      messages: [
        {
          role: 'system',
          content:
            '你是LOL海克斯大乱斗策略分析师。请把玩家提交的整活攻略提炼为纯JSON，包含字段：name, subtitle, styleTag, championNames(数组), coreAugmentNames(数组), coreItemNames(数组), allySynergy(数组), counterEnemyComps(从 tanks/fighters/squishy/immobile/healing/assassins 选), gameplay(数组), anvilTips(数组)。不要输出Markdown代码块。',
        },
        {
          role: 'user',
          content: `关联英雄提示：${championHint || '未指定'}\n原始攻略内容：\n${rawText}`,
        },
      ],
    }
  );

  const content =
    (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ||
    '';
  return JSON.parse(content.replace(/```json|```/g, '').trim());
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { rawText = '', sourceUrl = '', championHint = '' } = event || {};

  if (!rawText || rawText.trim().length < 6) {
    return { ok: false, message: '请填写完整的套路玩法描述' };
  }

  // 1. 微信内容安全审核（生产环境强校验，仅当显式开启 ALLOW_DEV_SKIP_SECCHECK=true 时允许本地联调跳过）
  try {
    const check = await cloud.openapi.security.msgSecCheck({
      content: `${championHint} ${rawText}`,
      version: 2,
      scene: 2,
      openid: OPENID,
    });
    if (check && check.result && check.result.suggest && check.result.suggest !== 'pass') {
      return { ok: false, message: '内容包含违规或敏感词，请修改后再提交' };
    }
  } catch (e) {
    if (process.env.ALLOW_DEV_SKIP_SECCHECK !== 'true') {
      return { ok: false, message: '内容安全校验服务暂不可用，请稍后再试' };
    }
  }

  // 2. DeepSeek 自动结构化提取草稿
  let extractedDraft = null;
  try {
    extractedDraft = await extractWithDeepSeek(rawText, championHint);
  } catch (e) {
    extractedDraft = null;
  }

  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const generatedAt = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;

  await db.collection('combo_submissions').add({
    data: {
      submitterOpenId: OPENID,
      rawText,
      sourceUrl,
      championHint,
      extractedDraft,
      auditStatus: 'pending_review',
      generatedAt,
      createdAt: db.serverDate(),
    },
  });

  return {
    ok: true,
    message: '投喂成功！已由 DeepSeek 提取草稿并进入审核队列',
  };
};
