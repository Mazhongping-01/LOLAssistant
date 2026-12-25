#!/usr/bin/env node
/**
 * LOL 海克斯大乱斗全链路自动化数据同步、版本影响审计与微信云存储推送脚本
 *
 * 覆盖流程：
 * 1) 拉取 Riot Data Dragon 最新版本号、全量中文英雄与大乱斗可用装备（maps["12"] === true）
 * 2) 拉取 CommunityDragon 最新中文海克斯符文库（arena / kiwi）
 * 3) 与持久化快照 scripts/sync_pipeline/state/prev-snapshot.json 执行 Patch Diff
 * 4) 加载基准 MetaBundle，对全部英雄内置出装（auditChampionBuilds）与黑科技流派（auditExistingCombos）
 *    执行版本影响审计（硬失效 -> deprecated；机制数值变动 -> DeepSeek 评估 -> needs_review），组装完整可热更数据包
 * 5) 五合一发现：YouTube Data API v3 + Reddit API + 搜索引擎 API + 核心 UP 主 RSS 追踪 -> DeepSeek 提取草稿
 * 6) 若配置了 WX_APPID / WX_APPSECRET / WX_CLOUD_ENV，自动通过微信云开发 HTTP API 上传完整包、自动初始化或更新
 *    meta_config.global，并将新采集的草稿写入 combo_submissions 待审池
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import Module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  fetchAllMayhemMetaChampionDetails,
  fetchExternalChampionStats,
  normalizeExternalChampionId,
} from './fetch_external_stats.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STATE_DIR = path.resolve(ROOT_DIR, 'scripts/sync_pipeline/state');
const OUT_DIR = path.resolve(ROOT_DIR, 'scripts/sync_pipeline/output');
const PREV_SNAPSHOT = path.join(STATE_DIR, 'prev-snapshot.json');
const CREATORS_CONFIG = path.resolve(ROOT_DIR, 'scripts/sync_pipeline/creators.json');

// 支持直接导入 miniprogram/data/meta.ts 基准种子包
if (typeof Module.registerHooks === 'function') {
  Module.registerHooks({
    resolve(specifier, context, nextResolve) {
      if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const candidateTs = path.resolve(parentDir, `${specifier}.ts`);
        if (fs.existsSync(candidateTs)) {
          return nextResolve(pathToFileURL(candidateTs).href, context);
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

export function formatCstNow(ms = Date.now()) {
  const now = new Date(ms + 8 * 3600 * 1000);
  return `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;
}

export function buildAutoDraftSubmissionId(draft, shortPatch = 'latest') {
  const rawKey = String((draft && (draft.refUrl || draft.name)) || '')
    .trim()
    .toLowerCase();
  const digest = crypto
    .createHash('sha1')
    .update(`${shortPatch}::${rawKey}`)
    .digest('hex')
    .slice(0, 16);
  const safePatch = String(shortPatch || 'latest').replace(/[^a-zA-Z0-9]/g, '_');
  return `auto_${safePatch}_${digest}`;
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchText(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.text();
}

async function callDeepSeekJson(systemPrompt, userPrompt) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return null;

  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
      temperature: 0.2,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || '';
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

async function fetchYoutubeHotBuilds() {
  const ytKey = process.env.YOUTUBE_API_KEY;
  if (!ytKey) return [];
  const q = encodeURIComponent('LOL ARAM Mayhem OR 海克斯大乱斗 黑科技');
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&order=viewCount&maxResults=8&q=${q}&key=${ytKey}`;
  try {
    const data = await fetchJson(url);
    return (data.items || []).map((item) => ({
      sourceType: 'youtube',
      title: item.snippet?.title || '',
      description: item.snippet?.description || '',
      channelTitle: item.snippet?.channelTitle || '',
      refUrl: `https://www.youtube.com/watch?v=${item.id?.videoId || ''}`,
    }));
  } catch (err) {
    console.warn('[sync] YouTube API skipped:', err.message);
    return [];
  }
}

async function fetchRedditHotBuilds() {
  try {
    const data = await fetchJson(
      'https://www.reddit.com/r/ARAM/search.json?q=mayhem+OR+augment+OR+build&restrict_sr=1&sort=hot&t=week&limit=10',
      { 'User-Agent': 'LOLHextechARAMAssistant/1.0' }
    );
    return (data?.data?.children || []).map((c) => ({
      sourceType: 'reddit',
      title: c.data?.title || '',
      description: (c.data?.selftext || '').slice(0, 600),
      channelTitle: `r/ARAM · u/${c.data?.author || 'unknown'}`,
      refUrl: `https://www.reddit.com${c.data?.permalink || ''}`,
    }));
  } catch (err) {
    console.warn('[sync] Reddit API skipped:', err.message);
    return [];
  }
}

async function fetchSearchEngineBuilds() {
  const serperKey = process.env.SERPER_API_KEY;
  if (!serperKey) return [];
  try {
    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': serperKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: 'site:bilibili.com OR site:nga.cn "海克斯大乱斗" 黑科技 套路',
        gl: 'cn',
        hl: 'zh-cn',
        num: 8,
      }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.organic || []).map((item) => ({
      sourceType: item.link?.includes('bilibili.com') ? 'bilibili' : 'nga',
      title: item.title || '',
      description: item.snippet || '',
      channelTitle: item.link?.includes('bilibili.com') ? 'B站搜索热点' : 'NGA 大乱斗热帖',
      refUrl: item.link || '',
    }));
  } catch (err) {
    console.warn('[sync] Search API skipped:', err.message);
    return [];
  }
}

async function fetchCreatorFeeds() {
  if (!fs.existsSync(CREATORS_CONFIG)) return [];
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(CREATORS_CONFIG, 'utf8'));
  } catch {
    return [];
  }

  const urls = [
    ...(cfg.youtubeChannelIds || []).map(
      (id) => `https://www.youtube.com/feeds/videos.xml?channel_id=${id}`
    ),
    ...(cfg.rssFeedUrls || []),
  ];

  const items = [];
  for (const feedUrl of urls) {
    try {
      const xml = await fetchText(feedUrl);
      const entryRegex = /<(?:entry|item)>([\s\S]*?)<\/(?:entry|item)>/gi;
      let match;
      let count = 0;
      while ((match = entryRegex.exec(xml)) !== null && count < 4) {
        const block = match[1];
        const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const linkMatch =
          block.match(/<link[^>]*href="([^"]+)"/i) || block.match(/<link>([^<]+)<\/link>/i);
        const title = (titleMatch?.[1] || '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
        if (/海克斯|大乱斗|海斗|ARAM|Mayhem/i.test(title)) {
          items.push({
            sourceType: feedUrl.includes('youtube.com') ? 'youtube' : 'bilibili',
            title,
            description: title,
            channelTitle: '关注 UP 主更新',
            refUrl: (linkMatch?.[1] || '').trim(),
          });
          count++;
        }
      }
    } catch (err) {
      console.warn(`[sync] Creator feed skipped (${feedUrl}):`, err.message);
    }
  }
  return items;
}

export function diffSnapshots(prev, curr) {
  const prevHasData =
    prev &&
    ((prev.items && Object.keys(prev.items).length > 0) ||
      (Array.isArray(prev.augments) && prev.augments.length > 0));

  if (!prevHasData) {
    return {
      isFirstRun: true,
      patchChanged: true,
      removedItems: [],
      removedAugments: [],
      changedAugments: [],
    };
  }

  const currItemSet = new Set(Object.keys(curr.items));
  const removedItems = Object.keys(prev.items || {}).filter((id) => !currItemSet.has(id));

  const prevAugMap = new Map((prev.augments || []).map((a) => [a.id, a]));
  const currAugMap = new Map((curr.augments || []).map((a) => [a.id, a]));

  const removedAugments = [];
  const changedAugments = [];

  for (const [id, oldAug] of prevAugMap.entries()) {
    const newAug = currAugMap.get(id);
    if (!newAug) {
      removedAugments.push({ id, name: oldAug.name });
    } else if (oldAug.desc !== newAug.desc || oldAug.rarity !== newAug.rarity) {
      changedAugments.push({
        id,
        name: newAug.name,
        oldDesc: oldAug.desc,
        newDesc: newAug.desc,
      });
    }
  }

  return {
    isFirstRun: false,
    patchChanged: prev.patchVersion !== curr.patchVersion,
    removedItems,
    removedAugments,
    changedAugments,
  };
}

/**
 * 存量黑科技流派版本影响审计
 */
