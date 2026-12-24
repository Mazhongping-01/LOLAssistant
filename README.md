# LOL 海克斯大乱斗助手（微信小程序）

基于 **微信原生小程序（TypeScript）+ 微信云开发 + GitHub Actions 自动化管线** 打造的《英雄联盟》海克斯大乱斗（海斗）极速实战与黑科技助手。

## 核心功能

1. **英雄榜 & 摇骰子 2~4 英雄对比 + 队友阵容体检**（`pages/index`）
   - 支持中文、称号、玩家黑话（如 `火男`、`VN`、`瞎子`）、拼音首字母极速搜索。
   - 选人阶段支持点选 2~4 个候选英雄横向对比版本梯度、胜率、大乱斗平衡系数与爽感上限，并可添加队友自动检测缺前排或纯 AP/AD 风险。
2. **英雄双模式：全局推荐 ⇄ 实时对局伴侣**（`pages/champion-detail`）
   - **全局推荐模式**：官方原画横幅、分阶海克斯推荐、主流与黑科技出装（含双方阵容适配与克制体系标注）、后期金钱溢出**锻体（Anvil）属性优先级**。
   - **实时对局模式**：点亮本局已拿的 1~4 个海克斯并快选敌方体系，实时重算下一轮海克斯、动态变阵出装与动态锻体优先级。
3. **3~4 选一决策 & 自定义取景混合拍照识别**（`pages/augments`）
   - 支持 3 选 1 / 4 选 1 动态切换、特殊模式加成词条高亮与刷新建议。
   - 内置自定义 `<camera>` 3~4 卡对齐虚线框 + 离屏 `1080px` Canvas 压缩，云端采用 **OCR + 海克斯词库核验为主，有效命中不足自动切换 Gemini 视觉模型**（顺带识别当前英雄自动绑定）。
4. **黑科技整活流派库 & 群众自净机制**（`pages/combos`、`pages/admin-review`）
   - 支持按敌方体系（多坦克 / 多脆皮 / 无位移 / 强回复 / 多刺客等）反向筛选克制套路。
   - 每条出装与套路均标注 **游戏版本号、严格东八区生成时间（UTC+8）、数据来源与版本新鲜度**。
   - 内置数据库事务赞/踩反馈：当 `点踩数 - 点赞数 > 50`（云端可热调整）时自动软移除并锁定，仅维护者可在「维护者审核台」手动恢复。
   - 内置玩家「一键投喂」入口，通过微信内容安全审核 + DeepSeek 结构化抽取草稿。
5. **我的收藏、跨设备同步与 Canvas 2D 天胡战报海报**（`pages/mine`、`pages/match-add`）
   - 一键导入实时对局英雄与海克斯，本地绘制含英雄头像与核心装备图标的暗金海克斯战报长图，支持保存相册与一键转发微信开黑群。

## 快速在微信开发者工具中预览

1. 用**微信开发者工具**直接导入本仓库根目录（无需 `npm install`，开箱即用）。
2. 默认自带完整本地海克斯数据与缓存模式，导入后即可体验全部 7 个页面与交互。
3. 如需开启微信云开发热更新、跨设备战绩同步、拍照 OCR + Gemini 识别、DeepSeek 投喂解析与维护者审核台：
   - 在 [project.config.json](./project.config.json) 填入你的正式 `appid`；
   - 在 [miniprogram/config/env.ts](./miniprogram/config/env.ts) 填入你的 `CLOUD_ENV_ID`；
   - 在云开发控制台创建集合：`meta_config`、`feedback_stats`、`user_votes`、`combo_submissions`、`approved_combos`、`user_favorites`、`match_records`；
   - 右键部署 `cloudfunctions/` 下的 6 个云函数（建议云函数运行时选 **Node.js 18+**，代码同时兼容 Node 16），并配置环境变量：
     - `recognizeAugments`：`GEMINI_API_KEY`
     - `submitCombo`：`DEEPSEEK_API_KEY`（本地调试若未开通内容安全可临时设 `ALLOW_DEV_SKIP_SECCHECK=true`，正式环境勿开启）
     - `adminReview`：`ADMIN_OPENIDS`（你的微信 OpenID，多个用英文逗号分隔）

## GitHub Actions 全自动数据同步与云存储推送

- 在 [scripts/sync_pipeline/creators.json](./scripts/sync_pipeline/creators.json) 中可填入重点追踪的 YouTube 频道 ID 与 B站 RSS 地址。
- 在 GitHub 仓库 `Settings -> Secrets and variables -> Actions` 中配置以下密钥后，每天北京时间 04:00 自动执行版本同步、存量套路失效审计、快照持久化与微信云存储推送：
  - `DEEPSEEK_API_KEY`（DeepSeek 结构化提取与版本变动影响评估）
  - `YOUTUBE_API_KEY`（YouTube Data API v3）
  - `SERPER_API_KEY`（定向检索 B站 / NGA 攻略）
  - `WX_APPID`、`WX_APPSECRET`、`WX_CLOUD_ENV`（可选，配置后自动上传最新数据包至微信云存储并热更新 `meta_config`）
