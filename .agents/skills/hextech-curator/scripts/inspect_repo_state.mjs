#!/usr/bin/env node
/**
 * 采前版本盘点与攻略缺口分析脚本
 * 用途：AI 在跨平台搜集黑科技前先执行本脚本，1 秒获取当前官方补丁基线、已收录流派去重指纹、
 * 0 套路/少套路英雄缺口与待审队列状态，避免重复采集已有套路。
 */
import fs from 'node:fs';
import Module from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(SCRIPT_DIR, '../../../..');
const SNAPSHOT_PATH = path.join(ROOT_DIR, 'scripts/sync_pipeline/state/prev-snapshot.json');
const DIFF_REPORT_PATH = path.join(ROOT_DIR, 'scripts/sync_pipeline/output/patch-diff-report.json');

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

// 大乱斗高频热门英雄候选池（用于自动找出尚未收录进 SEED_CHAMPIONS 的高价值扩充目标）
const HOT_ARAM_CHAMPION_POOL = [
  { id: 'sion', title: '塞恩', name: '亡灵战神', roleHint: '心之钢/肉装重装坦克' },
  { id: 'veigar', title: '维迦', name: '邪恶小法师', roleHint: '无限法强叠加爆发法师' },
  { id: 'kogmaw', title: '克格莫', name: '深渊巨口', roleHint: '双刀特效/AP重炮双修' },
  { id: 'amumu', title: '阿木木', name: '殇之木乃伊', roleHint: '团控灼烧/你摸不到开团' },
  { id: 'xerath', title: '泽拉斯', name: '远古巫灵', roleHint: '超远Poke/魔法飞弹狙击' },
  { id: 'ziggs', title: '吉格斯', name: '爆破鬼才', roleHint: '拆塔消耗/炼狱导管炸弹' },
  { id: 'sona', title: '娑娜', name: '琴瑟仙女', roleHint: '全队光环奶盾永动机' },
  { id: 'jhin', title: '烬', name: '戏命师', roleHint: '移速暴击一枪秒杀流' },
  { id: 'caitlyn', title: '凯特琳', name: '皮城女警', roleHint: '珠光/穿甲大招狙击流' },
  { id: 'sett', title: '瑟提', name: '腕豪', roleHint: '心之钢血铠万血真伤一拳流' },
  { id: 'viego', title: '佛耶戈', name: '破败之王', roleHint: '刷新收割/不可选取特效战士' },
  { id: 'aatrox', title: '亚托克斯', name: '暗裔剑魔', roleHint: '焚天振奋全能吸血战神' },
  { id: 'drmundo', title: '蒙多医生', name: '祖安狂人', roleHint: '心之钢歌利亚巨型回血坦克' },
  { id: 'chogath', title: '科加斯', name: '虚空恐惧', roleHint: '无限盛宴叠血真伤吞噬流' },
  { id: 'morgana', title: '莫甘娜', name: '堕落天使', roleHint: '折磨黑水灼烧减CD控制流' },
  { id: 'teemo', title: '提莫', name: '迅捷斥候', roleHint: '炼狱导管满地蘑菇阵' },
  { id: 'blitzcrank', title: '布里茨', name: '蒸汽机器人', roleHint: '急速出钩/AP核弹机器人' },
  { id: 'thresh', title: '锤石', name: '魂锁典狱长', roleHint: '拾魂坦克/一鞭暴击整活流' },
];

async function fetchLatestRiotPatchOnline() {
  try {
    const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json', {
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const versions = await res.json();
    if (Array.isArray(versions) && versions[0]) {
      return {
        ddragonVersion: versions[0],
        shortPatch: versions[0].split('.').slice(0, 2).join('.'),
      };
    }
  } catch {
    // 离线或沙箱网络环境下静默回退本地快照
  }
  return null;
}