export async function auditExistingCombos(combos, diffReport, newPatch, verifiedAt) {
  const removedItemIds = new Set(diffReport.removedItems || []);
  const removedAugNames = new Set((diffReport.removedAugments || []).map((a) => a.name));
  const removedAugIds = new Set((diffReport.removedAugments || []).map((a) => a.id));
  const changedAugMap = new Map((diffReport.changedAugments || []).map((a) => [a.id, a]));
  const changedAugNameMap = new Map((diffReport.changedAugments || []).map((a) => [a.name, a]));

  const audited = [];
  for (const combo of combos || []) {
    const next = structuredClone(combo);
    const hitRemovedItem = (combo.coreItemIds || []).find((id) => removedItemIds.has(id));
    const hitRemovedAug = (combo.coreAugmentIds || []).find(
      (id) => removedAugIds.has(id) || removedAugNames.has(id)
    );

    if (hitRemovedItem || hitRemovedAug) {
      next.provenance = {
        ...next.provenance,
        verifiedAt,
        freshness: 'deprecated',
        patchImpactNote: `核心组件（${hitRemovedAug || hitRemovedItem}）已在 v${newPatch} 版本移除，该套路自动下架`,
      };
      audited.push(next);
      continue;
    }

    const hitChanged = (combo.coreAugmentIds || [])
      .map((id) => changedAugMap.get(id) || changedAugNameMap.get(id))
      .find(Boolean);

    if (hitChanged) {
      let note = `v${newPatch} 版本核心海克斯【${hitChanged.name}】数值或机制发生调整，实战前请留意最新面板`;
      if (process.env.DEEPSEEK_API_KEY) {
        try {
          const evalRes = await callDeepSeekJson(
            '你是LOL版本审计员，输出纯JSON: {"impact":"minor|major","note":"35字以内的中文影响提示"}',
            `套路：${combo.name}\n改动海克斯：${hitChanged.name}\n旧描述：${hitChanged.oldDesc}\n新描述：${hitChanged.newDesc}`
          );
          if (evalRes?.note) note = evalRes.note;
        } catch {
          // 保留规则默认说明
        }
      }
      next.provenance = {
        ...next.provenance,
        verifiedAt,
        freshness: 'needs_review',
        patchImpactNote: note,
      };
      audited.push(next);
      continue;
    }

    next.provenance = {
      ...next.provenance,
      gamePatch: newPatch,
      verifiedAt,
      freshness: 'current',
    };
    audited.push(next);
  }
  return audited;
}

