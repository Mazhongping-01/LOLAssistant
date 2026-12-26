#!/usr/bin/env node
/**
 * 第三方海克斯大乱斗真实胜率与官方大乱斗暗改数值同步模块：
 * 1. MayhemMeta (https://mayhemmeta.com/) —— 全英雄 ARAM Mayhem 真实胜率、出场率、梯队
 * 2. Meraki Analytics CDN —— 官方大乱斗全英雄增伤/承伤/治疗/护盾/技能急速暗改数值
 *
 * 严格原则：若某英雄未能从第三方站点获取到真实统计，绝不伪造 50.5% 占位胜率，而是保留 null，由前端展示「暂无统计 / --」。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const EXTERNAL_STATS_CACHE_PATH = path.join(__dirname, 'state/external-stats.json');
export const EXTERNAL_DETAILS_CACHE_PATH = path.join(
  __dirname,
  'state/external-champion-details.json'
);

const MAYHEM_META_URL = 'https://mayhemmeta.com/';
const MAYHEM_META_AUGMENTS_URL = 'https://mayhemmeta.com/augments';
const MAYHEM_META_CHAMP_BASE = 'https://mayhemmeta.com/champions/';
const MERAKI_CHAMPIONS_URL =
  'https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/champions.json';
const DDRAGON_VERSIONS_URL = 'https://ddragon.leagueoflegends.com/api/versions.json';
const CDRAGON_CHERRY_AUGMENTS_ZH =
  'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/zh_cn/v1/cherry-augments.json';
const CDRAGON_ARENA_ZH = 'https://raw.communitydragon.org/latest/cdragon/arena/zh_cn.json';
const CDRAGON_ZH_STRINGTABLE =
  'https://raw.communitydragon.org/latest/game/zh_cn/data/menu/en_us/lol.stringtable.json';

const SLUG_TO_CANONICAL_ID = {
  monkeyking: 'wukong',
  nunuwillump: 'nunu',
  renataglasc: 'renata',
  aurelionsol: 'aurelionsol',
  belveth: 'belveth',
  chogath: 'chogath',
  drmundo: 'drmundo',
  jarvaniv: 'jarvaniv',
  kaisa: 'kaisa',
  khazix: 'khazix',
  kogmaw: 'kogmaw',
  ksante: 'ksante',
  leesin: 'leesin',
  masteryi: 'masteryi',
  missfortune: 'missfortune',
  reksai: 'reksai',
  tahmkench: 'tahmkench',
  twistedfate: 'twistedfate',
  velkoz: 'velkoz',
  xinzhao: 'xinzhao',
};

export function normalizeExternalChampionId(rawKey) {
  const cleaned = String(rawKey || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (!cleaned) return '';
  return SLUG_TO_CANONICAL_ID[cleaned] || cleaned;
}

function mapExternalTierToRank(rawTier) {
  const t = String(rawTier || '').trim().toUpperCase();
  if (t === 'S+' || t === 'S' || t === 'OP' || t === '1') return 'T0';
  if (t === 'A' || t === '2') return 'T1';
  if (t === 'B' || t === 'C' || t === '3') return 'T2';
  if (t === 'D' || t === '4' || t === '5') return 'T3';
  return 'T2';
}

function formatCstNow() {
  const d = new Date(Date.now() + 8 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(
    d.getUTCHours()
  )}:${pad(d.getUTCMinutes())} UTC+8`;
}

function formatPctModifier(multiplier) {
  if (typeof multiplier !== 'number' || !Number.isFinite(multiplier)) return '0%';
  const pct = Math.round((multiplier - 1) * 100);
  if (pct === 0) return '0%';
  return pct > 0 ? `+${pct}%` : `${pct}%`;
}

/**
 * 解析 MayhemMeta SSR 排行榜 HTML 表格，提取全英雄真实 ARAM Mayhem 胜率、出场率与梯队
 */
