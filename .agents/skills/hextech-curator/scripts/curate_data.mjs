#!/usr/bin/env node
/**
 * 海克斯大乱斗黑科技与英雄攻略自动化筛查、三档分流与事务级代码注入脚本
 *
 * 用法：
 *   1) 预演打分（不改仓库文件）：
 *      node .agents/skills/hextech-curator/scripts/curate_data.mjs --input payload.json --dry-run
 *   2) 正式分流注入（高置信度 -> combos.ts；中等置信度 -> stagedSubmissions.ts 进审核台；低置信度 -> 淘汰；自动跑全量单测，失败自动回滚）：
 *      node .agents/skills/hextech-curator/scripts/curate_data.mjs --input payload.json
 *   3) 新补丁存量套路体检：
 *      node .agents/skills/hextech-curator/scripts/curate_data.mjs --mode patch-audit
 */
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { ROOT_DIR } from './inspect_repo_state.mjs';
import {
  DEFAULT_THRESHOLDS,
  buildCuratorContext,
  evaluateCandidateCombo,
  findBestSimilarityMatch,
  fuseAndReEvaluateStagedSubmission,
  mergeApprovedCombo,
  resolveAugmentRef,
  resolveChampionRef,
  resolveItemRef,
  synthesizeFullChampionCard,
} from './scoring_engine.mjs';

const requireCjs = createRequire(import.meta.url);

// 注入轻量 wx-server-sdk 桩以直接读取 cloudfunctions/adminReview/index.js 的 BASE_LEXICON
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'wx-server-sdk') {
    return {
      DYNAMIC_CURRENT_ENV: 'curator-cli',
      init() {},
      database() {
        return {};
      },
      getWXContext() {
        return {};
      },
    };
  }
  return origLoad.call(this, request, parent, isMain);
};

const PATHS = {
  envTs: path.join(ROOT_DIR, 'miniprogram/config/env.ts'),
  championsTs: path.join(ROOT_DIR, 'miniprogram/data/champions.ts'),
  augmentsTs: path.join(ROOT_DIR, 'miniprogram/data/augments.ts'),
  itemsTs: path.join(ROOT_DIR, 'miniprogram/data/items.ts'),
  combosTs: path.join(ROOT_DIR, 'miniprogram/data/combos.ts'),
  stagedTs: path.join(ROOT_DIR, 'miniprogram/data/stagedSubmissions.ts'),
  adminReviewJs: path.join(ROOT_DIR, 'cloudfunctions/adminReview/index.js'),
  snapshotJson: path.join(ROOT_DIR, 'scripts/sync_pipeline/state/prev-snapshot.json'),
  diffReportJson: path.join(ROOT_DIR, 'scripts/sync_pipeline/output/patch-diff-report.json'),
  auditReportOut: path.join(ROOT_DIR, 'scripts/sync_pipeline/output/curation-audit-report.json'),
  runTestsMjs: path.join(ROOT_DIR, 'scripts/run_tests.mjs'),
};