/**
 * 存量英雄内置出装（champions[].builds）版本影响审计
 */
export function auditChampionBuilds(champions, diffReport, newPatch, verifiedAt) {
  const removedItemIds = new Set(diffReport.removedItems || []);
  return (champions || []).map((champ) => {
    const nextChamp = structuredClone(champ);
    nextChamp.provenance = {
      ...nextChamp.provenance,
      gamePatch: newPatch,
      verifiedAt,
    };
    nextChamp.builds = (nextChamp.builds || []).map((b) => {
      const hitRemoved = [b.bootsId, ...(b.coreItemIds || [])].find(
        (id) => id && removedItemIds.has(id)
      );
      if (hitRemoved) {
        return {
          ...b,
          provenance: {
            ...b.provenance,
            verifiedAt,
            freshness: 'deprecated',
            patchImpactNote: `核心装备（${hitRemoved}）已在 v${newPatch} 版本移除`,
          },
        };
      }
      return {
        ...b,
        provenance: {
          ...b.provenance,
          gamePatch: newPatch,
          verifiedAt,
          freshness: 'current',
        },
      };
    });
    return nextChamp;
  });
}

/**
 * 将基准种子攻略包与最新 Data Dragon / CommunityDragon 数据及审计结果融合为完整可热更的 MetaBundle
 */