export function parseMayhemMetaHtml(html) {
  const byId = {};
  const rows = String(html || '').match(/<tr[\s\S]*?<\/tr>/g) || [];
  let rankCounter = 0;

  for (const rowHtml of rows) {
    const slugMatch = rowHtml.match(/href="\/champions\/([a-z0-9_-]+)"/i);
    if (!slugMatch) continue;
    const id = normalizeExternalChampionId(slugMatch[1]);
    if (!id) continue;

    const plain = rowHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();

    // 行格式示例：1 Kayle S 57.81 % 7.54% 11.9 12.9 29.5 ...
    const metricsMatch = plain.match(/\b([SABCD])\s+(\d{2}\.\d{1,2})\s*%\s+(\d{1,2}\.\d{1,2})\s*%/);
    if (!metricsMatch) continue;

    const rawTier = metricsMatch[1];
    const winRate = Number(metricsMatch[2]);
    const pickRate = Number(metricsMatch[3]);
    if (!Number.isFinite(winRate) || winRate <= 0 || winRate >= 100) continue;

    rankCounter += 1;
    byId[id] = {
      slug: slugMatch[1],
      winRate: Number(winRate.toFixed(2)),
      pickRate: Number.isFinite(pickRate) ? Number(pickRate.toFixed(2)) : null,
      tier: mapExternalTierToRank(rawTier),
      rawTier,
      rank: rankCounter,
      statsSource: 'MayhemMeta',
    };
  }

  return byId;
}

/**
 * 解析 MayhemMeta 全服海克斯胜率排行榜 (https://mayhemmeta.com/augments)
 */
export function parseMayhemMetaAugmentsHtml(html) {
  const byCleanEn = {};
  const rows = String(html || '').match(/<tr[\s\S]*?<\/tr>/g) || [];
  for (const rowHtml of rows) {
    const hrefMatch = rowHtml.match(/href="\/augments\/(\d+)"/i);
    if (!hrefMatch) continue;
    const numericId = hrefMatch[1];
    const plain = rowHtml
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
    // 行格式示例：1 Windspeaker's Blessing S 59.33 % 0.38% 13,677 9.83%
    const m = plain.match(
      /^\d+\s+(.+?)\s+([SABCD])\s+(\d{2}\.\d{1,2})\s*%\s+(\d{1,2}\.\d{1,2})\s*%\s+([\d,]+)/
    );
    if (!m) continue;
    const enName = m[1].trim();
    const clean = enName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const winRate = Number(m[3]);
    const pickRate = Number(m[4]);
    const games = Number(m[5].replace(/,/g, ''));
    if (!clean || !Number.isFinite(winRate) || winRate <= 0 || winRate >= 100) continue;
    byCleanEn[clean] = {
      id: numericId,
      enName,
      rawTier: m[2],
      winRate: Number(winRate.toFixed(2)),
      pickRate: Number.isFinite(pickRate) ? Number(pickRate.toFixed(2)) : null,
      games: Number.isFinite(games) ? games : 0,
    };
  }
  return byCleanEn;
}

function cleanStringtableDesc(raw) {
  return String(raw || '')
    .replace(/\{\{\s*SpellName\s*\}\}/gi, '指定')
    .replace(/\{\{\s*Item_Keyword_OnHit\s*\}\}/gi, '攻击特效')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/@[^@]+@(%?)/g, (_m, pct) => (pct ? '一定比例' : '一定数值'))
    .replace(/<br\s*\/?>/gi, '；')
    .replace(/<[^>]+>/g, '')
    .replace(/%i:[^%]+%/g, '')
    .replace(/\s+/g, ' ')
    .replace(/。；+/g, '。')
    .replace(/；。+/g, '。')
    .replace(/；+/g, '；')
    .replace(/[；;，,\s]+$/g, '')
    .trim();
}

/**
 * 拉取 100% 纯海克斯大乱斗（ARAM Mayhem）实装海克斯符文池：
 * 1) 以 MayhemMeta 海克斯大乱斗实装 235 张海克斯 ID 为唯一白名单（剔除斗魂竞技场专属符文）
 * 2) 用 CommunityDragon cherry-augments.json 精确匹配全部 235 张官方中文名、品阶与图标
 * 3) 用 arena/zh_cn.json + 客户端官方简体中文 stringtable 补齐全部海斗专属海克斯中文效果描述
 */
