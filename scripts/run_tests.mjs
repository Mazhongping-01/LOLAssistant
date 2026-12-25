#!/usr/bin/env node
/**
 * 全仓自动化验证与核心逻辑单元测试（Node 24 原生运行 TypeScript + 静态模板扫描）
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requireCjs = createRequire(import.meta.url);

// 为云函数单测注入轻量 wx-server-sdk 桩模块
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'wx-server-sdk') {
    return {
      DYNAMIC_CURRENT_ENV: 'test-env',
      init() {},
      database() {
        return {};
      },
      getWXContext() {
        return { OPENID: 'test_openid' };
      },
    };
  }
  return origLoad.call(this, request, parent, isMain);
};

// 利用 Node 24 原生 registerHooks 自动解析小程序内无后缀的 .ts 相对导入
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

// 注入轻量内存版 wx 全局对象供前端 service 与页面状态机单测使用
const memoryStorage = new Map();
globalThis.wx = {
  getStorageSync(key) {
    return memoryStorage.get(key);
  },
  setStorageSync(key, val) {
    memoryStorage.set(key, structuredClone(val));
  },
  removeStorageSync(key) {
    memoryStorage.delete(key);
  },
  showToast() {},
  showLoading() {},
  hideLoading() {},
  setNavigationBarTitle() {},
  navigateTo() {},
  switchTab() {},
};

function walkFiles(dir, extList) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extList));
    } else if (extList.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

async function run() {
  let passed = 0;

  // 1. 全仓 JSON 合法性与 app.json 页面/图标完整性检查
  const jsonFiles = walkFiles(ROOT, ['.json']);
  for (const jf of jsonFiles) {
    JSON.parse(fs.readFileSync(jf, 'utf8'));
  }
  const appJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'miniprogram/app.json'), 'utf8'));
  for (const p of appJson.pages) {
    for (const ext of ['.ts', '.wxml', '.wxss', '.json']) {
      const target = path.join(ROOT, 'miniprogram', `${p}${ext}`);
      assert.ok(fs.existsSync(target), `缺少页面文件: ${target}`);
    }
  }
  for (const tab of appJson.tabBar.list) {
    assert.ok(fs.existsSync(path.join(ROOT, 'miniprogram', tab.iconPath)), `缺少图标: ${tab.iconPath}`);
    assert.ok(
      fs.existsSync(path.join(ROOT, 'miniprogram', tab.selectedIconPath)),
      `缺少选中图标: ${tab.selectedIconPath}`
    );
  }
  passed++;
  console.log(`[PASS 1] JSON 与页面资源校验通过 (${jsonFiles.length} JSON files, ${appJson.pages.length} pages)`);

  // 2. WXML 静态语法禁忌扫描（禁止 .join / .indexOf / 点路径 wx:key / 空事件名）
  const wxmlFiles = walkFiles(path.join(ROOT, 'miniprogram'), ['.wxml']);
  for (const wf of wxmlFiles) {
    const content = fs.readFileSync(wf, 'utf8');
    const rel = path.relative(ROOT, wf);
    assert.ok(!content.includes('.join('), `${rel} 存在 WXML 不支持的 .join() 调用`);
    assert.ok(!content.includes('.indexOf('), `${rel} 存在 WXML 不支持的 .indexOf() 调用`);
    assert.ok(!/wx:key="[^"]+\.[^"]+"/.test(content), `${rel} 存在嵌套路径 wx:key`);
    assert.ok(!/(?:catchtap|bindtap)=""/.test(content), `${rel} 存在空字符串事件绑定`);
    assert.ok(!/<block\b[^>]*\bhidden=/.test(content), `${rel} 禁止在虚拟标签 <block> 上使用 hidden 属性`);
  }
  passed++;
  console.log(`[PASS 2] WXML 静态扫描通过 (${wxmlFiles.length} templates clean)`);

  // 3. 全部 TS / JS / MJS 语法解析校验 + 全量小程序页面/组件/服务运行时模块链接校验
  const tsFiles = walkFiles(path.join(ROOT, 'miniprogram'), ['.ts']);
  const codeFiles = [
    ...tsFiles,
    ...walkFiles(path.join(ROOT, 'cloudfunctions'), ['.js']),
    ...walkFiles(path.join(ROOT, 'scripts'), ['.mjs']),
  ];
  for (const cf of codeFiles) {
    execFileSync(process.execPath, ['--check', cf]);
  }
  globalThis.App = () => {};
  const pageRegistry = new Map();
  const componentRegistry = new Map();
  let loadingRelPath = '';
  globalThis.Page = (opts) => {
    if (loadingRelPath) pageRegistry.set(loadingRelPath, opts);
  };
  globalThis.Component = (opts) => {
    if (loadingRelPath) componentRegistry.set(loadingRelPath, opts);
  };
  const sharedApp = { globalData: { selectedDecisionChampionId: '' } };
  globalThis.getApp = () => sharedApp;
  for (const tf of tsFiles) {
    loadingRelPath = path.relative(ROOT, tf).replace(/\\/g, '/');
    await import(pathToFileURL(tf).href);
  }
  loadingRelPath = '';
  passed++;
  console.log(`[PASS 3] Node 语法与全量模块加载校验通过 (${codeFiles.length} TS/JS/MJS files)`);

  // 4. 版本号分段比较与严格东八区时间单测
  const { comparePatchVersion, formatUtc8Time } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/utils/timeAndVersion.ts')).href
  );
  assert.equal(comparePatchVersion('16.10', '16.9'), 1, '16.10 应大于 16.9');
  assert.equal(comparePatchVersion('16.9', '16.24'), -1);
  assert.equal(comparePatchVersion('16.24', '16.24'), 0);
  assert.equal(comparePatchVersion('25.S2', '16.24'), 1);
  // 2026-12-24T00:00:00Z -> 北京时间 2026-12-24 08:00 UTC+8
  const fixedTs = Date.UTC(2026, 11, 24, 0, 0, 0);
  assert.equal(formatUtc8Time(fixedTs), '2026-12-24 08:00 UTC+8');
  passed++;
  console.log('[PASS 4] 版本号比较与跨时区 UTC+8 时间格式化单测通过');

  // 5. 赞踩自动下架（踩-赞 > 50）与锁定恢复单测
  const voteSvc = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/voteService.ts')).href
  );
  voteSvc.setNetDislikesThreshold(50);
  voteSvc.hydrateRemoteVotes(
    [{ targetId: 'test_combo_1', targetType: 'combo', likes: 10, dislikes: 60, status: 'active' }],
    []
  );
  // 当前 60 - 10 = 50（未超 50），再投 1 踩 -> 61 - 10 = 51 > 50 -> 触发 auto_removed
  const afterDownvote = await voteSvc.submitVote('test_combo_1', 'combo', -1, '16.24');
  assert.equal(afterDownvote.status, 'auto_removed');
  assert.equal(voteSvc.isTargetRemoved('test_combo_1'), true);

  // 锁定验证：已被 auto_removed 后再投赞票，状态必须保持 auto_removed 不可自动复活
  const afterUpvoteAttempt = await voteSvc.submitVote('test_combo_1', 'combo', 1, '16.24');
  assert.equal(afterUpvoteAttempt.status, 'auto_removed');

  // 维护者手动恢复后解除锁定
  voteSvc.restoreTargetLocal('test_combo_1');
  assert.equal(voteSvc.isTargetRemoved('test_combo_1'), false);
  passed++;
  console.log('[PASS 5] 赞踩自动移除（踩-赞>50）与锁定恢复单测通过');

  // 6. 核心决策引擎（4选1 + 实时变阵与锻体提升 + 队友阵容体检）单测
  const { SEED_META_BUNDLE } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/data/meta.ts')).href
  );
  const { evaluateAugmentDecision, computeLiveCompanion, analyzeRollComparison } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/engine.ts')).href
  );
  const brand = SEED_META_BUNDLE.champions.find((c) => c.id === 'brand');
  const lux = SEED_META_BUNDLE.champions.find((c) => c.id === 'lux');
  const malphite = SEED_META_BUNDLE.champions.find((c) => c.id === 'malphite');

  const eval4 = evaluateAugmentDecision(
    brand,
    ['deft', 'jeweled_gauntlet', 'adamant', 'blunt_force'],
    ['eureka'],
    SEED_META_BUNDLE.augments
  );
  assert.equal(eval4.options.length, 4);
  assert.equal(eval4.bestAugmentId, 'jeweled_gauntlet');
  assert.ok(eval4.options[0].augmentId, 'DecisionOptionScore 需包含顶层 augmentId');

  const live = computeLiveCompanion(
    brand,
    ['jeweled_gauntlet'],
    ['tanks', 'healing'],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items
  );
  assert.equal(live.anvilPriorities[0].isDynamicBoost, true, '联动锻体属性应自动置顶');
  assert.ok(live.morphedBuild.coreItemIds.includes('3165'), '打强回复体系应自动补鬼书重伤');

  const rollCheck = analyzeRollComparison([malphite, lux], [brand, lux]);
  assert.ok(rollCheck.teamWarnings.length >= 2, '纯 AP 无前排队友阵容应触发缺前排与纯 AP 双提醒');
  assert.equal(rollCheck.bestPickId, 'malphite', '缺前排时应优先推荐石头人补位');
  passed++;
  console.log('[PASS 6] 4选1决策、动态变阵、锻体优先级与队友阵容体检单测通过');

  // 7. OCR 海克斯词库核验逻辑单测（验证屏幕杂字必须触发切换 Gemini，近似海克斯名直接命中 OCR）
  const { fuzzyMatchAugmentFromOcr } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/search.ts')).href
  );
  const noisyScreenTexts = ['选择强化符文', '刷新(1)', '3200', '无尽之刃', '嚎哭深渊'];
  const noisyMatches = noisyScreenTexts
    .map((t) => fuzzyMatchAugmentFromOcr(t, SEED_META_BUNDLE.augments))
    .filter((m) => m.augment && m.confidence >= 0.62);
  assert.equal(noisyMatches.length, 0, '屏幕杂字不应被误判为有效海克斯');

  const typoCardTexts = ['珠光护干', '尤里卡', '炼狱导管'];
  const cardMatches = typoCardTexts
    .map((t) => fuzzyMatchAugmentFromOcr(t, SEED_META_BUNDLE.augments))
    .filter((m) => m.augment);
  assert.equal(cardMatches.length, 3);
  assert.equal(cardMatches[0].augment.id, 'jeweled_gauntlet');

  // 直接测试云函数 recognizeAugments 的 verifyOcrWithLexicon 切换判定
  const { verifyOcrWithLexicon } = requireCjs(
    path.join(ROOT, 'cloudfunctions/recognizeAugments/index.js')
  );
  const allNames = SEED_META_BUNDLE.augments.flatMap((a) =>
    a.name.split('/').map((s) => s.trim()).filter(Boolean)
  );
  const cloudNoiseCheck = verifyOcrWithLexicon(noisyScreenTexts, allNames, 3);
  assert.equal(cloudNoiseCheck.isConfident, false, '云函数遇到屏幕杂字必须返回 isConfident=false 以切换 Gemini');
  const cloudValidCheck = verifyOcrWithLexicon(typoCardTexts, allNames, 3);
  assert.equal(cloudValidCheck.isConfident, true, '云函数遇到 3 张近似海克斯名应判定置信通过');
  assert.deepEqual(cloudValidCheck.matchedNames, ['珠光护手', '尤里卡', '炼狱导管']);
  passed++;
  console.log('[PASS 7] 前端与云函数 OCR 模糊纠错及 Gemini 切换判定单测通过');

  // 8. 同步管线版本 Diff 与存量套路自动失效/待验证审计单测
  const {
    diffSnapshots,
    auditExistingCombos,
    auditChampionBuilds,
    assembleFullMetaBundle,
  } = await import(
    pathToFileURL(path.join(ROOT, 'scripts/sync_pipeline/sync_meta.mjs')).href
  );
  const prevSnap = {
    patchVersion: '16.23',
    items: { '2503': { id: '2503', name: '黯炎火炬' }, '6653': { id: '6653', name: '兰德里的折磨' } },
    augments: [
      { id: 'infernal_conduit', name: '炼狱导管', desc: '旧描述', rarity: 2 },
      { id: 'eureka', name: '尤里卡', desc: '获得25%法强急速', rarity: 2 },
    ],
  };
  const currSnap = {
    patchVersion: '16.24',
    items: { '2503': { id: '2503', name: '黯炎火炬' } }, // 6653 被移除
    augments: [
      { id: 'infernal_conduit', name: '炼狱导管', desc: '旧描述', rarity: 2 },
      { id: 'eureka', name: '尤里卡', desc: '获得20%法强急速', rarity: 2 }, // 尤里卡数值变动
    ],
  };
  const diff = diffSnapshots(prevSnap, currSnap);
  assert.deepEqual(diff.removedItems, ['6653']);
  assert.equal(diff.changedAugments.length, 1);
  assert.equal(diff.changedAugments[0].id, 'eureka');

  const audited = await auditExistingCombos(
    SEED_META_BUNDLE.combos,
    diff,
    '16.24',
    '2026-12-24 12:00 UTC+8'
  );
  const burnCombo = audited.find((c) => c.id === 'combo_burn_conduit');
  const urfCombo = audited.find((c) => c.id === 'combo_eureka_urf');
  assert.equal(burnCombo.provenance.freshness, 'deprecated', '核心装备移除的套路应自动标为 deprecated');
  assert.equal(urfCombo.provenance.freshness, 'needs_review', '核心海克斯改动的套路应自动标为 needs_review');
  passed++;
  console.log('[PASS 8] 版本 Diff 与存量套路自动失效/待验证审计单测通过');

  // 9. 无损升级、历史带后缀缓存迁移与新旧字段双向兼容单测
  const { APP_CONFIG } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/config/env.ts')).href
  );
  const {
    runStorageMigrations,
    normalizeAndMergeMetaBundle,
    normalizeMatchRecord,
    safeEnumLabel,
  } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/schemaMigration.ts')).href
  );
  const { ENEMY_COMP_LABELS } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/types/index.ts')).href
  );

  // 9a) 模拟老版本用户的 _v1 / _v2 历史本地数据（含缺少 itemIds/funTitle/gamePatch 的早期战绩）
  globalThis.wx.setStorageSync('hex_aram_favorites_v2', ['brand', 'vayne']);
  globalThis.wx.setStorageSync('hex_aram_favorites_v1', ['lux']);
  globalThis.wx.setStorageSync('hex_aram_match_records_v1', [
    {
      id: 'legacy_match_001',
      championId: 'brand',
      result: 'win',
      kills: 15,
      deaths: 3,
      assists: 20,
      augmentIds: ['jeweled_gauntlet'],
      createdAt: 1700000000000,
      customNoteV1: '早期扩展字段不能丢',
    },
  ]);

  runStorageMigrations();

  const migratedFavs = globalThis.wx.getStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES);
  assert.deepEqual(migratedFavs, ['brand', 'vayne', 'lux'], 'v1 与 v2 历史收藏应无损合并');
  assert.equal(globalThis.wx.getStorageSync('hex_aram_favorites_v2'), undefined, '迁移后应清理旧后缀键');

  const migratedMatches = globalThis.wx.getStorageSync(APP_CONFIG.STORAGE_KEYS.MATCH_RECORDS);
  assert.equal(migratedMatches.length, 1);
  assert.deepEqual(migratedMatches[0].itemIds, [], '缺失的新增数组字段应自动补空数组');
  assert.ok(migratedMatches[0].funTitle.length > 0, '缺失的新增称号字段应自动补默认值');
  assert.equal(migratedMatches[0].customNoteV1, '早期扩展字段不能丢', '已有自定义扩展字段必须无损保留');

  // 9b) 模拟旧结构静态缓存（缺 anvilPriorities、仅含 1 个英雄，但带有云端热更胜率与未来扩展字段）
  const legacyCachedBundle = {
    schemaVersion: 1,
    patchVersion: '16.25',
    champions: [
      {
        id: 'brand',
        title: '布兰德',
        winRate: 59.1,
        futureSkillOrderField: 'W>Q>E',
        // 故意缺失 anvilPriorities、recommendedAugments.silver、pitfalls 等字段
      },
    ],
    augments: [],
    combos: [],
    items: {
      '9999': { id: '9999', name: '未来新海克斯神话装', cost: 3400 },
    },
  };
  const upgradedBundle = normalizeAndMergeMetaBundle(legacyCachedBundle, SEED_META_BUNDLE);
  const upgradedBrand = upgradedBundle.champions.find((c) => c.id === 'brand');
  assert.equal(upgradedBrand.winRate, 59.1, '云端较新的数值必须保留');
  assert.equal(upgradedBrand.futureSkillOrderField, 'W>Q>E', '未来新增未知字段必须无损透传');
  assert.ok(upgradedBrand.anvilPriorities.length > 0, '旧缓存缺失的字段应从新版种子无损补齐');
  assert.ok(
    upgradedBundle.champions.some((c) => c.id === 'malphite'),
    '新版种子新增的英雄应自动补入旧缓存'
  );
  assert.equal(upgradedBundle.items['9999'].shortTag, '未来新海', '新装备缺 shortTag 时应自动派生简称');

  // 9c) 模拟未来云端下发新枚举值到旧客户端时的前向兼容安全展示
  assert.equal(safeEnumLabel(ENEMY_COMP_LABELS, 'tanks'), '多坦克前排');
  assert.equal(safeEnumLabel(ENEMY_COMP_LABELS, 'future_poke_comp'), 'future_poke_comp');
  assert.ok(normalizeMatchRecord(null).id.startsWith('m_'));
  passed++;
  console.log('[PASS 9] 无损升级、旧缓存迁移与新旧字段双向兼容单测通过');

  // 10. 深层子结构无损合并、带时间戳收藏同步（含清空保留）与投票事件订阅单测
  const partialNestedBundle = {
    schemaVersion: 2,
    patchVersion: '16.25',
    champions: [
      {
        id: 'brand',
        aramBuff: { damageDealt: '-8%' }, // 局部更新减伤，未传 damageTaken
        recommendedAugments: {
          prismatic: [{ augmentId: 'infernal_conduit', priority: 'S+', reason: '热更说明' }],
          // 未传 gold / silver，深合并后不应被清空
        },
        builds: [
          {
            id: 'build_brand_burn',
            customCloudNote: '云端局部热更备注',
            // 未传 coreItemIds，且未传第 2 套 build_brand_crit
          },
        ],
      },
    ],
    augments: [
      {
        id: 'infernal_conduit',
        buildPatch: { note: '新版本灼烧提示' }, // 未传 addItemIds
      },
    ],
    combos: [],
    items: {},
  };
  const deepMerged = normalizeAndMergeMetaBundle(partialNestedBundle, SEED_META_BUNDLE);
  const deepBrand = deepMerged.champions.find((c) => c.id === 'brand');
  assert.equal(deepBrand.aramBuff.damageDealt, '-8%');
  assert.equal(deepBrand.aramBuff.damageTaken, '+5%', '未覆盖的 aramBuff 子字段应无损保留');
  assert.equal(deepBrand.recommendedAugments.prismatic.length, 1);
  assert.ok(deepBrand.recommendedAugments.gold.length > 0, '未显式提供的黄金品阶推荐不应被冲空');
  assert.ok(deepBrand.recommendedAugments.silver.length > 0, '未显式提供的白银品阶推荐不应被冲空');
  assert.ok(
    deepBrand.builds.some((b) => b.id === 'build_brand_crit'),
    '种子包中的第 2 套出装应自动保留合并'
  );
  const mergedBurnBuild = deepBrand.builds.find((b) => b.id === 'build_brand_burn');
  assert.equal(mergedBurnBuild.customCloudNote, '云端局部热更备注');
  assert.ok(mergedBurnBuild.coreItemIds.length >= 3, '同 ID 出装缺失的 coreItemIds 应从种子补齐');
  const mergedConduit = deepMerged.augments.find((a) => a.id === 'infernal_conduit');
  assert.equal(mergedConduit.buildPatch.note, '新版本灼烧提示');
  assert.ok(
    Array.isArray(mergedConduit.buildPatch.addItemIds) && mergedConduit.buildPatch.addItemIds.length > 0,
    '海克斯 buildPatch 子字段应深合并保留'
  );

  // 10b) 验证清空全部收藏后保持 []（不回弹默认 3 英雄）及按最后时间戳（updatedAt）双向同步
  const { initCloud } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/cloud.ts')).href
  );
  const { getFavoriteIds, toggleFavorite, pullUserDataFromCloud } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/userService.ts')).href
  );
  globalThis.wx.removeStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES);
  globalThis.wx.removeStorageSync(APP_CONFIG.STORAGE_KEYS.FAVORITES_META);
  assert.deepEqual(getFavoriteIds(), ['brand', 'jinx', 'malphite'], '首次未初始化时展示默认 3 英雄');
  await toggleFavorite('brand');
  await toggleFavorite('jinx');
  await toggleFavorite('malphite');
  assert.deepEqual(getFavoriteIds(), [], '用户主动清空全部收藏后必须保持空数组而非回弹默认值');

  // 模拟开启云开发测试时间戳新旧对比与云端下架恢复解锁
  let pushedCloudFavPayload = null;
  let mockRemoteFavResponse = {
    ok: true,
    championIds: ['lux', 'ezreal'],
    favoritesUpdatedAt: 1000, // 早于本地刚清空的时间戳
    matches: [],
  };
  APP_CONFIG.CLOUD_ENV_ID = 'test-cloud-env';
  globalThis.wx.cloud = {
    init() {},
    async callFunction({ name, data }) {
      if (name === 'syncUserData' && data.action === 'getUserData') {
        return { result: mockRemoteFavResponse };
      }
      if (name === 'syncUserData' && data.action === 'setFavorites') {
        pushedCloudFavPayload = data;
        return { result: { ok: true } };
      }
      return { result: { ok: true } };
    },
  };
  initCloud();
  try {
    // 本地时间戳更新（刚清空为 []），云端旧数据（ts=1000）不应反盖本地，且应把本地 [] 推上云端
    await pullUserDataFromCloud();
    assert.deepEqual(getFavoriteIds(), [], '云端时间戳较旧时不得用旧列表覆盖本地已清空的收藏');
    assert.ok(pushedCloudFavPayload && Array.isArray(pushedCloudFavPayload.championIds));
    assert.deepEqual(pushedCloudFavPayload.championIds, []);

    // 当云端在另一台设备更新了更新的时间戳时，本地应采用云端新收藏列表
    mockRemoteFavResponse = {
      ok: true,
      championIds: ['pyke'],
      favoritesUpdatedAt: Date.now() + 60_000,
      matches: [],
    };
    await pullUserDataFromCloud();
    assert.deepEqual(getFavoriteIds(), ['pyke'], '云端时间戳较新时应同步更新本地收藏');

    // 验证投票订阅通知与云端维护者恢复后本地自动解锁
    let voteEventCount = 0;
    const unsubVote = voteSvc.subscribeVoteChange(() => {
      voteEventCount++;
    });
    voteSvc.hydrateRemoteVotes(
      [{ targetId: 'locked_combo_x', targetType: 'combo', likes: 1, dislikes: 60, status: 'auto_removed' }],
      [],
      ['locked_combo_x']
    );
    assert.equal(voteSvc.isTargetRemoved('locked_combo_x'), true);
    assert.equal(voteEventCount, 1, 'hydrateRemoteVotes 应通知已挂载的赞踩组件刷新');

    // 模拟维护者在云端恢复了 locked_combo_x（removedIds 不再包含它）
    voteSvc.hydrateRemoteVotes([], [], []);
    assert.equal(voteSvc.isTargetRemoved('locked_combo_x'), false, '云端恢复后客户端应自动解除本地下架锁定');
    assert.equal(voteEventCount, 2);
    unsubVote();
    voteSvc.hydrateRemoteVotes([], [], []);
    assert.equal(voteEventCount, 2, '取消订阅后不应再触发回调');
  } finally {
    APP_CONFIG.CLOUD_ENV_ID = '';
    delete globalThis.wx.cloud;
    initCloud();
  }
  passed++;
  console.log('[PASS 10] 深层子结构合并、时间戳收藏同步与投票订阅/解锁单测通过');

  // 11. adminReview 审核映射（中文名/黑话 -> 标准实体 ID + 无 AI 草稿纯文本提取）单测
  const { buildApprovedComboFromSubmission } = requireCjs(
    path.join(ROOT, 'cloudfunctions/adminReview/index.js')
  );
  const approvedWithDraft = buildApprovedComboFromSubmission(
    'sub_101',
    {
      championHint: '火男',
      rawText: '火男与拉克丝双面具冰杖配炼狱导管',
      sourceUrl: 'https://www.bilibili.com/video/BV1test',
      generatedAt: '2026-12-24 16:00 UTC+8',
      extractedDraft: {
        name: '双法无限灼烧流',
        subtitle: '导管配大面具零CD灼烧',
        styleTag: '无限火力',
        championNames: ['火男', '拉克丝'],
        coreAugmentNames: ['炼狱导管', '魔法飞弹'],
        coreItemNames: ['大面具', '冰杖'],
        counterEnemyComps: ['tanks'],
      },
    },
    '16.25'
  );
  assert.equal(approvedWithDraft.id, 'usr_sub_101');
  assert.deepEqual(approvedWithDraft.championIds, ['brand', 'lux']);
  assert.deepEqual(approvedWithDraft.coreAugmentIds, ['infernal_conduit', 'magic_missile']);
  assert.deepEqual(approvedWithDraft.coreItemIds, ['6653', '3116']);
  assert.equal(approvedWithDraft.provenance.gamePatch, '16.25');

  const approvedWithoutDraft = buildApprovedComboFromSubmission(
    'sub_102',
    {
      championHint: '派克',
      rawText: '派克拿你摸不到配杀戮时间到了，出幽梦和收集者无限秒杀脆皮',
      extractedDraft: null,
    },
    '16.25'
  );
  assert.ok(approvedWithoutDraft.championIds.includes('pyke'), '无 AI 草稿时应从纯文本提取出英雄 ID');
  assert.ok(
    approvedWithoutDraft.coreAugmentIds.includes('cant_touch_this') &&
      approvedWithoutDraft.coreAugmentIds.includes('its_killing_time'),
    '无 AI 草稿时应从纯文本提取出海克斯标准 ID'
  );
  assert.ok(
    approvedWithoutDraft.coreItemIds.includes('3142') &&
      approvedWithoutDraft.coreItemIds.includes('6676'),
    '无 AI 草稿时应从纯文本提取出核心装备 ID'
  );
  assert.ok(approvedWithoutDraft.counterEnemyComps.includes('squishy'));
  passed++;
  console.log('[PASS 11] adminReview 审核上线实体 ID 映射与无 AI 草稿纯文本提取单测通过');

  // 12. sync_meta 英雄内置出装版本审计与完整可热更 MetaBundle 组装单测
  const auditedChamps = auditChampionBuilds(
    SEED_META_BUNDLE.champions,
    diff,
    '16.24',
    '2026-12-24 12:00 UTC+8'
  );
  const auditedBrand = auditedChamps.find((c) => c.id === 'brand');
  const auditedBurnBuild = auditedBrand.builds.find((b) => b.id === 'build_brand_burn');
  const auditedCritBuild = auditedBrand.builds.find((b) => b.id === 'build_brand_crit');
  assert.equal(
    auditedBurnBuild.provenance.freshness,
    'deprecated',
    '包含已移除装备 6653 的英雄内置出装应自动标记为 deprecated'
  );
  assert.equal(auditedCritBuild.provenance.freshness, 'current');

  const assembledBundle = assembleFullMetaBundle({
    seedBundle: SEED_META_BUNDLE,
    ddragonChampions: [
      { id: 'brand', ddragonKey: 'Brand', name: '复仇焰魂', title: '布兰德', tags: ['Mage'] },
      { id: 'ambessa', ddragonKey: 'Ambessa', name: '铁血狼母', title: '安蓓萨', tags: ['Fighter'] },
    ],
    aramItems: {
      '9876': { id: '9876', name: '海克斯实验型脉冲枪', cost: 3100 },
    },
    cdragonAugments: [],
    auditedChampions: auditedChamps,
    auditedCombos: audited,
    shortPatch: '16.24',
    generatedAt: '2026-12-24 12:00 UTC+8',
  });
  assert.equal(assembledBundle.patchVersion, '16.24');
  assert.ok(assembledBundle.champions.some((c) => c.id === 'ambessa'), '新上线英雄应自动并入完整热更包');
  assert.ok(assembledBundle.augments.length >= SEED_META_BUNDLE.augments.length, '热更包必须包含完整海克斯库');
  assert.ok(assembledBundle.combos.length >= SEED_META_BUNDLE.combos.length, '热更包必须包含审计后的流派库');
  assert.ok(assembledBundle.items['9876'] && assembledBundle.items['3089'], '热更包必须融合新老装备字典');
  passed++;
  console.log('[PASS 12] 同步管线英雄出装审计与完整可热更 MetaBundle 组装单测通过');

  // 13. 3~4 选一融合敌方体系动态评分 & 选卡弹窗同品阶过滤/契合置顶/已占用防重单测
  const { rankAugmentsForPicker, evaluateComboLiveMatch } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/engine.ts')).href
  );
  const jinx = SEED_META_BUNDLE.champions.find((c) => c.id === 'jinx');
  const baseDecision = evaluateAugmentDecision(
    jinx,
    ['giant_slayer', 'glass_cannon', 'first_aid_kit'],
    [],
    SEED_META_BUNDLE.augments,
    []
  );
  const antiTankDecision = evaluateAugmentDecision(
    jinx,
    ['giant_slayer', 'glass_cannon', 'first_aid_kit'],
    [],
    SEED_META_BUNDLE.augments,
    ['tanks']
  );
  const gsBase = baseDecision.options.find((o) => o.augmentId === 'giant_slayer');
  const gsTank = antiTankDecision.options.find((o) => o.augmentId === 'giant_slayer');
  assert.ok(gsTank.totalScore >= gsBase.totalScore, '敌方多坦克时【巨人杀手】得分应提升或达满分');
  assert.ok(
    gsTank.reasons[0].includes('多坦克前排'),
    '敌方多坦克时推荐理由首行应高亮提示针对多坦克前排'
  );

  const rankedGoldPicker = rankAugmentsForPicker({
    allAugments: SEED_META_BUNDLE.augments,
    tierFilter: 'gold',
    champion: brand,
    ownedIds: ['magic_missile'],
    slotIds: ['phenomenal_evil'],
  });
  assert.ok(
    rankedGoldPicker.every((item) => item.augment.tier === 'gold'),
    '同品阶过滤必须只保留黄金阶海克斯'
  );
  assert.equal(rankedGoldPicker[0].isHeroFit, true, '未占用的本英雄契合海克斯应自动置顶');
  assert.ok(rankedGoldPicker[0].fitBadge.includes('本英雄'));
  const occupiedOwned = rankedGoldPicker.find((item) => item.augmentId === 'magic_missile');
  const occupiedSlot = rankedGoldPicker.find((item) => item.augmentId === 'phenomenal_evil');
  assert.equal(occupiedOwned.isOccupied, true);
  assert.equal(occupiedOwned.occupiedLabel, '本局已拿');
  assert.equal(occupiedSlot.isOccupied, true);
  assert.equal(occupiedSlot.occupiedLabel, '已在其他槽位');
  assert.equal(
    rankedGoldPicker[rankedGoldPicker.length - 1].isOccupied,
    true,
    '已占用海克斯应沉底置灰防误触'
  );
  passed++;
  console.log('[PASS 13] 3~4 选一敌方体系克制加分与弹窗同品阶过滤/契合置顶/防重单测通过');

  // 14. 流派库多维搜索与当前实时对局（LiveSession）成型进度反查单测
  const { searchCombos } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/search.ts')).href
  );
  const champMap = new Map(SEED_META_BUNDLE.champions.map((c) => [c.id, c]));
  const augMap = new Map(SEED_META_BUNDLE.augments.map((a) => [a.id, a]));

  const eurekaCombos = searchCombos(SEED_META_BUNDLE.combos, '尤里卡', champMap, augMap);
  assert.ok(eurekaCombos.some((c) => c.id === 'combo_eureka_urf'), '按核心海克斯名称应能搜出对应流派');
  const pinyinHeroCombos = searchCombos(SEED_META_BUNDLE.combos, 'hn', champMap, augMap);
  assert.ok(
    pinyinHeroCombos.some((c) => c.championIds.includes('brand')),
    '按英雄拼音首字母应能反查该英雄流派'
  );

  const targetBurnCombo = SEED_META_BUNDLE.combos.find((c) => c.id === 'combo_burn_conduit');
  const partialProgress = evaluateComboLiveMatch(
    targetBurnCombo,
    {
      championId: 'brand',
      ownedAugmentIds: [targetBurnCombo.coreAugmentIds[0]],
      enemyComps: ['tanks'],
    },
    augMap
  );
  assert.equal(partialProgress.isMatched, true);
  assert.equal(partialProgress.ownedCoreCount, 1);
  assert.ok(partialProgress.progressText.includes('已凑 1/'), '拿了部分核心海克斯应显示已凑进度与待追清单');

  const fullProgress = evaluateComboLiveMatch(
    targetBurnCombo,
    {
      championId: 'brand',
      ownedAugmentIds: [...targetBurnCombo.coreAugmentIds],
      enemyComps: ['tanks'],
    },
    augMap
  );
  assert.equal(fullProgress.ownedCoreCount, fullProgress.totalCoreCount);
  assert.ok(fullProgress.progressText.includes('直接成型'), '凑齐全部核心海克斯应提示直接成型');
  passed++;
  console.log('[PASS 14] 黑科技流派多维搜索与当前对局成型进度反查单测通过');

  // 15. 常用与最近浏览去重合并、实时会话一键清理及装备机制说明无损补齐单测
  const {
    recordRecentChampion,
    getQuickAccessChampions,
    saveLiveSession,
    getLiveSession,
    clearLiveSession,
  } = await import(pathToFileURL(path.join(ROOT, 'miniprogram/services/userService.ts')).href);

  // 当前在 PASS 10 结尾收藏列表为 ['pyke']，再浏览 brand 与 yasuo
  recordRecentChampion('brand');
  recordRecentChampion('yasuo');
  recordRecentChampion('pyke'); // pyke 既是收藏又是最近浏览，应去重且保留 isFavorite=true
  const quickList = getQuickAccessChampions();
  const pykeEntries = quickList.filter((q) => q.championId === 'pyke');
  assert.equal(pykeEntries.length, 1, '收藏与最近浏览重叠的英雄必须去重');
  assert.equal(pykeEntries[0].isFavorite, true);
  assert.ok(quickList.some((q) => q.championId === 'yasuo' && q.isFavorite === false));

  saveLiveSession({
    championId: 'brand',
    ownedAugmentIds: ['infernal_conduit'],
    enemyComps: ['tanks'],
  });
  assert.equal(getLiveSession()?.championId, 'brand');
  clearLiveSession();
  assert.equal(getLiveSession(), null, 'clearLiveSession 应一键清空进行中对局状态');

  const itemDescMerged = normalizeAndMergeMetaBundle(
    {
      schemaVersion: 2,
      patchVersion: '16.25',
      champions: [],
      augments: [],
      combos: [],
      items: {
        '6653': { id: '6653', name: '兰德里的折磨', cost: 3000 }, // 旧缓存无 desc / category
      },
    },
    SEED_META_BUNDLE
  );
  assert.ok(
    itemDescMerged.items['6653'].desc && itemDescMerged.items['6653'].desc.length > 10,
    '旧缓存缺失的装备机制说明 desc 应从新版种子自动无损补齐'
  );
  assert.ok(itemDescMerged.items['6653'].category.length > 0);
  passed++;
  console.log('[PASS 15] 常用/最近秒点去重、实时会话重置与装备机制说明无损合并单测通过');

  // 16. 全仓种子实体交叉引用完整性 & 云函数 BASE_LEXICON 100% 对齐防回归校验
  const seedChampIdSet = new Set(SEED_META_BUNDLE.champions.map((c) => c.id));
  const seedAugIdSet = new Set(SEED_META_BUNDLE.augments.map((a) => a.id));
  const seedItemIdSet = new Set(Object.keys(SEED_META_BUNDLE.items));
  const seedComboIdSet = new Set(SEED_META_BUNDLE.combos.map((c) => c.id));

  for (const c of SEED_META_BUNDLE.champions) {
    for (const tier of ['prismatic', 'gold', 'silver']) {
      for (const rec of c.recommendedAugments[tier]) {
        assert.ok(seedAugIdSet.has(rec.augmentId), `英雄 ${c.id} 引用了不存在的海克斯: ${rec.augmentId}`);
      }
    }
    for (const b of c.builds) {
      if (b.bootsId) assert.ok(seedItemIdSet.has(b.bootsId), `出装 ${b.id} 引用了不存在的鞋靴: ${b.bootsId}`);
      for (const iid of [...b.coreItemIds, ...b.situationalItemIds]) {
        assert.ok(seedItemIdSet.has(iid), `出装 ${b.id} 引用了不存在的装备: ${iid}`);
      }
    }
    for (const cid of c.comboIds) {
      assert.ok(seedComboIdSet.has(cid), `英雄 ${c.id} 引用了不存在的流派: ${cid}`);
    }
  }
  for (const a of SEED_META_BUNDLE.augments) {
    for (const cid of a.bestChampionIds) {
      assert.ok(seedChampIdSet.has(cid), `海克斯 ${a.id} 引用了不存在的英雄: ${cid}`);
    }
    for (const sid of a.synergyAugmentIds) {
      assert.ok(seedAugIdSet.has(sid), `海克斯 ${a.id} 引用了不存在的联动海克斯: ${sid}`);
    }
    for (const iid of a.buildPatch?.addItemIds || []) {
      assert.ok(seedItemIdSet.has(iid), `海克斯 ${a.id} buildPatch 引用了不存在的装备: ${iid}`);
    }
  }
  for (const cb of SEED_META_BUNDLE.combos) {
    for (const cid of cb.championIds) assert.ok(seedChampIdSet.has(cid), `流派 ${cb.id} 英雄不存在: ${cid}`);
    for (const aid of [...cb.coreAugmentIds, ...cb.bonusAugmentIds]) {
      assert.ok(seedAugIdSet.has(aid), `流派 ${cb.id} 海克斯不存在: ${aid}`);
    }
    for (const iid of cb.coreItemIds) assert.ok(seedItemIdSet.has(iid), `流派 ${cb.id} 装备不存在: ${iid}`);
  }

  const { BASE_LEXICON } = requireCjs(path.join(ROOT, 'cloudfunctions/adminReview/index.js'));
  const lexChampIds = new Set(BASE_LEXICON.champions.map((x) => x.id));
  const lexAugIds = new Set(BASE_LEXICON.augments.map((x) => x.id));
  const lexItemIds = new Set(BASE_LEXICON.items.map((x) => x.id));
  for (const id of seedChampIdSet) assert.ok(lexChampIds.has(id), `adminReview 词库缺少英雄: ${id}`);
  for (const id of seedAugIdSet) assert.ok(lexAugIds.has(id), `adminReview 词库缺少海克斯: ${id}`);
  for (const id of seedItemIdSet) assert.ok(lexItemIds.has(id), `adminReview 词库缺少装备: ${id}`);
  passed++;
  console.log('[PASS 16] 全仓种子交叉引用完整性与云函数词库 100% 对齐校验通过');

  // 17. 离线模式玩家投喂 -> 维护者审核通过即时转化上线与驳回下线单测
  const { submitUserCombo, updateLocalSubmissionStatus } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/userService.ts')).href
  );
  const { getActiveCombos } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/dataService.ts')).href
  );
  const subRes = await submitUserCombo({
    championHint: '石头人',
    rawText: '石头人拿歌利亚巨人配尖端发明家，出心之钢、日炎和布甲鞋顶在前面打坦克',
    sourceUrl: 'https://www.bilibili.com/video/BV1local',
  });
  assert.equal(subRes.ok, true);
  updateLocalSubmissionStatus(subRes.submission.id, 'approved');
  const expectedLocalComboId = `usr_${subRes.submission.id}`;
  const activeAfterApprove = getActiveCombos().find((c) => c.id === expectedLocalComboId);
  assert.ok(activeAfterApprove, '离线模式审核通过后流派列表应立即可见该新套路');
  assert.ok(activeAfterApprove.championIds.includes('malphite'));
  assert.ok(
    activeAfterApprove.coreAugmentIds.includes('goliath') &&
      activeAfterApprove.coreAugmentIds.includes('apex_inventor')
  );
  assert.ok(
    activeAfterApprove.coreItemIds.includes('3084') &&
      activeAfterApprove.coreItemIds.includes('3068') &&
      activeAfterApprove.coreItemIds.includes('3047'),
    '应准确提取出心之钢、日炎圣盾与布甲鞋 ID'
  );

  updateLocalSubmissionStatus(subRes.submission.id, 'rejected');
  assert.equal(
    getActiveCombos().some((c) => c.id === expectedLocalComboId),
    false,
    '驳回后应从生效流派列表中自动移除'
  );
  passed++;
  console.log('[PASS 17] 离线投喂审核通过即时转化上线与驳回下线单测通过');

  // 18. 同步管线草稿幂等去重 _id 与页面级 LiveSession 状态机边界单测
  const { buildAutoDraftSubmissionId } = await import(
    pathToFileURL(path.join(ROOT, 'scripts/sync_pipeline/sync_meta.mjs')).href
  );
  const idA = buildAutoDraftSubmissionId(
    { name: '火男双面具', refUrl: 'https://www.youtube.com/watch?v=abc123' },
    '16.24'
  );
  const idB = buildAutoDraftSubmissionId(
    { name: '标题微调但同视频', refUrl: 'https://www.youtube.com/watch?v=abc123 ' },
    '16.24'
  );
  const idNextPatch = buildAutoDraftSubmissionId(
    { name: '火男双面具', refUrl: 'https://www.youtube.com/watch?v=abc123' },
    '16.25'
  );
  assert.equal(idA, idB, '同一版本同一视频链接应生成完全一致的幂等 _id');
  assert.notEqual(idA, idNextPatch, '不同版本应生成区分版本的草稿 _id');

  function mountPage(relPath) {
    const def = pageRegistry.get(relPath);
    assert.ok(def, `未找到页面定义: ${relPath}`);
    const inst = {
      ...def,
      data: structuredClone(def.data || {}),
      setDataCount: 0,
      setData(patch, cb) {
        this.setDataCount += 1;
        Object.assign(this.data, patch);
        if (typeof cb === 'function') cb();
      },
    };
    return inst;
  }

  // 18a) 正在玩火男时，纯打开派克详情页并切换到实时标签查看，不得覆盖火男的 LiveSession
  saveLiveSession({
    championId: 'brand',
    ownedAugmentIds: ['eureka'],
    enemyComps: ['tanks'],
  });
  const pykeDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
  pykeDetail.onLoad({ id: 'pyke', mode: 'global' });
  pykeDetail.onSwitchMode({ currentTarget: { dataset: { mode: 'live' } } });
  assert.equal(getLiveSession()?.championId, 'brand', '纯浏览其他英雄实时标签不得冲掉进行中的火男对局');
  assert.deepEqual(getLiveSession()?.ownedAugmentIds, ['eureka']);

  // 18b) 在火男实时对局页点「重置」，必须真正清空 LiveSession（不再写回空会话）
  const brandDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
  brandDetail.onLoad({ id: 'brand', mode: 'live' });
  brandDetail.onResetLiveMatch();
  assert.equal(getLiveSession(), null, '点击重置本局后 LiveSession 必须真正清空为 null');

  // 18c) 选卡页绑定过对局后，当外部清空对局时 onShow 应清空残留敌方体系；拍照自动换英雄应清空旧海克斯
  saveLiveSession({
    championId: 'brand',
    ownedAugmentIds: ['infernal_conduit'],
    enemyComps: ['tanks', 'healing'],
  });
  const augPage = mountPage('miniprogram/pages/augments/index.ts');
  augPage.onShow();
  assert.deepEqual(augPage.data.selectedEnemyComps, ['tanks', 'healing']);
  clearLiveSession();
  augPage.onShow();
  assert.deepEqual(augPage.data.selectedEnemyComps, [], '外部结束对局后选卡页不应残留上一局敌方体系');

  // 模拟在火男有已拿海克斯状态下，拍照识别自动切换为金克丝
  augPage.setData({
    selectedChampion: { ...brand, avatarUrl: '' },
    ownedAugmentIds: ['infernal_conduit'],
    selectedEnemyComps: ['tanks'],
  });
  augPage.applyOcrTexts(['双刀流', '巨人杀手', '敏捷'], 'gemini_vision', '金克丝');
  assert.equal(augPage.data.selectedChampion.id, 'jinx');
  assert.deepEqual(augPage.data.ownedAugmentIds, [], '拍照自动切换新英雄时不得残留旧英雄已拿海克斯');

  // 18d) 战报页保存新完结对局后，应自动清理该英雄的进行中 LiveSession
  saveLiveSession({
    championId: 'brand',
    ownedAugmentIds: ['infernal_conduit'],
    enemyComps: ['tanks'],
  });
  globalThis.wx.createSelectorQuery = () => ({
    select: () => ({
      fields: () => ({
        exec: (cb) => cb([]),
      }),
    }),
  });
  try {
    const matchAddPage = mountPage('miniprogram/pages/match-add/index.ts');
    matchAddPage.onLoad({ championId: 'brand', augmentIds: 'infernal_conduit' });
    await matchAddPage.onSaveAndGenerate();
    assert.equal(getLiveSession(), null, '保存完结战报后应自动结束该英雄的进行中会话');
  } finally {
    delete globalThis.wx.createSelectorQuery;
  }
  passed++;
  console.log('[PASS 18] 同步草稿幂等去重与页面级 LiveSession 状态机边界单测通过');

  // 19. 页面切换防闪烁优化校验：原生深色底板、单帧合并 setData、Tab 脏检查零重绘与真实变更即时响应
  assert.equal(appJson.window.backgroundColor, '#070E1A');
  assert.equal(appJson.window.backgroundColorTop, '#070E1A');
  assert.equal(appJson.window.backgroundColorBottom, '#070E1A');

  const appWxss = fs.readFileSync(path.join(ROOT, 'miniprogram/app.wxss'), 'utf8');
  assert.ok(
    /\[hidden\]\s*\{\s*display:\s*none\s*!important;/.test(appWxss),
    'app.wxss 必须声明 [hidden] { display: none !important; } 防止 grid/flex 覆盖'
  );
  assert.ok(appWxss.includes('avatarFallbackReveal'), 'app.wxss 应包含头像首字母延迟渐显规则');

  // 19a) 英雄详情页：onLoad + 紧接的 onShow 仅触发 1 次合并 setData，首帧完整填充全局与实时数据
  saveLiveSession({
    championId: 'brand',
    ownedAugmentIds: ['infernal_conduit'],
    enemyComps: ['tanks'],
  });
  const detailPerf = mountPage('miniprogram/pages/champion-detail/index.ts');
  detailPerf.onLoad({ id: 'brand', mode: 'live' });
  detailPerf.onShow();
  assert.equal(detailPerf.setDataCount, 1, '英雄详情页首次打开（onLoad + onShow）应合并为单次 setData');
  assert.equal(detailPerf.data.champion?.id, 'brand');
  assert.ok(detailPerf.data.resolvedBuilds.length > 0);
  assert.ok(detailPerf.data.liveResult && detailPerf.data.liveCoreItems.length > 0);
  detailPerf.onSwitchMode({ currentTarget: { dataset: { mode: 'live' } } });
  assert.equal(detailPerf.setDataCount, 1, '重复点击当前激活模式不应触发冗余 setData');
  detailPerf.onSwitchMode({ currentTarget: { dataset: { mode: 'global' } } });
  assert.equal(detailPerf.setDataCount, 2, '切换模式仅更新 viewMode 单字段');

  // 19b) 四个底部 Tab 页：onLoad + onShow + 无数据变化重复切 Tab 仅 1 次 setData；底层状态变化后立即响应
  const idxPerf = mountPage('miniprogram/pages/index/index.ts');
  idxPerf.onLoad();
  idxPerf.onShow();
  idxPerf.onShow();
  assert.equal(idxPerf.setDataCount, 1, '首页无数据变化反复切 Tab 应保持 0 冗余 setData');
  assert.equal(idxPerf.data.liveBanner?.championId, 'brand');
  clearLiveSession();
  idxPerf.onShow();
  assert.equal(idxPerf.setDataCount, 2, '底层实时会话清空后切回首页必须立即更新');
  assert.equal(idxPerf.data.liveBanner, null);

  const augPerf = mountPage('miniprogram/pages/augments/index.ts');
  augPerf.onLoad();
  augPerf.onShow();
  augPerf.onShow();
  assert.equal(augPerf.setDataCount, 1, '海克斯页首次打开与无变更切回仅执行 1 次合并 setData');
  assert.ok(augPerf.data.codexList.length > 0);
  saveLiveSession({
    championId: 'jinx',
    ownedAugmentIds: ['dual_wield'],
    enemyComps: ['tanks'],
  });
  augPerf.onShow();
  assert.equal(augPerf.setDataCount, 2, '新对局会话产生后切回海克斯页应立即同步新英雄');
  assert.equal(augPerf.data.selectedChampion?.id, 'jinx');

  const combosPerf = mountPage('miniprogram/pages/combos/index.ts');
  combosPerf.onLoad();
  combosPerf.onShow();
  combosPerf.onShow();
  assert.equal(combosPerf.setDataCount, 1, '黑科技流派页无变更切回不应触发冗余 setData');
  assert.equal(combosPerf.data.hasLiveSession, true);
  combosPerf.onToggleMatchLive();
  assert.equal(combosPerf.data.onlyMatchLive, true);
  assert.equal(combosPerf.setDataCount, 3, '开启匹配本局后更新筛选结果');
  clearLiveSession();
  combosPerf.onShow();
  assert.equal(combosPerf.setDataCount, 4, '实时会话变更后切回流派页应立即刷新并自动复位 onlyMatchLive');
  assert.equal(combosPerf.data.hasLiveSession, false);
  assert.equal(combosPerf.data.onlyMatchLive, false);
  combosPerf.onShow();
  assert.equal(combosPerf.setDataCount, 4, 'onlyMatchLive 自动复位后再次切回不得触发二次冗余 setData');

  const minePerf = mountPage('miniprogram/pages/mine/index.ts');
  minePerf.onLoad();
  await minePerf.onShow();
  await minePerf.onShow();
  assert.equal(minePerf.setDataCount, 1, '我的页无变更切回不应触发冗余 setData');
  await toggleFavorite('jinx');
  await minePerf.onShow();
  assert.equal(minePerf.setDataCount, 2, '收藏变更后切回我的页应立即刷新');
  await toggleFavorite('jinx');

  // 19c) provenance-bar 组件：属性观察器单次合并 setData 且票数未变时跳过重绘
  const provDef = componentRegistry.get('miniprogram/components/provenance-bar/index.ts');
  assert.ok(provDef, '应捕获 provenance-bar 组件定义');
  const provInst = {
    properties: {
      targetId: 'combo_burn_conduit',
      targetType: 'combo',
      provenance: SEED_META_BUNDLE.combos[0].provenance,
    },
    data: structuredClone(provDef.data || {}),
    setDataCount: 0,
    setData(patch) {
      this.setDataCount += 1;
      Object.assign(this.data, patch);
    },
    triggerEvent() {},
  };
  provDef.observers['targetId, targetType, provenance'].call(
    provInst,
    provInst.properties.targetId,
    provInst.properties.targetType,
    provInst.properties.provenance
  );
  assert.equal(provInst.setDataCount, 1, 'provenance-bar 首次属性注入应合并为 1 次 setData');
  provDef.methods.syncVoteFromStore.call(provInst, false);
  assert.equal(provInst.setDataCount, 1, '票数未发生变化时 pageLifetimes.show 不应重复 setData');

  passed++;
  console.log('[PASS 19] 页面切换防闪烁优化（单帧合并渲染、Tab 脏检查零重绘与即时响应）单测通过');

  console.log(`\n🎉 全部 ${passed} 组自动化测试通过！`);
}

run().catch((err) => {
  console.error('测试失败:', err);
  process.exit(1);
});