export function assembleFullMetaBundle({
  seedBundle,
  ddragonChampions = [],
  aramItems = {},
  cdragonAugments = [],
  auditedChampions,
  auditedCombos,
  externalStats = null,
  shortPatch,
  generatedAt,
}) {
  const mergedItems = { ...(seedBundle.items || {}) };
  for (const [id, it] of Object.entries(aramItems)) {
    const prev = mergedItems[id];
    mergedItems[id] = {
      ...(prev || {}),
      ...it,
      shortTag: prev?.shortTag || it.shortTag || it.name.slice(0, 4),
    };
  }

  // 更新已有海克斯的最新官方描述（若名称一致）
  const cdragonByName = new Map();
  for (const ca of cdragonAugments) {
    if (ca && ca.name) cdragonByName.set(ca.name.trim(), ca);
  }
  const mergedAugments = (seedBundle.augments || []).map((aug) => {
    const official = cdragonByName.get(aug.name);
    if (!official) return aug;
    return {
      ...aug,
      iconUrl: official.iconSmall
        ? `https://raw.communitydragon.org/latest/game/${official.iconSmall.toLowerCase().replace(/^\/lol-game-data\/assets\//, 'assets/')}`
        : aug.iconUrl,
    };
  });

  const statsById = externalStats?.statsById || {};
  const balanceById = externalStats?.balanceById || {};
  const resolveExtStat = (id, key) =>
    statsById[normalizeExternalChampionId(id)] ||
    statsById[normalizeExternalChampionId(key)] ||
    null;
  const resolveExtBalance = (id, key) =>
    balanceById[normalizeExternalChampionId(id)] ||
    balanceById[normalizeExternalChampionId(key)] ||
    null;

  // 合并新上线英雄基础卡片（不覆盖已有精修攻略英雄，但用真实第三方胜率与暗改刷新数值）
  const champList = [...(auditedChampions || seedBundle.champions || [])].map((ch) => {
    const st = resolveExtStat(ch.id, ch.ddragonKey);
    const bal = resolveExtBalance(ch.id, ch.ddragonKey);
    return {
      ...ch,
      ...(st
        ? {
            tier: st.tier,
            winRate: st.winRate,
            pickRate: st.pickRate,
            statsSource: st.statsSource || 'MayhemMeta',
          }
        : {}),
      ...(bal
        ? {
            aramBuff: {
              damageDealt: bal.damageDealt,
              damageTaken: bal.damageTaken,
              ...(bal.extra ? { extra: bal.extra } : ch.aramBuff?.extra ? { extra: ch.aramBuff.extra } : {}),
            },
          }
        : {}),
    };
  });
  const existingChampKeys = new Set(champList.map((c) => c.ddragonKey.toLowerCase()));
  const roleTagMap = {
    Mage: 'mage',
    Marksman: 'marksman',
    Tank: 'tank',
    Fighter: 'fighter',
    Assassin: 'assassin',
    Support: 'support',
  };

  for (const dc of ddragonChampions) {
    if (!dc || !dc.ddragonKey || existingChampKeys.has(dc.ddragonKey.toLowerCase())) continue;
    const mappedRoles = (dc.tags || []).map((t) => roleTagMap[t]).filter(Boolean);
    const st = resolveExtStat(dc.id, dc.ddragonKey);
    const bal = resolveExtBalance(dc.id, dc.ddragonKey);
    champList.push({
      id: dc.id,
      ddragonKey: dc.ddragonKey,
      name: dc.name,
      title: dc.title,
      aliases: [dc.name, dc.title],
      pinyin: dc.id,
      roles: mappedRoles.length > 0 ? mappedRoles : ['fighter'],
      tier: st?.tier || 'T2',
      winRate: typeof st?.winRate === 'number' ? st.winRate : null,
      pickRate: typeof st?.pickRate === 'number' ? st.pickRate : null,
      ...(st?.statsSource ? { statsSource: st.statsSource } : {}),
      funIndex: 4,
      difficulty: '中等',
      aramBuff: bal || { damageDealt: '0%', damageTaken: '0%' },
      oneLiner: `v${shortPatch} 自动同步英雄基础档案`,
      recommendedAugments: { prismatic: [], gold: [], silver: [] },
      builds: [],
      anvilPriorities: [],
      comboIds: [],
      tips: [],
      pitfalls: [],
      provenance: {
        gamePatch: shortPatch,
        generatedAt,
        verifiedAt: generatedAt,
        freshness: 'current',
        sources: [{ type: 'official_data', label: `Riot Data Dragon v${shortPatch}` }],
      },
    });
  }

  return {
    schemaVersion: seedBundle.schemaVersion || 2,
    patchVersion: shortPatch,
    updatedAt: generatedAt,
    netDislikesThreshold: seedBundle.netDislikesThreshold || 50,
    champions: champList,
    augments: mergedAugments,
    combos: auditedCombos || seedBundle.combos || [],
    items: mergedItems,
  };
}