export async function fetchPureAramMayhemAugments(interpolateCdragonDesc) {
  const [mmHtml, cherryZh, arenaZh, stringtable] = await Promise.all([
    fetchWithTimeout(MAYHEM_META_AUGMENTS_URL, 15000).then((r) => r.text()),
    fetchWithTimeout(CDRAGON_CHERRY_AUGMENTS_ZH, 15000).then((r) => r.json()),
    fetchWithTimeout(CDRAGON_ARENA_ZH, 15000).then((r) => r.json()).catch(() => ({ augments: [] })),
    fetchWithTimeout(CDRAGON_ZH_STRINGTABLE, 30000).then((r) => r.json()).catch(() => ({ entries: {} })),
  ]);

  const rows = String(mmHtml || '').match(/<tr[\s\S]*?<\/tr>/g) || [];
  const mayhemIds = [];
  const seenIds = new Set();
  for (const r of rows) {
    const m = r.match(/href="\/augments\/(\d+)"/i);
    if (m && !seenIds.has(m[1])) {
      seenIds.add(m[1]);
      mayhemIds.push(m[1]);
    }
  }

  const clean = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cherryById = new Map((cherryZh || []).map((a) => [String(a.id), a]));
  const arenaByApi = new Map((arenaZh.augments || []).map((a) => [clean(a.apiName), a]));
  const arenaByName = new Map((arenaZh.augments || []).map((a) => [a.name, a]));
  const entries = stringtable?.entries || {};

  // 建立中文名 -> stringtable key 前缀索引，覆盖拼写差异（如 weeewooweewoo / burnbabyburn）
  const prefixesByName = new Map();
  for (const [k, v] of Object.entries(entries)) {
    if (!k.endsWith('_name')) continue;
    const val = String(v || '')
      .replace(/<[^>]+>/g, '')
      .replace(/^任务[：:]\s*/, '')
      .trim();
    if (!val) continue;
    const prefix = k.slice(0, -5);
    const barePrefix = prefix.replace(/^(kiwi_aram_|kiwi_augment_|kiwi_|cherry_|augment_)/, '');
    if (!prefixesByName.has(val)) prefixesByName.set(val, new Set());
    const set = prefixesByName.get(val);
    for (const p of [
      prefix,
      `kiwi_augment_${barePrefix}`,
      `kiwi_${barePrefix}`,
      `cherry_${barePrefix}`,
      `augment_${barePrefix}`,
      barePrefix,
    ]) {
      set.add(p);
    }
  }

  const resolveStringtableRefs = (str, depth = 0) => {
    if (!str || depth > 3) return str || '';
    return String(str).replace(/\{\{([^}]+)\}\}/g, (_m, ref) => {
      const key = ref.trim().toLowerCase();
      if (key === 'spellname') return '指定';
      if (entries[key]) return resolveStringtableRefs(entries[key], depth + 1);
      return '';
    });
  };

  const rarityMap = { kSilver: 0, kGold: 1, kPrismatic: 2 };
  const pureAugments = [];

  for (const id of mayhemIds) {
    const ch = cherryById.get(id);
    if (!ch || !ch.nameTRA) continue;
    const rarity = rarityMap[ch.rarity];
    if (rarity === undefined) continue;

    const apiName = String(ch.augmentNameId || `Augment${id}`).trim();
    const apiLow = apiName.toLowerCase();
    const apiClean = clean(apiName);
    const apiNoAramLow = apiLow.replace(/^aram_/, '');
    const apiNoAramClean = clean(apiNoAramLow);
    const cleanZhName = String(ch.nameTRA).replace(/^任务[：:]\s*/, '').trim();
    const arenaHit = arenaByApi.get(apiClean) || arenaByApi.get(apiNoAramClean) || arenaByName.get(ch.nameTRA) || null;

    let rawDesc = '';
    let cleanDesc = '';
    const dataValues = arenaHit?.dataValues || {};

    // 1) 优先匹配客户端官方海克斯大乱斗 stringtable (kiwi_ / augment_ / cherry_)
    const candidatePrefixes = new Set([
      `kiwi_${apiLow}`,
      `kiwi_${apiClean}`,
      `kiwi_aram_${apiNoAramLow}`,
      `kiwi_aram_${apiNoAramClean}`,
      `kiwi_augment_${apiNoAramLow}`,
      `kiwi_augment_${apiNoAramClean}`,
      `augment_${apiNoAramLow}`,
      `augment_${apiNoAramClean}`,
      apiNoAramLow,
      apiNoAramClean,
      ...(prefixesByName.get(ch.nameTRA) || []),
      ...(prefixesByName.get(cleanZhName) || []),
      `cherry_${apiNoAramLow}`,
      `cherry_${apiNoAramClean}`,
    ]);
    const suffixes = [
      '_summary',
      '_description',
      '_desc',
      '_tooltip',
      '_quest_desc',
      '1_quest_desc',
      '_questmilestone',
      '_milestone1',
      '_questcomplete',
    ];
    for (const p of candidatePrefixes) {
      for (const suf of suffixes) {
        const val = entries[`${p}${suf}`];
        if (!val) continue;
        const resolved = resolveStringtableRefs(val);
        const candidate =
          typeof interpolateCdragonDesc === 'function' && Object.keys(dataValues).length > 0
            ? interpolateCdragonDesc(resolved, dataValues, rarity)
            : cleanStringtableDesc(resolved);
        if (
          candidate &&
          candidate.length >= 6 &&
          candidate !== ch.nameTRA &&
          !/回合|竞技场/.test(candidate)
        ) {
          rawDesc = resolved;
          cleanDesc = candidate;
          break;
        }
      }
      if (cleanDesc) break;
    }

    // 2) 回退到 CDragon arena/zh_cn（带完整数值 dataValues 插值）
    if (!cleanDesc && arenaHit && arenaHit.desc) {
      rawDesc = arenaHit.desc;
      cleanDesc =
        typeof interpolateCdragonDesc === 'function'
          ? interpolateCdragonDesc(arenaHit.desc, dataValues, rarity)
          : cleanStringtableDesc(arenaHit.desc);
    }

    // 3) 再次回退到允许含回合字样的 stringtable 条目并做大乱斗语境替换
    if (!cleanDesc) {
      for (const p of candidatePrefixes) {
        for (const suf of suffixes) {
          const val = entries[`${p}${suf}`];
          if (!val) continue;
          const resolved = resolveStringtableRefs(val);
          const candidate = cleanStringtableDesc(resolved);
          if (candidate && candidate.length >= 6 && candidate !== ch.nameTRA) {
            rawDesc = resolved;
            cleanDesc = candidate;
            break;
          }
        }
        if (cleanDesc) break;
      }
    }

    if (!cleanDesc) {
      cleanDesc = `${ch.nameTRA}（海克斯大乱斗强化符文）`;
    }

    // 清洗残留的占位变量与回合制表述，统一为海克斯大乱斗实时对局语境
    cleanDesc = cleanDesc
      .replace(/@[A-Za-z0-9_.*+-]+@%?/g, '')
      .replace(/%i:[^%]+%/g, '')
      .replace(/在每个回合开始时[，,]?/g, '每次重生时，')
      .replace(/每回合一次[，,]?/g, '每次重生后首次触发，')
      .replace(/每回合[，,]?/g, '每次重生时，')
      .replace(/持续到回合结束的/g, '持续至阵亡的')
      .replace(/你的队伍在每回合的第一次阵亡/g, '你阵亡时')
      .replace(/如果在\d+回合之后拿取[，,]?则获得/g, '中后期拿取时额外获得')
      .replace(/\s{2,}/g, ' ')
      .trim();

    pureAugments.push({
      id: String(ch.id),
      apiName,
      name: String(ch.nameTRA).trim(),
      desc: rawDesc || cleanDesc,
      cleanDesc,
      dataValues,
      rarity,
      iconSmall: ch.augmentSmallIconPath || arenaHit?.iconSmall || '',
    });
  }

  return pureAugments;
}

