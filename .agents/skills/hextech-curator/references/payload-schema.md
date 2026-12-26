# `curate_data.mjs` Input Payload Schema & Enum Cheatsheet

## 1. Valid Enum Values

- **`styleTag`**: `'爆发'` | `'无限火力'` | `'特效机关枪'` | `'不死战神'` | `'整活黑科技'` | `'刺客秒杀'`
- **`difficulty` (Combo)**: `'简单'` | `'中等'` | `'高上限'`
- **`difficulty` (Champion)**: `'简单'` | `'中等'` | `'较高'`
- **`tier` (Champion)**: `'T0'` | `'T1'` | `'T2'` | `'T3'`
- **`roles` (`RoleType`)**: `'marksman'` | `'mage'` | `'fighter'` | `'assassin'` | `'tank'` | `'support'`
- **`counterEnemyComps` / `avoidEnemyComps` (`EnemyCompTag`)**:
  - `'tanks'` (多坦克前排)
  - `'fighters'` (多战士突进)
  - `'squishy'` (多脆皮/长手)
  - `'immobile'` (无位移笨重)
  - `'healing'` (强回复奶妈)
  - `'assassins'` (多刺客爆发)
- **`anvilPriorities[].statKey` (`AnvilStatKey`)**:
  `'ap'` | `'ad'` | `'haste'` | `'attack_speed'` | `'crit'` | `'penetration'` | `'health'` | `'resist'` | `'movespeed'` | `'omnivamp'` | `'heal_shield'`
- **`sources[].type` (`SourceType`)**:
  `'bilibili'` | `'xiaohongshu'` | `'youtube'` | `'reddit'` | `'nga'` | `'data_site'` | `'official_data'` | `'user_submit'` | `'curator'`
  *(Note: `'bilibili'`, `'xiaohongshu'`, `'youtube'`, `'reddit'`, `'nga'`, and `'data_site'` MUST include a valid `http(s)://` `refUrl` or they will be hard-vetoed.)*

---

## 2. Confidence Scoring Dimensions (`0 ~ 100`) & Risk Lock

