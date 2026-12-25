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
const MAYHEM_META_CHAMP_BASE = 'https://mayhemmeta.com/champions/';
const MERAKI_CHAMPIONS_URL =
  'https://cdn.merakianalytics.com/riot/lol/resources/latest/en-US/champions.json';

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

  return {
    augments: augmentsByTier,
    builds,
    boots: boots.slice(0, 2),
    popularItems: popularItems.slice(0, 10),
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
    return { statsById: {}, balanceById: {}, sources: [], fetchedAt: '' };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(EXTERNAL_STATS_CACHE_PATH, 'utf8'));
    return {
      statsById: raw.statsById || {},
      balanceById: raw.balanceById || {},
      sources: Array.isArray(raw.sources) ? raw.sources : [],
      fetchedAt: raw.fetchedAt || '',
    };
  } catch {
    return { statsById: {}, balanceById: {}, sources: [], fetchedAt: '' };
  }
}

export async function fetchExternalChampionStats({ saveCache = true } = {}) {
  const cached = loadCachedExternalStats();
  const fetchedAt = formatCstNow();
  let statsById = {};
  let balanceById = {};
  const sources = [];

  const [mayhemRes, merakiRes] = await Promise.allSettled([
    fetchWithTimeout(MAYHEM_META_URL, 12000).then((r) => r.text()),
    fetchWithTimeout(MERAKI_CHAMPIONS_URL, 12000).then((r) => r.json()),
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

  const result = {
    fetchedAt,
    statsCount: Object.keys(statsById).length,
    balanceCount: Object.keys(balanceById).length,
    sources: sources.length > 0 ? sources : cached.sources,
    statsById,
    balanceById,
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