/**
 * 将 Riot Data Dragon 官方 info.difficulty (1~10) 映射为中文难度档位
 */
export function mapOfficialDifficulty(rawDiff) {
  const n = Number(rawDiff);
  if (!Number.isFinite(n) || n <= 0) return '中等';
  if (n <= 3) return '简单';
  if (n <= 7) return '中等';
  return '较高';
}

/**
 * 解析 MayhemMeta 单英雄详情页中的 Best Teammates / Best Matchups / Worst Matchups 表格
 */
function extractMatchupTable(html, headingText) {
  const idx = html.indexOf(`>${headingText}<`);
  if (idx < 0) return [];
  const tblEnd = html.indexOf('</table>', idx);
  const tbl = html.slice(idx, tblEnd > idx ? tblEnd : idx + 6000);
  const trs = tbl.match(/<tr[\s\S]*?<\/tr>/g) || [];
  const items = [];
  const seen = new Set();
  for (const tr of trs.slice(1)) {
    const slugMatch = tr.match(/href="\/champions\/([a-z0-9_-]+)"/i);
    if (!slugMatch) continue;
    const id = normalizeExternalChampionId(slugMatch[1]);
    if (!id || seen.has(id)) continue;
    const plain = tr
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
    // 行格式示例：Fiora 1.08 % 60.27 % ( + 7.85 )
    const pcts = [...plain.matchAll(/(\d{1,2}\.\d{1,2})\s*%/g)].map((x) => Number(x[1]));
    const winRate = pcts.length >= 2 ? pcts[1] : pcts[0];
    if (!Number.isFinite(winRate) || winRate <= 0 || winRate >= 100) continue;
    seen.add(id);
    items.push({ id, winRate: Number(winRate.toFixed(2)) });
    if (items.length >= 3) break;
  }
  return items;
}

