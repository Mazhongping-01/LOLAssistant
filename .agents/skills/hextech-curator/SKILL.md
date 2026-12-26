---
name: hextech-curator
description: >-
  Search, verify, score confidence, and inject League of Legends Hextech ARAM (海克斯大乱斗 / ARAM Mayhem)
  black-tech combos, full champion guides, user links/screenshots, and patch rollover audits into the
  WeChat Mini Program. Use whenever the user asks to collect/scrape/add new black-tech combos (黑科技流派/邪修套路),
  ingest a video/post URL or match screenshot, expand uncurated champions into the tier list, or audit existing
  builds after a LOL patch update.
---

# Hextech ARAM Curator & Confidence-Gated Injector

Never trust scraped web posts blindly, and never hand-edit the 5 seed files without running the deterministic confidence & official-snapshot gate. Always execute the workflow below so every candidate is verified against the official Riot Data Dragon (`maps["12"]`) + CommunityDragon baseline and routed by objective confidence score.

## Operating Modes

1. **Web Patrol (`curate`)**: Search multiple platforms for current-patch black-tech combos, cross-verify mechanics, score confidence, and route across the 3 tiers.
2. **Fast Ingest (`fast-ingest`)**: Extract a combo from a user-provided URL, screenshot, or text snippet, verify against the official snapshot, and route by confidence.
3. **Hero Expansion (`expand-heroes`)**: Add full guides (tier, ARAM buff, prismatic/gold/silver recommended augments, builds, anvil priorities, tips, and exclusive combos) for uncurated champions.
4. **Patch Rollover Audit (`patch-audit`)**: Re-audit existing combos against the latest official snapshot diff (`current` / `needs_review` / `deprecated`).

---

## Step-by-Step Procedure

### Step 1: Run Pre-Collection Repo & Patch Inspection

Before searching the web or constructing any payload, run:

```bash
node .agents/skills/hextech-curator/scripts/inspect_repo_state.mjs --check-online
```

Read its output to note:
- **`effectiveOfficialPatch`** (e.g., `16.24`): the target patch baseline to filter web results against.
- **`existingCombos` fingerprints**: skip re-collecting identical combos unless adding a new corroborating source URL or newly tested champion.
- **`gaps`**: prioritize `zeroComboChampions`, `singleComboChampions`, and `uncuratedPopularHeroes` unless the user specified targets.

### Step 2: Collect & Cross-Verify Evidence (Zero-Trust Scraping Rules)

When gathering candidates via Bilibili batch patrol, `search_web`, or `browser`:
1. **Bilibili Batch Video Discovery & Multimodal Extraction (Recommended for Domestic Black-Tech Patrol)**:
   - Run the Bilibili PC-ARAM candidate scanner (auto-filters out Wild Rift `手游 / lolm`, TFT/Golden Spatula, 2v2v2v2 Arena, and outdated videos; skips heroes without high-relevance combo guides):
     ```bash
     node .agents/skills/hextech-curator/scripts/search_bilibili_candidates.mjs --limit 12 --days 60 --out /tmp/bili-candidates.json
     # Or target specific heroes:
     node .agents/skills/hextech-curator/scripts/search_bilibili_candidates.mjs --heroes brand,jhin,senna,smolder --days 60
     ```
   - Download selected high-value candidate videos as lightweight 360p MP4s into a scratch folder outside the workspace:
     ```bash
     node .agents/skills/hextech-curator/scripts/fetch_bilibili_video.mjs --bvid <BV_ID> --out <scratch_dir>/<BV_ID>.mp4
     ```
   - Inspect both **video frames (HUD item icons, augment cards, stat panels, skill ranks)** and **spoken narration (combo precautions, skill-leveling rules, difficulty)** via `read_file` (`VideoOptions` with `frames` + `audio`), optionally fanning out parallel subagents for batch extraction. Always delete temporary `.mp4` files immediately after extraction.
   - When one hero archetype has multiple distinct core-augment combinations sharing the same umbrella name (e.g., `"居家办公"`), set `"distinctCoreVariant": true` so each distinct `coreAugments` combination gets its own card while identical core sets remain idempotent.