1. **Hard Vetoes (`0` pts → Immediate Reject)**:
   - Missing name, `<1` valid champion, `<1` valid core augment, or `<2` valid core items.
   - Core item is NOT purchasable on Howling Abyss (`maps["12"] === true` in `prev-snapshot.json`).
   - Core augment does NOT exist in `SEED_AUGMENTS` or CommunityDragon's official augment pool.
   - Hard mechanic conflict (e.g., manaless hero with Tear/Muramana/Archangel's, or zero-AP physical build with pure AP-conversion augment).
   - Missing source or web source missing `http(s)://` `refUrl`.
2. **5 Dimensions**:
   - **Version Freshness (`0 ~ 30`)**: `sourcePatch === currentPatch` (`30`); adjacent patch with 0 changed core components (`20` + `跨版本未复核`); unknown patch (`12` + `跨版本未复核`); hits current patch adjustment (`10` + `命中当期改动`); `>= 2` patches old (`0` + `来源版本过旧`).
   - **Official Lexicon Match (`0 ~ 25`)**: All augments/items match official tiers & full items (`25`); unfinished component item or minor bonus mismatch (`14`); core tier mismatch or `outdatedDescriptionClaim: true` (`6` + `词条描述存在旧版偏差`).
   - **Cross-Source Evidence (`0 ~ 20`)**: `>= 2` distinct sources (`20`); `1` source with `hasMatchProof: true` or `data_site` (`12`); `1` brief oral post (`4` + `单一孤证`).
   - **Mechanical Synergy (`0 ~ 15`)**: `synergyLevel: 'closed_loop'` with detailed gameplay explanation (`15`); `'generic'` (`8`); `'weak'` (`0`).
   - **Tactical Completeness (`0 ~ 10`)**: Complete counter comps, avoid/counters, `>= 2` anvil priorities, `>= 2` gameplay lines, and `hasInferredCoreSlots: false` (`10`); otherwise (`4`, plus `含推导补全槽位` if slots were inferred).
3. **Risk Cap Lock**:
   - Any candidate with `>= 1` risk flag is **capped at `75` points maximum** and routed to `admin_review` (never auto-approved).
4. **Weighted Similarity & Dual-Orphan Promotion (`S = 0.50 * S_aug + 0.30 * S_item + 0.20 * S_hero`)**:
   - **Hard Meltdowns**: Zero core-augment overlap or pure-AD vs pure-AP item profile conflict forces `blocked = true` (never merged).
   - **`S >= 0.75` vs `SEED_COMBOS`**: Fuses shared major items into `coreItemIds` (at most 1 boot), moves non-core diff items into `situationalItemIds` with tactical replacement clauses, and merges compatible heroes & sources.
   - **`0.50 <= S < 0.75` vs `SEED_COMBOS`**: Routes to `STAGED_SUBMISSIONS` with `similarTargetId` / `similarTargetName` / `similarityScore` so the Admin Review Desk renders `[驳回] [并入原流派] [独立上线]`.
   - **`distinctCoreVariant: true` (Optional)**: Set on intentional multi-combination families that share the same umbrella `name` (e.g., `"居家办公"`) and are differentiated by distinct `coreAugments` sets. Candidates with distinct core-augment sets bypass cross-variant merging/downgrading while identical core-augment sets still deduplicate idempotently.
   - **`S >= 0.75` vs `STAGED_SUBMISSIONS`**: Fuses pending single-source drafts across independent URLs/platforms; once `>= 2` independent sources clear `单一孤证` and no hard content risk (`命中当期改动`) remains, auto-promotes directly to `SEED_COMBOS`!

---

## 3. Complete JSON Payload Example

```json
{
  "targetPatch": "16.24",
  "champions": [
    {
      "id": "sion",
      "tier": "T1",
      "winRate": 54.2,
      "pickRate": 8.4,
      "funIndex": 5,
      "difficulty": "简单",
      "roles": ["tank", "fighter"],
      "aramBuff": { "damageDealt": "-10%", "damageTaken": "+10%" },
      "oneLiner": "W 被动叠血配合心之钢与歌利亚，后期万血巨兽平推窄桥",
      "recommendedAugments": {
        "prismatic": [
          { "augmentId": "歌利亚巨人", "priority": "S+", "reason": "百分比放大被动与心之钢海量生命值" }
        ],
        "gold": [
          { "augmentId": "尖端发明家", "priority": "S+", "reason": "大幅加快心之钢与无终恨意触发冷却" }
        ],
        "silver": [
          { "augmentId": "坚定", "priority": "S", "reason": "Q 与 R 控制稳定叠加双抗" }
        ]
      },
      "anvilPriorities": [
        { "statKey": "resist", "label": "护甲/魔抗双抗", "tier": "T1", "reason": "本身血量极高，补双抗有效生命翻倍" },
        { "statKey": "health", "label": "最大生命值", "tier": "T1", "reason": "联动霸王血铠与日炎最大生命收益" }
      ],
      "tips": ["阵亡后被动拍人同样可以触发心之钢叠层与攻击特效"],
      "pitfalls": ["蓄力 Q 容易被敌方沉默或击退打断，尽量卡草丛视野蓄力"]
    }
  ],
  "combos": [
    {
      "name": "老司机万血血铠一拳流",
      "subtitle": "歌利亚巨人 + 尖端发明家 + 心之钢 + 霸王血铠，死后被动两拳拍碎后排",
      "styleTag": "不死战神",
      "difficulty": "简单",
      "funScore": 5,
      "winPower": 5,
      "champions": ["塞恩", "瑟提"],
      "coreAugments": ["歌利亚巨人", "尖端发明家"],
      "bonusAugments": ["星界躯体", "俯冲轰炸"],
      "coreItems": ["铁板靴", "心之钢", "霸王血铠", "无终恨意", "巨型九头蛇"],
      "situationalItems": ["振奋盔甲", "荆棘之甲"],
      "sourcePatch": "16.24",
      "hasMatchProof": true,
      "hasInferredCoreSlots": false,
      "outdatedDescriptionClaim": false,
      "hitPatchChange": false,
      "synergyLevel": "closed_loop",
      "allySynergy": ["我方有长手C位跟在身后输出"],
      "counterEnemyComps": ["squishy", "assassins", "fighters"],
      "avoidEnemyComps": ["tanks"],
      "anvilPriorities": [
        { "statKey": "health", "label": "最大生命值", "tier": "T1", "reason": "同步转化霸王血铠高额攻击力与巨九顺劈伤害" },
        { "statKey": "resist", "label": "护甲/魔抗双抗", "tier": "T1", "reason": "弥补歌利亚巨人站场抗伤需求" }
      ],
      "gameplay": [
        "核心机制：塞恩 W 被动无限涨血叠加【歌利亚巨人】与高频【心之钢】，轻松突破万血大关。",
        "补出【霸王血铠】与【巨型九头蛇】后获得数百点额外攻击力，哪怕被集火击杀，尸体会以超高移速两拳拍死脆皮。"
      ],
      "counters": "怕薇恩、大嘴及双面具炼狱导管火男按百分比融化，遇强打肉阵容第三件优先补振奋或反甲。",
      "sources": [
        {
          "type": "bilibili",
          "label": "B站 16.24 海斗万血塞恩实测",
          "refUrl": "https://www.bilibili.com/video/BV1example"
        },
        {
          "type": "reddit",
          "label": "r/ARAM Heartsteel Overlord Sion Discussion",
          "refUrl": "https://www.reddit.com/r/ARAM/comments/example"
        }
      ]
    }
  ]
}
```