/**
 * 从 Next.js RSC 文本中按平衡括号安全提取指定 key 后的 JSON 数组
 */
function extractJsonArrayAfterKey(text, keyToken, startFrom = 0) {
  const idx = text.indexOf(keyToken, startFrom);
  if (idx < 0) return null;
  const arrStart = text.indexOf('[', idx + keyToken.length - 1);
  if (arrStart < 0) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = arrStart; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }
    if (ch === '"') {
      inStr = true;
    } else if (ch === '[') {
      depth += 1;
    } else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(arrStart, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

/**
 * 解析 MayhemMeta 单英雄详情页 HTML（Next.js RSC），提取真实分品阶高胜率海克斯、核心三件套出装与鞋靴胜率
 */
export function parseMayhemMetaChampionDetailHtml(html) {
  const rscStr = [...String(html || '').matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)]
    .map((m) => {
      try {
        return JSON.parse(`"${m[1]}"`);
      } catch {
        return '';
      }
    })
    .join('\n');

  // 1. 提取分品阶海克斯胜率表（"rows":[{"id":...,"name":...,"rarity":"Prismatic|Gold|Silver","games":...,"win_rate":...}]）
  const augmentsByTier = { prismatic: [], gold: [], silver: [] };
  let searchPos = 0;
  while (searchPos < rscStr.length) {
    const pos = rscStr.indexOf('"rows":[', searchPos);
    if (pos < 0) break;
    const arr = extractJsonArrayAfterKey(rscStr, '"rows":[', pos);
    if (
      Array.isArray(arr) &&
      arr.length > 0 &&
      arr[0] &&
      typeof arr[0].rarity === 'string' &&
      'win_rate' in arr[0]
    ) {
      for (const row of arr) {
        if (!row || !row.name || row.withheld) continue;
        const wr = Number(row.win_rate);
        const pr = Number(row.pick_rate);
        const games = Number(row.games || 0);
        if (!Number.isFinite(wr) || wr <= 0 || wr >= 100) continue;
        const rarity = String(row.rarity || '').toLowerCase();
        if (rarity !== 'prismatic' && rarity !== 'gold' && rarity !== 'silver') continue;
        augmentsByTier[rarity].push({
          enName: String(row.name).trim(),
          winRate: Number(wr.toFixed(2)),
          pickRate: Number.isFinite(pr) ? Number(pr.toFixed(2)) : null,
          games,
        });
      }
      break;
    }
    searchPos = pos + 8;
  }

  for (const tier of ['prismatic', 'gold', 'silver']) {
    augmentsByTier[tier].sort(
      (a, b) =>
        (b.games >= 100 ? 1 : 0) - (a.games >= 100 ? 1 : 0) ||
        b.winRate - a.winRate ||
        b.games - a.games
    );
    augmentsByTier[tier] = augmentsByTier[tier].slice(0, 12);
  }

  // 2. 提取核心三件套出装与胜率（"builds":[{"items":[{"id":3115,...},...],"games":1547,"win_rate":"63.93",...}]）
  const builds = [];
  const rawBuilds = extractJsonArrayAfterKey(rscStr, '"builds":[');
  if (Array.isArray(rawBuilds)) {
    const seenSigs = new Set();
    for (const b of rawBuilds) {
      if (!b || !Array.isArray(b.items) || b.items.length < 2) continue;
      const itemIds = b.items
        .map((it) => String(it?.id || '').trim())
        .filter((id) => /^\d{4,6}$/.test(id));
      if (itemIds.length < 2) continue;
      const sig = itemIds.join(',');
      if (seenSigs.has(sig)) continue;
      seenSigs.add(sig);
      const wr = Number(b.win_rate);
      const pr = Number(b.pick_rate);
      const games = Number(b.games || 0);
      if (!Number.isFinite(wr) || wr <= 0 || wr >= 100) continue;
      builds.push({
        itemIds,
        winRate: Number(wr.toFixed(2)),
        pickRate: Number.isFinite(pr) ? Number(pr.toFixed(2)) : null,
        games,
      });
      if (builds.length >= 4) break;
    }
  }

  // 3. 提取热门单件装备（用于补充 4 件套或局势替换备选件）
  const popularItems = [];
  const seenPopIds = new Set();
  const popMatches = [
    ...rscStr.matchAll(
      /\{"id":(\d{4,6}),"name":"([^"]+)","icon_url":"\/icons\/items\/\d+\.png","games":(\d+),"win_rate":"(\d+\.\d+)","pick_rate":"(\d+\.\d+)"/g
    ),
  ];
  for (const m of popMatches) {
    const id = m[1];
    if (seenPopIds.has(id)) continue;
    seenPopIds.add(id);
    const wr = Number(m[4]);
    const pr = Number(m[5]);
    const games = Number(m[3]);
    if (!Number.isFinite(wr) || wr <= 0) continue;
    popularItems.push({
      id,
      winRate: Number(wr.toFixed(2)),
      pickRate: Number.isFinite(pr) ? Number(pr.toFixed(2)) : null,
      games,
    });
  }

  // 4. 提取热门鞋靴（如 3006/3020/3047/3111/3158/3009）及其胜率
  const BOOT_IDS = new Set(['3006', '3020', '3047', '3111', '3158', '3009']);
  const boots = [];
  const seenBoots = new Set();
  const bootRegex =
    /\/icons\/items\/(\d{4})\.png"[\s\S]{0,420}?"children":\["(\d{1,2}\.\d{1,2})","%"\][\s\S]{0,220}?"children":\["(\d{2}\.\d{1,2})","%"\]/g;
  for (const bm of rscStr.matchAll(bootRegex)) {
    const id = bm[1];
    if (!BOOT_IDS.has(id) || seenBoots.has(id)) continue;
    seenBoots.add(id);
    boots.push({
      id,
      pickRate: Number(bm[2]),
      winRate: Number(bm[3]),
    });
  }

  const bestTeammates = extractMatchupTable(html, 'Best Teammates');
  const bestMatchups = extractMatchupTable(html, 'Best Matchups');
  const worstMatchups = extractMatchupTable(html, 'Worst Matchups');

  return {
    augments: augmentsByTier,
    builds,
    boots: boots.slice(0, 2),
    popularItems: popularItems.slice(0, 10),
    matchups: {
      bestTeammates,
      bestMatchups,
      worstMatchups,
    },
  };
}