2. **Cover Complementary Sources**: Check Bilibili (`bilibili.com`), NGA (`nga.cn`), Reddit (`reddit.com/r/ARAM`), YouTube (`ARAM Mayhem`), and data sites rather than relying on a single short-video title.
3. **Filter Out Non-ARAM & Outdated Content**:
   - Reject **League of Legends: Wild Rift (英雄联盟手游 / lolm)** and **2v2v2v2 Arena (斗魂竞技场)** exclusive augments/items that do not exist on PC Howling Abyss.
   - Reject old-season posts referencing deleted items (e.g., Divine Sunderer `神圣分离者`, Demonic Embrace `恶魔之拥`, Goredrinker `渴血战斧`, Prowler's Claw `暗行者之爪`).
4. **Record Honest Evidence Metadata** (do NOT inflate fields to game the score):
   - Set `sourcePatch` ONLY to the patch actually stated or implied by the post's publish date; leave `""` if unknown.
   - Set `hasMatchProof: true` ONLY when the source shows actual match stats, win-rate data, or a concrete mechanical test.
   - Set `hasInferredCoreSlots: true` whenever the source only named 1–2 items/augments and you inferred the remaining core slots.
   - Never invent fake URLs: every web source (`bilibili`, `youtube`, `reddit`, `nga`, `data_site`) MUST carry the real `http(s)://` URL you visited or retrieved.

### Step 3: Author Candidate Payload JSON

Read [references/payload-schema.md](./references/payload-schema.md) for the exact JSON structure and valid enum keys. Write the candidate payload to a temporary JSON file (e.g., `scripts/sync_pipeline/output/candidate-payload.json`).

- You may write **Chinese names or aliases** directly for champions, augments, and items (e.g., `"塞恩"`, `"歌利亚巨人"`, `"朔极之矛"`). The engine automatically resolves official IDs and backfills missing official entries across `champions.ts`, `augments.ts`, `items.ts`, and `cloudfunctions/adminReview/index.js`.
- When introducing a champion not yet in `SEED_CHAMPIONS`, also provide its full guide entry in `payload.champions[]`.

### Step 4: Dry-Run Scorecard → Transactional Live Injection

1. **Dry-run first** to inspect the deterministic 5-dimension scorecard and any hard vetoes:
   ```bash
   node .agents/skills/hextech-curator/scripts/curate_data.mjs --input scripts/sync_pipeline/output/candidate-payload.json --dry-run
   ```
2. **Execute live injection** (automatically runs all automated tests in `scripts/run_tests.mjs` and rolls back all modified files on any failure):
   ```bash
   node .agents/skills/hextech-curator/scripts/curate_data.mjs --input scripts/sync_pipeline/output/candidate-payload.json
   ```
   - **High Confidence (`>= 80` pts & `0` risk flags)** → Auto-approved into `miniprogram/data/combos.ts` (`SEED_COMBOS`).
   - **Weighted Similarity Fusion (`50%` augments + `30%` items + `20%` hero/role)**:
     - `S >= 0.75` vs an official combo → Auto-merges into the existing card: shared major items stay in `coreItemIds` (single boot max), non-core item differences move into `situationalItemIds` with auto-generated replacement tips, and new sources are appended.
     - `0.50 <= S < 0.75` vs an official combo → Tagged as a near-variant (`similarTargetId`) and routed to **「我的 → 🛠️ 维护者审核台」**, unlocking the 3-button review UI (`驳回` / `并入原流派` / `独立上线`).
     - `S >= 0.75` vs a pending draft in `STAGED_SUBMISSIONS` → Verifies independent source anti-spoofing, fuses both drafts, clears resolved single-source/cross-patch flags, and **automatically promotes the fused combo into `combos.ts`** (removing the staged draft) once risks clear and score reaches `>= 80`!
     - Zero core-augment overlap or pure-AD vs pure-AP item conflict always blocks merging.
   - **Medium Confidence (`55 ~ 79` pts, or capped at `75` due to risk flags)** → Routed to `miniprogram/data/stagedSubmissions.ts` (`STAGED_SUBMISSIONS`), immediately visible in Mini Program **「我的 → 🛠️ 维护者审核台」**.
   - **Low Confidence (`< 55` pts or hard veto)** → Discarded; recorded only in `scripts/sync_pipeline/output/curation-audit-report.json`.

For **Mode 4 (Patch Rollover Audit & Full Official Offline Catalog Refresh)** after running `node scripts/sync_pipeline/sync_meta.mjs`, execute:
```bash
node scripts/sync_pipeline/build_offline_catalog.mjs
node .agents/skills/hextech-curator/scripts/curate_data.mjs --mode patch-audit
```

### Step 5: Report & Hold Local Workspace for DevTools Preview

- Output a concise summary table of all evaluated candidates: **套路名 | 置信度得分 | 分流结果（直通正式库 / 转审核台 / 淘汰） | 风险或淘汰原因 | 来源链接**.
- **Default stopping boundary**: Keep the verified changes in the local working tree so the user can preview auto-approved combos and review medium-confidence items in WeChat DevTools. Push to GitHub only when the user explicitly asks to commit/push.
