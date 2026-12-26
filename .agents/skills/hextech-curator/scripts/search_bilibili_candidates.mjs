#!/usr/bin/env node
/**
 * B站海克斯大乱斗（端游 ARAM Mayhem）英雄套路视频批量初筛脚本
 *
 * 功能：
 *   1) 自动优先挑选当前尚未收录黑科技、且海斗出场率最高的热门英雄（或通过 --heroes 指定英雄 ID/中文名列表）
 *   2) 调用 B 站公开搜索接口检索「海克斯大乱斗 + 英雄名」，自动过滤《英雄联盟手游》(lolm)、云顶/金铲铲、斗魂竞技场及过期视频
 *   3) 综合攻略关键词（套路/体系/玩法/流派/教学/黑科技）、发布时效、时长（40s~720s）与播放量打分，宁缺毋滥输出高价值候选 BV 清单
 *
 * 用法：
 *   node .agents/skills/hextech-curator/scripts/search_bilibili_candidates.mjs --limit 12 --days 60 --out /tmp/candidates.json
 *   node .agents/skills/hextech-curator/scripts/search_bilibili_candidates.mjs --heroes brand,jhin,senna,smolder
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { ROOT_DIR } from './inspect_repo_state.mjs';

const EXCLUDE_NON_PC_ARAM_RE =
  /手游|lolm|wild\s*rift|金铲铲|云顶|弈士|斗魂竞技场|2v2v2v2|王者荣耀|dota|永劫无间|无畏契约|瓦罗兰特|炉石|原神|崩铁|绝区零/i;
const ARAM_MAYHEM_SIGNAL_RE = /海克斯大乱斗|海斗|符文大乱斗|大乱斗海克斯/;
const GUIDE_SIGNAL_RE =
  /套路|体系|玩法|流派|教学|出装|邪修|黑科技|攻略|盘点|无限|永动|核弹|秒杀|一枪|折磨|专武/;

const SINGLE_CHAR_BAD_PREFIX = {
  烬: /[灰余燃无尽]/,
  易: /[容简交平不]/,
  劫: /[浩万抢渡灾]/,
  蔚: /[蓝壮]/,
  洛: /[诺卡伊瓦]/,
  霞: /[晚朝彩云]/,
};

function stripHtml(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

function parseDurationSeconds(raw) {
  if (typeof raw === 'number') return raw;
  const parts = String(raw || '')
    .trim()
    .split(':')
    .map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function matchesHeroToken(text, hero) {
  const cleanText = String(text || '');
  const tokens = Array.from(
    new Set(
      [hero.title, hero.name, ...(hero.aliases || [])]
        .map((s) => String(s || '').trim())
        .filter((s) => s && !/^[a-z0-9]+$/i.test(s))
    )
  );
  for (const tok of tokens) {
    if (tok.length >= 2) {
      if (cleanText.includes(tok)) return true;
      continue;
    }
    // 单字英雄名（如 烬 / 易 / 劫）做前字防误判检查
    let idx = cleanText.indexOf(tok);
    while (idx !== -1) {
      const prevChar = idx > 0 ? cleanText[idx - 1] : '';
      const badRe = SINGLE_CHAR_BAD_PREFIX[tok];
      if (!prevChar || !badRe || !badRe.test(prevChar)) {
        return true;
      }
      idx = cleanText.indexOf(tok, idx + 1);
    }
  }
  return false;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchBuvid3() {
  try {
    const res = await fetch('https://api.bilibili.com/x/frontend/finger/spi', {
      signal: AbortSignal.timeout(5000),
    });
    const json = await res.json();
    return json?.data?.b_3 || '';
  } catch {
    return '';
  }
}

async function searchBilibiliVideos(keyword, buvid3) {
  const url = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(
    keyword
  )}&order=totalrank&page=1`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      Referer: 'https://search.bilibili.com/',
      ...(buvid3 ? { Cookie: `buvid3=${buvid3}` } : {}),
    },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const json = await res.json();
  if (json.code !== 0) {
    throw new Error(`Bilibili API code ${json.code}: ${json.message || ''}`);
  }
  return Array.isArray(json?.data?.result) ? json.data.result : [];
}

export async function discoverHeroBilibiliCandidates({
  heroRefs = [],
  limitHeroes = 10,
  perHero = 2,
  maxAgeDays = 60,
  minDurationSec = 40,
  maxDurationSec = 720,
} = {}) {
  const { SEED_META_BUNDLE } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/meta.ts')).href
  );

  const existingComboHeroIds = new Set(
    (SEED_META_BUNDLE.combos || []).flatMap((c) => c.championIds || [])
  );

  let targetHeroes = [];
  if (heroRefs.length > 0) {
    for (const ref of heroRefs) {
      const key = String(ref || '').trim().toLowerCase();
      const found = SEED_META_BUNDLE.champions.find(
        (c) =>
          c.id === key ||
          c.title === ref ||
          c.name === ref ||
          (c.aliases || []).some((a) => a.toLowerCase() === key)
      );
      if (found && !targetHeroes.some((x) => x.id === found.id)) {
        targetHeroes.push(found);
      }
    }
  } else {
    targetHeroes = [...SEED_META_BUNDLE.champions]
      .filter((c) => !existingComboHeroIds.has(c.id))
      .sort((a, b) => (b.pickRate || 0) - (a.pickRate || 0))
      .slice(0, limitHeroes);
  }

  const buvid3 = await fetchBuvid3();
  const nowSec = Math.floor(Date.now() / 1000);
  const minPubSec = nowSec - maxAgeDays * 86400;
  const resultsByHero = [];

  for (const hero of targetHeroes) {
    const cleanNickCandidates = (hero.aliases || []).filter(
      (a) => a.length >= 2 && !/^[a-z0-9]+$/i.test(a) && a !== hero.name && a !== hero.title
    );
    const primaryAlias = cleanNickCandidates[0] || hero.title;
    const queries = Array.from(
      new Set([
        `海斗 ${primaryAlias} 玩法`,
        `海克斯大乱斗 ${primaryAlias}`,
        ...(primaryAlias !== hero.title ? [`海斗 ${hero.title}`] : []),
      ])
    ).slice(0, 2);

    let rawList = [];
    for (const q of queries) {
      try {
        const chunk = await searchBilibiliVideos(q, buvid3);
        rawList.push(...chunk);
      } catch (err) {
        console.error(`[search_bilibili] ${hero.title} (${q}) 搜索异常: ${err.message}`);
      }
      await sleep(320);
    }
    const query = queries.join(' | ');

    const seenBv = new Set();
    const candidates = [];

    for (const item of rawList) {
      const bvid = item?.bvid;
      if (!bvid || seenBv.has(bvid)) continue;
      seenBv.add(bvid);

      const title = stripHtml(item.title);
      const desc = stripHtml(item.description);
      const tag = stripHtml(item.tag);
      const author = stripHtml(item.author);
      const pubSec = Number(item.pubdate || 0);
      const durationSec = parseDurationSeconds(item.duration);
      const play = Number(item.play || 0);

      const combinedMeta = `${title} ${author} ${tag} ${desc}`;
      if (EXCLUDE_NON_PC_ARAM_RE.test(combinedMeta)) continue;
      if (!ARAM_MAYHEM_SIGNAL_RE.test(combinedMeta)) continue;
      if (!matchesHeroToken(`${title} ${tag}`, hero)) continue;
      if (pubSec > 0 && pubSec < minPubSec) continue;
      if (durationSec < minDurationSec || durationSec > maxDurationSec) continue;

      const ageDays = pubSec > 0 ? Math.max(0, Math.round((nowSec - pubSec) / 86400)) : 30;
      let rankScore = 0;
      if (GUIDE_SIGNAL_RE.test(title)) rankScore += 26;
      else if (GUIDE_SIGNAL_RE.test(`${tag} ${desc}`)) rankScore += 12;
      if (/海克斯大乱斗|海斗/.test(title)) rankScore += 18;
      if (matchesHeroToken(title, hero)) rankScore += 20;
      rankScore += Math.min(25, Math.round(Math.log10(Math.max(10, play)) * 5));
      if (ageDays <= 25) rankScore += 10;
      else if (ageDays <= 45) rankScore += 5;

      if (rankScore < 52) continue;

      candidates.push({
        bvid,
        url: `https://www.bilibili.com/video/${bvid}/`,
        title,
        author,
        play,
        favorites: Number(item.favorites || 0),
        durationSec,
        pubDate: pubSec > 0 ? new Date(pubSec * 1000).toISOString().slice(0, 10) : '',
        ageDays,
        tag,
        description: desc.slice(0, 180),
        rankScore,
      });
    }

    candidates.sort((a, b) => b.rankScore - a.rankScore || b.play - a.play);
    resultsByHero.push({
      championId: hero.id,
      title: hero.title,
      name: hero.name,
      pickRate: hero.pickRate,
      winRate: hero.winRate,
      queryUsed: query,
      candidates: candidates.slice(0, perHero),
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    maxAgeDays,
    totalHeroesScanned: targetHeroes.length,
    heroesWithCandidates: resultsByHero.filter((h) => h.candidates.length > 0).length,
    heroes: resultsByHero,
  };
}

async function cli() {
  const args = process.argv.slice(2);
  const getArg = (flag, fallback = '') => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
  };

  const heroesRaw = getArg('--heroes', '');
  const heroRefs = heroesRaw
    ? heroesRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const limitHeroes = Number(getArg('--limit', '12'));
  const perHero = Number(getArg('--per-hero', '2'));
  const maxAgeDays = Number(getArg('--days', '60'));
  const outPath = getArg('--out', '');

  const report = await discoverHeroBilibiliCandidates({
    heroRefs,
    limitHeroes,
    perHero,
    maxAgeDays,
  });

  console.log(
    `=== B站端游海克斯大乱斗候选视频初筛完成：扫描 ${report.totalHeroesScanned} 名英雄，命中 ${report.heroesWithCandidates} 名 ===`
  );
  for (const h of report.heroes) {
    if (h.candidates.length === 0) {
      console.log(`  ⚪ ${h.title} (${h.championId}) — 近期无高契合端游套路视频（跳过）`);
      continue;
    }
    console.log(`  🟢 ${h.title} (${h.championId}, 登场率 ${h.pickRate ?? '--'}%):`);
    for (const c of h.candidates) {
      console.log(
        `     - [${c.bvid}] (${c.rankScore}分 | ${c.play}播 | ${c.durationSec}s | ${c.pubDate} | @${c.author}) ${c.title}`
      );
    }
  }

  if (outPath) {
    const absOut = path.isAbsolute(outPath) ? outPath : path.resolve(process.cwd(), outPath);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, JSON.stringify(report, null, 2), 'utf8');
    console.log(`\n候选清单已写入: ${absOut}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  cli().catch((err) => {
    console.error('[search_bilibili_candidates] Error:', err.message || err);
    process.exit(1);
  });
}