export function loadCachedExternalDetails() {
  if (!fs.existsSync(EXTERNAL_DETAILS_CACHE_PATH)) {
    return { fetchedAt: '', count: 0, detailsById: {} };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(EXTERNAL_DETAILS_CACHE_PATH, 'utf8'));
    return {
      fetchedAt: raw.fetchedAt || '',
      count: Number(raw.count || Object.keys(raw.detailsById || {}).length),
      detailsById: raw.detailsById || {},
    };
  } catch {
    return { fetchedAt: '', count: 0, detailsById: {} };
  }
}

export async function fetchAllMayhemMetaChampionDetails(
  statsById,
  { concurrency = 6, saveCache = true } = {}
) {
  const cached = loadCachedExternalDetails();
  const entries = Object.entries(statsById || {});
  if (entries.length === 0) return cached;

  const detailsById = { ...(cached.detailsById || {}) };
  let cursor = 0;
  let successCount = 0;
  let failCount = 0;

  async function worker() {
    while (cursor < entries.length) {
      const idx = cursor++;
      const [id, info] = entries[idx];
      const slug = info.slug || id;
      try {
        const html = await fetchWithTimeout(`${MAYHEM_META_CHAMP_BASE}${slug}`, 12000).then((r) =>
          r.text()
        );
        const parsed = parseMayhemMetaChampionDetailHtml(html);
        if (
          parsed.builds.length > 0 ||
          parsed.augments.prismatic.length > 0 ||
          parsed.augments.gold.length > 0
        ) {
          detailsById[id] = parsed;
          successCount += 1;
        }
      } catch {
        failCount += 1;
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, entries.length) }, () => worker());
  await Promise.all(workers);

  const result = {
    fetchedAt: formatCstNow(),
    count: Object.keys(detailsById).length,
    successCount,
    failCount,
    detailsById,
  };

  if (saveCache && result.count > 0) {
    fs.mkdirSync(path.dirname(EXTERNAL_DETAILS_CACHE_PATH), { recursive: true });
    fs.writeFileSync(EXTERNAL_DETAILS_CACHE_PATH, JSON.stringify(result, null, 2), 'utf8');
  }

  return result;
}

