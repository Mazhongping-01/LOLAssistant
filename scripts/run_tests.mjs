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
  if (appJson.tabBar.custom) {
    for (const ext of ['.ts', '.wxml', '.wxss', '.json']) {
      const target = path.join(ROOT, 'miniprogram/custom-tab-bar/index' + ext);
      assert.ok(fs.existsSync(target), `开启 tabBar.custom 后缺少自定义底部栏文件: ${target}`);
    }
  }
  passed++;
  console.log(`[PASS 1] JSON 与页面资源校验通过 (${jsonFiles.length} JSON files, ${appJson.pages.length} pages)`);

  // 2. WXML 静态语法禁忌扫描 + 自定义组件样式隔离与 <image> 尺寸样式存在性校验
  const globalAppWxss = fs.readFileSync(path.join(ROOT, 'miniprogram/app.wxss'), 'utf8');
  const wxmlFiles = walkFiles(path.join(ROOT, 'miniprogram'), ['.wxml']);
  for (const wf of wxmlFiles) {
    const content = fs.readFileSync(wf, 'utf8');
    const rel = path.relative(ROOT, wf);
    assert.ok(!content.includes('.join('), `${rel} 存在 WXML 不支持的 .join() 调用`);
    assert.ok(!content.includes('.indexOf('), `${rel} 存在 WXML 不支持的 .indexOf() 调用`);
    assert.ok(!/wx:key="[^"]+\.[^"]+"/.test(content), `${rel} 存在嵌套路径 wx:key`);
    assert.ok(!/(?:catchtap|bindtap)=""/.test(content), `${rel} 存在空字符串事件绑定`);
    assert.ok(!/<block\b[^>]*\bhidden=/.test(content), `${rel} 禁止在虚拟标签 <block> 上使用 hidden 属性`);
    assert.ok(
      !/<text\b[^>]*>\s*\n/.test(content),
      `${rel} 的 <text> 标签内部禁止紧跟换行缩进（微信小程序 <text> 会将首行换行渲染为空行导致顶部大片留白）`
    );

    const localWxssPath = wf.replace(/\.wxml$/, '.wxss');
    const localTsPath = wf.replace(/\.wxml$/, '.ts');
    const localWxss = fs.existsSync(localWxssPath) ? fs.readFileSync(localWxssPath, 'utf8') : '';
    const isComponent = rel.includes('components/') || rel.includes('custom-tab-bar/');
    const hasGlobalClass =
      !isComponent ||
      (fs.existsSync(localTsPath) &&
        fs.readFileSync(localTsPath, 'utf8').includes('addGlobalClass: true'));
    const effectiveWxss = hasGlobalClass ? `${globalAppWxss}\n${localWxss}` : localWxss;

    if (isComponent) {
      assert.ok(
        localWxss.includes('box-sizing: border-box'),
        `自定义组件 ${rel} 对应 WXSS 必须显式声明 box-sizing: border-box（app.wxss 标签选择器不穿透组件）`
      );
    }

    const imgTags = content.match(/<image\b[^>]*>/g) || [];
    for (const tag of imgTags) {
      const clsMatch = tag.match(/class="([^"]+)"/);
      assert.ok(clsMatch, `${rel} 中的 <image> 必须绑定尺寸样式类，避免回退微信默认 320x240px: ${tag}`);
      const staticClasses = clsMatch[1]
        .replace(/\{\{[^}]+\}\}/g, ' ')
        .split(/\s+/)
        .filter(Boolean);
      assert.ok(
        staticClasses.some((c) => new RegExp(`\\.${c}\\b`).test(effectiveWxss)),
        `${rel} 中的 <image> 样式类 [${staticClasses.join(', ')}] 未在生效的 WXSS 中定义（注意组件样式隔离）`
      );
    }
  }
  passed++;
  console.log(`[PASS 2] WXML 静态扫描通过 (${wxmlFiles.length} templates clean)`);

  // 3. 全部 TS / JS / MJS 语法解析校验 + 全量小程序页面/组件/服务运行时模块链接校验
  const tsFiles = walkFiles(path.join(ROOT, 'miniprogram'), ['.ts']);
  const jsAndMjsFiles = [
    ...walkFiles(path.join(ROOT, 'cloudfunctions'), ['.js']),
    ...walkFiles(path.join(ROOT, 'scripts'), ['.mjs']),
    ...walkFiles(path.join(ROOT, '.agents/skills'), ['.mjs']),
  ];
  for (const cf of jsAndMjsFiles) {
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
  console.log(`[PASS 3] Node 语法与全量模块加载校验通过 (${tsFiles.length + jsAndMjsFiles.length} TS/JS/MJS files)`);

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

  // 5. 赞踩自动下架（踩-赞 > 50）、零演示基数与锁定恢复单测
  const voteSvc = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/voteService.ts')).href
  );
  const freshVote = voteSvc.getVoteState('combo_ezreal_ethereal_weapon_mystic_punch', 'combo');
  assert.equal(freshVote.likes, 0, '未投票条目初始点赞数必须为 0（无演示基数）');
  assert.equal(freshVote.dislikes, 0, '未投票条目初始点踩数必须为 0（无演示基数）');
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
    ['deft', 'jeweled_gauntlet', 'courageofthe_colossus', 'blunt_force'],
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
  const noisyScreenTexts = ['选择强化符文', '刷新(1)', '3200', '中路防御塔', '嚎哭深渊'];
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
    items: {
      '3078': { id: '3078', name: '三相之力' },
      '3153': { id: '3153', name: '破败王者之刃' },
      '6653': { id: '6653', name: '兰德里的折磨' },
    },
    augments: [
      { id: 'ethereal_weapon', name: '虚幻武器', desc: '旧描述', rarity: 1 },
      { id: 'typhoon', name: '台风', desc: '分裂弩箭造成30%伤害', rarity: 0 },
    ],
  };
  const currSnap = {
    patchVersion: '16.24',
    items: { '3078': { id: '3078', name: '三相之力' } }, // 3153 与 6653 被移除
    augments: [
      { id: 'ethereal_weapon', name: '虚幻武器', desc: '旧描述', rarity: 1 },
      { id: 'typhoon', name: '台风', desc: '分裂弩箭造成25%伤害', rarity: 0 }, // 台风数值变动
    ],
  };
  const diff = diffSnapshots(prevSnap, currSnap);
  assert.deepEqual(diff.removedItems.sort(), ['3153', '6653']);
  assert.equal(diff.changedAugments.length, 1);
  assert.equal(diff.changedAugments[0].id, 'typhoon');

  const audited = await auditExistingCombos(
    SEED_META_BUNDLE.combos,
    diff,
    '16.24',
    '2026-12-24 12:00 UTC+8'
  );
  const ezCombo = audited.find((c) => c.id === 'combo_ezreal_ethereal_weapon_mystic_punch');
  const caitCombo = audited.find((c) => c.id === 'combo_caitlyn_scopiest_weapons_typhoon');
  assert.equal(ezCombo.provenance.freshness, 'deprecated', '核心装备移除的套路应自动标为 deprecated');
  assert.equal(caitCombo.provenance.freshness, 'needs_review', '核心海克斯改动的套路应自动标为 needs_review');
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
  assert.equal(deepBrand.aramBuff.damageTaken, brand.aramBuff.damageTaken, '未覆盖的 aramBuff 子字段应无损保留');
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
  assert.deepEqual(getFavoriteIds(), [], '首次未初始化时收藏列表必须为空（无演示收藏）');
  await toggleFavorite('brand');
  assert.deepEqual(getFavoriteIds(), ['brand']);
  await toggleFavorite('brand');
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

  const etherealCombos = searchCombos(SEED_META_BUNDLE.combos, '虚幻武器', champMap, augMap);
  assert.ok(
    etherealCombos.some((c) => c.id === 'combo_ezreal_ethereal_weapon_mystic_punch'),
    '按核心海克斯名称应能搜出对应流派'
  );
  const pinyinHeroCombos = searchCombos(SEED_META_BUNDLE.combos, 'ez', champMap, augMap);
  assert.ok(
    pinyinHeroCombos.some((c) => c.championIds.includes('ezreal')),
    '按英雄拼音/俗称应能反查该英雄流派'
  );

  const targetEzCombo = SEED_META_BUNDLE.combos.find(
    (c) => c.id === 'combo_ezreal_ethereal_weapon_mystic_punch'
  );
  const partialProgress = evaluateComboLiveMatch(
    targetEzCombo,
    {
      championId: 'ezreal',
      ownedAugmentIds: [targetEzCombo.coreAugmentIds[0]],
      enemyComps: ['tanks'],
    },
    augMap
  );
  assert.equal(partialProgress.isMatched, true);
  assert.equal(partialProgress.ownedCoreCount, 1);
  assert.ok(partialProgress.progressText.includes('已凑 1/'), '拿了部分核心海克斯应显示已凑进度与待追清单');

  const fullProgress = evaluateComboLiveMatch(
    targetEzCombo,
    {
      championId: 'ezreal',
      ownedAugmentIds: [...targetEzCombo.coreAugmentIds],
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
    for (const iid of [...cb.coreItemIds, ...(cb.situationalItemIds || [])]) {
      assert.ok(seedItemIdSet.has(iid), `流派 ${cb.id} 装备不存在: ${iid}`);
    }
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
      lastPatch: null,
      setData(patch, cb) {
        this.setDataCount += 1;
        this.lastPatch = patch;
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

  // 18b) 在火男实时对局页支持不限 4 个海克斯添加、删除与长按拖拽排序，且点「重置」必须真正清空 LiveSession
  const brandDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
  brandDetail.onLoad({ id: 'brand', mode: 'live' });
  for (const augId of ['jeweled_gauntlet', 'infernal_conduit', 'magic_missile', 'phenomenal_evil']) {
    brandDetail.onOpenAddAugPicker();
    brandDetail.onPickAugmentForSlot({ currentTarget: { dataset: { id: augId } } });
  }
  assert.equal(brandDetail.data.ownedAugmentIds.length, 5, '实时对局已选海克斯不应限制为 4 个，应支持添加第 5 个及以上');
  // 长按第 1 张向右拖动一格，应与第 2 张交换顺序并持久化
  brandDetail.onAugLongPress({ currentTarget: { dataset: { index: 0 } }, touches: [{ clientX: 50 }] });
  assert.equal(brandDetail.data.draggingAug, true);
  brandDetail.onAugTouchMove({ touches: [{ clientX: 165 }] });
  brandDetail.onAugTouchEnd();
  assert.equal(brandDetail.data.draggingAug, false);
  assert.equal(brandDetail.data.ownedAugmentIds[0], 'jeweled_gauntlet', '拖拽交换后第 1 项应更新为珠光护手');
  assert.equal(brandDetail.data.ownedAugmentIds[1], 'eureka', '拖拽交换后第 2 项应更新为尤里卡');
  assert.deepEqual(getLiveSession()?.ownedAugmentIds.slice(0, 2), ['jeweled_gauntlet', 'eureka']);
  // 点右上角 × 删除第 2 张
  brandDetail.onClearSlot({ currentTarget: { dataset: { index: 1 } } });
  assert.equal(brandDetail.data.ownedAugmentIds.length, 4);
  assert.equal(brandDetail.data.ownedAugmentIds.includes('eureka'), false);
  // 两处卡片的重置按钮仅重置各自卡片内的选中态
  brandDetail.onResetOwnedAugments();
  assert.equal(brandDetail.data.ownedAugmentIds.length, 0, '重置已选海克斯卡片应仅清空海克斯');
  assert.deepEqual(brandDetail.data.selectedEnemyComps, ['tanks'], '重置已选海克斯不得影响已选敌方阵容');
  brandDetail.onResetEnemyComps();
  assert.deepEqual(brandDetail.data.selectedEnemyComps, [], '重置敌方阵容卡片应清空敌方阵容');
  assert.equal(getLiveSession(), null, '两张卡片均清空后 LiveSession 必须真正清空为 null');

  // 18c) 选卡决策子页绑定过对局后，当外部清空对局时 onShow 应清空残留敌方体系；拍照自动换英雄应清空旧海克斯
  saveLiveSession({
    championId: 'brand',
    ownedAugmentIds: ['infernal_conduit'],
    enemyComps: ['tanks', 'healing'],
  });
  const augPage = mountPage('miniprogram/pages/augment-decision/index.ts');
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
  const firstIndexBytes = Buffer.byteLength(JSON.stringify(idxPerf.lastPatch), 'utf8');
  assert.ok(
    firstIndexBytes < 120 * 1024,
    `首页首屏 setData 负载应精简在 120KB 以内（实测 ${(firstIndexBytes / 1024).toFixed(1)}KB）`
  );
  assert.equal(
    'recommendedAugments' in idxPerf.data.champions[0],
    false,
    '首页列表项不应携带详情页专属大字段 recommendedAugments'
  );
  assert.equal(idxPerf.data.liveBanner?.championId, 'brand');
  clearLiveSession();
  idxPerf.onShow();
  assert.equal(idxPerf.setDataCount, 2, '底层实时会话清空后切回首页必须立即更新');
  assert.equal(
    'champions' in idxPerf.lastPatch,
    false,
    '仅实时对局横幅变化时不应重传 173 名英雄主列表'
  );
  assert.equal(idxPerf.data.liveBanner, null);

  // 连续进入多名英雄详情页更新最近浏览再返回首页：增量更新 quickChampions，零重传主列表且英雄列表不丢失
  for (const hid of ['vex', 'ryze', 'ahri', 'kassadin', 'xinzhao', 'belveth']) {
    const navDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
    navDetail.onLoad({ id: hid });
    idxPerf.onShow();
    assert.equal(
      'champions' in idxPerf.lastPatch,
      false,
      `从英雄详情(${hid})返回首页更新最近浏览时不应重传 champions 主列表`
    );
    assert.ok(idxPerf.data.champions.length >= 170, '返回首页后英雄主列表必须完整保留');
  }
  assert.equal(idxPerf.data.quickChampions.find((q) => !q.isFavorite)?.id, 'belveth');

  // 防异常空表锁死自愈：无搜索/筛选时若视图列表意外为空，下次 onShow 必须自动恢复全量英雄
  idxPerf.data.champions = [];
  idxPerf.onShow();
  assert.equal('champions' in idxPerf.lastPatch, true, '异常空列表状态下切回首页应自动重刷主列表');
  assert.ok(idxPerf.data.champions.length >= 170, '自愈刷新后应完整恢复 173 名英雄');
  const twitchRow = idxPerf.data.champions.find((c) => c.id === 'twitch');
  const braumRow = idxPerf.data.champions.find((c) => c.id === 'braum');
  assert.equal(
    twitchRow?.comboLineText,
    '万用瞄准镜洲际火炮流 · 双修法转物无限叠攻流',
    '多黑科技英雄卡片中间行应按点号分隔拼接全部流派名'
  );
  assert.equal(braumRow?.comboLineText, '', '无黑科技英雄卡片不应生成中间占位文案');

  const augPerf = mountPage('miniprogram/pages/augments/index.ts');
  augPerf.onLoad();
  augPerf.onShow();
  augPerf.onShow();
  assert.equal(augPerf.setDataCount, 1, '海克斯图鉴页首次打开与无变更切回仅执行 1 次合并 setData');
  assert.ok(augPerf.data.codexList.length > 0);
  saveLiveSession({
    championId: 'jinx',
    ownedAugmentIds: ['dual_wield'],
    enemyComps: ['tanks'],
  });
  const decisionPerf = mountPage('miniprogram/pages/augment-decision/index.ts');
  decisionPerf.onLoad({ championId: 'jinx' });
  decisionPerf.onShow();
  assert.equal(decisionPerf.setDataCount, 1, '选卡决策子页传入 championId 首帧应合并为 1 次 setData');
  assert.equal(decisionPerf.data.selectedChampion?.id, 'jinx');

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
      targetId: SEED_META_BUNDLE.combos[0].id,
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

  // 19d) champion-picker 组件：打开时按 T0->T1->T2 梯队排序加载全量英雄，并支持定位过滤与一键清空搜索
  const pickerDef = componentRegistry.get('miniprogram/components/champion-picker/index.ts');
  assert.ok(pickerDef && pickerDef.options?.addGlobalClass === true, 'champion-picker 必须开启 addGlobalClass');
  const pickerInst = {
    ...pickerDef.methods,
    data: structuredClone(pickerDef.data || {}),
    lastPatch: null,
    setData(patch) {
      this.lastPatch = patch;
      Object.assign(this.data, patch);
    },
    triggerEvent() {},
  };
  pickerDef.observers.visible.call(pickerInst, true);
  const pickerBytes = Buffer.byteLength(JSON.stringify(pickerInst.lastPatch), 'utf8');
  assert.ok(
    pickerBytes < 60 * 1024,
    `champion-picker 单次 setData 负载应精简在 60KB 以内（实测 ${(pickerBytes / 1024).toFixed(1)}KB）`
  );
  assert.ok(pickerInst.data.list.length >= 170, '打开选英雄弹窗应加载全量 173 位英雄');
  assert.equal(pickerInst.data.list[0].tier, 'T0', '选英雄弹窗首屏应优先置顶 T0 强势英雄');
  pickerInst.onSelectRole({ currentTarget: { dataset: { role: 'mage' } } });
  assert.ok(pickerInst.data.list.every((c) => c.roles.includes('mage')), '定位胶囊应精准过滤法师');
  pickerInst.onInput({ detail: { value: 'ax' } });
  pickerInst.onSelectRole({ currentTarget: { dataset: { role: 'all' } } });
  assert.ok(pickerInst.data.list.some((c) => c.id === 'ashe'));
  pickerInst.onClearQuery();
  assert.equal(pickerInst.data.query, '');

  // 19e) custom-tab-bar 自定义高对比暗金胶囊底部栏：配置与 app.json 对齐、路由自动识别、抽屉弹出自动避让且零冗余重绘
  const { TAB_BAR_ITEMS } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/utils/tabBar.ts')).href
  );
  assert.equal(appJson.tabBar.custom, true, 'app.json 应启用 custom-tab-bar 接管 iPhone Duo 浅色毛玻璃胶囊');
  assert.equal(TAB_BAR_ITEMS.length, appJson.tabBar.list.length);
  for (let i = 0; i < TAB_BAR_ITEMS.length; i++) {
    assert.equal(TAB_BAR_ITEMS[i].pagePath, `/${appJson.tabBar.list[i].pagePath}`);
    assert.equal(TAB_BAR_ITEMS[i].text, appJson.tabBar.list[i].text);
    assert.equal(TAB_BAR_ITEMS[i].iconPath, `/${appJson.tabBar.list[i].iconPath}`);
    assert.equal(TAB_BAR_ITEMS[i].selectedIconPath, `/${appJson.tabBar.list[i].selectedIconPath}`);
  }

  const tabBarDef = componentRegistry.get('miniprogram/custom-tab-bar/index.ts');
  assert.ok(tabBarDef, '应注册 custom-tab-bar 组件');
  let switchedUrl = '';
  const origSwitchTab = globalThis.wx.switchTab;
  globalThis.wx.switchTab = ({ url }) => {
    switchedUrl = url;
  };
  globalThis.getCurrentPages = () => [{ route: 'pages/combos/index' }];
  try {
    const tabBarInst = {
      ...tabBarDef.methods,
      data: structuredClone(tabBarDef.data || {}),
      setDataCount: 0,
      setData(patch) {
        this.setDataCount += 1;
        Object.assign(this.data, patch);
      },
    };
    tabBarDef.lifetimes.attached.call(tabBarInst);
    assert.equal(tabBarInst.data.selected, 2, '挂载在黑科技页的 custom-tab-bar 应首帧自动锁定索引 2');
    assert.equal(tabBarInst.setDataCount, 1);

    // 点击已激活的当前 Tab 不触发跳转；点击其他 Tab 调用 wx.switchTab 且不提前污染本页实例的 selected（防回切闪烁）
    tabBarInst.onSwitchTab({ currentTarget: { dataset: { path: '/pages/combos/index', index: 2 } } });
    assert.equal(switchedUrl, '');
    tabBarInst.onSwitchTab({ currentTarget: { dataset: { path: '/pages/index/index', index: 0 } } });
    assert.equal(switchedUrl, '/pages/index/index');
    assert.equal(tabBarInst.data.selected, 2, '离开前保持本页 tabBar 自身索引不变，避免切回瞬间闪烁');

    // 页面打开底部弹窗/选人抽屉时自动隐藏悬浮底部栏，关闭后立即恢复
    const combosWithTab = mountPage('miniprogram/pages/combos/index.ts');
    combosWithTab.getTabBar = () => tabBarInst;
    combosWithTab.onLoad();
    combosWithTab.onShow();
    assert.equal(tabBarInst.data.selected, 2);
    assert.equal(tabBarInst.data.hidden, false);
    combosWithTab.onOpenSubmitModal();
    assert.equal(tabBarInst.data.hidden, true, '打开底部弹窗时应自动隐藏悬浮底部栏防止层级遮挡');
    combosWithTab.onCloseSubmitModal();
    assert.equal(tabBarInst.data.hidden, false, '关闭底部弹窗后应立即恢复悬浮底部栏');
  } finally {
    globalThis.wx.switchTab = origSwitchTab;
    delete globalThis.getCurrentPages;
  }

  passed++;
  console.log('[PASS 19] 页面切换防闪烁优化（单帧合并渲染、Tab 脏检查零重绘与即时响应）单测通过');

  // 20. 仓库级 hextech-curator Skill 单测：版本硬核验一票否决、风险上限锁、三档置信度分流、新实体自动补全与审核台转正
  const { inspectRepoState } = await import(
    pathToFileURL(
      path.join(ROOT, '.agents/skills/hextech-curator/scripts/inspect_repo_state.mjs')
    ).href
  );
  const { processCurationPayload } = await import(
    pathToFileURL(
      path.join(ROOT, '.agents/skills/hextech-curator/scripts/curate_data.mjs')
    ).href
  );

  const repoInspection = await inspectRepoState({ checkOnline: false });
  assert.ok(repoInspection.patchStatus.effectiveOfficialPatch.length >= 4);
  assert.ok(repoInspection.officialSnapshotCounts.aramPurchasableItems >= 300);
  assert.ok(repoInspection.officialSnapshotCounts.cdragonAugments >= 200);
  assert.ok(
    repoInspection.gaps.uncuratedPopularHeroes.every((h) => !seedChampIdSet.has(h.id)),
    '未收录推荐英雄列表不应包含已存在于 SEED_CHAMPIONS 中的英雄'
  );

  const snapshotData = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'scripts/sync_pipeline/state/prev-snapshot.json'), 'utf8')
  );

  // 构造隔离的测试基线（确保正式库扩充/清理后单测依然 100% 幂等成立）
  const burnFixtureCombo = {
    id: 'combo_fixture_burn',
    name: '炼狱无限烧烤流',
    subtitle: '炼狱导管 + 魔法飞弹 + 双面具',
    styleTag: '无限火力',
    difficulty: '简单',
    funScore: 5,
    winPower: 5,
    coreAugmentIds: ['infernal_conduit', 'magic_missile'],
    bonusAugmentIds: ['eureka', 'erosion'],
    championIds: ['brand', 'lux'],
    coreItemIds: ['2503', '6653', '3116', '3135'],
    situationalItemIds: [],
    anvilPriorities: [{ statKey: 'penetration', label: '法术穿透', tier: 'T1', reason: '放大灼烧伤害' }],
    allySynergy: ['前排拉扯'],
    counterEnemyComps: ['tanks'],
    avoidEnemyComps: ['assassins'],
    gameplay: ['双面具配合炼狱导管高频刷新冷却。'],
    counters: '怕高机动刺客突脸。',
    provenance: { gamePatch: '16.24', generatedAt: '2026-12-25 18:00 UTC+8', verifiedAt: '2026-12-25 18:00 UTC+8', freshness: 'current', sources: [] },
  };
  const isolatedSeedBundle = {
    ...SEED_META_BUNDLE,
    champions: SEED_META_BUNDLE.champions.filter((c) => c.id !== 'sion' && c.id !== 'veigar'),
    augments: SEED_META_BUNDLE.augments.filter((a) => a.id !== 'echo_cast'),
    combos: [...SEED_META_BUNDLE.combos, burnFixtureCombo],
    items: Object.fromEntries(
      Object.entries(SEED_META_BUNDLE.items).filter(([k]) => k !== '3748' && k !== '4628')
    ),
  };
  const isolatedLexicon = {
    champions: BASE_LEXICON.champions.filter((c) => c.id !== 'sion' && c.id !== 'veigar'),
    augments: BASE_LEXICON.augments.filter((a) => a.id !== 'echo_cast'),
    items: BASE_LEXICON.items.filter((i) => i.id !== '3748' && i.id !== '4628'),
  };

  const curationRes = processCurationPayload({
    seedBundle: isolatedSeedBundle,
    stagedSubmissions: [],
    adminLexicon: isolatedLexicon,
    snapshot: snapshotData,
    diffReport: {
      removedItems: [],
      removedAugments: [],
      changedAugments: [{ id: '2062', name: '回响施放', oldDesc: '旧', newDesc: '新' }],
    },
    nowCst: '2026-12-25 16:30 UTC+8',
    payload: {
      targetPatch: '16.24',
      combos: [
        // 候选 1：混入老赛季已移除装备「神圣分离者」 -> 一票否决 0 分淘汰
        {
          name: '过期神分流',
          champions: ['伊泽瑞尔'],
          coreAugments: ['珠光护手'],
          coreItems: ['神圣分离者', '魔宗'],
          sourcePatch: '16.24',
          sources: [{ type: 'bilibili', label: '过期搬运帖', refUrl: 'https://www.bilibili.com/video/BV1old' }],
        },
        // 候选 2：无法力值英雄（瑟提）出魔宗 -> 机制硬冲突 0 分淘汰
        {
          name: '错误魔切腕豪',
          champions: ['瑟提'],
          coreAugments: ['歌利亚巨人'],
          coreItems: ['魔宗', '心之钢'],
          sourcePatch: '16.24',
          sources: [{ type: 'reddit', label: 'Wrong Build', refUrl: 'https://www.reddit.com/r/ARAM/comments/bad' }],
        },
        // 候选 3：版本过旧 (16.20) + 单一简短孤证 -> 低置信度 (< 55) 直接淘汰
        {
          name: '远古版本孤证帖',
          champions: ['布兰德'],
          coreAugments: ['玻璃大炮'],
          coreItems: ['卢登的配枪', '中娅沙漏'],
          sourcePatch: '16.20',
          synergyLevel: 'generic',
          sources: [{ type: 'nga', label: '老帖一句话', refUrl: 'https://bbs.nga.cn/read.php?tid=1' }],
        },
        // 候选 4：多源高分但核心海克斯【回响施放】命中当期改动 -> 风险上限锁封顶 75 分 -> 转入维护者审核台
        {
          name: '小法回响施放连环流',
          subtitle: '回响施放 + 尤里卡，双倍技能连环控场',
          styleTag: '无限火力',
          champions: ['维迦'],
          coreAugments: ['回响施放', '尤里卡'],
          coreItems: ['法师之靴', '灭世者的死亡之帽', '视界专注'],
          sourcePatch: '16.24',
          hasMatchProof: true,
          synergyLevel: 'closed_loop',
          counterEnemyComps: ['immobile', 'tanks'],
          avoidEnemyComps: ['assassins'],
          anvilPriorities: [
            { statKey: 'ap', label: '法术强度', tier: 'T1', reason: '同步放大被动与尤里卡急速' },
            { statKey: 'penetration', label: '法术穿透', tier: 'T1', reason: '强化双倍技能打前排伤害' },
          ],
          gameplay: [
            '利用维迦高频 Q 与 E 扭曲空间眩晕保证【回响施放】复制体必中，配合【尤里卡】无限铺场。',
            '第三件补出视界专注放大远距离连环伤害与大招斩杀。',
          ],
          counters: '怕高机动刺客绕开扭曲空间强杀。',
          sources: [
            { type: 'bilibili', label: 'B站 16.24 实测', refUrl: 'https://www.bilibili.com/video/BV1veigar' },
            { type: 'reddit', label: 'r/ARAM Spellwake Veigar', refUrl: 'https://www.reddit.com/r/ARAM/comments/veigar' },
          ],
        },
        // 候选 5：当前版本 16.24 + 双平台实测 + 0 风险 + 全新独立机制（俯冲轰炸+扇巴掌）+ 未收录新英雄【塞恩】与新装备【巨型九头蛇】 -> 高置信度 (>=80) 独立直通！
        {
          name: '老司机俯冲尸爆流',
          subtitle: '俯冲轰炸 + 扇巴掌 + 心之钢 + 巨型九头蛇，阵亡自爆接被动两拳清场',
          styleTag: '整活黑科技',
          champions: ['塞恩'],
          coreAugments: ['俯冲轰炸', '扇巴掌'],
          bonusAugments: ['星界躯体'],
          coreItems: ['铁板靴', '心之钢', '霸王血铠', '巨型九头蛇'],
          sourcePatch: '16.24',
          hasMatchProof: true,
          hasInferredCoreSlots: false,
          synergyLevel: 'closed_loop',
          counterEnemyComps: ['squishy', 'fighters'],
          avoidEnemyComps: ['tanks'],
          anvilPriorities: [
            { statKey: 'health', label: '最大生命值', tier: 'T1', reason: '同时放大血铠攻击力与巨九顺劈' },
            { statKey: 'resist', label: '护甲/魔抗双抗', tier: 'T1', reason: '万血身板补双抗收益最高' },
          ],
          gameplay: [
            '塞恩 W 被动无限叠血叠加【歌利亚巨人】与高频【心之钢】，中后期轻松突破一万二生命值。',
            '【霸王血铠】与【巨型九头蛇】把万血转化为数百攻击力，阵亡后被动两拳即可拍碎后排。',
          ],
          counters: '怕薇恩与百分比灼烧法师风筝，需利用大招开车直切后排。',
          sources: [
            { type: 'bilibili', label: 'B站海斗塞恩实测', refUrl: 'https://www.bilibili.com/video/BV1sion' },
            { type: 'youtube', label: 'YouTube ARAM Mayhem Sion', refUrl: 'https://www.youtube.com/watch?v=sion1624' },
          ],
        },
        // 候选 6：与现有【炼狱无限烧烤流】同核心海克斯+同英雄的新平台佐证 -> 自动增量合并来源，不重复建卡
        {
          name: '火男炼狱飞弹双灼烧',
          subtitle: '炼狱导管 + 魔法飞弹新实测佐证',
          styleTag: '无限火力',
          champions: ['布兰德'],
          coreAugments: ['炼狱导管', '魔法飞弹'],
          coreItems: ['黯炎火炬', '兰德里的折磨', '瑞莱的冰晶节杖'],
          sourcePatch: '16.24',
          hasMatchProof: true,
          synergyLevel: 'closed_loop',
          counterEnemyComps: ['tanks'],
          avoidEnemyComps: ['assassins'],
          anvilPriorities: [
            { statKey: 'penetration', label: '法术穿透', tier: 'T1', reason: '放大灼烧伤害' },
            { statKey: 'ap', label: '法术强度', tier: 'T1', reason: '提升基础伤害' },
          ],
          gameplay: [
            '被动持续灼烧高频触发炼狱导管缩减冷却并连续发射魔法飞弹。',
            '搭配冰杖群体减速让前排寸步难行。',
          ],
          counters: '怕刺客突脸秒杀。',
          sources: [
            { type: 'youtube', label: 'YouTube Brand Conduit 16.24', refUrl: 'https://www.youtube.com/watch?v=brandnew' },
            { type: 'reddit', label: 'r/ARAM Brand Conduit', refUrl: 'https://www.reddit.com/r/ARAM/comments/brandnew' },
          ],
        },
      ],
    },
  });

  assert.equal(curationRes.summary.rejectedCount, 3, '神圣分离者、无蓝条魔宗与远古孤证帖应全部被淘汰');
  assert.equal(curationRes.scorecard[0].hardVeto, true);
  assert.equal(curationRes.scorecard[1].hardVeto, true);
  assert.equal(curationRes.scorecard[2].action, 'reject');

  // 验证候选 4 被风险上限锁封顶在 75 分并转入审核台
  assert.equal(curationRes.scorecard[3].action, 'admin_review');
  assert.equal(curationRes.scorecard[3].finalScore, 75, '命中当期改动的套路必须被风险上限锁封顶在 75 分');
  assert.ok(curationRes.scorecard[3].riskFlags.includes('命中当期改动'));
  assert.equal(curationRes.routedToReview.length, 1);
  assert.equal(curationRes.routedToReview[0].confidenceScore, 75);

  // 验证候选 5 高置信度直通 + 自动补全塞恩完整攻略卡、回响施放官方海克斯、巨型九头蛇/视界专注装备
  assert.equal(curationRes.scorecard[4].action, 'auto_approve');
  assert.ok(curationRes.scorecard[4].finalScore >= 80);
  assert.equal(curationRes.autoApproved.length, 1);
  assert.equal(curationRes.mergedExisting.length, 1, '同构筑新信源应自动增量合并而不产生重复卡片');
  assert.ok(
    curationRes.backfill.champions.some((c) => c.id === 'sion' && c.builds.length > 0),
    '未收录新英雄塞恩应自动补齐完整攻略卡片'
  );
  assert.ok(
    curationRes.backfill.augments.some((a) => a.id === 'echo_cast' && a.tier === 'prismatic'),
    '应从官方海克斯大乱斗快照自动解析并补齐【回响施放】棱彩海克斯'
  );
  assert.ok(
    Boolean(curationRes.backfill.items['3748']),
    '应从官方大乱斗快照自动解析并补齐【巨型九头蛇 (3748)】'
  );

  // 验证管理员在小程序审核台点「通过」中等置信度草稿时，完整保留结构化攻略与锻体数据
  const stagedDraft = curationRes.routedToReview[0];
  const existingLocalSubs = globalThis.wx.getStorageSync('hex_aram_submissions') || [];
  globalThis.wx.setStorageSync('hex_aram_submissions', [stagedDraft, ...existingLocalSubs]);
  updateLocalSubmissionStatus(stagedDraft.id, 'approved');
  const promotedCombo = getActiveCombos().find((c) => c.id === `usr_${stagedDraft.id}`);
  assert.ok(promotedCombo, '中等置信度草稿在审核台点击通过后应立即上线');
  assert.equal(promotedCombo.name, '小法回响施放连环流');
  assert.equal(promotedCombo.anvilPriorities.length, 2, '转正后应完整保留结构化锻体优先级而非退化为空数组');
  assert.equal(promotedCombo.provenance.sources.length, 2, '转正后应完整保留多平台原始链接溯源');
  updateLocalSubmissionStatus(stagedDraft.id, 'rejected');

  passed++;
  console.log('[PASS 20] 仓库级 hextech-curator 技能（版本硬核验、风险封顶、三档分流与审核转正）单测通过');

  // 21. 三维加权相似度、非核心差异装转备选、审核台「并入原流派」第3按钮与待审池双孤证自动合流转正单测
  const {
    buildCuratorContext,
    computeComboSimilarity,
    mergeApprovedCombo,
  } = await import(
    pathToFileURL(
      path.join(ROOT, '.agents/skills/hextech-curator/scripts/scoring_engine.mjs')
    ).href
  );
  const {
    mergeCloudComboIntoTarget,
    buildApprovedComboFromSubmission: buildCloudCombo,
  } = requireCjs(
    path.join(ROOT, 'cloudfunctions/adminReview/index.js')
  );
  const { getLocalSubmissions } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/userService.ts')).href
  );

  const simCtx = buildCuratorContext({
    seedBundle: isolatedSeedBundle,
    snapshot: snapshotData,
    currentPatch: '16.24',
  });

  // 21a) 子集核心 + 换鞋 + 1 件非核心防装差异 -> 相似度 >= 0.75；零交集核心 / 物理法系互斥 -> 硬熔断阻止合并
  const burnBase = {
    id: 'combo_fixture_burn',
    name: '炼狱无限烧烤流',
    championIds: ['brand', 'lux'],
    coreAugmentIds: ['infernal_conduit', 'magic_missile'],
    bonusAugmentIds: ['eureka', 'erosion'],
    coreItemIds: ['2503', '6653', '3116', '3135'],
    situationalItemIds: [],
    gameplay: ['双面具配合炼狱导管高频刷新冷却。'],
    counters: '怕高机动刺客突脸。',
    provenance: { gamePatch: '16.24', sources: [] },
  };
  const burnZhonyaVariant = {
    ...burnBase,
    id: 'combo_brand_sub',
    coreAugmentIds: ['infernal_conduit'],
    bonusAugmentIds: ['magic_missile'],
    coreItemIds: ['3158', '2503', '6653', '3116', '3157'], // 明朗鞋 + 黑火炬 + 大面具 + 冰杖 + 金身（原卡为无鞋+法穿棒）
  };
  const simSameArchetype = computeComboSimilarity(burnBase, burnZhonyaVariant, simCtx);
  assert.equal(simSameArchetype.blocked, false);
  assert.ok(
    simSameArchetype.totalScore >= 0.75,
    `同核心仅换鞋与末位保命装应达到自动合并阈值 >=0.75，实际 ${simSameArchetype.totalScore}`
  );

  const zeroAnchorCombo = {
    ...burnBase,
    id: 'combo_brand_crit_other',
    coreAugmentIds: ['jeweled_gauntlet'],
    bonusAugmentIds: ['glass_cannon'],
  };
  const simZeroAnchor = computeComboSimilarity(burnBase, zeroAnchorCombo, simCtx);
  assert.equal(simZeroAnchor.blocked, true, '核心质变海克斯零交集必须触发熔断禁止合并');

  const adUntouchable = {
    id: 'combo_ad_untouch',
    championIds: ['pyke', 'jayce'],
    coreAugmentIds: ['cant_touch_this', 'its_killing_time'],
    bonusAugmentIds: [],
    coreItemIds: ['3158', '3142', '6698', '3157', '6676'],
  };
  const apUntouchable = {
    id: 'combo_ap_untouch',
    championIds: ['katarina', 'sylas'],
    coreAugmentIds: ['cant_touch_this', 'its_killing_time'],
    bonusAugmentIds: [],
    coreItemIds: ['3020', '6655', '4645', '3089', '3157'],
  };
  const simAdVsAp = computeComboSimilarity(adUntouchable, apUntouchable, simCtx);
  assert.equal(simAdVsAp.blocked, true, '物理穿甲装与法系爆发装即使共享海克斯与金身也必须熔断禁止合并');

  // 21b) 非核心差异出装融合：单鞋去重 + 共有成装锁骨架 + 差异件进 situationalItemIds + 自动生成替换提示
  const burnWithBoot = {
    ...burnBase,
    coreItemIds: ['3020', '2503', '6653', '3116', '3135'],
  };
  const mergedBurn = mergeApprovedCombo(
    burnWithBoot,
    burnZhonyaVariant,
    '16.24',
    '2026-12-25 18:00 UTC+8',
    simCtx
  );
  const bootIdsInCore = mergedBurn.coreItemIds.filter((id) => ['3020', '3158'].includes(id));
  assert.equal(bootIdsInCore.length, 1, '合并后主装备栏最多只能保留 1 双战靴');
  assert.ok(
    mergedBurn.situationalItemIds.includes('3157') &&
      mergedBurn.situationalItemIds.includes('3158'),
    '差异出的中娅沙漏与明朗之靴应自动收入 situationalItemIds'
  );
  assert.ok(
    mergedBurn.counters.includes('中娅沙漏'),
    '应根据差异备选装类别自动补充针对性替换文案'
  );

  // 21c) 0.50~0.74 近似变体灰区打标 + 维护者审核台第 3 按钮「并入原流派」(merged) 端到端验证
  const variantRes = processCurationPayload({
    seedBundle: isolatedSeedBundle,
    stagedSubmissions: [],
    adminLexicon: isolatedLexicon,
    snapshot: snapshotData,
    nowCst: '2026-12-25 18:05 UTC+8',
    payload: {
      targetPatch: '16.24',
      combos: [
        {
          name: '双刀物法皆修混伤特效流',
          subtitle: '双刀流 + 物法皆修，普攻叠法强混伤融坦',
          styleTag: '特效机关枪',
          champions: ['薇恩', '克格莫'],
          coreAugments: ['双刀流', '物法皆修'],
          coreItems: ['狂战士胫甲', '破败王者之刃', '鬼索的狂暴之刃', '纳什之牙'],
          sourcePatch: '16.24',
          hasMatchProof: true,
          synergyLevel: 'closed_loop',
          counterEnemyComps: ['tanks'],
          avoidEnemyComps: ['assassins'],
          anvilPriorities: [
            { statKey: 'attack_speed', label: '攻击速度', tier: 'T1', reason: '高频触发双刀叠层' },
            { statKey: 'omnivamp', label: '全能吸血', tier: 'T1', reason: '站撸续航' },
          ],
          gameplay: [
            '利用双刀流超高频普攻迅速叠满【物法皆修】的法强与攻击力双加成。',
            '搭配羊刀与纳什之牙打出高额物理魔法混合特效伤害。',
          ],
          counters: '怕强开刺客秒杀。',
          sources: [
            { type: 'bilibili', label: 'B站双刀混伤实测', refUrl: 'https://www.bilibili.com/video/BV1duality' },
            { type: 'reddit', label: 'r/ARAM Duality OnHit', refUrl: 'https://www.reddit.com/r/ARAM/comments/duality' },
          ],
        },
      ],
    },
  });
  assert.equal(variantRes.routedToReview.length, 1, '0.50~0.74 近似变体应送入审核台而非武断合并或直通');
  const variantSub = variantRes.routedToReview[0];
  assert.equal(variantSub.similarTargetId, 'combo_kogmaw_masterof_duality_esc_apade');
  assert.ok(variantSub.similarityScore >= 50 && variantSub.similarityScore < 75);

  // 模拟管理员点击第 3 按钮「并入原流派」(merged)
  const subsBefore = globalThis.wx.getStorageSync('hex_aram_submissions') || [];
  globalThis.wx.setStorageSync('hex_aram_submissions', [variantSub, ...subsBefore]);
  updateLocalSubmissionStatus(variantSub.id, 'merged');
  const activeCombosAfterMerge = getActiveCombos();
  assert.equal(
    activeCombosAfterMerge.some((c) => c.id === `usr_${variantSub.id}`),
    false,
    '点击并入原流派不得生成独立重复的 usr_ 新卡片'
  );
  const upgradedDuality = activeCombosAfterMerge.find(
    (c) => c.id === 'combo_kogmaw_masterof_duality_esc_apade'
  );
  assert.ok(upgradedDuality);
  assert.ok(
    (upgradedDuality.situationalItemIds || []).includes('3115') ||
      upgradedDuality.coreItemIds.includes('3115'),
    '原流派卡片应自动吸收变体中的纳什之牙(3115)'
  );
  const cloudFromExtractedCombo = buildCloudCombo('staged_sym_test', variantSub, '16.24');
  assert.deepEqual(
    cloudFromExtractedCombo.coreAugmentIds,
    variantSub.extractedCombo.coreAugmentIds,
    '云函数审核应同时兼容前端 ComboSubmission 的 extractedCombo 字段'
  );
  const cloudMergedSample = mergeCloudComboIntoTarget(
    SEED_META_BUNDLE.combos.find((c) => c.id === 'combo_kogmaw_masterof_duality_esc_apade'),
    cloudFromExtractedCombo,
    '16.24',
    {
      ...BASE_LEXICON,
      items: [...BASE_LEXICON.items, ...variantRes.backfill.lexicon.items],
    }
  );
  assert.ok((cloudMergedSample.situationalItemIds || []).includes('3115'));
  assert.ok(cloudMergedSample.counters.includes('纳什之牙'));
  updateLocalSubmissionStatus(variantSub.id, 'rejected');

  // 验证陈旧待审 staged_ 缓存在毕业移出 STAGED_SUBMISSIONS 后会被自动清理，而已人工审核的决策则保留
  const ghostPendingStaged = { ...variantSub, id: 'staged_ghost_graduated', status: 'pending_review' };
  const decidedStaged = { ...variantSub, id: 'staged_admin_decided', status: 'rejected' };
  globalThis.wx.setStorageSync('hex_aram_submissions', [
    ghostPendingStaged,
    decidedStaged,
    ...subsBefore,
  ]);
  const cleanedLocalSubs = getLocalSubmissions();
  assert.equal(
    cleanedLocalSubs.some((s) => s.id === 'staged_ghost_graduated'),
    false,
    '已移出 STAGED_SUBMISSIONS 的陈旧 pending_review 草稿缓存应自动清理'
  );
  assert.equal(
    cleanedLocalSubs.some((s) => s.id === 'staged_admin_decided' && s.status === 'rejected'),
    true,
    '管理员已作过审核决策的 staged 记录应完整保留'
  );
  globalThis.wx.setStorageSync('hex_aram_submissions', subsBefore);

  // 21d) 待审池双孤证自动合流转正 & 同 URL 镜像防刷单测
  const orphanPayloadNga = {
    targetPatch: '16.24',
    combos: [
      {
        name: '维迦超负荷回响控场流',
        subtitle: '回响施放 + 超负荷，扭曲空间困住满屏双倍技能转核爆',
        styleTag: '无限火力',
        champions: ['维迦'],
        coreAugments: ['回响施放', '超负荷'],
        coreItems: ['法师之靴', '时光之杖', '灭世者的死亡之帽', '视界专注'],
        sourcePatch: '16.24',
        hasMatchProof: false,
        synergyLevel: 'closed_loop',
        counterEnemyComps: ['immobile', 'fighters'],
        avoidEnemyComps: ['assassins'],
        anvilPriorities: [
          { statKey: 'ap', label: '法术强度', tier: 'T1', reason: '提升法强与大招斩杀' },
          { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '高频释放 E 技能框人' },
        ],
        gameplay: [
          '利用维迦 E 技能扭曲空间限制走位，同时吃满【超负荷】重置冷却与【回响施放】双倍技能。',
          '时光之杖保证中近距离站场容错，第三件大帽直接迎来伤害质变。',
        ],
        counters: '怕奥拉夫或莫甘娜黑盾无视控制冲脸。',
        sources: [{ type: 'nga', label: 'NGA 小法新套路分享', refUrl: 'https://bbs.nga.cn/read.php?tid=88888' }],
      },
    ],
  };

  // 第一轮：仅单一孤证 -> 75 分封顶进入 nextStaged
  const round1 = processCurationPayload({
    seedBundle: isolatedSeedBundle,
    stagedSubmissions: [],
    adminLexicon: isolatedLexicon,
    snapshot: snapshotData,
    nowCst: '2026-12-25 18:10 UTC+8',
    payload: orphanPayloadNga,
  });
  assert.equal(round1.autoApproved.length, 0);
  assert.equal(round1.nextStaged.length, 1);
  assert.ok(round1.nextStaged[0].riskFlags.includes('单一孤证'));

  // 第二轮（防伪测试）：同一条 NGA 帖子仅加了追踪参数 ?utm_source=share -> 不得解除单一孤证，不得虚增转正
  const round2SameSource = processCurationPayload({
    seedBundle: isolatedSeedBundle,
    stagedSubmissions: round1.nextStaged,
    adminLexicon: isolatedLexicon,
    snapshot: snapshotData,
    nowCst: '2026-12-25 18:15 UTC+8',
    payload: {
      targetPatch: '16.24',
      combos: [
        {
          ...orphanPayloadNga.combos[0],
          sources: [
            {
              type: 'nga',
              label: 'NGA 小法新套路分享',
              refUrl: 'https://bbs.nga.cn/read.php?tid=88888&utm_source=wechat_share',
            },
          ],
        },
      ],
    },
  });
  assert.equal(round2SameSource.summary.promotedFromStagedCount, 0, '同源追踪链接镜像帖不得伪造双源转正');
  assert.equal(round2SameSource.nextStaged.length, 1);

  // 第三轮（真实第二平台合流）：Reddit 独立实测帖（末位装由视界专注换为中娅沙漏）-> 双源合流解除孤证自动转正并移出待审池！
  const round3RealSecondSource = processCurationPayload({
    seedBundle: isolatedSeedBundle,
    stagedSubmissions: round1.nextStaged,
    adminLexicon: isolatedLexicon,
    snapshot: snapshotData,
    nowCst: '2026-12-25 18:20 UTC+8',
    payload: {
      targetPatch: '16.24',
      combos: [
        {
          ...orphanPayloadNga.combos[0],
          name: 'Veigar Spellwake Orbit Control',
          coreItems: ['法师之靴', '时光之杖', '灭世者的死亡之帽', '中娅沙漏'],
          sources: [
            {
              type: 'reddit',
              label: 'r/ARAM Veigar Spellwake + Center of Universe',
              refUrl: 'https://www.reddit.com/r/ARAM/comments/veigar_orbit',
            },
          ],
        },
      ],
    },
  });
  assert.equal(round3RealSecondSource.summary.promotedFromStagedCount, 1, '凑齐两个独立平台实测后应自动合流转正');
  assert.equal(round3RealSecondSource.nextStaged.length, 0, '自动毕业转正后必须从待审队列移除旧孤证');
  const promotedVeigar = round3RealSecondSource.promotedFromStaged[0];
  assert.equal(promotedVeigar.provenance.sources.length, 2);
  assert.ok(
    promotedVeigar.situationalItemIds.includes('3157') ||
      promotedVeigar.situationalItemIds.includes('4628'),
    '双源合流转正后非核心差异装备（中娅沙漏/视界专注）应自动收入 situationalItemIds'
  );
  assert.ok(
    Boolean(round3RealSecondSource.backfill.items['4628']),
    '双源合流转正时应确保来自第一轮待审草稿的新装备(4628)也同步纳入 backfill'
  );

  passed++;
  console.log('[PASS 21] 三维加权相似度、差异装转备选、审核台并入按钮与待审池双孤证合流转正单测通过');

  // 22. 官网全量离线内置图鉴（不等云端上线即内置全英雄、全可选海克斯、全嚎哭深渊可购装备与拼音检索）单测
  const { searchChampions: searchAllChamps, searchAugments: searchAllAugs } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/search.ts')).href
  );
  assert.ok(
    SEED_META_BUNDLE.augments.length >= 190,
    `离线内置海克斯应覆盖全量官方可选符文 (>=190)，当前 ${SEED_META_BUNDLE.augments.length}`
  );
  assert.ok(
    Object.keys(SEED_META_BUNDLE.items).length >= 190,
    `离线内置装备应覆盖全量嚎哭深渊可购买装备 (>=190)，当前 ${Object.keys(SEED_META_BUNDLE.items).length}`
  );
  assert.ok(
    SEED_META_BUNDLE.champions.length >= 170,
    `离线内置英雄库应包含全量官方英雄 (>=170)，当前 ${SEED_META_BUNDLE.champions.length}`
  );
  // 校验所有内置英雄均无重复 ID / ddragonKey，且均具备非空分阶推荐海克斯、主力出装与锻体属性
  const seenHeroIds = new Set();
  const seenHeroKeys = new Set();
  for (const ch of SEED_META_BUNDLE.champions) {
    assert.equal(seenHeroIds.has(ch.id), false, `英雄 ID 不得重复: ${ch.id}`);
    assert.equal(seenHeroKeys.has(ch.ddragonKey.toLowerCase()), false, `ddragonKey 不得重复: ${ch.ddragonKey}`);
    seenHeroIds.add(ch.id);
    seenHeroKeys.add(ch.ddragonKey.toLowerCase());
    assert.ok(ch.builds.length >= 1, `英雄 ${ch.id} 必须内置至少 1 套海斗出装`);
    assert.ok(
      ch.recommendedAugments.prismatic.length > 0 &&
        ch.recommendedAugments.gold.length > 0 &&
        ch.recommendedAugments.silver.length > 0,
      `英雄 ${ch.id} 必须内置三品阶海克斯推荐`
    );
    for (const anv of ch.anvilPriorities) {
      assert.equal(
        /^[a-z_]+$/i.test(anv.label),
        false,
        `英雄 ${ch.id} 的锻体属性名称不得暴露英文原始键名: ${anv.label}`
      );
    }
  }
  // 校验新增纯海克斯大乱斗专属海克斯支持拼音首字母检索（如“回响施放” -> hxsf，“超负荷” -> cfh）
  assert.ok(
    searchAllAugs(SEED_META_BUNDLE.augments, 'hxsf').some((a) => a.name === '回响施放'),
    '纯海斗专属海克斯应支持中文拼音首字母检索（hxsf -> 回响施放）'
  );
  assert.ok(
    searchAllAugs(SEED_META_BUNDLE.augments, 'cfh').some((a) => a.name === '超负荷'),
    '纯海斗专属海克斯应支持中文拼音首字母检索（cfh -> 超负荷）'
  );
  assert.ok(
    searchAllChamps(SEED_META_BUNDLE.champions, 'ax').some((c) => c.id === 'ashe'),
    '全量官方英雄拼音首字母边界必须精准（ax -> 艾希 ashe）'
  );
  assert.ok(
    searchAllChamps(SEED_META_BUNDLE.champions, 'rm').some((c) => c.id === 'hecarim'),
    '全量官方英雄高频外号拼音首字母必须可搜（rm -> 人马 hecarim）'
  );
  for (const it of Object.values(SEED_META_BUNDLE.items)) {
    assert.equal(it.desc.includes('。；'), false, `装备 ${it.id} 描述不应含双重标点 。；`);
    assert.equal(/[之的]$/.test(it.shortTag), false, `装备 ${it.id} 简称不应以虚词截断结尾: ${it.shortTag}`);
    assert.ok(it.desc && it.desc.length >= 12, `装备 ${it.id} (${it.name}) 应具备完整白话机制说明`);
  }
  assert.equal(
    SEED_META_BUNDLE.items['3118'].desc.includes('搭档'),
    false,
    '残疫(3118)不得混入骑士之誓错位描述'
  );
  assert.equal(
    SEED_META_BUNDLE.items['3302'].desc.includes('击杀敌方小兵'),
    false,
    '界弓(3302)不得混入圣物之盾错位描述'
  );
  for (const aug of SEED_META_BUNDLE.augments) {
    assert.equal(aug.description.includes('。；'), false, `海克斯 ${aug.id} 描述不应含双重标点 。；`);
    assert.equal(aug.description.includes('动态数值'), false, `海克斯 ${aug.id} 描述不应残留生硬占位词`);
    assert.equal(aug.description.includes('一定数值'), false, `海克斯 ${aug.id} 描述不应残留一定数值占位词`);
    assert.ok(aug.tips && aug.tips.length >= 10, `海克斯 ${aug.id} (${aug.name}) 应具备事实机制短评`);
  }

  // 校验防张冠李戴变阵：拉克丝拿【尖端发明家】推卢登/中娅而不推心之钢；纯坦塞恩拿【尖端发明家】推心之钢/无终恨意而不推卢登
  const liveLuxApex = computeLiveCompanion(
    lux,
    ['apex_inventor'],
    [],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items
  );
  assert.equal(
    liveLuxApex.morphedBuild.coreItemIds.includes('3084'),
    false,
    '纯法师拿尖端发明家不得张冠李戴推荐心之钢'
  );
  assert.ok(
    liveLuxApex.morphedBuild.coreItemIds.includes('3157') ||
      liveLuxApex.morphedBuild.coreItemIds.includes('6655'),
    '纯法师拿尖端发明家应匹配推荐中娅沙漏或卢登'
  );
  const sionHero = SEED_META_BUNDLE.champions.find((c) => c.id === 'sion');
  const liveSionApex = computeLiveCompanion(
    sionHero,
    ['apex_inventor'],
    [],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items
  );
  assert.ok(
    liveSionApex.morphedBuild.coreItemIds.includes('3084'),
    '纯坦塞恩拿尖端发明家应匹配推荐心之钢'
  );
  assert.equal(
    liveSionApex.morphedBuild.coreItemIds.includes('6655'),
    false,
    '纯坦塞恩拿尖端发明家不得张冠李戴推荐卢登'
  );
  passed++;
  console.log('[PASS 22] 官网全量离线内置图鉴（全英雄可玩配置、全海克斯拼音检索与全大乱斗装备）单测通过');

  // 23. 第三方真实胜率/暗改解析与无统计英雄「暂无统计 / --」防误导校验
  const { parseMayhemMetaHtml, parseMerakiAramBalance } = await import(
    pathToFileURL(path.join(ROOT, 'scripts/sync_pipeline/fetch_external_stats.mjs')).href
  );
  const { normalizeChampion } = await import(
    pathToFileURL(path.join(ROOT, 'miniprogram/services/schemaMigration.ts')).href
  );

  const sampleHtml = `
    <tr><th>#</th><th>Champion</th></tr>
    <tr><td>1</td><td><a href="/champions/kayle">Kayle</a></td><td>S</td><td>57.81 %</td><td>7.54%</td></tr>
    <tr><td>173</td><td><a href="/champions/ksante">K&#x27;Sante</a></td><td>D</td><td>43.56 %</td><td>1.62%</td></tr>
  `;
  const parsedStats = parseMayhemMetaHtml(sampleHtml);
  assert.equal(parsedStats.kayle?.winRate, 57.81);
  assert.equal(parsedStats.kayle?.tier, 'T0');
  assert.equal(parsedStats.ksante?.winRate, 43.56);
  assert.equal(parsedStats.ksante?.tier, 'T3');

  const parsedBalance = parseMerakiAramBalance({
    Ziggs: {
      key: 'Ziggs',
      stats: {
        aramDamageDealt: { flat: 0.87 },
        aramDamageTaken: { flat: 1.2 },
        aramAbilityHaste: { flat: -20 },
      },
    },
  });
  assert.equal(parsedBalance.ziggs?.damageDealt, '-13%');
  assert.equal(parsedBalance.ziggs?.damageTaken, '+20%');
  assert.ok(parsedBalance.ziggs?.extra?.includes('技能急速 -20'));

  // 校验全量英雄库已接入真实胜率分布（既有 < 50% 也有 > 50%，杜绝全员 50.5% 假数据）与真实暗改
  const realRates = SEED_META_BUNDLE.champions
    .map((c) => c.winRate)
    .filter((w) => typeof w === 'number' && w > 0);
  assert.ok(realRates.length >= 165, `应有 >=165 位英雄具备真实胜率，当前 ${realRates.length}`);
  assert.ok(Math.min(...realRates) < 46, '真实胜率分布应包含低于 46% 的弱势英雄');
  assert.ok(Math.max(...realRates) > 55, '真实胜率分布应包含高于 55% 的强势英雄');
  assert.ok(
    realRates.filter((w) => w < 50).length >= 50,
    '真实胜率分布中低于 50% 的英雄数量应合理（>=50）'
  );
  const ziggsHero = SEED_META_BUNDLE.champions.find((c) => c.id === 'ziggs');
  assert.ok(ziggsHero && ziggsHero.aramBuff.damageDealt.startsWith('-'), '炸弹人应具备真实减伤暗改');
  assert.ok(ziggsHero && ziggsHero.aramBuff.damageTaken.startsWith('+'), '炸弹人应具备真实增承伤暗改');

  // 无统计数据的英雄必须保留 winRate: null，绝不伪造 50%
  const unmeasured = normalizeChampion({ id: 'new_hero_x', title: '测试新英雄' }, '16.24');
  assert.equal(unmeasured.winRate, null, '缺失胜率字段时不得伪造默认 50%');
  assert.equal(unmeasured.pickRate, null, '缺失出场率字段时不得伪造默认出场率');

  const assembledNoStats = assembleFullMetaBundle({
    seedBundle: { ...SEED_META_BUNDLE, champions: [] },
    ddragonChampions: [{ id: 'unknownhero', ddragonKey: 'UnknownHero', name: '未知', title: '未知', tags: ['Mage'] }],
    shortPatch: '16.24',
    generatedAt: '2026-12-25 22:55 UTC+8',
  });
  assert.equal(assembledNoStats.champions[0].winRate, null, '同步管线遇到无第三方统计的新英雄时 winRate 必须为 null');

  // 校验全量 173 英雄均已接入 MayhemMeta 单英雄专属高胜率出装与符文胜率，且详情页正确渲染 winRateText
  const heroesWithBuildWr = SEED_META_BUNDLE.champions.filter((c) =>
    c.builds.some((b) => typeof b.winRate === 'number' && b.winRate > 0)
  );
  const heroesWithAugWr = SEED_META_BUNDLE.champions.filter((c) =>
    [
      ...c.recommendedAugments.prismatic,
      ...c.recommendedAugments.gold,
      ...c.recommendedAugments.silver,
    ].some((r) => typeof r.winRate === 'number' && r.winRate > 0)
  );
  assert.ok(heroesWithBuildWr.length >= 170, `应有 >=170 位英雄具备真实出装胜率，当前 ${heroesWithBuildWr.length}`);
  assert.ok(heroesWithAugWr.length >= 170, `应有 >=170 位英雄具备真实符文胜率，当前 ${heroesWithAugWr.length}`);

  const kayleDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
  kayleDetail.onLoad({ id: 'kayle', mode: 'global' });
  assert.ok(kayleDetail.data.resolvedBuilds[0]?.winRateText?.endsWith('%'), '凯尔详情页出装卡片应展示真实胜率');
  assert.ok(
    kayleDetail.data.resolvedBuilds[0]?.coreItems.some((it) => it.id === '3115'),
    '凯尔主流出装应为 MayhemMeta 真实核心装纳什之牙(3115)，而非通用模板'
  );
  assert.ok(
    [...kayleDetail.data.prismaticRecs, ...kayleDetail.data.goldRecs].some((r) =>
      r.winRateText.endsWith('%')
    ),
    '凯尔详情页推荐海克斯应展示真实胜率'
  );
  assert.equal(kayleDetail.data.champion.funIndex, null, '未手工评级的英雄不得写死 4/5 爽感评分');
  assert.ok(
    kayleDetail.data.champion.anvilPriorities.length >= 3,
    '凯尔应基于真实核心出装属性倾向自动推导后期锻体优先级'
  );
  const kayleAnvilKeys = kayleDetail.data.champion.anvilPriorities.map((a) => a.statKey);
  assert.ok(
    kayleAnvilKeys.includes('ap') && kayleAnvilKeys.includes('attack_speed'),
    `凯尔（纳什+帽子+攻速鞋）应自动推导出法强与攻速锻体，当前: ${kayleAnvilKeys.join(',')}`
  );
  // 选择一个带暴击机制的海克斯后，实时锻体应自动标注/新增暴击联动属性并置顶
  const liveKayleCrit = computeLiveCompanion(
    kayleDetail.data.champion,
    ['jeweled_gauntlet'],
    [],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items
  );
  const critAnvil = liveKayleCrit.anvilPriorities.find((a) => a.statKey === 'crit');
  assert.ok(critAnvil && critAnvil.isDynamicBoost === true, '选中珠光护手后应自动在凯尔锻体列表中新增并标注暴击联动');
  assert.equal(kayleDetail.data.hasMatchups, true, '凯尔详情页应展示 MayhemMeta 真实对位克制与最佳队友');
  assert.ok(kayleDetail.data.bestMatchups.length > 0 && kayleDetail.data.worstMatchups.length > 0);

  // 校验全服海克斯胜率与官方操作难度已接入
  const augsWithRealWr = SEED_META_BUNDLE.augments.filter(
    (a) => typeof a.winRate === 'number' && a.winRate > 0
  );
  assert.ok(augsWithRealWr.length >= 80, `应有 >=80 张海克斯具备 MayhemMeta 全服真实胜率，当前 ${augsWithRealWr.length}`);
  const aphelios = SEED_META_BUNDLE.champions.find((c) => c.id === 'aphelios');
  assert.equal(aphelios?.difficulty, '较高', '厄斐琉斯应同步 Data Dragon 官方难度（较高）');

  // 校验纯海克斯大乱斗专属海克斯（回响施放、超负荷等）已收录并命中卡牌推荐
  const echoCast = SEED_META_BUNDLE.augments.find((a) => a.id === 'echo_cast');
  const overloaded = SEED_META_BUNDLE.augments.find((a) => a.id === 'overloaded');
  assert.ok(echoCast && echoCast.name === '回响施放' && !echoCast.description.includes('【】'));
  assert.ok(overloaded && overloaded.name === '超负荷' && !overloaded.description.includes('【】'));
  const tfHero = SEED_META_BUNDLE.champions.find((c) => c.id === 'twistedfate');
  assert.ok(
    tfHero?.recommendedAugments.prismatic.some((r) => r.augmentId === 'echo_cast'),
    '卡牌棱彩海克斯推荐应包含海斗专属高胜率符文「回响施放」'
  );

  // 校验寒冰射手 5 套同名「居家办公」黑科技：按不同核心海克斯独立建卡、首页去重单显、流派/详情页显式区分核心标签与实时专属变阵
  const asheCombos = SEED_META_BUNDLE.combos.filter(
    (c) => c.name === '居家办公' && c.championIds.includes('ashe')
  );
  assert.equal(asheCombos.length, 5, '艾希应完整收录 5 套同名不同核心海克斯的「居家办公」流派');
  assert.equal(new Set(asheCombos.map((c) => c.id)).size, 5, '5 套居家办公必须拥有各自独立的 comboId');
  assert.equal(
    new Set(asheCombos.map((c) => [...c.coreAugmentIds].sort().join('+'))).size,
    5,
    '5 套居家办公的核心海克斯组合必须两两不同'
  );
  const asheHomeRow = idxPerf.data.champions.find((c) => c.id === 'ashe');
  assert.equal(asheHomeRow?.comboLineText, '居家办公', '首页艾希卡片中间行应对同名多组合流派去重仅展示一次「居家办公」');

  const asheDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
  asheDetail.onLoad({ id: 'ashe' });
  assert.equal(asheDetail.data.viewMode, 'combos', '有专属黑科技套路的英雄默认进入「套路黑科技」分类');
  assert.equal(asheDetail.data.heroCombos.length, 5);
  assert.ok(
    asheDetail.data.heroCombos.every(
      (hc) => hc.coreDistinctionText.length > 0 && hc.coreItems.length >= 4 && hc.gameplay.length >= 2
    ),
    '艾希详情页「套路黑科技」分类下应展示核心海克斯区分标签、核心出装与注意事项'
  );
  asheDetail.onSwitchMode({ currentTarget: { dataset: { mode: 'global' } } });
  assert.equal(asheDetail.data.viewMode, 'global', '英雄详情页应支持从「套路黑科技」切换至「常规推荐」');

  const noComboDetail = mountPage('miniprogram/pages/champion-detail/index.ts');
  noComboDetail.onLoad({ id: 'braum', mode: 'combos' });
  assert.equal(noComboDetail.data.heroCombos.length, 0);
  assert.equal(
    noComboDetail.data.viewMode,
    'global',
    '无专属黑科技的英雄隐藏「套路黑科技」Tab，即使传入 mode=combos 也必须回退至「常规推荐」'
  );
  noComboDetail.onSwitchMode({ currentTarget: { dataset: { mode: 'combos' } } });
  assert.equal(noComboDetail.data.viewMode, 'global', '无黑科技英雄不可切换至已隐藏的 combos 模式');
  const combosCheck = mountPage('miniprogram/pages/combos/index.ts');
  combosCheck.onLoad();
  const wfhCards = combosCheck.data.combos.filter((c) => c.name === '居家办公');
  const uniqueNameCard = combosCheck.data.combos.find((c) => c.name === '万用瞄准镜洲际火炮流');
  assert.equal(wfhCards.length, 13, '严格符合「待在泉水不出门+全图/半全图远程技能攻击」定义的居家办公构筑应为 13 套');
  const aniviaCombo = SEED_META_BUNDLE.combos.find((c) => c.id === 'combo_anivia_aram_archmage_aram_purist_cas');
  assert.equal(aniviaCombo?.name, '邪修屯兵一波流', '艾尼维亚二塔卡兵构筑应独立命名为邪修屯兵一波流');
  assert.ok(wfhCards.every((c) => c.coreDistinctionText.length > 0), '同名流派卡片必须在标题旁展示核心海克斯区分标签');
  assert.equal(uniqueNameCard?.coreDistinctionText, '', '唯一名称的流派卡片不应冗余展示区分标签');

  // 实时对局：艾希拿单核【大法师】切纯法 CD 出装；拿【术师】优先追【鼓声暴起/嗡嗡怪兽】；凑齐【术师+嗡嗡怪兽】切攻速转急速出装
  const asheHero = SEED_META_BUNDLE.champions.find((c) => c.id === 'ashe');
  const liveAsheArchmage = computeLiveCompanion(
    asheHero,
    ['aram_archmage'],
    [],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items,
    SEED_META_BUNDLE.combos
  );
  assert.ok(
    liveAsheArchmage.morphedBuild.coreItemIds.includes('4005') &&
      liveAsheArchmage.morphedBuild.coreItemIds.includes('3118'),
    '艾希实时对局拿到大法师后应自动切换帝国指令+残疫法系大招构筑'
  );
  const liveAshePuristHalf = computeLiveCompanion(
    asheHero,
    ['aram_purist_caster'],
    [],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items,
    SEED_META_BUNDLE.combos
  );
  const nextChaseIds = liveAshePuristHalf.nextRecommendedAugments.map((x) => x.augmentId);
  assert.ok(
    nextChaseIds.includes('the_boom_and_the_bass') && nextChaseIds.includes('tickle_monster'),
    '艾希拿到纯粹主义者-术师后下一轮应自动置顶推荐鼓声暴起与嗡嗡怪兽'
  );
  const liveAsheTickle = computeLiveCompanion(
    asheHero,
    ['aram_purist_caster', 'tickle_monster'],
    [],
    SEED_META_BUNDLE.augments,
    SEED_META_BUNDLE.items,
    SEED_META_BUNDLE.combos
  );
  assert.ok(
    liveAsheTickle.morphedBuild.coreItemIds.includes('3073') &&
      liveAsheTickle.morphedBuild.coreItemIds.includes('2512'),
    '艾希凑齐术师+嗡嗡怪兽后应自动切换注力刚壁+猎魔人弩箭构筑'
  );

  // 校验 B 站批量多模态采集的 9 名新增黑科技英雄均已入库并激活「套路黑科技」Tab，而被过滤的常规教学英雄保持隐藏
  for (const hid of [
    'kaisa',
    'smolder',
    'blitzcrank',
    'lucian',
    'tahmkench',
    'twistedfate',
    'drmundo',
    'soraka',
    'skarner',
    'senna',
    'gangplank',
    'ezreal',
    'teemo',
    'jinx',
    'karthus',
    'draven',
    'anivia',
  ]) {
    const heroPage = mountPage('miniprogram/pages/champion-detail/index.ts');
    heroPage.onLoad({ id: hid });
    assert.ok(heroPage.data.heroCombos.length >= 1, `B站实测入库英雄 ${hid} 应拥有至少 1 套黑科技套路`);
    assert.equal(heroPage.data.viewMode, 'combos', `B站实测入库英雄 ${hid} 进入详情页应默认激活套路黑科技 Tab`);
  }
  for (const skippedHid of ['shaco', 'ahri', 'seraphine']) {
    const skippedPage = mountPage('miniprogram/pages/champion-detail/index.ts');
    skippedPage.onLoad({ id: skippedHid });
    assert.equal(skippedPage.data.heroCombos.length, 0, `无专属海克斯联动的常规攻略英雄 ${skippedHid} 不得硬凑套路`);
    assert.equal(skippedPage.data.viewMode, 'global');
  }

  passed++;
  console.log('[PASS 23] 第三方真实胜率/暗改抓取解析与无统计防误导展示单测通过');

  console.log(`\n🎉 全部 ${passed} 组自动化测试通过！`);
}

run().catch((err) => {
  console.error('测试失败:', err);
  process.exit(1);
});