/**
 * 通过微信官方云开发 HTTP API 自动上传完整版本包、Upsert meta_config.global 并推送自动发现的草稿
 */
async function pushBundleToWechatCloud(
  bundlePath,
  cloudTargetPath,
  shortPatch,
  generatedAt,
  aiDraftCombos = []
) {
  const appId = process.env.WX_APPID;
  const appSecret = process.env.WX_APPSECRET;
  const envId = process.env.WX_CLOUD_ENV;

  if (!appId || !appSecret || !envId) {
    console.log('[sync] WX_APPID / WX_APPSECRET / WX_CLOUD_ENV 未配置，跳过微信云存储自动上传');
    return null;
  }

  const tokenRes = await fetchJson(
    `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appId}&secret=${appSecret}`
  );
  if (!tokenRes.access_token) {
    throw new Error(`获取微信 access_token 失败: ${JSON.stringify(tokenRes)}`);
  }
  const token = tokenRes.access_token;

  const uploadMetaRes = await fetch(
    `https://api.weixin.qq.com/tcb/uploadfile?access_token=${token}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ env: envId, path: cloudTargetPath }),
    }
  ).then((r) => r.json());

  if (uploadMetaRes.errcode !== 0) {
    throw new Error(`tcb/uploadfile 失败: ${JSON.stringify(uploadMetaRes)}`);
  }

  const form = new FormData();
  form.append('key', cloudTargetPath);
  form.append('Signature', uploadMetaRes.authorization);
  form.append('x-cos-security-token', uploadMetaRes.token);
  form.append('x-cos-meta-fileid', uploadMetaRes.cos_file_id);
  const fileBuffer = fs.readFileSync(bundlePath);
  form.append('file', new Blob([fileBuffer], { type: 'application/json' }), path.basename(bundlePath));

  const cosRes = await fetch(uploadMetaRes.url, { method: 'POST', body: form });
  if (!cosRes.ok) {
    throw new Error(`上传云存储 COS 失败: HTTP ${cosRes.status}`);
  }

  // Upsert meta_config.global（若首次无 global 文档则自动创建）
  const updateQuery = `db.collection("meta_config").doc("global").update({data:{currentPatch:${JSON.stringify(
    shortPatch
  )},updatedAt:${JSON.stringify(generatedAt)},bundleFileId:${JSON.stringify(uploadMetaRes.file_id)}}})`;

  const updRes = await fetch(`https://api.weixin.qq.com/tcb/databaseupdate?access_token=${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ env: envId, query: updateQuery }),
  }).then((r) => r.json());

  if (!updRes.matched || updRes.matched === 0) {
    const addCfgQuery = `db.collection("meta_config").add({data:{_id:"global",currentPatch:${JSON.stringify(
      shortPatch
    )},minClientSchemaVersion:1,updatedAt:${JSON.stringify(
      generatedAt
    )},bundleFileId:${JSON.stringify(
      uploadMetaRes.file_id
    )},autoRemoveRule:{enabled:true,netDislikesThreshold:50}}})`;
    await fetch(`https://api.weixin.qq.com/tcb/databaseadd?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ env: envId, query: addCfgQuery }),
    });
  }

  // 将多源发现的新流派草稿按确定性 _id 幂等推入 combo_submissions 待审池（相同视频/标题不重复入队）
  for (const draft of aiDraftCombos.slice(0, 5)) {
    const dedupId = buildAutoDraftSubmissionId(draft, shortPatch);
    const subDoc = {
      _id: dedupId,
      submitterOpenId: 'github_actions_auto_radar',
      rawText: `${draft.name || ''}：${draft.subtitle || ''}`,
      sourceUrl: draft.refUrl || '',
      championHint: Array.isArray(draft.championNames) ? draft.championNames.join('/') : '',
      extractedDraft: draft,
      auditStatus: 'pending_review',
      generatedAt,
    };
    const addDraftQuery = `db.collection("combo_submissions").add({data:${JSON.stringify(subDoc)}})`;
    await fetch(`https://api.weixin.qq.com/tcb/databaseadd?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ env: envId, query: addDraftQuery }),
    });
  }

  console.log(`[sync] 已自动推送完整包至微信云存储: ${uploadMetaRes.file_id}`);
  return uploadMetaRes.file_id;
}