/**
 * 解析 Meraki Analytics 官方大乱斗暗改数值 JSON
 */
export function parseMerakiAramBalance(merakiJson) {
  const byId = {};
  const entries = Object.entries(merakiJson || {});

  for (const [key, ch] of entries) {
    if (!ch || typeof ch !== 'object') continue;
    const id = normalizeExternalChampionId(ch.key || key);
    if (!id) continue;

    const st = ch.stats || {};
    const dealt = st.aramDamageDealt?.flat;
    const taken = st.aramDamageTaken?.flat;
    const healing = st.aramHealing?.flat;
    const shielding = st.aramShielding?.flat;
    const haste = st.aramAbilityHaste?.flat;
    const tenacity = st.aramTenacity?.flat;
    const atkSpd = st.aramAttackSpeed?.flat;

    const extraParts = [];
    if (typeof healing === 'number' && Math.round((healing - 1) * 100) !== 0) {
      extraParts.push(`治疗 ${formatPctModifier(healing)}`);
    }
    if (typeof shielding === 'number' && Math.round((shielding - 1) * 100) !== 0) {
      extraParts.push(`护盾 ${formatPctModifier(shielding)}`);
    }
    if (typeof haste === 'number' && Math.round(haste) !== 0) {
      extraParts.push(`技能急速 ${haste > 0 ? `+${Math.round(haste)}` : Math.round(haste)}`);
    }
    if (typeof tenacity === 'number' && Math.round((tenacity - 1) * 100) !== 0) {
      extraParts.push(`韧性 ${formatPctModifier(tenacity)}`);
    }
    if (typeof atkSpd === 'number' && Math.round((atkSpd - 1) * 100) !== 0) {
      extraParts.push(`攻速收益 ${formatPctModifier(atkSpd)}`);
    }

    byId[id] = {
      damageDealt: formatPctModifier(typeof dealt === 'number' ? dealt : 1),
      damageTaken: formatPctModifier(typeof taken === 'number' ? taken : 1),
      ...(extraParts.length > 0 ? { extra: extraParts.join(' · ') } : {}),
    };
  }

  return byId;
}

async function fetchWithTimeout(url, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export function loadCachedExternalStats() {
  if (!fs.existsSync(EXTERNAL_STATS_CACHE_PATH)) {
    return {
      statsById: {},
      balanceById: {},
      augmentsByEn: {},
      difficultyById: {},
      sources: [],
      fetchedAt: '',
    };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(EXTERNAL_STATS_CACHE_PATH, 'utf8'));
    return {
      statsById: raw.statsById || {},
      balanceById: raw.balanceById || {},
      augmentsByEn: raw.augmentsByEn || {},
      difficultyById: raw.difficultyById || {},
      sources: Array.isArray(raw.sources) ? raw.sources : [],
      fetchedAt: raw.fetchedAt || '',
    };
  } catch {
    return {
      statsById: {},
      balanceById: {},
      augmentsByEn: {},
      difficultyById: {},
      sources: [],
      fetchedAt: '',
    };
  }
}

async function fetchDdragonDifficulties() {
  const versions = await fetchWithTimeout(DDRAGON_VERSIONS_URL, 10000).then((r) => r.json());
  const latest = versions[0];
  const champJson = await fetchWithTimeout(
    `https://ddragon.leagueoflegends.com/cdn/${latest}/data/zh_CN/champion.json`,
    12000
  ).then((r) => r.json());
  const byId = {};
  for (const ch of Object.values(champJson.data || {})) {
    const id = normalizeExternalChampionId(ch.id);
    if (!id) continue;
    byId[id] = mapOfficialDifficulty(ch.info?.difficulty);
  }
  return byId;
}