export function formatUtc8Now(ms = Date.now()) {
  const d = new Date(ms + 8 * 3600 * 1000);
  return `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;
}

function formatTsValue(val, indent = 0) {
  const pad = ' '.repeat(indent);
  const innerPad = ' '.repeat(indent + 2);

  if (val === null || val === undefined) return 'undefined';
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'string') {
    const escaped = val
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\r?\n/g, '\\n');
    return `'${escaped}'`;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    const allPrimitiveShort =
      val.every((x) => typeof x === 'string' || typeof x === 'number') &&
      val.map(String).join(', ').length <= 68;
    if (allPrimitiveShort) {
      return `[${val.map((x) => formatTsValue(x, 0)).join(', ')}]`;
    }
    const items = val.map((x) => `${innerPad}${formatTsValue(x, indent + 2)},`);
    return `[\n${items.join('\n')}\n${pad}]`;
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val).filter(([, v]) => v !== undefined);
    if (entries.length === 0) return '{}';
    const lines = entries.map(([k, v]) => {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `'${k}'`;
      return `${innerPad}${safeKey}: ${formatTsValue(v, indent + 2)},`;
    });
    return `{\n${lines.join('\n')}\n${pad}}`;
  }
  return String(val);
}

function insertBeforeClosingArray(fileContent, newObjects) {
  if (newObjects.length === 0) return fileContent;
  const idx = fileContent.lastIndexOf('];');
  if (idx === -1) {
    throw new Error('未找到数组结尾 `];` 标记');
  }
  const formatted = newObjects.map((obj) => `  ${formatTsValue(obj, 2)},`).join('\n');
  const before = fileContent.slice(0, idx).replace(/\s*$/, '');
  const after = fileContent.slice(idx);
  return `${before}\n${formatted}\n${after}`;
}

function insertBeforeClosingRecord(fileContent, keyedObjects) {
  const entries = Object.entries(keyedObjects);
  if (entries.length === 0) return fileContent;
  const idx = fileContent.lastIndexOf('};');
  if (idx === -1) {
    throw new Error('未找到字典结尾 `};` 标记');
  }
  const formatted = entries
    .map(([k, obj]) => `  '${k}': ${formatTsValue(obj, 2)},`)
    .join('\n');
  const before = fileContent.slice(0, idx).replace(/\s*$/, '');
  const after = fileContent.slice(idx);
  return `${before}\n${formatted}\n${after}`;
}

function renderCombosFile(combos) {
  return [
    "import type { ComboBuild } from '../types/index';",
    '',
    `export const SEED_COMBOS: ComboBuild[] = ${formatTsValue(combos, 0)};`,
    '',
  ].join('\n');
}

function renderStagedSubmissionsFile(stagedList) {
  return [
    "import type { ComboSubmission } from '../types/index';",
    '',
    '/**',
    ' * 由仓库级 hextech-curator Skill 自动筛选写入的中等置信度待审草稿队列。',
    ' * 本地与预览模式下会自动合并进「我的 → 维护者审核台」，点击通过后即时转正为完整黑科技流派。',
    ' */',
    `export const STAGED_SUBMISSIONS: ComboSubmission[] = ${formatTsValue(stagedList, 0)};`,
    '',
  ].join('\n');
}

function appendAdminLexiconEntries(jsContent, { champions = [], augments = [], items = [] }) {
  let next = jsContent;

  const insertIntoSection = (content, sectionName, entries) => {
    if (entries.length === 0) return content;
    const marker = `${sectionName}: [`;
    const startIdx = content.indexOf(marker);
    if (startIdx === -1) {
      throw new Error(`adminReview BASE_LEXICON 未找到分段 ${sectionName}`);
    }
    const closeIdx = content.indexOf('  ],', startIdx);
    if (closeIdx === -1) {
      throw new Error(`adminReview BASE_LEXICON 未找到分段结尾 ${sectionName}`);
    }
    const lines = entries
      .map(
        (e) =>
          `    { id: '${e.id}', keys: [${e.keys
            .map((k) => `'${String(k).replace(/'/g, "\\'")}'`)
            .join(', ')}] },`
      )
      .join('\n');
    return `${content.slice(0, closeIdx)}${lines}\n${content.slice(closeIdx)}`;
  };

  next = insertIntoSection(next, 'champions', champions);
  next = insertIntoSection(next, 'augments', augments);
  next = insertIntoSection(next, 'items', items);
  return next;
}

function updateEnvTimestamps(envContent, patchVersion, updatedAtCst) {
  let next = envContent.replace(
    /LOCAL_UPDATED_AT_CST:\s*'[^']*'/,
    `LOCAL_UPDATED_AT_CST: '${updatedAtCst}'`
  );
  if (patchVersion) {
    next = next.replace(
      /LOCAL_PATCH_VERSION:\s*'[^']*'/,
      `LOCAL_PATCH_VERSION: '${patchVersion}'`
    );
  }
  return next;
}

function hasIdenticalCoreAugments(comboA, comboB) {
  const a = Array.from(new Set(comboA?.coreAugmentIds || [])).sort();
  const b = Array.from(new Set(comboB?.coreAugmentIds || [])).sort();
  return a.length > 0 && a.length === b.length && a.every((id, idx) => id === b[idx]);
}

function sharesAnyChampion(comboA, comboB) {
  const a = new Set(comboA?.championIds || []);
  return (comboB?.championIds || []).some((id) => a.has(id));
}

function buildSubmissionId(combo, patch) {
  const rawKey = `${patch}::${combo.id}::${combo.provenance?.sources?.[0]?.refUrl || combo.name}`;
  const hash = crypto.createHash('sha1').update(rawKey).digest('hex').slice(0, 12);
  return `curated_${patch.replace(/[^a-zA-Z0-9]/g, '_')}_${hash}`;
}

/**
 * 批量评估候选数据并生成三档分流结果（纯内存计算，可供单测或 --dry-run 直接调用）
 */
export function processCurationPayload({
  payload,
  seedBundle,
  stagedSubmissions = [],
  adminLexicon,
  snapshot,
  diffReport = null,
  thresholds = DEFAULT_THRESHOLDS,
  nowCst = formatUtc8Now(),
}) {
  const currentPatch =
    payload?.targetPatch || snapshot?.patchVersion || seedBundle.patchVersion || '16.24';
  const ctx = buildCuratorContext({
    seedBundle,
    snapshot,
    diffReport,
    currentPatch,
  });

  const explicitHeroGuides = new Map();
  for (const h of payload?.champions || []) {
    const resolved = resolveChampionRef(h.id || h.title || h.name, ctx);
    if (resolved.found) {
      explicitHeroGuides.set(resolved.id, { guide: h, resolved });
    }
  }

  const nextCombos = structuredClone(seedBundle.combos || []);
  const nextStaged = structuredClone(stagedSubmissions || []);

  const newItemsToBackfill = {};
  const newAugmentsToBackfill = new Map();
  const newChampionsToBackfill = new Map();

  const lexChampIds = new Set((adminLexicon?.champions || []).map((x) => x.id));
  const lexAugIds = new Set((adminLexicon?.augments || []).map((x) => x.id));
  const lexItemIds = new Set((adminLexicon?.items || []).map((x) => x.id));
  const newLexiconEntries = { champions: [], augments: [], items: [] };

  const registerNeededEntities = (resolvedEntities, forCombo) => {
    for (const it of [
      ...(resolvedEntities.coreItems || []),
      ...(resolvedEntities.situationalItems || []),
    ]) {
      if (!it.inSeed && !newItemsToBackfill[it.id]) {
        newItemsToBackfill[it.id] = it.item;
      }
      if (!lexItemIds.has(it.id)) {
        lexItemIds.add(it.id);
        newLexiconEntries.items.push({
          id: it.id,
          keys: Array.from(new Set([it.item.name, it.item.shortTag].filter(Boolean))),
        });
      }
    }

    for (const aug of [...resolvedEntities.coreAugments, ...resolvedEntities.bonusAugments]) {
      if (!aug.inSeed && !newAugmentsToBackfill.has(aug.id)) {
        newAugmentsToBackfill.set(aug.id, aug.augment);
      }
      if (!lexAugIds.has(aug.id)) {
        lexAugIds.add(aug.id);
        newLexiconEntries.augments.push({
          id: aug.id,
          keys: Array.from(new Set([aug.name, ...(aug.augment.aliases || [])].filter(Boolean))),
        });
      }
    }

    for (const ch of resolvedEntities.champions) {
      if (!ch.inSeed && !newChampionsToBackfill.has(ch.id)) {
        const explicit = explicitHeroGuides.get(ch.id)?.guide || null;
        const fullCard = synthesizeFullChampionCard({
          directoryEntry: ch.directoryEntry,
          explicitGuide: explicit,
          combo: forCombo,
          ctx,
          nowCst,
        });
        newChampionsToBackfill.set(ch.id, fullCard);
      } else if (!ch.inSeed && newChampionsToBackfill.has(ch.id) && forCombo) {
        const card = newChampionsToBackfill.get(ch.id);
        if (!card.comboIds.includes(forCombo.id)) {
          card.comboIds.push(forCombo.id);
        }
      }
      if (!lexChampIds.has(ch.id)) {
        lexChampIds.add(ch.id);
        const title = ch.champion?.title || ch.directoryEntry?.title;
        const name = ch.champion?.name || ch.directoryEntry?.name;
        const aliases = ch.champion?.aliases || ch.directoryEntry?.aliases || [];
        newLexiconEntries.champions.push({
          id: ch.id,
          keys: Array.from(new Set([title, name, ...aliases].filter(Boolean))),
        });
      }
    }
  };

  const ensureComboEntitiesRegistered = (combo, attachCombo = null) => {
    if (!combo) return;
    registerNeededEntities(
      {
        champions: (combo.championIds || [])
          .map((id) => resolveChampionRef(id, ctx))
          .filter((x) => x.found),
        coreAugments: (combo.coreAugmentIds || [])
          .map((id) => resolveAugmentRef(id, ctx))
          .filter((x) => x.found),
        bonusAugments: (combo.bonusAugmentIds || [])
          .map((id) => resolveAugmentRef(id, ctx))
          .filter((x) => x.found),
        coreItems: (combo.coreItemIds || [])
          .map((id) => resolveItemRef(id, ctx))
          .filter((x) => x.found),
        situationalItems: (combo.situationalItemIds || [])
          .map((id) => resolveItemRef(id, ctx))
          .filter((x) => x.found),
      },
      attachCombo
    );
  };

  // 支持独立定点扩充新英雄或将官网基线英雄升级为手工精修卡（即使本次没有附带新流派）
  for (const [heroId, { guide, resolved }] of explicitHeroGuides.entries()) {
    const isAutoOfficialBaseline = Boolean(
      resolved.champion?.builds?.[0]?.id?.endsWith('_official')
    );
    if ((!resolved.inSeed || isAutoOfficialBaseline) && !newChampionsToBackfill.has(heroId)) {
      // 校验显式传入的出装装备均为大乱斗合法装备
      let heroValid = true;
      for (const b of guide.builds || []) {
        if (b.bootsId) {
          const rBoot = resolveItemRef(b.bootsId, ctx);
          if (!rBoot.found) {
            heroValid = false;
          } else {
            b.bootsId = rBoot.id;
            if (!rBoot.inSeed && !newItemsToBackfill[rBoot.id]) {
              newItemsToBackfill[rBoot.id] = rBoot.item;
            }
            if (!lexItemIds.has(rBoot.id)) {
              lexItemIds.add(rBoot.id);
              newLexiconEntries.items.push({
                id: rBoot.id,
                keys: Array.from(new Set([rBoot.item.name, rBoot.item.shortTag].filter(Boolean))),
              });
            }
          }
        }
        for (const listKey of ['coreItemIds', 'situationalItemIds']) {
          const rawList = Array.isArray(b[listKey]) ? b[listKey] : [];
          const normalizedIds = [];
          for (const iid of rawList) {
            const rIt = resolveItemRef(iid, ctx);
            if (!rIt.found) {
              heroValid = false;
            } else {
              normalizedIds.push(rIt.id);
              if (!rIt.inSeed && !newItemsToBackfill[rIt.id]) {
                newItemsToBackfill[rIt.id] = rIt.item;
              }
              if (!lexItemIds.has(rIt.id)) {
                lexItemIds.add(rIt.id);
                newLexiconEntries.items.push({
                  id: rIt.id,
                  keys: Array.from(new Set([rIt.item.name, rIt.item.shortTag].filter(Boolean))),
                });
              }
            }
          }
          b[listKey] = normalizedIds;
        }
      }
      for (const tier of ['prismatic', 'gold', 'silver']) {
        for (const rec of guide.recommendedAugments?.[tier] || []) {
          const rAug = resolveAugmentRef(rec.augmentId, ctx);
          if (!rAug.found) {
            heroValid = false;
          } else {
            rec.augmentId = rAug.id;
            if (!rAug.inSeed && !newAugmentsToBackfill.has(rAug.id)) {
              newAugmentsToBackfill.set(rAug.id, rAug.augment);
            }
            if (!lexAugIds.has(rAug.id)) {
              lexAugIds.add(rAug.id);
              newLexiconEntries.augments.push({
                id: rAug.id,
                keys: Array.from(new Set([rAug.name, ...(rAug.augment.aliases || [])].filter(Boolean))),
              });
            }
          }
        }
      }

      if (heroValid) {
        const card = synthesizeFullChampionCard({
          directoryEntry: resolved.directoryEntry || resolved.champion,
          explicitGuide: guide,
          combo: null,
          ctx,
          nowCst,
        });
        newChampionsToBackfill.set(heroId, card);
        if (!lexChampIds.has(heroId)) {
          lexChampIds.add(heroId);
          newLexiconEntries.champions.push({
            id: heroId,
            keys: Array.from(new Set([card.title, card.name, ...(card.aliases || [])].filter(Boolean))),
          });
        }
      }
    }
  }

  const mergeSimThreshold =
    thresholds.similarityMergeThreshold ?? DEFAULT_THRESHOLDS.similarityMergeThreshold;
  const variantSimThreshold =
    thresholds.similarityVariantThreshold ?? DEFAULT_THRESHOLDS.similarityVariantThreshold;
  const riskCapScore = thresholds.riskCapScore ?? DEFAULT_THRESHOLDS.riskCapScore;

  const scorecard = [];
  const autoApproved = [];
  const mergedExisting = [];
  const promotedFromStaged = [];
  const routedToReview = [];
  const rejected = [];
  let stagedMutated = false;

  for (const cand of payload?.combos || []) {
    const evalRes = evaluateCandidateCombo(cand, ctx, thresholds, nowCst);

    // 1. 低置信度或硬否决条目直接淘汰，绝不参与正式库或待审池合并
    if (evalRes.action === 'reject') {
      scorecard.push({
        name: cand.name || '未命名草稿',
        finalScore: evalRes.finalScore,
        rawScore: evalRes.rawScore,
        tier: 'low',
        action: 'reject',
        hardVeto: evalRes.hardVeto,
        vetoReason: evalRes.vetoReason,
        riskFlags: evalRes.riskFlags,
        scoreBreakdownText: evalRes.scoreBreakdownText || '',
        breakdown: evalRes.breakdown,
        sourceUrl: cand.sources?.[0]?.refUrl || cand.provenance?.sources?.[0]?.refUrl || '',
      });
      rejected.push({
        name: cand.name || '未命名草稿',
        score: evalRes.finalScore,
        reason: evalRes.hardVeto
          ? evalRes.vetoReason
          : `置信度得分 ${evalRes.finalScore} 低于审核线 ${
              thresholds.reviewThreshold ?? DEFAULT_THRESHOLDS.reviewThreshold
            }（${evalRes.riskFlags.join('、') || '证据不足'}）`,
      });
      continue;
    }

    // 2. 先与正式流派库计算三维加权相似度 (符文 50% + 装备 30% + 英雄定位 20%)
    //    若候选显式声明 distinctCoreVariant: true（同名套路按不同核心海克斯组合独立建卡），
    //    仅与核心海克斯集合完全一致的既有条目做幂等合并，不与不同核心组合触发近似变体拦截。
    const isDistinctCoreVariant = cand.distinctCoreVariant === true;
    const officialMatchPool = isDistinctCoreVariant
      ? nextCombos.map((c) =>
          hasIdenticalCoreAugments(c, evalRes.combo) && sharesAnyChampion(c, evalRes.combo)
            ? c
            : null
        )
      : nextCombos;
    const bestOfficial = findBestSimilarityMatch(officialMatchPool, evalRes.combo, ctx);
    const hasHardContentRisk =
      evalRes.riskFlags.includes('命中当期改动') ||
      evalRes.riskFlags.includes('词条描述存在旧版偏差');

    // 2a) S >= 0.75 且无词条失真风险 -> 直接与正式库原卡无损融合（非核心差异装自动转入 situationalItemIds）
    if (bestOfficial && bestOfficial.totalScore >= mergeSimThreshold && !hasHardContentRisk) {
      registerNeededEntities(evalRes.resolvedEntities, bestOfficial.existing);
      nextCombos[bestOfficial.index] = mergeApprovedCombo(
        bestOfficial.existing,
        evalRes.combo,
        currentPatch,
        nowCst,
        ctx,
        { incomingIsCurrentPatch: evalRes.isCurrentPatchSource }
      );
      mergedExisting.push(nextCombos[bestOfficial.index]);
      scorecard.push({
        name: cand.name || evalRes.combo.name,
        finalScore: evalRes.finalScore,
        rawScore: evalRes.rawScore,
        tier: 'high',
        action: 'merged_into_official',
        similarityScore: Math.round(bestOfficial.totalScore * 100),
        similarTargetId: bestOfficial.existing.id,
        similarTargetName: bestOfficial.existing.name,
        hardVeto: false,
        vetoReason: '',
        riskFlags: evalRes.riskFlags,
        scoreBreakdownText: `与正式流派【${bestOfficial.existing.name}】相似度 ${Math.round(
          bestOfficial.totalScore * 100
        )}%，已自动吸收局势备选装与新信源`,
        breakdown: evalRes.breakdown,
        sourceUrl: cand.sources?.[0]?.refUrl || cand.provenance?.sources?.[0]?.refUrl || '',
      });
      continue;
    }

    // 2b) 0.50 <= S < 0.75 -> 近似变体灰区，附加相似目标信息送入维护者审核台（激活「并入原流派」第 3 按钮）
    let similarMeta = null;
    if (
      bestOfficial &&
      bestOfficial.totalScore >= variantSimThreshold &&
      bestOfficial.totalScore < mergeSimThreshold
    ) {
      const simPct = Math.round(bestOfficial.totalScore * 100);
      similarMeta = {
        similarTargetId: bestOfficial.existing.id,
        similarTargetName: bestOfficial.existing.name,
        similarityScore: simPct,
      };
      const variantFlag = `与现有【${bestOfficial.existing.name}】近似变体(${simPct}%)`;
      if (!evalRes.riskFlags.includes(variantFlag)) {
        evalRes.riskFlags.push(variantFlag);
      }
      evalRes.finalScore = Math.min(evalRes.finalScore, riskCapScore);
      evalRes.tier = 'medium';
      evalRes.action = 'admin_review';
    }

    // 3. 检查待审池 STAGED_SUBMISSIONS 是否存在 S >= 0.75 的同构待审孤证可合流转正（优先于近似变体重复入池）
    {
      const pendingIndices = [];
      const pendingCombos = [];
      for (let idx = 0; idx < nextStaged.length; idx++) {
        const st = nextStaged[idx];
        if (st && st.status === 'pending_review' && st.extractedCombo) {
          if (
            isDistinctCoreVariant &&
            (!hasIdenticalCoreAugments(st.extractedCombo, evalRes.combo) ||
              !sharesAnyChampion(st.extractedCombo, evalRes.combo))
          ) {
            continue;
          }
          pendingIndices.push(idx);
          pendingCombos.push(st.extractedCombo);
        }
      }
      const bestPending = findBestSimilarityMatch(pendingCombos, evalRes.combo, ctx);
      if (bestPending && bestPending.totalScore >= mergeSimThreshold) {
        const realStagedIndex = pendingIndices[bestPending.index];
        const targetStaged = nextStaged[realStagedIndex];
        const fusedRes = fuseAndReEvaluateStagedSubmission({
          stagedSubmission: targetStaged,
          incomingEval: evalRes,
          ctx,
          thresholds,
          nowCst,
        });

        registerNeededEntities(evalRes.resolvedEntities, fusedRes.shouldPromote ? fusedRes.combo : null);
        ensureComboEntitiesRegistered(
          fusedRes.combo,
          fusedRes.shouldPromote ? fusedRes.combo : null
        );
        stagedMutated = true;

        if (fusedRes.shouldPromote) {
          nextStaged.splice(realStagedIndex, 1);
          nextCombos.push(fusedRes.combo);
          promotedFromStaged.push(fusedRes.combo);
          scorecard.push({
            name: fusedRes.combo.name,
            finalScore: fusedRes.finalScore,
            rawScore: fusedRes.rawScore,
            tier: 'high',
            action: 'promoted_from_staged',
            similarityScore: Math.round(bestPending.totalScore * 100),
            hardVeto: false,
            vetoReason: '',
            riskFlags: [],
            scoreBreakdownText: fusedRes.scoreBreakdownText,
            breakdown: evalRes.breakdown,
            sourceUrl: cand.sources?.[0]?.refUrl || '',
          });
        } else {
          const updatedSub = {
            ...targetStaged,
            sourceUrl: targetStaged.sourceUrl || evalRes.combo.provenance.sources[0]?.refUrl || '',
            createdAt: nowCst,
            confidenceScore: fusedRes.finalScore,
            confidenceTier: 'medium',
            riskFlags: fusedRes.riskFlags,
            scoreBreakdownText: fusedRes.scoreBreakdownText,
            extractedCombo: fusedRes.combo,
          };
          nextStaged[realStagedIndex] = updatedSub;
          routedToReview.push(updatedSub);
          scorecard.push({
            name: fusedRes.combo.name,
            finalScore: fusedRes.finalScore,
            rawScore: fusedRes.rawScore,
            tier: 'medium',
            action: 'staged_merged_pending',
            similarityScore: Math.round(bestPending.totalScore * 100),
            hardVeto: false,
            vetoReason: '',
            riskFlags: fusedRes.riskFlags,
            scoreBreakdownText: fusedRes.scoreBreakdownText,
            breakdown: evalRes.breakdown,
            sourceUrl: cand.sources?.[0]?.refUrl || '',
          });
        }
        continue;
      }
    }

    // 4. 常规独立新套路分流（高置信度直通 / 中置信度进待审队列）
    scorecard.push({
      name: cand.name || '未命名草稿',
      finalScore: evalRes.finalScore,
      rawScore: evalRes.rawScore,
      tier: evalRes.tier,
      action: evalRes.action,
      ...(similarMeta || {}),
      hardVeto: evalRes.hardVeto,
      vetoReason: evalRes.vetoReason,
      riskFlags: evalRes.riskFlags,
      scoreBreakdownText: evalRes.scoreBreakdownText || '',
      breakdown: evalRes.breakdown,
      sourceUrl: cand.sources?.[0]?.refUrl || cand.provenance?.sources?.[0]?.refUrl || '',
    });

    if (evalRes.action === 'auto_approve') {
      registerNeededEntities(evalRes.resolvedEntities, evalRes.combo);
      nextCombos.push(evalRes.combo);
      autoApproved.push(evalRes.combo);
    } else if (evalRes.action === 'admin_review') {
      registerNeededEntities(evalRes.resolvedEntities, null);
      const subId = buildSubmissionId(evalRes.combo, currentPatch);
      const champTitles = evalRes.resolvedEntities.champions
        .map((c) => c.champion?.title || c.directoryEntry?.title || c.id)
        .join(' / ');
      const augNames = evalRes.resolvedEntities.coreAugments.map((a) => a.name).join(' + ');
      const itemNames = evalRes.resolvedEntities.coreItems.map((i) => i.item.name).join(' → ');

      const submission = {
        id: subId,
        championHint: champTitles,
        rawText: `【${evalRes.combo.name}】${evalRes.combo.subtitle}\n核心海克斯：${augNames}\n核心出装：${itemNames}`,
        sourceUrl: evalRes.combo.provenance.sources[0]?.refUrl || '',
        status: 'pending_review',
        createdAt: nowCst,
        confidenceScore: evalRes.finalScore,
        confidenceTier: 'medium',
        riskFlags: evalRes.riskFlags,
        scoreBreakdownText: evalRes.scoreBreakdownText,
        ...(similarMeta || {}),
        extractedCombo: evalRes.combo,
      };

      const existIdx = nextStaged.findIndex((s) => s.id === subId);
      if (existIdx >= 0) {
        nextStaged[existIdx] = submission;
      } else {
        nextStaged.unshift(submission);
      }
      stagedMutated = true;
      routedToReview.push(submission);
    }
  }

  return {
    currentPatch,
    nowCst,
    scorecard,
    summary: {
      totalCandidates: (payload?.combos || []).length,
      autoApprovedCount: autoApproved.length,
      mergedExistingCount: mergedExisting.length,
      promotedFromStagedCount: promotedFromStaged.length,
      routedToReviewCount: routedToReview.length,
      rejectedCount: rejected.length,
      newChampionsAdded: newChampionsToBackfill.size,
      newAugmentsAdded: newAugmentsToBackfill.size,
      newItemsAdded: Object.keys(newItemsToBackfill).length,
    },
    autoApproved,
    mergedExisting,
    promotedFromStaged,
    routedToReview,
    rejected,
    stagedMutated,
    nextCombos,
    nextStaged,
    backfill: {
      champions: Array.from(newChampionsToBackfill.values()),
      augments: Array.from(newAugmentsToBackfill.values()),
      items: newItemsToBackfill,
      lexicon: newLexiconEntries,
    },
  };
}

function printScorecardTable(result) {
  console.log(`\n=== 海克斯黑科技版本核验与三档置信度分流报告 (基准补丁 v${result.currentPatch}) ===`);
  for (const row of result.scorecard) {
    const badge =
      row.action === 'auto_approve'
        ? '🟢 [高置信度·直接通过]'
        : row.action === 'merged_into_official'
        ? '🔵 [同流派·融合备选装]'
        : row.action === 'promoted_from_staged'
        ? '🚀 [双源合流·待审转正]'
        : row.action === 'admin_review' || row.action === 'staged_merged_pending'
        ? '🟡 [中置信度·转审核台]'
        : '🔴 [低置信度·直接淘汰]';
    console.log(`${badge} ${row.name} — ${row.finalScore} 分`);
    if (row.hardVeto) {
      console.log(`   └─ 一票否决: ${row.vetoReason}`);
    } else {
      console.log(`   └─ 评分明细: ${row.scoreBreakdownText}`);
      if (row.riskFlags.length > 0) {
        console.log(`   └─ 风险标记: ${row.riskFlags.join(' | ')}`);
      }
    }
    if (row.sourceUrl) {
      console.log(`   └─ 原始出处: ${row.sourceUrl}`);
    }
  }
  const s = result.summary;
  console.log(
    `\n统计汇总: 共筛查 ${s.totalCandidates} 条 | 直通新增 ${s.autoApprovedCount} 条 | 正式库融合 ${s.mergedExistingCount} 条 | 待审合流转正 ${s.promotedFromStagedCount} 条 | 送管理员审核 ${s.routedToReviewCount} 条 | 淘汰 ${s.rejectedCount} 条`
  );
  if (s.newChampionsAdded || s.newAugmentsAdded || s.newItemsAdded) {
    console.log(
      `词库自动补全: 新英雄 +${s.newChampionsAdded} | 新官方海克斯 +${s.newAugmentsAdded} | 新大乱斗装备 +${s.newItemsAdded}`
    );
  }
}

async function runPatchAuditMode({ dryRun = false }) {
  const { SEED_META_BUNDLE } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/meta.ts')).href
  );
  const { auditExistingCombos } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'scripts/sync_pipeline/sync_meta.mjs')).href
  );
  const snapshot = fs.existsSync(PATHS.snapshotJson)
    ? JSON.parse(fs.readFileSync(PATHS.snapshotJson, 'utf8'))
    : null;
  const diffWrapped = fs.existsSync(PATHS.diffReportJson)
    ? JSON.parse(fs.readFileSync(PATHS.diffReportJson, 'utf8'))
    : { diffReport: { removedItems: [], removedAugments: [], changedAugments: [] } };

  const targetPatch = snapshot?.patchVersion || SEED_META_BUNDLE.patchVersion;
  const nowCst = formatUtc8Now();
  const auditedCombos = await auditExistingCombos(
    SEED_META_BUNDLE.combos,
    diffWrapped.diffReport || {},
    targetPatch,
    nowCst
  );

  console.log(`=== 存量黑科技补丁体检完成 (v${targetPatch}) ===`);
  for (const cb of auditedCombos) {
    console.log(
      `  - [${cb.id}] ${cb.name} -> freshness: ${cb.provenance.freshness}${
        cb.provenance.patchImpactNote ? ` (${cb.provenance.patchImpactNote})` : ''
      }`
    );
  }

  if (!dryRun) {
    const backups = new Map([
      [PATHS.combosTs, fs.readFileSync(PATHS.combosTs)],
      [PATHS.envTs, fs.readFileSync(PATHS.envTs)],
    ]);
    try {
      fs.writeFileSync(PATHS.combosTs, renderCombosFile(auditedCombos), 'utf8');
      fs.writeFileSync(
        PATHS.envTs,
        updateEnvTimestamps(fs.readFileSync(PATHS.envTs, 'utf8'), targetPatch, nowCst),
        'utf8'
      );
      execFileSync(process.execPath, [PATHS.runTestsMjs], { cwd: ROOT_DIR, stdio: 'inherit' });
    } catch (err) {
      for (const [p, buf] of backups.entries()) fs.writeFileSync(p, buf);
      throw err;
    }
  }
}

async function cli() {
  const args = process.argv.slice(2);
  const getFlagVal = (flag, fallback) => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
  };

  const mode = getFlagVal('--mode', 'curate');
  const dryRun = args.includes('--dry-run');
  const approveThreshold = Number(
    getFlagVal('--approve-threshold', DEFAULT_THRESHOLDS.approveThreshold)
  );
  const reviewThreshold = Number(
    getFlagVal('--review-threshold', DEFAULT_THRESHOLDS.reviewThreshold)
  );

  if (mode === 'patch-audit') {
    await runPatchAuditMode({ dryRun });
    return;
  }

  const inputPath = getFlagVal('--input', '');
  if (!inputPath) {
    throw new Error('请通过 --input <payload.json> 指定待核验的候选数据 JSON 文件');
  }
  const resolvedInput = path.isAbsolute(inputPath)
    ? inputPath
    : path.resolve(process.cwd(), inputPath);
  const payload = JSON.parse(fs.readFileSync(resolvedInput, 'utf8'));

  const { SEED_META_BUNDLE } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/meta.ts')).href
  );
  const { STAGED_SUBMISSIONS } = await import(
    pathToFileURL(PATHS.stagedTs).href
  );
  const { BASE_LEXICON } = requireCjs(PATHS.adminReviewJs);

  const snapshot = fs.existsSync(PATHS.snapshotJson)
    ? JSON.parse(fs.readFileSync(PATHS.snapshotJson, 'utf8'))
    : null;
  const diffWrapped = fs.existsSync(PATHS.diffReportJson)
    ? JSON.parse(fs.readFileSync(PATHS.diffReportJson, 'utf8'))
    : null;

  const result = processCurationPayload({
    payload,
    seedBundle: SEED_META_BUNDLE,
    stagedSubmissions: STAGED_SUBMISSIONS,
    adminLexicon: BASE_LEXICON,
    snapshot,
    diffReport: diffWrapped?.diffReport || null,
    thresholds: {
      approveThreshold,
      reviewThreshold,
      riskCapScore: DEFAULT_THRESHOLDS.riskCapScore,
    },
  });

  printScorecardTable(result);

  fs.mkdirSync(path.dirname(PATHS.auditReportOut), { recursive: true });
  fs.writeFileSync(
    PATHS.auditReportOut,
    JSON.stringify(
      {
        generatedAt: result.nowCst,
        currentPatch: result.currentPatch,
        dryRun,
        summary: result.summary,
        scorecard: result.scorecard,
        rejected: result.rejected,
      },
      null,
      2
    ),
    'utf8'
  );
  console.log(`审计明细已保存至: ${path.relative(ROOT_DIR, PATHS.auditReportOut)}`);

  if (dryRun) {
    console.log('\n[--dry-run] 预演完成，未修改仓库代码文件。');
    return;
  }

  const hasRepoMutations =
    result.autoApproved.length > 0 ||
    result.mergedExisting.length > 0 ||
    result.promotedFromStaged.length > 0 ||
    result.stagedMutated ||
    result.routedToReview.length > 0 ||
    result.backfill.champions.length > 0 ||
    result.backfill.augments.length > 0 ||
    Object.keys(result.backfill.items).length > 0;

  if (!hasRepoMutations) {
    console.log('\n本次无满足高/中等置信度的入库条目，仓库文件保持不变。');
    return;
  }

  // 事务级写入 + 全量单测门禁 + 失败自动回滚
  const targetFiles = [
    PATHS.envTs,
    PATHS.championsTs,
    PATHS.augmentsTs,
    PATHS.itemsTs,
    PATHS.combosTs,
    PATHS.stagedTs,
    PATHS.adminReviewJs,
  ];
  const backups = new Map(targetFiles.map((f) => [f, fs.readFileSync(f)]));

  try {
    if (Object.keys(result.backfill.items).length > 0) {
      const nextItems = insertBeforeClosingRecord(
        fs.readFileSync(PATHS.itemsTs, 'utf8'),
        result.backfill.items
      );
      fs.writeFileSync(PATHS.itemsTs, nextItems, 'utf8');
    }

    if (result.backfill.augments.length > 0) {
      const nextAugs = insertBeforeClosingArray(
        fs.readFileSync(PATHS.augmentsTs, 'utf8'),
        result.backfill.augments
      );
      fs.writeFileSync(PATHS.augmentsTs, nextAugs, 'utf8');
    }

    if (result.backfill.champions.length > 0) {
      const nextChamps = insertBeforeClosingArray(
        fs.readFileSync(PATHS.championsTs, 'utf8'),
        result.backfill.champions
      );
      fs.writeFileSync(PATHS.championsTs, nextChamps, 'utf8');
    }

    const lex = result.backfill.lexicon;
    if (lex.champions.length > 0 || lex.augments.length > 0 || lex.items.length > 0) {
      const nextAdminJs = appendAdminLexiconEntries(
        fs.readFileSync(PATHS.adminReviewJs, 'utf8'),
        lex
      );
      fs.writeFileSync(PATHS.adminReviewJs, nextAdminJs, 'utf8');
    }

    if (
      result.autoApproved.length > 0 ||
      result.mergedExisting.length > 0 ||
      result.promotedFromStaged.length > 0
    ) {
      fs.writeFileSync(PATHS.combosTs, renderCombosFile(result.nextCombos), 'utf8');
    }

    if (result.stagedMutated || result.routedToReview.length > 0) {
      fs.writeFileSync(PATHS.stagedTs, renderStagedSubmissionsFile(result.nextStaged), 'utf8');
    }

    fs.writeFileSync(
      PATHS.envTs,
      updateEnvTimestamps(
        fs.readFileSync(PATHS.envTs, 'utf8'),
        result.currentPatch,
        result.nowCst
      ),
      'utf8'
    );

    console.log('\n正在执行全仓自动化测试门禁核验...');
    execFileSync(process.execPath, [PATHS.runTestsMjs], { cwd: ROOT_DIR, stdio: 'inherit' });
    console.log('✅ 数据注入与全量自动化测试校验通过！');
  } catch (err) {
    console.error('❌ 自动化测试校验未通过，正在回滚所有文件修改...');
    for (const [f, buf] of backups.entries()) {
      fs.writeFileSync(f, buf);
    }
    throw err;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  cli().catch((err) => {
    console.error('[curate_data] Error:', err.message || err);
    process.exit(1);
  });
}