export async function inspectRepoState({ checkOnline = false } = {}) {
  const { APP_CONFIG } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/config/env.ts')).href
  );
  const { SEED_META_BUNDLE } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/meta.ts')).href
  );
  const { STAGED_SUBMISSIONS } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/stagedSubmissions.ts')).href
  );

  const snapshot = fs.existsSync(SNAPSHOT_PATH)
    ? JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'))
    : null;
  const diffReportFile = fs.existsSync(DIFF_REPORT_PATH)
    ? JSON.parse(fs.readFileSync(DIFF_REPORT_PATH, 'utf8'))
    : null;

  const onlineInfo = checkOnline ? await fetchLatestRiotPatchOnline() : null;
  const effectiveOfficialPatch =
    onlineInfo?.shortPatch || snapshot?.patchVersion || APP_CONFIG.LOCAL_PATCH_VERSION;

  const comboCountByHero = new Map();
  for (const ch of SEED_META_BUNDLE.champions) {
    comboCountByHero.set(ch.id, 0);
  }
  for (const cb of SEED_META_BUNDLE.combos) {
    for (const cid of cb.championIds || []) {
      comboCountByHero.set(cid, (comboCountByHero.get(cid) || 0) + 1);
    }
  }

  const curatedChampions = SEED_META_BUNDLE.champions.map((c) => ({
    id: c.id,
    title: c.title,
    name: c.name,
    tier: c.tier,
    buildCount: (c.builds || []).length,
    comboCount: comboCountByHero.get(c.id) || 0,
  }));

  const curatedIdSet = new Set(SEED_META_BUNDLE.champions.map((c) => c.id));
  const zeroComboChampions = curatedChampions.filter((c) => c.comboCount === 0);
  const singleComboChampions = curatedChampions.filter((c) => c.comboCount === 1);
  const uncuratedPopularHeroes = HOT_ARAM_CHAMPION_POOL.filter((h) => !curatedIdSet.has(h.id));

  const existingCombos = SEED_META_BUNDLE.combos.map((cb) => ({
    id: cb.id,
    name: cb.name,
    styleTag: cb.styleTag,
    championIds: cb.championIds,
    coreAugmentIds: cb.coreAugmentIds,
    coreItemIds: cb.coreItemIds,
    freshness: cb.provenance?.freshness || 'current',
    gamePatch: cb.provenance?.gamePatch || APP_CONFIG.LOCAL_PATCH_VERSION,
    fingerprint: `${[...(cb.coreAugmentIds || [])].sort().join('+')}::${[...(cb.championIds || [])]
      .sort()
      .join(',')}`,
    sourcesCount: (cb.provenance?.sources || []).length,
  }));

  const stagedPending = (STAGED_SUBMISSIONS || []).map((s) => ({
    id: s.id,
    championHint: s.championHint,
    status: s.status,
    confidenceScore: s.confidenceScore,
    riskFlags: s.riskFlags || [],
    sourceUrl: s.sourceUrl,
  }));

  return {
    patchStatus: {
      localPatchVersion: APP_CONFIG.LOCAL_PATCH_VERSION,
      localUpdatedAt: APP_CONFIG.LOCAL_UPDATED_AT_CST,
      snapshotPatchVersion: snapshot?.patchVersion || null,
      snapshotDdragonVersion: snapshot?.ddragonVersion || null,
      snapshotGeneratedAt: snapshot?.generatedAt || null,
      onlineLatestPatch: onlineInfo?.shortPatch || null,
      effectiveOfficialPatch,
      patchNeedsUpgrade: effectiveOfficialPatch !== APP_CONFIG.LOCAL_PATCH_VERSION,
    },
    officialSnapshotCounts: {
      aramPurchasableItems: snapshot?.items ? Object.keys(snapshot.items).length : 0,
      cdragonAugments: Array.isArray(snapshot?.augments) ? snapshot.augments.length : 0,
      recentPatchDiff: diffReportFile?.diffReport
        ? {
            removedItemsCount: (diffReportFile.diffReport.removedItems || []).length,
            removedAugmentsCount: (diffReportFile.diffReport.removedAugments || []).length,
            changedAugmentsCount: (diffReportFile.diffReport.changedAugments || []).length,
          }
        : null,
    },
    seedCounts: {
      champions: SEED_META_BUNDLE.champions.length,
      augments: SEED_META_BUNDLE.augments.length,
      items: Object.keys(SEED_META_BUNDLE.items).length,
      combos: SEED_META_BUNDLE.combos.length,
      stagedSubmissions: stagedPending.length,
    },
    gaps: {
      zeroComboChampions,
      singleComboChampions,
      uncuratedPopularHeroes,
    },
    existingCombos,
    stagedPending,
  };
}

async function cli() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const checkOnline = args.includes('--check-online');
  const report = await inspectRepoState({ checkOnline });

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log('=== LOL 海克斯大乱斗仓库版本与攻略缺口盘点 ===');
  console.log(
    `当前基准补丁: 本地 v${report.patchStatus.localPatchVersion} | 官方快照 v${
      report.patchStatus.snapshotPatchVersion || '无'
    } (${report.patchStatus.snapshotDdragonVersion || '-'}) | 生效核验补丁: v${
      report.patchStatus.effectiveOfficialPatch
    }`
  );
  console.log(
    `官方快照词库: 大乱斗可购装备 ${report.officialSnapshotCounts.aramPurchasableItems} 件 | 官方海克斯 ${report.officialSnapshotCounts.cdragonAugments} 张`
  );
  console.log(
    `当前内置规模: 精修英雄 ${report.seedCounts.champions} 名 | 海克斯 ${report.seedCounts.augments} 张 | 装备 ${report.seedCounts.items} 件 | 正式黑科技 ${report.seedCounts.combos} 套 | 待审草稿 ${report.seedCounts.stagedSubmissions} 条`
  );
  console.log(
    `0 套路已收录英雄: ${
      report.gaps.zeroComboChampions.length > 0
        ? report.gaps.zeroComboChampions.map((c) => `${c.title}(${c.id})`).join('、')
        : '无（当前已收录英雄均至少关联 1 套流派）'
    }`
  );
  console.log(
    `仅 1 套路已收录英雄: ${
      report.gaps.singleComboChampions.map((c) => `${c.title}(${c.id})`).join('、') || '无'
    }`
  );
  console.log(
    `推荐扩充未收录高热英雄: ${report.gaps.uncuratedPopularHeroes
      .slice(0, 10)
      .map((h) => `${h.title}(${h.id})`)
      .join('、')}`
  );
  console.log('\n已有正式黑科技去重指纹（采集时避免重复，若发现新佐证可补充来源）：');
  for (const cb of report.existingCombos) {
    console.log(
      `  - [${cb.id}] ${cb.name} (v${cb.gamePatch}, ${cb.freshness}) | 核心符文: ${cb.coreAugmentIds.join(
        '+'
      )} | 英雄: ${cb.championIds.join(',')}`
    );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  cli().catch((err) => {
    console.error('[inspect_repo_state] Error:', err);
    process.exit(1);
  });
}