export async function fetchExternalChampionStats({ saveCache = true } = {}) {
  const cached = loadCachedExternalStats();
  const fetchedAt = formatCstNow();
  let statsById = {};
  let balanceById = {};
  let augmentsByEn = {};
  let difficultyById = {};
  const sources = [];

  const [mayhemRes, merakiRes, augRes, diffRes] = await Promise.allSettled([
    fetchWithTimeout(MAYHEM_META_URL, 12000).then((r) => r.text()),
    fetchWithTimeout(MERAKI_CHAMPIONS_URL, 12000).then((r) => r.json()),
    fetchWithTimeout(MAYHEM_META_AUGMENTS_URL, 12000).then((r) => r.text()),
    fetchDdragonDifficulties(),
  ]);

  if (mayhemRes.status === 'fulfilled') {
    const parsed = parseMayhemMetaHtml(mayhemRes.value);
    if (Object.keys(parsed).length >= 50) {
      statsById = parsed;
      sources.push({
        type: 'official',
        label: 'MayhemMeta 海克斯大乱斗实时胜率统计',
        refUrl: MAYHEM_META_URL,
      });
    } else {
      console.warn('[external-stats] MayhemMeta 返回行数异常，保留上次缓存');
      statsById = cached.statsById;
    }
  } else {
    console.warn('[external-stats] MayhemMeta 拉取失败:', mayhemRes.reason?.message || mayhemRes.reason);
    statsById = cached.statsById;
  }

  if (merakiRes.status === 'fulfilled') {
    const parsed = parseMerakiAramBalance(merakiRes.value);
    if (Object.keys(parsed).length >= 50) {
      balanceById = parsed;
      sources.push({
        type: 'official',
        label: 'Meraki Analytics 大乱斗官方平衡暗改',
        refUrl: MERAKI_CHAMPIONS_URL,
      });
    } else {
      balanceById = cached.balanceById;
    }
  } else {
    console.warn('[external-stats] Meraki 拉取失败:', merakiRes.reason?.message || merakiRes.reason);
    balanceById = cached.balanceById;
  }

  if (augRes.status === 'fulfilled') {
    const parsed = parseMayhemMetaAugmentsHtml(augRes.value);
    if (Object.keys(parsed).length >= 50) {
      augmentsByEn = parsed;
      sources.push({
        type: 'official',
        label: 'MayhemMeta 全服海克斯胜率统计',
        refUrl: MAYHEM_META_AUGMENTS_URL,
      });
    } else {
      augmentsByEn = cached.augmentsByEn;
    }
  } else {
    console.warn('[external-stats] MayhemMeta augments 拉取失败:', augRes.reason?.message || augRes.reason);
    augmentsByEn = cached.augmentsByEn;
  }

  if (diffRes.status === 'fulfilled' && Object.keys(diffRes.value).length >= 100) {
    difficultyById = diffRes.value;
  } else {
    difficultyById = cached.difficultyById;
  }

  const result = {
    fetchedAt,
    statsCount: Object.keys(statsById).length,
    balanceCount: Object.keys(balanceById).length,
    augmentsCount: Object.keys(augmentsByEn).length,
    difficultyCount: Object.keys(difficultyById).length,
    sources: sources.length > 0 ? sources : cached.sources,
    statsById,
    balanceById,
    augmentsByEn,
    difficultyById,
  };

  if (saveCache && (result.statsCount > 0 || result.balanceCount > 0)) {
    fs.mkdirSync(path.dirname(EXTERNAL_STATS_CACHE_PATH), { recursive: true });
    fs.writeFileSync(EXTERNAL_STATS_CACHE_PATH, JSON.stringify(result, null, 2), 'utf8');
  }

  return result;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const withDetails = process.argv.includes('--details');
  fetchExternalChampionStats({ saveCache: true })
    .then(async (res) => {
      const rates = Object.values(res.statsById).map((x) => x.winRate);
      const minWr = rates.length ? Math.min(...rates) : 0;
      const maxWr = rates.length ? Math.max(...rates) : 0;
      const below50 = rates.filter((x) => x < 50).length;
      console.log(
        `[external-stats] Fetched ${res.statsCount} real winRates (${minWr}% ~ ${maxWr}%, ${below50} below 50%) & ${res.balanceCount} ARAM balance profiles at ${res.fetchedAt}`
      );
      if (withDetails) {
        const det = await fetchAllMayhemMetaChampionDetails(res.statsById, {
          concurrency: 6,
          saveCache: true,
        });
        console.log(
          `[external-stats] Fetched ${det.successCount}/${Object.keys(res.statsById).length} champion details (failed: ${det.failCount}) -> cached ${det.count}`
        );
      }
    })
    .catch((err) => {
      console.error('[external-stats] Fatal error:', err);
      process.exit(1);
    });
}
