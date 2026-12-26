#!/usr/bin/env node
/**
 * 拉取单条 B 站视频元信息与 360p 轻量 MP4 临时文件（供多模态 read_file 读取画面与口播音频）
 *
 * 用法：
 *   node .agents/skills/hextech-curator/scripts/fetch_bilibili_video.mjs --bvid BV1xkUTzqEAC --out /tmp/bili_BV1xkUTzqEAC.mp4
 *
 * 注意：多模态提取完成后务必删除临时 MP4 文件，严禁将视频提交进代码仓库。
 */
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { pathToFileURL } from 'node:url';

const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export async function fetchBilibiliVideoToFile({ bvid, outPath, pageIndex = 0 }) {
  const cleanBvid = String(bvid || '').match(/BV[0-9A-Za-z]{10}/)?.[0];
  if (!cleanBvid) {
    throw new Error(`无效的 BV 号: ${bvid}`);
  }

  const viewRes = await fetch(
    `https://api.bilibili.com/x/web-interface/view?bvid=${cleanBvid}`,
    {
      headers: { 'User-Agent': UA, Referer: `https://www.bilibili.com/video/${cleanBvid}/` },
      signal: AbortSignal.timeout(10000),
    }
  );
  const viewJson = await viewRes.json();
  if (viewJson.code !== 0 || !viewJson.data) {
    throw new Error(`获取视频信息失败 (${cleanBvid}): ${viewJson.message || viewJson.code}`);
  }

  const v = viewJson.data;
  const pages = Array.isArray(v.pages) ? v.pages : [];
  const chosenPage = pages[pageIndex] || pages[0];
  const cid = chosenPage?.cid || v.cid;

  const playRes = await fetch(
    `https://api.bilibili.com/x/player/playurl?bvid=${cleanBvid}&cid=${cid}&qn=16&fnval=1&platform=html5`,
    {
      headers: { 'User-Agent': UA, Referer: `https://www.bilibili.com/video/${cleanBvid}/` },
      signal: AbortSignal.timeout(10000),
    }
  );
  const playJson = await playRes.json();
  const mp4Url = playJson?.data?.durl?.[0]?.url;
  if (playJson.code !== 0 || !mp4Url) {
    throw new Error(`获取 MP4 流地址失败 (${cleanBvid}): ${playJson.message || playJson.code}`);
  }

  const absOut = path.isAbsolute(outPath) ? outPath : path.resolve(process.cwd(), outPath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });

  const mediaRes = await fetch(mp4Url, {
    headers: {
      'User-Agent': UA,
      Referer: `https://www.bilibili.com/video/${cleanBvid}/`,
    },
    signal: AbortSignal.timeout(180000),
  });
  if (!mediaRes.ok || !mediaRes.body) {
    throw new Error(`下载视频流失败 (${cleanBvid}): HTTP ${mediaRes.status}`);
  }

  await pipeline(Readable.fromWeb(mediaRes.body), fs.createWriteStream(absOut));
  const stat = fs.statSync(absOut);

  return {
    bvid: cleanBvid,
    url: `https://www.bilibili.com/video/${cleanBvid}/`,
    title: v.title,
    owner: v.owner?.name || '',
    pubDate: v.pubdate ? new Date(v.pubdate * 1000).toISOString().slice(0, 10) : '',
    durationSec: chosenPage?.duration || v.duration || 0,
    desc: String(v.desc || '').slice(0, 400),
    bytes: stat.size,
    outPath: absOut,
  };
}

async function cli() {
  const args = process.argv.slice(2);
  const getArg = (flag, fallback = '') => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
  };

  const bvid = getArg('--bvid', '');
  const outPath = getArg('--out', '');
  const pageIndex = Number(getArg('--page', '0'));

  if (!bvid || !outPath) {
    throw new Error('用法: fetch_bilibili_video.mjs --bvid <BV号> --out <输出路径.mp4>');
  }

  const meta = await fetchBilibiliVideoToFile({ bvid, outPath, pageIndex });
  console.log(JSON.stringify(meta, null, 2));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  cli().catch((err) => {
    console.error('[fetch_bilibili_video] Error:', err.message || err);
    process.exit(1);
  });
}