async function main() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const generatedAt = formatCstNow();

  console.log(`[sync] Starting sync at ${generatedAt}`);

  const { SEED_META_BUNDLE } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/meta.ts')).href
  );

  const versions = await fetchJson('https://ddragon.leagueoflegends.com/api/versions.json');
  const latestVersion = versions[0];
  const shortPatch = latestVersion.split('.').slice(0, 2).join('.');
  console.log(`[sync] Latest DDragon version: ${latestVersion} (patch ${shortPatch})`);

  const [champRaw, itemRaw] = await Promise.all([
    fetchJson(`https://ddragon.leagueoflegends.com/cdn/${latestVersion}/data/zh_CN/champion.json`),
    fetchJson(`https://ddragon.leagueoflegends.com/cdn/${latestVersion}/data/zh_CN/item.json`),
  ]);

  const champions = Object.values(champRaw.data || {}).map((c) => ({
    id: c.id === 'MonkeyKing' ? 'wukong' : c.id.toLowerCase(),
    ddragonKey: c.id,
    name: c.name,
    title: c.title,
    tags: c.tags || [],
    partype: c.partype || '',
  }));

  const {
    cleanRiotItemHtml,
    deriveCompactItemShortTag,
    interpolateCdragonDesc,
    buildOfflineCatalog,
  } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'scripts/sync_pipeline/build_offline_catalog.mjs')).href
  );

  const aramItems = {};
  for (const [id, item] of Object.entries(itemRaw.data || {})) {
    if (item.maps && item.maps['12'] && item.gold?.purchasable) {
      aramItems[id] = {
        id,
        name: item.name,
        shortTag: deriveCompactItemShortTag(item.name),
        cost: item.gold.total,
        plaintext: item.plaintext || '',
        desc: cleanRiotItemHtml(item.description, item.plaintext),
        tags: item.tags || [],
      };
    }
  }

  let cdragonAugments = [];
  try {
    const arenaData = await fetchJson('https://raw.communitydragon.org/latest/cdragon/arena/zh_cn.json');
    cdragonAugments = (arenaData.augments || []).map((a) => ({
      id: String(a.id || a.apiName),
      apiName: a.apiName || '',
      name: a.name || '',
      desc: a.desc || '',
      cleanDesc: interpolateCdragonDesc(a.desc, a.dataValues || {}, a.rarity),
      dataValues: a.dataValues || {},
      rarity: a.rarity,
      iconSmall: a.iconSmall || '',
    }));
  } catch (err) {
    console.warn('[sync] CommunityDragon fetch warning:', err.message);
  }

  const currentSnapshot = {
    patchVersion: shortPatch,
    ddragonVersion: latestVersion,
    generatedAt,
    championCount: champions.length,
    aramItemCount: Object.keys(aramItems).length,
    augmentCount: cdragonAugments.length,
    champions,
    items: aramItems,
    augments: cdragonAugments,
  };

  const prevSnapshot = fs.existsSync(PREV_SNAPSHOT)
    ? JSON.parse(fs.readFileSync(PREV_SNAPSHOT, 'utf8'))
    : null;
  const diffReport = diffSnapshots(prevSnapshot, currentSnapshot);

  // 对存量英雄出装与黑科技流派执行版本影响审计
  const auditedChampions = auditChampionBuilds(
    SEED_META_BUNDLE.champions,
    diffReport,
    shortPatch,
    generatedAt
  );
  const auditedCombos = await auditExistingCombos(
    SEED_META_BUNDLE.combos,
    diffReport,
    shortPatch,
    generatedAt
  );

  // 拉取第三方海克斯大乱斗真实胜率、全英雄专属符文/出装胜率与官方大乱斗暗改数值
  const externalStats = await fetchExternalChampionStats({ saveCache: true });
  const externalDetails = await fetchAllMayhemMetaChampionDetails(externalStats.statsById, {
    concurrency: 6,
    saveCache: true,
  });
  console.log(
    `[sync] External stats: ${externalStats.statsCount} winRates, ${externalDetails.count} champion details, ${externalStats.balanceCount} ARAM balance modifiers`
  );

  // 组装完整可热更 MetaBundle
  const fullBundle = assembleFullMetaBundle({
    seedBundle: SEED_META_BUNDLE,
    ddragonChampions: champions,
    aramItems,
    cdragonAugments,
    auditedChampions,
    auditedCombos,
    externalStats,
    shortPatch,
    generatedAt,
  });

  const [ytList, redditList, searchList, creatorList] = await Promise.all([
    fetchYoutubeHotBuilds(),
    fetchRedditHotBuilds(),
    fetchSearchEngineBuilds(),
    fetchCreatorFeeds(),
  ]);
  const rawLeads = [...ytList, ...redditList, ...searchList, ...creatorList];

  let aiDraftCombos = [];
  if (rawLeads.length > 0 && process.env.DEEPSEEK_API_KEY) {
    try {
      const extracted = await callDeepSeekJson(
        '你是LOL海克斯大乱斗策划。请从以下多平台热门帖子/视频中提取最多 5 个高价值黑科技套路，输出纯JSON数组，每项含 name, subtitle, championNames, coreAugmentNames, coreItemNames, counterEnemyComps, sourceLabel, refUrl。',
        JSON.stringify(rawLeads.slice(0, 15))
      );
      if (Array.isArray(extracted)) {
        aiDraftCombos = extracted.map((c) => ({
          ...c,
          provenance: {
            gamePatch: shortPatch,
            generatedAt,
            freshness: 'current',
            sources: [{ type: 'youtube', label: c.sourceLabel || '多源自动发现', refUrl: c.refUrl }],
          },
        }));
      }
    } catch (err) {
      console.warn('[sync] DeepSeek extraction skipped:', err.message);
    }
  }

  fs.writeFileSync(PREV_SNAPSHOT, JSON.stringify(currentSnapshot, null, 2), 'utf8');

  // 将最新全量官方数据与真实胜率/暗改/专属出装同步刷新进离线内置图鉴与云函数词库
  await buildOfflineCatalog({ externalStats, externalDetails });

  const diffOutPath = path.join(OUT_DIR, 'patch-diff-report.json');
  const draftsOutPath = path.join(OUT_DIR, 'combo-drafts.json');
  const bundleOutPath = path.join(OUT_DIR, `meta-bundle-v${shortPatch}.json`);

  fs.writeFileSync(
    diffOutPath,
    JSON.stringify({ patchVersion: shortPatch, generatedAt, diffReport }, null, 2),
    'utf8'
  );
  fs.writeFileSync(
    draftsOutPath,
    JSON.stringify({ patchVersion: shortPatch, generatedAt, drafts: aiDraftCombos }, null, 2),
    'utf8'
  );
  fs.writeFileSync(bundleOutPath, JSON.stringify(fullBundle, null, 2), 'utf8');

  await pushBundleToWechatCloud(
    bundleOutPath,
    `meta/bundles/v${shortPatch}.json`,
    shortPatch,
    generatedAt,
    aiDraftCombos
  );

  console.log(
    `[sync] Done! Patch ${shortPatch} | FullBundle Champions: ${fullBundle.champions.length} | Augments: ${fullBundle.augments.length} | Combos: ${fullBundle.combos.length} | ARAM Items: ${Object.keys(fullBundle.items).length}`
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch((err) => {
    console.error('[sync] Fatal error:', err);
    process.exit(1);
  });
}
