# AGENTS.md — LOL 海克斯大乱斗助手协作与自动化维护索引

本仓库为英雄联盟「海克斯大乱斗（ARAM Mayhem）」微信小程序（原生 TypeScript + 微信云开发 + GitHub Actions 定时同步）。

## 1. 核心目录职责

- `miniprogram/`：小程序前端代码（深蓝暗金 + 奥术青荧光设计体系，内置全量官网离线图鉴 `data/officialCatalog.ts` 与无损缓存迁移 `services/schemaMigration.ts`）。
- `cloudfunctions/`：微信云函数（`getMetaIndex`、`recognizeAugments`、`submitCombo`、`voteTarget`、`syncUserData`、`adminReview`）。
- `scripts/sync_pipeline/`：Riot Data Dragon + CommunityDragon 版本快照同步（`sync_meta.mjs`）、全量官网离线内置图鉴与云词库编译器（`build_offline_catalog.mjs`）、Patch Diff 审计与多源草稿采集脚本。
- `scripts/run_tests.mjs`：全仓静态扫描、交叉引用校验与页面状态机自动化单元测试（Node 24 原生执行）。

## 2. 黑科技流派与英雄攻略扩充（必读 Skill）

当用户要求**跨平台搜集海克斯大乱斗黑科技流派、录入链接/截图套路、扩充新英雄攻略、或做新补丁老套路体检**时，**必须先阅读并使用仓库级专用 Skill**：

- Skill 入口：[`.agents/skills/hextech-curator/SKILL.md`](./.agents/skills/hextech-curator/SKILL.md)
- 采前盘点脚本：`node .agents/skills/hextech-curator/scripts/inspect_repo_state.mjs`
- 版本筛查与三档置信度分流注入脚本：`node .agents/skills/hextech-curator/scripts/curate_data.mjs`
- 官网快照刷新离线全量内置图鉴与云函数词库：`node scripts/sync_pipeline/build_offline_catalog.mjs`

**严禁**跳过版本快照核验直接轻信网络抓取结果，也**严禁**手工只改单一数据表导致 `miniprogram/data/*.ts` 与 `cloudfunctions/adminReview/index.js` 词库不一致：
- `>= 80` 分且无风险项 → 自动进入正式流派库 `miniprogram/data/combos.ts`
- `55 ~ 79` 分或命中风险封顶 → 自动进入待审队列 `miniprogram/data/stagedSubmissions.ts`（由管理员在小程序「我的 → 维护者审核台」审阅）
- `< 55` 分或命中非大乱斗装备/机制硬冲突 → 直接淘汰

## 3. 代码变更验收门禁

任何前端、云函数、数据或脚本改动完成后，必须执行并通过全量自动化测试：

```bash
node scripts/run_tests.mjs
```
