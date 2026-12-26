import type { Augment } from '../types/index';

/**
 * 全量 235 张纯海克斯大乱斗（ARAM Mayhem）实装海克斯符文库
 * 所有数值、短评、统计最佳英雄与防错位出装联动均严格基于实装机制与真实对局统计构建
 */
export const SEED_AUGMENTS: Augment[] = [
  {
    "id": "aram_windspeakers_blessing",
    "name": "风语者的祝福",
    "enName": "ARAM_WindspeakersBlessing",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "治疗与护盾同时为目标提供 30~60 护甲和魔抗（持续 3 秒）",
    "description": "你对自身或友军施加的治疗与护盾效果，还会为目标提供 30~60（随等级提升）额外护甲与魔法抗性，持续 3 秒。",
    "baseScore": 85,
    "tags": [
      "群体双抗",
      "奶盾质变",
      "软辅神牌"
    ],
    "aliases": [
      "风语者的祝福"
    ],
    "pinyin": "fyzdzf aram windspeakers blessing",
    "tips": "群体护盾或链式治疗可让全队常驻高额双抗，悠米、璐璐、娑娜与米利欧拿到后前排坦度质变。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "yuumi",
      "lulu",
      "soraka",
      "milio",
      "ivern"
    ],
    "synergyAugmentIds": [
      "brass_blast",
      "aram_purist_caster",
      "donation",
      "shrink_engine"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "3107",
        "3504"
      ],
      "note": "已选【风语者的祝福】：搭配【月石再生器 / 救赎】群体奶盾可一次性给多名队友挂上高额双抗",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "提升治疗护盾量的同时高频覆盖双抗增益"
        },
        {
          "statKey": "haste",
          "reason": "缩短护盾治疗空窗实现双抗常驻"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/windspeakersblessing_small.png"
  },
  {
    "id": "aram_draw_your_sword",
    "name": "亮出你的剑",
    "enName": "ARAM_DrawYourSword",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "远程变为 200 码近战，按舍弃射程获高额攻击/生命/攻速/吸血/移速",
    "description": "仅远程英雄可刷出（已出卢安娜的飓风时不再刷出）：攻击距离变为 200 码近战，获得 24% 额外攻击力、20% 攻速、24% 额外生命值、20% 移速与 20% 生命偷取，且原本射程越远上述加成最高翻倍。",
    "baseScore": 85,
    "tags": [
      "远转近战",
      "面板暴涨",
      "禁出飓风"
    ],
    "aliases": [
      "亮出你的剑"
    ],
    "pinyin": "lcndj aram draw your sword",
    "tips": "莎弥拉、格雷福斯、女警与伊泽瑞尔胜率极高；注意变近战后切勿购买远程专属的卢安娜的飓风，转半肉吸血站撸收益最高。",
    "bestRoles": [
      "assassin",
      "marksman",
      "mage"
    ],
    "bestChampionIds": [
      "samira",
      "graves",
      "caitlyn",
      "ezreal",
      "varus"
    ],
    "synergyAugmentIds": [
      "aram_spin_to_win",
      "aram_inferno_triggered",
      "aram_hellbent",
      "biggest_snowball_ever"
    ],
    "buildPatch": {
      "addItemIds": [
        "3072",
        "6333",
        "6673"
      ],
      "note": "已选【亮出你的剑】：已转为近战高面板形态（禁出飓风），优先补【饮血剑 / 死亡之舞 / 不朽盾弓】贴脸站撸锁血",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "吃满高达 24%~48% 的百分比额外攻击力乘区"
        },
        {
          "statKey": "health",
          "reason": "同步享受高额百分比额外生命值放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/drawyoursword_small.png"
  },
  {
    "id": "aram_spirit_bomb",
    "name": "灵魄炸弹",
    "enName": "ARAM_SpiritBomb",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "累计治疗与护盾攒满灵魄炸弹，全图投向最低血友军群体回血套盾",
    "description": "你对自身或友军的治疗与护盾会积攒【灵魄炸弹】；攒满阈值后自动全图投向生命值最低的友方英雄，落地对范围内友军回复 12%（受法强加成）已损失生命值并提供 15% 当前生命值护盾。",
    "baseScore": 85,
    "tags": [
      "全图急救",
      "群体抬血",
      "奶辅核心"
    ],
    "aliases": [
      "灵魄炸弹"
    ],
    "pinyin": "lpzd aram spirit bomb",
    "tips": "娑娜、艾翁、米利欧等高频群盾群奶英雄攒弹极快，团战无需瞄准即可自动全图奶救残血前排。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "sona",
      "ivern",
      "milio",
      "yuumi",
      "soraka"
    ],
    "synergyAugmentIds": [
      "aram_stats",
      "ultimate_awakening",
      "aram_stats_on_stats",
      "overloaded"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "6621",
        "3107"
      ],
      "note": "已选【灵魄炸弹】：治疗与护盾总量决定投弹频率，补【月石再生器 / 黎明核心 / 救赎】加速攒满炸弹",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "直接加快灵魄炸弹充能速度"
        },
        {
          "statKey": "ap",
          "reason": "提高灵魄炸弹落地百分比回血与护盾系数"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/spiritbomb_small.png"
  },
  {
    "id": "aram_quest_void_immolation",
    "name": "艾卡西亚的陷落",
    "enName": "ARAM_Quest_VoidImmolation",
    "tier": "prismatic",
    "category": "quest",
    "shortDesc": "获赠熔渣，凑齐日炎圣盾+璀璨回响自动合成为【虚空献祭】",
    "description": "即刻获赠【斑比的熔渣】并解除献祭装备唯一限制。任务：同时持有【日炎圣盾】与【璀璨回响】。奖励：将两件装备二合一升级为终极装备【虚空献祭】（注意获赠熔渣时会直接消耗背包内的红水晶或荧尘）。",
    "baseScore": 85,
    "tags": [
      "双日炎合成",
      "终极献祭",
      "省格神装"
    ],
    "aliases": [
      "艾卡西亚的陷落"
    ],
    "pinyin": "akxydxl aram quest void immolation",
    "tips": "拿牌前若背包有红水晶或荧尘会被熔渣直接升级吞掉；合成虚空献祭后腾出一个格子再补心之钢或狂徒坦度无解。",
    "bestRoles": [
      "tank",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "chogath",
      "alistar",
      "ornn",
      "malphite",
      "blitzcrank"
    ],
    "synergyAugmentIds": [
      "you_spin_me_right_round",
      "aram_quickstep",
      "soul_eater",
      "aram_scoped_weapons"
    ],
    "buildPatch": {
      "addItemIds": [
        "3068",
        "6664",
        "3084"
      ],
      "note": "已选【艾卡西亚的陷落】：优先直奔【日炎圣盾 + 璀璨回响】完成虚空献祭二合一，腾出装备格后再补高血量防装",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "献祭灼烧伤害随最大生命值持续增长"
        },
        {
          "statKey": "resist",
          "reason": "高双抗支撑贴脸长线灼烧"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/quest_voidimmolation_small.png"
  },
  {
    "id": "aram_backto_basics",
    "name": "回归基本功",
    "enName": "ARAM_BacktoBasics",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "封印终极技能，换取技能伤害+35%、70 技能急速与治疗护盾+35%",
    "description": "你的终极技能被永久封印无法施放；作为补偿，你的英雄技能伤害提升 35%，获得 70 技能急速，且所有治疗与护盾效果提升 35%。",
    "baseScore": 85,
    "tags": [
      "封印大招",
      "小技能核爆",
      "70急速"
    ],
    "aliases": [
      "回归基本功"
    ],
    "pinyin": "hgjbg aram backto basics",
    "tips": "普朗克、弗拉基米尔、塞拉斯、瑞兹等主要靠小技能打伤害与回血的英雄拿到就是质变；重度依赖大招开团的英雄慎选。",
    "bestRoles": [
      "fighter",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "gangplank",
      "vladimir",
      "sylas",
      "ryze",
      "nilah"
    ],
    "synergyAugmentIds": [
      "spell_volley",
      "mindto_matter",
      "hand_of_baron",
      "echo_cast"
    ],
    "buildPatch": {
      "addItemIds": [
        "3161",
        "3089",
        "3078"
      ],
      "note": "已选【回归基本功】：大招已封印，切勿购买公理圆弧/残疫等大招装，专注强化小技能爆发与续航大件",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "配合 35% 技能增伤打穿前排抗性"
        },
        {
          "statKey": "ap",
          "reason": "放大基础技能高额增伤与治疗护盾乘区"
        },
        {
          "statKey": "ad",
          "reason": "放大物理小技能 35% 增伤收益"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/backtobasics_small.png"
  },
  {
    "id": "aram_protein_shake",
    "name": "蛋白粉奶昔",
    "enName": "ARAM_ProteinShake",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "基础+25%治疗护盾强度，且每 100 额外双抗再转 35% 治疗护盾强度",
    "description": "获得 25% 基础治疗和护盾强度，且每拥有 100 额外护甲或 100 额外魔法抗性还会分别再提供 35% 治疗和护盾强度。",
    "baseScore": 85,
    "tags": [
      "双抗转奶盾",
      "硬辅神牌",
      "又肉又能奶"
    ],
    "aliases": [
      "蛋白粉奶昔"
    ],
    "pinyin": "dbfnx aram protein shake",
    "tips": "塔里克、慎、阿利斯塔、锤石等自带护盾或回血的前排神牌，纯堆高护甲魔抗就能堆出破百的治疗护盾强度。",
    "bestRoles": [
      "tank",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "taric",
      "shen",
      "senna",
      "bard",
      "alistar"
    ],
    "synergyAugmentIds": [
      "pin_cushion",
      "aram_leg_day",
      "sap_magic",
      "fortified"
    ],
    "buildPatch": {
      "addItemIds": [
        "6665",
        "3065",
        "3190",
        "2502"
      ],
      "note": "已选【蛋白粉奶昔】：额外护甲与魔抗高额转化为治疗护盾强度，优先出【千变者贾修 / 振奋盔甲 / 钢铁烈阳之匣】",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "每点额外护甲与魔抗都直接转化为治疗护盾强度"
        },
        {
          "statKey": "heal_shield",
          "reason": "叠加高额治疗护盾强度让自身与队友护盾回血暴涨"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/proteinshake_small.png"
  },
  {
    "id": "aram_circleof_death",
    "name": "死亡之环",
    "enName": "ARAM_CircleofDeath",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "你的治疗与生命回复会将 70% 数额转化为对最近敌方英雄的魔法伤害",
    "description": "你产生的所有治疗效果与生命回复效果，都会对 1000 码内最近的敌方英雄造成相当于治疗量 70% 的魔法伤害。",
    "baseScore": 85,
    "tags": [
      "回血变伤害",
      "70%转化率",
      "回血怪核武"
    ],
    "aliases": [
      "死亡之环"
    ],
    "pinyin": "swzh aram circleof death",
    "tips": "蒙多（开大即核爆）、扎克、雷克塞、阿利斯塔与弗拉基米尔的终极质变牌，无终恨意吸一口或吃口狂徒都在自动电人。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "drmundo",
      "zac",
      "reksai",
      "nunu",
      "alistar"
    ],
    "synergyAugmentIds": [
      "warding_weapon",
      "trusty_weapon",
      "its_go_time",
      "typhoon"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "2502",
        "6610"
      ],
      "note": "已选【死亡之环】：一切回血与生命回复按 70% 转魔法伤害，必补【振奋盔甲 + 无终恨意 / 焚天】边回血边电融周围敌人",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "放大治疗量的同时等比例放大死亡之环伤害"
        },
        {
          "statKey": "health",
          "reason": "抬高最大生命值百分比回血基数"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/circleofdeath_small.png"
  },
  {
    "id": "quest_ultra_hydra",
    "name": "终极九头蛇",
    "enName": "Quest_UltraHydra",
    "tier": "prismatic",
    "category": "quest",
    "shortDesc": "买九头蛇送提亚马特且多重顺劈叠加；凑齐三把九头蛇合成为终极九头蛇",
    "description": "解除九头蛇装备唯一限制（各把九头蛇被动顺劈与主动技能可同时独立触发！），且每合成一件传说九头蛇获赠一把提亚马特。任务：集齐【贪欲九头蛇 + 亵渎九头蛇 + 巨型九头蛇】合成为【终极九头蛇】（期间九头蛇不可出售）。",
    "baseScore": 85,
    "tags": [
      "三九头蛇合一",
      "多重顺劈叠加",
      "近战清屏"
    ],
    "aliases": [
      "终极九头蛇"
    ],
    "pinyin": "zjjts quest ultra hydra",
    "tips": "刀妹、雷恩加尔、魔腾、剑圣、剑姬神牌；过渡期多把九头蛇顺劈与主动能同时触发，合出终极九头蛇后还腾出两个装备格！",
    "bestRoles": [
      "assassin",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "irelia",
      "rengar",
      "nocturne",
      "masteryi",
      "fiora"
    ],
    "synergyAugmentIds": [
      "aram_earthwake",
      "glass_cannon",
      "overextender",
      "aram_pandoras_box"
    ],
    "buildPatch": {
      "addItemIds": [
        "3074",
        "6698",
        "3748"
      ],
      "note": "已选【终极九头蛇】：必须按顺序合成【贪欲九头蛇 + 亵渎九头蛇 + 巨型九头蛇】（每次合成白送提亚马特省 1200 金），三合一后再补防装",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "多重顺劈吃满高额攻击力加成"
        },
        {
          "statKey": "health",
          "reason": "放大巨型九头蛇与终极九头蛇生命顺劈伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/ultrahydra_small.png"
  },
  {
    "id": "aram_mad_scientist",
    "name": "科学狂人",
    "enName": "ARAM_MadScientist",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "每次重生随机变大（+30%适应之力/+20%生命）或变小（+70急速/+40%移速）",
    "description": "拿取时及每次重生时随机切换形态：变大形态获得 30% 适应之力与 20% 额外生命值；变小形态获得 70 技能急速与 40% 额外移动速度。",
    "baseScore": 85,
    "tags": [
      "重生双形态",
      "巨兽或飞毛腿",
      "全属性超模"
    ],
    "aliases": [
      "科学狂人"
    ],
    "pinyin": "kxkr aram mad scientist",
    "tips": "两种形态数值都极度超模：变大正面硬刚爆发猛，变小 70 急速+40% 移速风筝摸奖根本摸不到你。",
    "bestRoles": [
      "fighter",
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "nocturne",
      "veigar",
      "hecarim",
      "sett",
      "talon"
    ],
    "synergyAugmentIds": [
      "aram_earthwake",
      "overextender",
      "upgrade_ravenous",
      "aram_ok_boomerang"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/madscientist_small.png"
  },
  {
    "id": "aram_clown_college",
    "name": "小丑学院",
    "enName": "ARAM_ClownCollege",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "获萨科背刺与欺诈魔术隐身闪烁（下击暴痛），阵亡原地真伤爆炸并恐惧",
    "description": "获得萨科【背刺】被动，将一个召唤师技能替换为【欺诈魔术】（闪烁并隐身 3 秒，破隐一击附带高额物理伤害，背刺时提升至 155%），且阵亡时原地自爆造成 25% 最大生命真伤并恐惧周围敌人 1 秒。",
    "baseScore": 85,
    "tags": [
      "隐身切后排",
      "背刺高爆发",
      "阵亡真伤恐惧"
    ],
    "aliases": [
      "小丑学院"
    ],
    "pinyin": "xcxy aram clown college",
    "tips": "卡特琳娜、嘉文四世、雷恩加尔、莎弥拉、剑魔隐身绕后摸进C位脸上毫无预警，就算换掉也能炸残并恐惧敌方全队。",
    "bestRoles": [
      "assassin",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "katarina",
      "jarvaniv",
      "rengar",
      "samira",
      "aatrox"
    ],
    "synergyAugmentIds": [
      "overextender",
      "aram_draw_your_sword",
      "cant_touch_this",
      "dive_bomber"
    ],
    "buildPatch": {
      "addItemIds": [
        "6676",
        "6698",
        "3031"
      ],
      "note": "已选【小丑学院】：欺诈魔术绕后背刺吃高额额外 AD 加成，搭配高爆发/穿甲装备隐身切后排一刀秒脆皮",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "欺诈魔术背刺享有高达 232.5% 额外攻击力加成"
        },
        {
          "statKey": "penetration",
          "reason": "放大破隐背刺第一刀的秒杀线"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/clowncollege_small.png"
  },
  {
    "id": "aram_omni_soul",
    "name": "全能龙魂",
    "enName": "ARAM_OmniSoul",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "直接获得 3 个随机元素龙魂",
    "description": "立即随机获得 3 个不同的元素龙魂（涵盖炼狱爆发、海洋续航、山脉护盾、海克斯连锁减速、云端移速或炼金增伤减伤）。",
    "baseScore": 85,
    "tags": [
      "三龙魂加身",
      "攻防续航全能",
      "即战力极强"
    ],
    "aliases": [
      "全能龙魂"
    ],
    "pinyin": "qnlh aram omni soul",
    "tips": "拿完瞬间多出三条龙魂被动，既有爆发消耗又有脱战盾或打人回血回蓝，任何英雄前期拿到都能立刻打出线上压制。",
    "bestRoles": [
      "mage",
      "tank",
      "marksman"
    ],
    "bestChampionIds": [
      "kaisa",
      "nunu",
      "smolder",
      "ezreal",
      "maokai"
    ],
    "synergyAugmentIds": [
      "aram_stuck_in_here_with_me",
      "fish_bait",
      "aram_dont_blink",
      "trusty_weapon"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/omnisoul_small.png"
  },
  {
    "id": "aram_quest_wooglets_witchcap",
    "name": "沃格勒特的巫师帽",
    "enName": "ARAM_Quest_WoogletsWitchcap",
    "tier": "prismatic",
    "category": "quest",
    "shortDesc": "即刻获赠无用大棒；集齐大帽+中娅沙漏二合一升级为【沃格勒特的巫师帽】",
    "description": "即刻获赠一根【无用大棒（1200金）】。任务：同时持有【灭世者的死亡之帽】与【中娅沙漏】。奖励：将两件装备合成为【沃格勒特的巫师帽】（300法强、50护甲、20急速、总法强+50%，主动凝滞冷却缩至60秒）。",
    "baseScore": 85,
    "tags": [
      "白送无用大棒",
      "总法强+50%",
      "大帽金身二合一"
    ],
    "aliases": [
      "沃格勒特的巫师帽"
    ],
    "pinyin": "wgltdwsm aram quest wooglets witchcap",
    "tips": "开局白赚 1200 金大棒！合出巫师帽后一件顶两件（总法强+50% 加 60 秒短CD金身），还多腾出一个格子再补法穿棒或影焰，大后期法强轻松破千。",
    "bestRoles": [
      "assassin",
      "fighter",
      "mage"
    ],
    "bestChampionIds": [
      "ekko",
      "lissandra",
      "lillia",
      "vladimir",
      "locke"
    ],
    "synergyAugmentIds": [
      "aram_spin_to_win",
      "tickle_monster",
      "you_spin_me_right_round",
      "typhoon"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "3157"
      ],
      "note": "已选【沃格勒特的巫师帽】：利用赠送的无用大棒直奔【灭世者的死亡之帽 + 中娅沙漏】完成二合一，总法强直接提升 50%",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "所有法强锻体均享受巫师帽 +50% 总法强恐怖乘区"
        },
        {
          "statKey": "penetration",
          "reason": "破千法强搭配法穿一发秒人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/quest_woogletswitchcap_small.png"
  },
  {
    "id": "aram_tap_dancer",
    "name": "踢踏舞",
    "enName": "ARAM_TapDancer",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "每次普攻叠加10移速（无限叠层），并按总移动速度的10%获得额外攻速",
    "description": "普攻命中敌人叠加 10 额外移动速度（持续 5 秒，持续攻击无限叠加并刷新）；同时获得相当于你总移动速度 10% 的额外攻击速度。",
    "baseScore": 85,
    "tags": [
      "平A无限叠移速",
      "移速转高额攻速",
      "风筝走A天花板"
    ],
    "aliases": [
      "踢踏舞"
    ],
    "pinyin": "ttw aram tap dancer",
    "tips": "艾希、泽丽、韦鲁斯、金克丝一旦在团战里连续 A 起来，移速破六七百根本没人摸得到，还反哺 60%~80% 额外攻速，配【唯快不破】更是越跑伤害越高！",
    "bestRoles": [
      "marksman",
      "support"
    ],
    "bestChampionIds": [
      "ashe",
      "zeri",
      "varus",
      "yunara",
      "jinx"
    ],
    "synergyAugmentIds": [
      "ominous_pact",
      "aram_dawnbringers_resolve",
      "aram_im_the_juggernaut",
      "masterof_duality"
    ],
    "buildPatch": {
      "addItemIds": [
        "3085",
        "3046",
        "3153"
      ],
      "note": "已选【踢踏舞】：普攻命中无限叠移速并转攻速，配【卢安娜的飓风 / 幻影之舞】高频走 A 飙车风筝全场",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "起手攻速越快，叠满移速飞轮的速度越快"
        },
        {
          "statKey": "movespeed",
          "reason": "移速既提升拉扯空间又按 10% 直接转攻速"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/tapdancer_small.png"
  },
  {
    "id": "aram_im_the_juggernaut",
    "name": "泰坦的坚决",
    "enName": "ARAM_ImTheJuggernaut",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "每次造成或承受伤害叠层，每8层叠加适应之力、双抗、体型与8%韧性（无限叠）",
    "description": "每次造成或承受非持续性伤害获得 1 层主宰层数（持续 6 秒，无限叠加）；每满 8 层获得 15~45 攻击力或 25~75 法强、5~10 双抗、10% 体型与 8% 韧性。",
    "baseScore": 85,
    "tags": [
      "越打双攻双抗越高",
      "自带高额韧性",
      "混战肉搏战神"
    ],
    "aliases": [
      "泰坦的坚决"
    ],
    "pinyin": "ttdjj aram im the juggernaut",
    "tips": "赵信、厄加特（W 一秒射3发狂叠层！）、龙女、雷克塞冲进五人堆里既挨打又输出，几秒叠到二三十层直接加百来点攻击力、几十双抗与高额韧性！",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "xinzhao",
      "urgot",
      "zaahen",
      "shyvana",
      "reksai"
    ],
    "synergyAugmentIds": [
      "tickle_monster",
      "recoil",
      "aram_tap_dancer",
      "you_spin_me_right_round"
    ],
    "buildPatch": {
      "addItemIds": [
        "2502",
        "6333",
        "3053"
      ],
      "note": "已选【泰坦的坚决】：在人群里撑过前几秒即可叠起恐怖双攻双抗与韧性，优先出【无终恨意 / 死亡之舞 / 血手】拉长站场时间",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "配合战斗中暴涨的双抗与韧性站撸到底"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/iamthejuggernaut_small.png"
  },
  {
    "id": "aram_transmute_chaos",
    "name": "质变：混沌",
    "enName": "ARAM_TransmuteChaos",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "立即随机获得 2 个完全随机的强化符文",
    "description": "立即随机获得 2 个强化符文（排除当前本轮候选中的另外两张），用 1 个棱彩槽位搏双符文上限。",
    "baseScore": 85,
    "tags": [
      "一换二盲盒",
      "上限搏彩",
      "多词条联动"
    ],
    "aliases": [
      "质变：混沌"
    ],
    "pinyin": "zbhd aram transmute chaos",
    "tips": "当本轮另外两张棱彩都不契合当前英雄时，选质变：混沌一换二往往能开出双黄金或一棱彩一黄金的高上限组合。",
    "bestRoles": [
      "assassin",
      "fighter",
      "mage"
    ],
    "bestChampionIds": [
      "karma",
      "akshan",
      "braum",
      "katarina",
      "malphite"
    ],
    "synergyAugmentIds": [
      "aram_pandoras_box",
      "aram_earthwake",
      "aram_endless_hunt",
      "aram_inferno_triggered"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/transmutechaos_small.png"
  },
  {
    "id": "aram_empowered_by_the_faithful",
    "name": "信念者的强化",
    "enName": "ARAM_EmpoweredByTheFaithful",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "治疗/套盾赐福队友，队友伤敌叠满50层释放全屏冲击波并按奶盾强度斩杀残血",
    "description": "为友军治疗或套盾赋予 8 秒赐福，受赐福队友每次伤害敌方英雄为你叠 1 层虔诚；满 50 层释放超大范围魔法冲击波（享 750% 治疗护盾强度加成），并直接处决生命值低于你「25%×治疗护盾强度」百分比的敌方英雄！",
    "baseScore": 85,
    "tags": [
      "群体赐福叠层",
      "奶盾强度决定斩杀线",
      "软辅范围处决"
    ],
    "aliases": [
      "信念者的强化"
    ],
    "pinyin": "xnzdqh aram empowered by the faithful",
    "tips": "给高攻速射手或持续灼烧法师套盾叠 50 层极快；把治疗护盾强度堆到 60%~80%，冲击波自带 15%~20% 最大生命斩杀线，堪比群体远古龙斩杀！",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "lulu",
      "soraka",
      "yuumi",
      "karma",
      "lux"
    ],
    "synergyAugmentIds": [
      "its_killing_time",
      "aram_cruelty",
      "shrink_engine",
      "aram_ok_boomerang"
    ],
    "buildPatch": {
      "addItemIds": [
        "6621",
        "6617",
        "3504"
      ],
      "note": "已选【信念者的强化】：冲击波伤害（750%加成）与处决血线完全取决于【治疗和护盾强度】，全力堆【黎明核心 + 月石 + 香炉 / 救赎】",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "直接抬高冲击波伤害与最大生命百分比处决阈值"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/empoweredbythefaithful_small.png"
  },
  {
    "id": "upgrade_sword_of_blossom",
    "name": "升级：花晓之剑",
    "enName": "Upgrade_SwordOfBlossom",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "立即获得 100% 额外攻速，并使【花晓之剑】普攻治疗队友的效果提升 250%",
    "description": "直接获得 100% 额外攻击速度，并永久升级【花晓之剑】：使其每次普攻治疗附近最低血量友军的治疗量提升 250%（变为原来的 3.5 倍）！",
    "baseScore": 85,
    "tags": [
      "+100%巨额攻速",
      "花晓普攻奶翻3.5倍",
      "赛娜巴德走A神奶"
    ],
    "aliases": [
      "升级：花晓之剑"
    ],
    "pinyin": "sjhxzj upgrade sword of blossom",
    "tips": "赛娜、巴德、卡尔玛、烈娜塔、璐璐拿到直接化身移动泉水加特林：自带 +100% 攻速，买出 2350 金的花晓之剑后每 A 一下都能给残血队友奶一大口！",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "senna",
      "bard",
      "karma",
      "renata",
      "nami"
    ],
    "synergyAugmentIds": [
      "aram_shrink_ray",
      "aram_bread_and_butter",
      "deft",
      "firebrand"
    ],
    "buildPatch": {
      "addItemIds": [
        "124011",
        "3504",
        "6621"
      ],
      "note": "已选【升级：花晓之剑】：必须立刻购买【花晓之剑】（仅2350金），配合赠送的 100% 攻速与 3.5 倍普攻奶量边点人边奶满全队",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "花晓之剑每 1% 奶盾强度既转 1.2% 攻速又放大 3.5 倍普攻奶量"
        },
        {
          "statKey": "attack_speed",
          "reason": "更高攻击频率等于每秒更高频的自动治疗"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgrademikaelsblessing_small.png"
  },
  {
    "id": "missile_split",
    "name": "咒语裂变",
    "enName": "Missile_Split",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "指定弹道技能飞至最远距离或二段施放时，向两侧垂直分裂成两发弹体",
    "description": "升级你的一个弹道飞弹技能：飞至最大距离或主动二段施放时，向垂直两侧分裂出两发具有完整技能效果的飞弹（同一目标吃多段后续造成 30% 伤害）。",
    "baseScore": 85,
    "tags": [
      "弹道T字分裂",
      "主动二段拐弯命中",
      "豹女小法莫甘娜"
    ],
    "aliases": [
      "咒语裂变"
    ],
    "pinyin": "zylb missile split",
    "tips": "奈德丽 Q（标枪擦身而过按二段垂直分叉冷不防扎中后排！）、维迦 Q、莫甘娜 Q（一禁锢变两边同时摸奖！）、机器人 Q 窄桥覆盖面极广。",
    "bestRoles": [
      "assassin",
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "nidalee",
      "veigar",
      "morgana",
      "blitzcrank",
      "ashe"
    ],
    "synergyAugmentIds": [
      "aram_minionmancer",
      "aram_ok_boomerang",
      "aram_overflow",
      "masterof_duality"
    ],
    "buildPatch": {
      "addItemIds": [
        "4628",
        "6655"
      ],
      "note": "已选【咒语裂变】：远程弹道可主动二段分裂覆盖整条窄桥，搭配【视界专注 / 卢登的回声】超远摸奖命中率极高",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "高频发射分裂弹道封锁敌方走位"
        },
        {
          "statKey": "ap",
          "reason": "放大弹道直击与分裂命中爆发"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_prismatic.png"
  },
  {
    "id": "aram_hellbent",
    "name": "濒死悟道",
    "enName": "ARAM_Hellbent",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "交战叠满10层后致死伤害可原地无敌复活（回35%~75%血），并狂暴15秒加双攻移速吸血",
    "description": "普攻或技能命中敌方英雄叠层（上限 10 层）；满层状态下受到致命伤害时原地无敌凝滞 4 秒后以 35%~75% 最大生命值复活（90 秒冷却），并在随后 15 秒内获得至多 120 AD / 200 AP、20%~40% 冲锋移速与 15%~30% 全能吸血！",
    "baseScore": 85,
    "tags": [
      "自带复活甲",
      "复活后狂暴双攻吸血",
      "冲阵战士神牌"
    ],
    "aliases": [
      "濒死悟道"
    ],
    "pinyin": "bswd aram hellbent",
    "tips": "狼人、潘森、巨魔、卑尔维斯等冲阵战士先打满 10 层再吃第一波集火，复活站起来直接多 120 攻击力+30%全能吸血完成收割；注意复活内置冷却 90 秒。",
    "bestRoles": [
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "warwick",
      "pantheon",
      "trundle",
      "belveth",
      "yunara"
    ],
    "synergyAugmentIds": [
      "aram_purist_caster",
      "third_times_the_harm",
      "aram_draw_your_sword",
      "dual_wield"
    ],
    "buildPatch": {
      "addItemIds": [
        "6333",
        "3053"
      ],
      "note": "已选【濒死悟道】：交战叠满 10 层即享复活与 15 秒狂暴吸血，搭配【死亡之舞 / 血手】确保存活叠满 10 层并吃满复活后第二轮收割",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "更快在进场瞬间打满 10 层激活复活资格"
        },
        {
          "statKey": "omnivamp",
          "reason": "与复活后 15%~30% 狂暴全能吸血叠加站撸不死"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/hellbent_small.png"
  },
  {
    "id": "aram_endless_hunt",
    "name": "吃过路兵",
    "enName": "ARAM_EndlessHunt",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "标记附近敌军破绽，击中破绽造成6%+叠层最大生命真伤、回血并获50%+爆发移速",
    "description": "获得强化版剑姬破绽机制：自动暴露 2000 码内所有敌方英雄破绽，普攻或技能从破绽方向命中时造成 6%（每层追猎额外 +1.5%）目标最大生命真实伤害、回复生命值并提供 50%（每层 +5%）衰减移速！",
    "baseScore": 85,
    "tags": [
      "技能普攻皆可破绽",
      "成长最大生命真伤",
      "50%+飙车回血"
    ],
    "aliases": [
      "吃过路兵"
    ],
    "pinyin": "cglb aram endless hunt",
    "tips": "注意不只是普攻，任何技能（包括男刀 W、炼金毒雾、轮子妈回旋镖、格温剪刀、乌鸦大招！）从破绽朝向蹭到都能直接炸百分比真伤加回血飙车！",
    "bestRoles": [
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "talon",
      "singed",
      "sivir",
      "gwen",
      "swain"
    ],
    "synergyAugmentIds": [
      "ultimate_awakening",
      "aram_bread_and_jam",
      "ominous_pact",
      "double_time"
    ],
    "buildPatch": {
      "addItemIds": [
        "3009",
        "4629",
        "3078"
      ],
      "note": "已选【吃过路兵】：普攻与范围技能均可击破破绽打出高额最大生命真伤与加速，高移速装备让你绕破绽一秒一个真伤核爆",
      "anvilBoosts": [
        {
          "statKey": "movespeed",
          "reason": "更快绕到目标破绽朝向连续刷新百分比真伤"
        },
        {
          "statKey": "haste",
          "reason": "高频范围技能更容易擦中多人暴露的破绽"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/dashing_small.png"
  },
  {
    "id": "aram_double_tap",
    "name": "双发快射",
    "enName": "ARAM_DoubleTap",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "获得 25% 暴击率，且你的普攻产生暴击时会额外再触发一次攻击特效",
    "description": "获得 25% 暴击几率，且你的普通攻击在产生暴击时会额外再施加一次完整的攻击特效！",
    "baseScore": 85,
    "tags": [
      "暴击双倍触发特效",
      "+25%暴击率",
      "暴击特效双修神牌"
    ],
    "aliases": [
      "双发快射"
    ],
    "pinyin": "sfks aram double tap",
    "tips": "把「暴击流」和「特效流」彻底打通的顶级棱彩！剑圣、艾希、卑尔维斯、薇恩、蛮王凑高暴击后，每一刀暴击都同时触发两次破败/海妖/三环真伤！",
    "bestRoles": [
      "support",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "masteryi",
      "ashe",
      "belveth",
      "vayne",
      "tryndamere"
    ],
    "synergyAugmentIds": [
      "sap_magic",
      "dive_bomber",
      "totentanz",
      "golden_snowball"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "6672",
        "3031",
        "3036"
      ],
      "note": "已选【双发快射】：暴击普攻直接触发双倍攻击特效！最佳构筑为【破败 / 海妖杀手】特效装混搭【无尽之刃 / 大穿甲】凑高暴击率",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "暴击率越高，稳定触发双倍攻击特效的频率越高"
        },
        {
          "statKey": "attack_speed",
          "reason": "高攻速配满爆每刀双特效融化一切前排"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/dualwield_small.png"
  },
  {
    "id": "aram_symphonyof_war",
    "name": "战争交响乐",
    "enName": "ARAM_SymphonyofWar",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "同时获得【致命节奏】与【征服者】两个基石符文",
    "description": "同时获得【致命节奏】（持续普攻叠高额攻速与附伤）与【征服者】（持续交战叠双攻并在满层获得回血）双基石符文。",
    "baseScore": 85,
    "tags": [
      "致命节奏+征服者",
      "持续战天花板",
      "平A战士射手"
    ],
    "aliases": [
      "战争交响乐"
    ],
    "pinyin": "zzjxl aram symphonyof war",
    "tips": "艾希、皇子、尼菈、龙女、小炮、亚索、永恩等持续对拼英雄团战打三秒就同时满层攻速+满层攻击法强回血，越打到残局战斗力越强。",
    "bestRoles": [
      "support",
      "marksman",
      "fighter"
    ],
    "bestChampionIds": [
      "ashe",
      "jarvaniv",
      "nilah",
      "shyvana",
      "tristana"
    ],
    "synergyAugmentIds": [
      "totentanz",
      "you_spin_me_right_round",
      "warding_weapon",
      "kill_secured"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "6672",
        "3078"
      ],
      "note": "已选【战争交响乐】：致命节奏与征服者双基石齐开，持续走 A 与近战拉锯战收益极高",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "更快叠满致命节奏与 12 层征服者"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/symphonyofwar_small.png"
  },
  {
    "id": "aram_quest_urfs_champion",
    "name": "海牛阿福的勇士",
    "enName": "ARAM_Quest_UrfsChampion",
    "tier": "prismatic",
    "category": "quest",
    "shortDesc": "任务：参与击杀 18 次英雄后获赠全属性神器【金铲铲】",
    "description": "任务：累计参与击杀 18 次敌方英雄。奖励：立即获得全能神器【金铲铲】（提供 90 AD、110 AP、40% 攻速、15% 暴击、10% 吸血、10% 移速、200 血蓝、20 双抗及贴身灼烧光环；满格时腾出空位即自动发放到背包）。",
    "baseScore": 85,
    "tags": [
      "18次助攻拿金铲铲",
      "全属性超级大件",
      "双修射手核爆"
    ],
    "aliases": [
      "海牛阿福的勇士"
    ],
    "pinyin": "hnafdys aram quest urfs champion",
    "tips": "大乱斗五人团战极容易混满 18 个助攻！金克丝、卡莎（一件直接进化 Q+W+E 三技能！）、轮子妈、赛娜、女枪做完任务等于白赚一件价值 7000 金币的全属性神装；满六格时记得卖掉散件留空位领铲子。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "jinx",
      "kaisa",
      "sivir",
      "senna",
      "missfortune"
    ],
    "synergyAugmentIds": [
      "aram_multishot",
      "golden_snowball",
      "giftofthe_drowned",
      "esc_apade"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/quest_urfschampion_small.png"
  },
  {
    "id": "spell_volley",
    "name": "三重射击",
    "enName": "SpellVolley",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "你的指定指向性弹道技能施放时，会额外朝主目标附近2名敌人同步发射",
    "description": "升级你的一个指向性弹体技能：每次施放时会自动向主目标附近的另外 2 名敌人各额外发射一发该技能飞弹（一打三！）。",
    "baseScore": 85,
    "tags": [
      "指向技能一打三",
      "三倍弹道压制",
      "女枪蛇女火男提莫"
    ],
    "aliases": [
      "三重射击"
    ],
    "pinyin": "szsj spell volley",
    "tips": "厄运小姐 Q（一次弹三个后排！）、卡西奥佩娅 E（双生毒牙同时毒咬三个人！）、布兰德 E、烬 Q、提莫 Q（同时致盲三个平A英雄！）拿到直接质变！",
    "bestRoles": [
      "marksman",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "missfortune",
      "cassiopeia",
      "brand",
      "jhin",
      "teemo"
    ],
    "synergyAugmentIds": [
      "aram_backto_basics",
      "giftofthe_drowned",
      "its_go_time",
      "aram_overflow"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "2503",
        "3508"
      ],
      "note": "已选【三重射击】：单体指向技能每次直接打 3 个目标，群体挂特效与团战总输出直接翻倍",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "超高频释放一打三指向技能碾压团战"
        },
        {
          "statKey": "penetration",
          "reason": "三目标同时吃满穿透爆发"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_prismatic.png"
  },
  {
    "id": "aram_cruelty",
    "name": "残忍",
    "enName": "ARAM_Cruelty",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "每次定身或缚地敌方英雄，1秒后在其落点召唤彗星轰炸（享40%AP+4%最大生命加成）",
    "description": "每次定身或缚地敌方英雄时，在其落点上方召唤一颗 1 秒后砸落的彗星，对 300 码内敌人造成 50~150（+40%AP / +4%自身最大生命值）魔法伤害（每次施法 6 秒冷却，位移控制会自动追踪至终点砸落）。",
    "baseScore": 85,
    "tags": [
      "硬控召唤陨石",
      "AP与最大生命双加成",
      "群控连环轰炸"
    ],
    "aliases": [
      "残忍"
    ],
    "pinyin": "cr aram cruelty",
    "tips": "牛头 WQ、萨科盒子、洛 W、泰坦、妮蔻、莫甘娜每次控住人都自动天降陨石补一截高额 AOE 爆发，心之钢坦克与法坦控人秒脆皮神器。",
    "bestRoles": [
      "tank",
      "support"
    ],
    "bestChampionIds": [
      "alistar",
      "shaco",
      "rakan",
      "nautilus",
      "neeko"
    ],
    "synergyAugmentIds": [
      "overextender",
      "brass_blast",
      "aram_empowered_by_the_faithful",
      "hand_of_baron"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "8020",
        "2503"
      ],
      "note": "已选【残忍】：彗星同时享 40% 法强与 4% 自身最大生命值加成，坦克配【心之钢 / 深渊面具】或法系控场师输出极高",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "压低控制技能冷却，每 6 秒召唤一轮彗星轰炸"
        },
        {
          "statKey": "health",
          "reason": "坦克堆高最大生命值同步提高彗星爆炸伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/cruelty_small.png"
  },
  {
    "id": "aram_stats_on_stats_on_stats",
    "name": "属性叠属性叠属性！",
    "enName": "ARAM_StatsOnStatsOnStats",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "立即获得 4 个高阶概率提升的属性锻造器，且下一轮选海克斯每栏位多 1 次刷新",
    "description": "立即获得 4 个【属性锻造器】（开出黄金阶与棱彩阶锻造器的概率大幅提升），并且在你下一轮选取强化符文时每个槽位额外多获得 1 次刷新机会！",
    "baseScore": 85,
    "tags": [
      "4个高品质锻体",
      "下轮多3次刷新",
      "稳健面板+追天胡"
    ],
    "aliases": [
      "属性叠属性叠属性！"
    ],
    "pinyin": "sxdsxdsx aram stats on stats on stats",
    "tips": "前期第一或第二轮拿收益最高：既当场提一大截黄金/棱彩基础面板，又能给下一轮留足刷新次数去追本命天胡海克斯。",
    "bestRoles": [
      "tank",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "nautilus",
      "taliyah",
      "swain",
      "twitch",
      "malzahar"
    ],
    "synergyAugmentIds": [
      "aram_snowday",
      "upgrade_sundered_sky",
      "big_shot",
      "aram_stackosaurus_rex"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/statsonstatsonstats_small.png"
  },
  {
    "id": "aram_stuck_in_here_with_me",
    "name": "和我一起困在这里",
    "enName": "ARAM_StuckInHereWithMe",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "+30大招急速；施放终极技能获2秒50%高额减伤光环，2秒后嘲讽500码内全体敌人2秒",
    "description": "获得 30 终极技能急速；施放终极技能时展开 2 秒光环，期间为你提供 50% 伤害减免，2 秒光环蓄满后嘲讽 500 码内所有敌人持续 2 秒（30 秒冷却）。",
    "baseScore": 85,
    "tags": [
      "开大50%减伤",
      "500码群体嘲讽2秒",
      "+30大招急速"
    ],
    "aliases": [
      "和我一起困在这里"
    ],
    "pinyin": "hwyqkzzl aram stuck in here with me",
    "tips": "奥拉夫、墨菲特（R 击飞落地无缝接 2 秒群体嘲讽+50%减伤！）、内瑟斯、希瓦娜、鳄鱼、卡特琳娜（开大瞬间即触发减伤蓄力！）冲进人堆强控全场神牌！",
    "bestRoles": [
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "olaf",
      "malphite",
      "nasus",
      "shyvana",
      "renekton"
    ],
    "synergyAugmentIds": [
      "flow_of_spirit",
      "no_mana_no_problem",
      "aram_omni_soul",
      "overloaded"
    ],
    "buildPatch": {
      "addItemIds": [
        "2502",
        "3075",
        "3068"
      ],
      "note": "已选【和我一起困在这里】：开大进场硬控敌群嘲讽打你 2 秒且你享 50% 减伤，配【荆棘之甲 + 无终恨意 + 日炎】让敌人在嘲讽集火中自取灭亡",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "叠加终极技能急速每波团准时开大群嘲"
        },
        {
          "statKey": "resist",
          "reason": "配合开大 50% 减伤硬吃五人嘲讽普攻毫无压力"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/stuckinherewithme_small.png"
  },
  {
    "id": "aram_earthwake",
    "name": "大地苏醒",
    "enName": "ARAM_Earthwake",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "冲刺或闪烁在路径留下爆裂轨迹，0.75秒后炸出高额物理伤害（125%额外AD+60%AP）",
    "description": "每次使用冲刺或闪烁技能时，在起点至终点留下爆裂轨迹，0.75 秒后引爆造成 90~250（+125%额外AD / +60%AP）范围物理伤害（同一目标每秒最多受 1 次爆炸）。",
    "baseScore": 85,
    "tags": [
      "位移留爆炸火路",
      "125%额外AD高加成",
      "多段位移刺客清场"
    ],
    "aliases": [
      "大地苏醒"
    ],
    "pinyin": "ddsx aram earthwake",
    "tips": "安蓓萨（每放一次技能滑步都留一条爆炸带，胜率高达 61%！）、锐雯、劫、奇亚娜、凯隐、卢锡安位移穿过人群身后一路连环爆炸；与【利刃华尔兹】同拿更是满屏开花！",
    "bestRoles": [
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "ambessa",
      "riven",
      "zed",
      "qiyana",
      "kayn"
    ],
    "synergyAugmentIds": [
      "blade_waltz",
      "crimson_cobalt",
      "giant_slayer",
      "aram_sustaining_strike"
    ],
    "buildPatch": {
      "addItemIds": [
        "6698",
        "3142",
        "6694"
      ],
      "note": "已选【大地苏醒】：爆炸造成高额 125% 额外 AD 物理伤害，物理多位移刺客/战士堆高攻击与护甲穿透收益爆炸",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "吃满 125% 额外攻击力高系数加成"
        },
        {
          "statKey": "penetration",
          "reason": "大地苏醒为物理爆炸伤害，护甲穿透可直接放大爆炸威力"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/earthwake_small.png"
  },
  {
    "id": "aram_dashing",
    "name": "全凭身法",
    "enName": "ARAM_Dashing",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "你的所有冲刺、跳跃、闪烁类位移技能获得175技能急速（卡莉丝塔改为+125%攻速！）",
    "description": "你的所有带冲刺、跳跃或闪烁位移的技能直接获得 175 技能急速（冷却缩短逾六成）；卡莉丝塔拿取时特殊转化为直接获得 125% 额外攻击速度！",
    "baseScore": 85,
    "tags": [
      "位移技能+175急速",
      "卡莉丝塔特化+125%攻速",
      "小鱼人洛凯隐蔚无限飞"
    ],
    "aliases": [
      "全凭身法"
    ],
    "pinyin": "qpsf aram dashing",
    "tips": "菲兹（E 撑杆跳加 Q 两三秒一轮根本抓不住！）、洛（W/E 无限飞）、凯隐、蔚、贝蕾亚、卢锡安、锐雯无限滑步神牌；卡莉丝塔选了更是直接暴涨 125% 攻速跳出残影！",
    "bestRoles": [
      "assassin"
    ],
    "bestChampionIds": [
      "briar",
      "rakan",
      "kayn",
      "fizz",
      "vi"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "goldrend",
      "fish_bait",
      "bouncing_bees"
    ],
    "buildPatch": {
      "addItemIds": [
        "3100",
        "3078"
      ],
      "note": "已选【全凭身法】：位移技能冷却极短，搭配【巫妖之祸 / 三相之力】每次位移接平 A 持续拉满咒刃爆发",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "高频位移突脸补足物理爆发"
        },
        {
          "statKey": "ap",
          "reason": "法刺高频位移进出补高法强秒人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/dashing_small.png"
  },
  {
    "id": "aram_inferno_triggered",
    "name": "扳机炼狱",
    "enName": "ARAM_InfernoTriggered",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "获得莎弥拉评价叠层（最高+35%移速），打满7层S评价自动释放2.2秒炼狱扳机枪林弹雨！",
    "description": "获得莎弥拉【悍勇本色】：交替用不同普攻与技能命中英雄叠评价（每层加移速，最高 +35% 移速）；叠满 7 层达 S 评价时自动向周围 600 码倾泻 2.2 秒【炼狱扳机】连射 10 轮（对 30% 血以下敌人必定双倍伤害暴击，且子弹可触发吸血；被硬控会打断）。",
    "baseScore": 85,
    "tags": [
      "满层自动放莎弥拉大招",
      "残血双倍暴击+吃吸血",
      "剑魔人马刀妹冲阵乱射"
    ],
    "aliases": [
      "扳机炼狱"
    ],
    "pinyin": "bjly aram inferno triggered",
    "tips": "注意叠层规则和莎弥拉一样要「技能穿插普攻交替打（或蹭多人）」！剑魔、人马、俄洛伊、刀妹、鳄鱼冲进人堆 AQAWA 秒到 S 级，一边砍一边自动狂射一圈莎弥拉大招清光残血且享受生命偷取大口回血！",
    "bestRoles": [
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "aatrox",
      "hecarim",
      "illaoi",
      "irelia",
      "renekton"
    ],
    "synergyAugmentIds": [
      "aram_terror",
      "aram_draw_your_sword",
      "aram_multishot",
      "mighty_shield"
    ],
    "buildPatch": {
      "addItemIds": [
        "3072",
        "6333",
        "3074"
      ],
      "note": "已选【扳机炼狱】：自动炼狱扳机吃总 AD/AP 加成且享受生命偷取！物理冲阵战士配【饮血剑 / 贪欲九头蛇 / 死亡之舞】转起来边射边吸满血",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "10 轮扫射每发皆享 40% 总 AD（残血暴击 80% 总 AD）高额加成"
        },
        {
          "statKey": "omnivamp",
          "reason": "600 码群体扫射配合吸血瞬间抬满血条"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/madscientist_small.png"
  },
  {
    "id": "aram_archmage",
    "name": "大法师",
    "enName": "ARAM_Archmage",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "每当你施放一个技能时，随机将你另一个技能的冷却返还所施放技能 30% 的基础冷却时间",
    "description": "每当你施放一个技能时，都会随机选择你的另一个冷却中技能，直接返还相当于本次所施放技能 30% 基础冷却时间的秒数！",
    "baseScore": 85,
    "tags": [
      "放技能互刷30%基础CD",
      "长CD技能秒刷小技能",
      "基兰娑娜艾希猴子天胡"
    ],
    "aliases": [
      "大法师"
    ],
    "pinyin": "dfs aram archmage",
    "tips": "读懂「按所施放技能的 30% 基础冷却返还秒数」就明白谁最胡了：基兰（放一下高基础CD的 W/E 直接秒刷 Q 炸弹或 R 复活，胜率暴涨 +6.4%！）、艾希（放一下超长基础CD的 E 鹰击长空直接把 R 大招秒减二三十秒！）、娑娜、娜美、猴子技能互刷停不下来！",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "ashe",
      "zilean",
      "wukong",
      "nami",
      "sona"
    ],
    "synergyAugmentIds": [
      "upgrade_ravenous",
      "golden_snowball",
      "totentanz",
      "upgrade_sword_of_blossom"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "2503",
        "3158"
      ],
      "note": "已选【大法师】：技能之间互相返还 30% 基础冷却秒数，施法频率极高，有蓝条英雄务必备好【大天使之杖 / 黯炎火炬】充足回蓝",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "基础冷却缩减配合互刷返还秒数让大招与关键技能飞速回转"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/eureka_small.png"
  },
  {
    "id": "aram_divine_domain",
    "name": "飞升仪式",
    "enName": "ARAM_DivineDomain",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "参与击杀在原地留灵魂精华，平A拾取后不可选取闪烁过去、回大口血、+100%移速并重置全部基础技能！",
    "description": "参与击杀英雄后目标原地留下持续 8 秒的灵魂精华；400 码内右键平 A 精华可进入 1.25 秒不可选取状态闪烁至该处，回复高额生命值（越残回血翻倍，享最高100%额外AD/50%AP加成）、获 100% 衰减移速并直接重置全部基础技能冷却！",
    "baseScore": 85,
    "tags": [
      "捡魂无敌规避集火",
      "直接重置全部小技能+暴奶",
      "蔚吸血鬼冰女稻草人雷恩加尔"
    ],
    "aliases": [
      "飞升仪式"
    ],
    "pinyin": "fsys aram divine domain",
    "tips": "团战连环收割神牌！蔚、弗拉基米尔、丽桑卓、狮子狗、剑魔、潘森冲进去杀掉一人后，右键点一下地上的灵魂就能无敌躲掉对面反手集火，落地回一大口血且 QWE 全部瞬间刷新直接杀下一个！",
    "bestRoles": [
      "assassin",
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "vi",
      "vladimir",
      "lissandra",
      "fiddlesticks",
      "rengar"
    ],
    "synergyAugmentIds": [
      "aram_ultimate_revolution",
      "aram_endless_hunt",
      "infernal_conduit",
      "aram_double_tap"
    ],
    "buildPatch": {
      "addItemIds": [
        "6333",
        "3157"
      ],
      "note": "已选【飞升仪式】：击杀后记得点地上的灵魂精华触发 1.25 秒不可选取、高额双攻加成回血与全基础技能重置，连环收割极强",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "放大拾取精华回血（最高100%额外AD加成）与刷新后第二套连招爆发"
        },
        {
          "statKey": "ap",
          "reason": "放大拾取精华回血与全刷小技能连招清场伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/glasscannon_small.png"
  },
  {
    "id": "aram_fey_magic",
    "name": "精怪魔法",
    "enName": "ARAM_FeyMagic",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "你的终极技能造成伤害时，会将命中的敌人变形为无害小动物 2 秒（缴械+沉默+减速）！",
    "description": "用你的终极技能对敌人造成伤害时，直接将其变形为无害小动物持续 2 秒（期间无法普攻、无法施法且基础移速降低 60；对同一目标每次大招 15 秒内置冷却）！",
    "baseScore": 85,
    "tags": [
      "大招命中集体变羊2秒！",
      "AOE大招变2秒群控",
      "冰鸟卡特卡萨丁凯南乌迪尔"
    ],
    "aliases": [
      "精怪魔法"
    ],
    "pinyin": "jgmf aram fey magic",
    "tips": "全大乱斗最赖皮的控制棱彩之一！艾尼维亚（满级大招往地上一铺，走进去的人全变小动物 2 秒动弹不得！）、卡特琳娜（跳进去开大瞬间全员变羊没法打断你！）、卡萨丁（每几秒 R 踩一下变羊 2 秒！）、乌迪尔（凤凰R）、凯南、女枪拿到对手毫无反制空间！",
    "bestRoles": [
      "support",
      "mage",
      "tank"
    ],
    "bestChampionIds": [
      "anivia",
      "katarina",
      "kassadin",
      "kennen",
      "udyr"
    ],
    "synergyAugmentIds": [
      "goldrend",
      "masterof_duality",
      "sound_barrier",
      "aram_multishot"
    ],
    "buildPatch": {
      "addItemIds": [
        "3118",
        "6696"
      ],
      "note": "已选【精怪魔法】：大招摸到谁就把谁变羊 2 秒！法系优先出【残疫】（大招急速+脚下减魔抗灼烧），物理出【公理圆弧】提高大招群控覆盖率",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短大招冷却，每波团用大招群体变羊接管比赛"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/feymagic_small.png"
  },
  {
    "id": "overkill",
    "name": "针插垫",
    "enName": "Overkill",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "指定持续技能期间普攻给目标钉入大钉，达斩杀线即刻引爆处决，结束时引爆并按层数加速",
    "description": "升级你的一个持续型状态技能：技能持续期间你的每次普攻都会在目标身上钉入大钉（每根积累 20~60 物理伤害）；当累积钉子伤害足以致死时会立即提前引爆斩杀（类似卡莉丝塔拔矛！），否则在技能结束时引爆并按拔钉层数为你提供爆发移速。",
    "baseScore": 85,
    "tags": [
      "持续技能变卡莉丝塔拔矛",
      "够斩杀线自动秒爆",
      "艾希老鼠巨魔泽丽"
    ],
    "aliases": [
      "针插垫"
    ],
    "pinyin": "zcd overkill",
    "tips": "艾希开 Q、图奇开 Q/R、泽丽开 E/R、剑圣开 E、大嘴开 W 期间高攻速狂点同一目标钉十几根钉子，血线一到斩杀线自动啪地一下瞬间拔钉秒杀并飙车追下一个！",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "ashe",
      "twitch",
      "nasus",
      "yunara",
      "zeri"
    ],
    "synergyAugmentIds": [
      "masterof_duality",
      "heavy_is_the_crown",
      "twinfire",
      "aram_bread_and_jam"
    ],
    "buildPatch": {
      "addItemIds": [
        "3085",
        "3124"
      ],
      "note": "已选【针插垫】：持续技能开启窗口内普攻次数越多钉子斩杀线越高，高攻速与【卢安娜的飓风】（同时给三人钉钉子！）联动极佳",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "在技能持续窗口内钉入尽可能多的大钉提高即死斩杀线"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/symphonyofwar_small.png"
  },
  {
    "id": "golden_snowball",
    "name": "神圣雪球",
    "enName": "GoldenSnowball",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "雪球获100急速，且二段雪球飞过去落地后立即进入 1.5 秒完全无敌免疫伤害状态！",
    "description": "升级你的雪球（未带雪球可替换获得）：雪球获得 100 技能急速，且当你使用雪球二段【冲刺】飞抵目标身边时，立即获得持续 1.5 秒的完全免疫伤害无敌状态！",
    "baseScore": 85,
    "tags": [
      "雪球飞脸落地1.5秒真无敌！",
      "雪球100急速高频进场",
      "开团刺客无伤骗技能"
    ],
    "aliases": [
      "神圣雪球"
    ],
    "pinyin": "ssxq golden snowball",
    "tips": "彻底解决大乱斗「雪球飞过去落地瞬间被五人集火秒杀」的最大痛点！薇古丝、石头人、黛安娜、妮蔻、阿木木、凯南雪球飞进五人堆落地 1.5 秒金光无敌骗光对面爆发，从容放出完美大招！",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "locke",
      "vex",
      "malphite",
      "udyr",
      "diana"
    ],
    "synergyAugmentIds": [
      "fruitify",
      "aram_pandoras_box",
      "aram_bang_bang",
      "aram_quest_urfs_champion"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/goldensnowball_small.png"
  },
  {
    "id": "aram_ultimate_revolution",
    "name": "终极刷新",
    "enName": "ARAM_UltimateRevolution",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "施放终极技能后立即刷新你的终极技能冷却，可连放两次大招！（75秒冷却，阵亡立即重置！）",
    "description": "施放你的终极技能后，立即刷新终极技能冷却使你能连放第二发大招（75 秒内置冷却，且每次阵亡重生都会立即重置该冷却！）。",
    "baseScore": 85,
    "tags": [
      "双大招连发！！",
      "阵亡重生立即重置双大！",
      "死歌石头人诺手璐璐"
    ],
    "aliases": [
      "终极刷新"
    ],
    "pinyin": "zjsx aram ultimate revolution",
    "tips": "看清海斗实装隐藏福利：「阵亡后立即重置」！卡尔萨斯（死后被动 7 秒内直接连唱两次安魂曲，对面全队泉水都没得回直接原地升天！）、墨菲特（两发势不可挡连撞两次！）、璐璐（给两个前排同时变大击飞！）、火男、阿木木每次复活出来手里都捏着双倍大招！",
    "bestRoles": [
      "mage",
      "tank",
      "support"
    ],
    "bestChampionIds": [
      "karthus",
      "darius",
      "malphite",
      "lulu",
      "vi"
    ],
    "synergyAugmentIds": [
      "aram_divine_domain",
      "aram_mountain_soul",
      "you_spin_me_right_round",
      "aram_empowered_by_the_faithful"
    ],
    "buildPatch": {
      "addItemIds": [
        "3118",
        "4645",
        "3089"
      ],
      "note": "已选【终极刷新】：每波团（及每次阵亡重生后）都能直接连轰两发终极技能！法系核弹大招流必配【残疫 + 影焰 + 大帽】双大直接清场",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "双发大招连轰等于法强收益直接翻倍"
        },
        {
          "statKey": "penetration",
          "reason": "双大招满穿透确保没有任何脆皮能撑过两轮轰炸"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/ultimaterevolution_small.png"
  },
  {
    "id": "aram_pandoras_box",
    "name": "潘朵拉的盒子",
    "enName": "ARAM_PandorasBox",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "将你当前已拥有的全部强化符文（连同本槽位）统统随机重铸为棱彩阶强化符文！",
    "description": "获得 1 个随机棱彩阶强化符文，并将你当前已拥有的所有其他强化符文也全部随机转化为等数量的棱彩阶强化符文（全员升彩！）！",
    "baseScore": 85,
    "tags": [
      "全槽位白银黄金全变棱彩！",
      "三/四棱彩梦幻上限",
      "非天胡局逆天改命"
    ],
    "aliases": [
      "潘朵拉的盒子"
    ],
    "pinyin": "pdldhz aram pandoras box",
    "tips": "最刺激的翻盘棱彩：如果你前两轮拿的只是两张普通白银/黄金过渡牌，第三或第四轮点下潘朵拉的盒子瞬间全身变成 3~4 张全棱彩神仙面板！但注意：如果你前面已经拿到了本命核心天胡牌（比如虚幻武器+秘术冲拳、钢化你心），千万别点盒子把核心洗掉了！",
    "bestRoles": [
      "fighter",
      "tank",
      "assassin"
    ],
    "bestChampionIds": [
      "jarvaniv",
      "nocturne",
      "fiora",
      "masteryi",
      "talon"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "hand_of_baron",
      "golden_snowball",
      "ominous_pact"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/pandoras_box_small.png"
  },
  {
    "id": "aram_multishot",
    "name": "多重射击",
    "enName": "ARAM_Multishot",
    "tier": "prismatic",
    "category": "quest",
    "shortDesc": "六阶成长任务：用指定弹道技能不断命中英雄，每阶多射1发扇形飞弹（最高1次施法扇形齐射7发！）",
    "description": "六阶弹道成长任务（所需命中次数按 50/250/700/2000/4000/8000 ÷ 技能基础冷却秒数折算）：每完成一阶任务，施放该指定技能时就会呈扇形多发射 1 枚飞弹（最高达 7 枚扇形齐射！同一目标吃多枚后续飞弹造成 30% 伤害）。",
    "baseScore": 85,
    "tags": [
      "单发技能进化为扇形齐射！",
      "短CD弹道叠满铺天盖地",
      "艾克Q大眼Q妮蔻奥拉夫斧头"
    ],
    "aliases": [
      "多重射击"
    ],
    "pinyin": "dzsj aram multishot",
    "tips": "艾克 Q（一扔出去一排时间卷曲器铺满整座桥！）、维克兹 Q、妮蔻、奥拉夫扔斧头、伊泽瑞尔、卡牌一旦做完前两三阶任务，放一次技能直接扇形射出三四排弹幕封死整条桥面，近身贴脸全吃多枚更是瞬间秒人！",
    "bestRoles": [
      "support",
      "mage",
      "marksman"
    ],
    "bestChampionIds": [
      "ekko",
      "velkoz",
      "neeko",
      "olaf",
      "nami"
    ],
    "synergyAugmentIds": [
      "get_jinxed",
      "aram_quest_urfs_champion",
      "aram_fey_magic",
      "aram_inferno_triggered"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158",
        "4629",
        "3161"
      ],
      "note": "已选【多重射击】：全力堆技能急速高频丢指定弹道技能抢任务层数，尽早解锁 3~5 发扇形弹幕覆盖整座桥面",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "施放次数越多解锁额外扇形飞弹阶数越快"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_prismatic.png"
  },
  {
    "id": "king_me",
    "name": "尊我为王",
    "enName": "KingMe",
    "tier": "prismatic",
    "category": "quest",
    "shortDesc": "首次携带传说级成装乘坐敌方基地传送门时加冕为王：直接升级你的装备并额外白送1个随机棱彩符文！",
    "description": "当你第一次在背包中携带至少一件传说级成装，并成功点击乘坐「敌方一塔/基地侧的传送门」时，你将当场加冕为王：直接升级强化你身上的传说装备，并额外获得 1 个随机棱彩阶强化符文！",
    "baseScore": 85,
    "tags": [
      "带成装坐敌方传送门加冕！",
      "升级成装+再白送1张棱彩！",
      "顺风推过一塔直接起飞"
    ],
    "aliases": [
      "尊我为王"
    ],
    "pinyin": "zwww king me",
    "tips": "记住触发口诀：① 背包里必须先买好至少 1 件完整传说级大件（先把最核心大件买出来）；② 推掉敌方外塔或冲进敌方半场踩一下敌人的海克斯传送门！一旦成功坐上去等于 1 张棱彩变「升级神器 + 额外再送 1 张棱彩」，上限直接封神（大逆风推不过半场时慎选）！",
    "bestRoles": [
      "mage",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [],
    "synergyAugmentIds": [],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/kingme_small.png"
  },
  {
    "id": "hand_of_baron",
    "name": "男爵之手",
    "enName": "HandOfBaron",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "获得 25% 适应之力加成，并大幅强化附近己方小兵推进战力",
    "description": "获得常驻改版【男爵之手】：使你的适应之力提升 25%，并大幅强化附近友方小兵的伤害、抗性与推进能力。",
    "baseScore": 86,
    "winRate": 53.66,
    "pickRate": 0.69,
    "games": 25035,
    "tags": [
      "25%适应之力",
      "大龙强化兵线",
      "推塔压制"
    ],
    "aliases": [
      "男爵之手"
    ],
    "pinyin": "njzs hand of baron",
    "tips": "不仅直接按百分比放大 25% 攻击力或法强，单线窄桥里强化炮车与超级兵会让对面清线极其痛苦，顺风推塔极快。",
    "bestRoles": [
      "marksman",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "nunu",
      "draven",
      "senna",
      "gangplank",
      "kogmaw"
    ],
    "synergyAugmentIds": [
      "aram_pandoras_box",
      "bouncing_bees",
      "rise",
      "titans_pulse"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "3031"
      ],
      "note": "已选【男爵之手】：25% 适应之力百分比加成与高面板大件（如【灭世者的死亡之帽 / 无尽之刃】）相乘收益极高",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "享受 25% 适应之力百分比放大"
        },
        {
          "statKey": "ad",
          "reason": "享受 25% 适应之力百分比放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/handofbaron_small.png"
  },
  {
    "id": "bouncing_bees",
    "name": "弹跳蜜蜂",
    "enName": "BouncingBees",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "施法后下次普攻弹跳附近敌军（60%伤害），叠满任务共+90攻击力与4次弹跳",
    "description": "施放技能后下次普攻会向 700 码内最近敌方英雄弹跳蜜蜂造成 60% 伤害；随弹跳命中英雄次数完成三阶任务（10/40/163 次），每阶永久 +30 攻击力并 +1 次弹跳（满阶 +90 攻击力、连弹 4 次）。",
    "baseScore": 85,
    "winRate": 53.26,
    "pickRate": 1.03,
    "games": 37389,
    "tags": [
      "普攻连环弹射",
      "满层+90AD",
      "技能接普攻"
    ],
    "aliases": [
      "弹跳蜜蜂"
    ],
    "pinyin": "dtmf bouncing bees",
    "tips": "德莱文、亚索、伊泽瑞尔、普朗克、永恩拿到直接起飞，五人抱团窄桥一次技能接 Q/普攻就能在人群里连弹 4 下。",
    "bestRoles": [
      "marksman",
      "assassin",
      "mage"
    ],
    "bestChampionIds": [
      "draven",
      "yasuo",
      "ezreal",
      "gangplank",
      "yone"
    ],
    "synergyAugmentIds": [
      "totentanz",
      "hand_of_baron",
      "upgrade_sundered_sky",
      "aram_dashing"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "3508",
        "3031"
      ],
      "note": "已选【弹跳蜜蜂】：弹跳伤害按触发普攻的 60% 结算，搭配【三相之力 / 夺萃之镰 / 无尽之刃】单发高伤普攻弹射清场极猛",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "放大高单发普攻面板与弹射链总伤"
        },
        {
          "statKey": "crit",
          "reason": "高伤普攻配合弹射压低敌方全队血线"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/kingme_large.png"
  },
  {
    "id": "dual_wield",
    "name": "双刀流",
    "enName": "ARAM_DualWield",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "普攻额外追射一发 40% 伤害与 40% 特效效能的次级箭矢，总攻速+10%",
    "description": "你的普通攻击在 0.15 秒后额外发射一发次级箭矢，造成 40% 伤害并以 40% 效能施加攻击特效；同时你的总攻击速度提升 10%。",
    "baseScore": 85,
    "winRate": 53.15,
    "pickRate": 2.77,
    "games": 100714,
    "tags": [
      "双发特效",
      "总攻速+10%",
      "特效流核心"
    ],
    "aliases": [
      "双刀流",
      "双刀",
      "双持",
      "特效流"
    ],
    "pinyin": "sdl shuangdaoliu shuangdao",
    "tips": "薇恩（更快叠满三环真伤）、易大师、泰达米尔与崔丝塔娜核心神牌，攻击特效触发次数直接翻倍。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "vayne",
      "masteryi",
      "tryndamere",
      "tristana",
      "quinn"
    ],
    "synergyAugmentIds": [
      "aram_circleof_death",
      "aram_hellbent",
      "veil_of_warding",
      "aram_dont_blink"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3124",
        "6672",
        "3091"
      ],
      "note": "已选【双刀流】：普攻双段触发攻击特效且总攻速+10%，优先走【破败 + 鬼索的狂暴之刃 + 海妖杀手】特效体系",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "总攻速百分比乘区放大攻速锻体收益"
        },
        {
          "statKey": "omnivamp",
          "reason": "高频双段普攻配合全能吸血站撸极稳"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/dualwield_small.png"
  },
  {
    "id": "group_hug",
    "name": "一起抱抱",
    "enName": "GroupHug",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "单体友军治疗或护盾技能施放时，额外对附近 2 名友军同步施放",
    "description": "强化你的一个指向友军的治疗或护盾技能：施放时会自动对主目标 600 码内距离最近的另外 2 名友方英雄同步施放该技能（一奶三 / 一盾三）。",
    "baseScore": 84,
    "winRate": 52.72,
    "pickRate": 0.32,
    "games": 11649,
    "tags": [
      "单体变三目标",
      "三倍护盾治疗",
      "指向软辅质变"
    ],
    "aliases": [
      "一起抱抱"
    ],
    "pinyin": "yqbb group hug",
    "tips": "艾翁 E（三个种豆连环炸！）、迦娜 E、璐璐 E、安妮 E、塔里克 W 直接从保单核变成同时套三个队友，数值翻三倍。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "ivern",
      "janna",
      "lulu",
      "karma",
      "annie"
    ],
    "synergyAugmentIds": [
      "aram_purist_caster",
      "apex_inventor",
      "infinite_recursion",
      "upgrade_sword_of_blossom"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "3504",
        "6616"
      ],
      "note": "已选【一起抱抱】：单体盾奶直接覆盖 3 人，配合【炽热香炉 / 流水法杖 / 月石再生器】瞬间给全队挂满增益",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "三目标同时吃满治疗与护盾强度加成"
        },
        {
          "statKey": "haste",
          "reason": "高频释放三目标护盾接管团战"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/empyreampromise_small.png"
  },
  {
    "id": "giant_slayer",
    "name": "巨人杀手",
    "enName": "ARAM_GiantSlayer",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "体型缩小 75% 并+20%移速，对体型大于你的敌方英雄造成 10%~30% 额外伤害",
    "description": "体型缩小 75% 并获得 20% 额外移动速度；对体型大于你的敌方英雄造成 10%~30%（按目标体型差距递增）额外伤害。",
    "baseScore": 82,
    "winRate": 51.89,
    "pickRate": 2.89,
    "games": 104883,
    "tags": [
      "迷你高移速",
      "专克心之钢巨兽",
      "最高30%全增伤"
    ],
    "aliases": [
      "巨人杀手",
      "巨杀",
      "缩小"
    ],
    "pinyin": "jrss jurenshashou jusha",
    "tips": "因为你自身缩小了 75%，几乎全场敌人都比你大（稳吃至少 10%~15% 增伤），打歌利亚/心之钢/坦克引擎巨兽更是直接拉满 30% 独立增伤！",
    "bestRoles": [
      "marksman",
      "assassin",
      "mage"
    ],
    "bestChampionIds": [
      "cassiopeia",
      "zed",
      "kayn",
      "gwen",
      "jinx"
    ],
    "synergyAugmentIds": [
      "aram_earthwake",
      "warding_weapon",
      "totentanz",
      "terraind"
    ],
    "buildPatch": {
      "addItemIds": [
        "3036",
        "6653",
        "3135"
      ],
      "note": "已选【巨人杀手】：对大体型前排至多增伤 30%，配合【多米尼克领主的致意 / 兰德里的折磨 / 虚空之杖】打万血巨兽如切菜",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "穿透叠加 10%~30% 体型差增伤专门融化大肉"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/giantslayer_small.png"
  },
  {
    "id": "empyrean_promise",
    "name": "至高天诺言",
    "enName": "EmpyreanPromise",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "+15%治疗护盾强度，获召唤师技能：瞬移冲向友军并为双方套高额护盾",
    "description": "获得 15% 治疗和护盾强度，并将一个召唤师技能替换为【至高天诺言】（20 秒冷却，2000 码超远距离）：极速冲向目标友军，为自身和该友军同时提供持续 3 秒的高额护盾（受 100% AP 与 10% 额外生命加成）。",
    "baseScore": 82,
    "winRate": 51.79,
    "pickRate": 0.32,
    "games": 11554,
    "tags": [
      "2000码飞友军",
      "双方100%AP厚盾",
      "15%奶盾强度"
    ],
    "aliases": [
      "至高天诺言"
    ],
    "pinyin": "zgtny empyrean promise",
    "tips": "仅 20 秒冷却的超远支援位移+双人厚盾！软辅被刺客切时可飞前排逃生，洛、塔里克或法坦也能飞进场队友跟控制与 100% AP 巨盾。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "lulu",
      "sona",
      "rakan",
      "milio",
      "renata"
    ],
    "synergyAugmentIds": [
      "shrink_engine",
      "aram_backto_basics",
      "aram_ultimate_revolution",
      "aram_divine_intervention"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "6621"
      ],
      "note": "已选【至高天诺言】：自带 15% 治疗护盾强度且落地护盾享 100% AP 加成，法强与奶盾装双双高收益",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "同时放大自身技能与至高天落地双人护盾"
        },
        {
          "statKey": "ap",
          "reason": "落地护盾享有高达 100% 法术强度加成"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/empyreampromise_small.png"
  },
  {
    "id": "goliath",
    "name": "歌利亚巨人",
    "enName": "ARAM_Goliath",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "体型增大 50%，获得 35% 额外生命值与 15% 适应之力",
    "description": "体型增大 50%，获得 35% 额外生命值与 15% 适应之力。",
    "baseScore": 82,
    "winRate": 51.76,
    "pickRate": 4.03,
    "games": 146527,
    "tags": [
      "+35%额外生命",
      "+15%适应之力",
      "重装巨兽"
    ],
    "aliases": [
      "歌利亚巨人",
      "歌利亚",
      "大巨人",
      "变大"
    ],
    "pinyin": "glyjr geliyajuren geliya",
    "tips": "瑟提（W 豪意值真伤直接爆表！）、塔姆、蒙多、塞恩、克烈的顶级棱彩，血量与双攻面板同步按百分比膨胀。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "sett",
      "tahmkench",
      "drmundo",
      "sion",
      "kled"
    ],
    "synergyAugmentIds": [
      "terraind",
      "recoil",
      "aram_quest_void_immolation",
      "aram_symphonyof_war"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2501",
        "3748"
      ],
      "note": "已选【歌利亚巨人】：额外生命值放大 35% 且适应之力+15%，【心之钢 + 霸王血铠 + 巨型九头蛇】血转攻收益翻倍",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "所有生命值加成均享受 +35% 百分比放大"
        },
        {
          "statKey": "resist",
          "reason": "巨额血量池搭配双抗锻体肉度惊人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/goliath_small.png"
  },
  {
    "id": "eureka",
    "name": "尤里卡",
    "enName": "ARAM_Eureka",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "获得相当于你 30% 法术强度的技能急速",
    "description": "获得相当于你 30% 法术强度的技能急速（例如 500 法强直接提供 150 技能急速）。",
    "baseScore": 81,
    "winRate": 51.53,
    "pickRate": 4.74,
    "games": 172172,
    "tags": [
      "法强转海量急速",
      "无限丢技能",
      "大帽最佳搭档"
    ],
    "aliases": [
      "尤里卡",
      "灵光一闪"
    ],
    "pinyin": "ylk youlika lgys lingguangyishan",
    "tips": "安妮、吸血鬼、基兰、卡尔玛、阿狸等法师后期堆到五六百法强直接白嫖 150~200 技能急速，出装无需再刻意买冷却装，全力堆高法强即可。",
    "bestRoles": [
      "mage",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "annie",
      "vladimir",
      "zilean",
      "karma",
      "ahri"
    ],
    "synergyAugmentIds": [
      "one_hit_wonder",
      "overextender",
      "echo_cast",
      "totentanz"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "4645",
        "3003"
      ],
      "note": "已选【尤里卡】：法强按 30% 自动转技能急速，优先堆【灭世者的死亡之帽 / 影焰 / 大天使之杖】高法强装，伤害与冷却同步拉满",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "每 100 法强额外赠送 30 技能急速，一属性双收益"
        },
        {
          "statKey": "penetration",
          "reason": "高频技能配合法穿持续压垮敌方血线"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/eureka_small.png"
  },
  {
    "id": "infinite_recursion",
    "name": "无限循环往复",
    "enName": "InfiniteRecursion",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "立即获得 60 技能急速，每次参与击杀永久再 +3 技能急速",
    "description": "立即获得 60 技能急速，且每次参与击杀敌方英雄都会永久额外增加 3 技能急速。",
    "baseScore": 81,
    "winRate": 51.47,
    "pickRate": 3.3,
    "games": 119728,
    "tags": [
      "起步60急速",
      "助攻无限叠CD",
      "提莫人马神牌"
    ],
    "aliases": [
      "无限循环往复"
    ],
    "pinyin": "wxxhwf infinite recursion",
    "tips": "开局 60 急速加参与击杀无限成长，中后期轻松破 120+ 技能急速；人马、提莫（满地蘑菇）、艾翁、萨勒芬妮与乌鸦拿到技能按不停。",
    "bestRoles": [
      "support",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "hecarim",
      "teemo",
      "ivern",
      "swain",
      "seraphine"
    ],
    "synergyAugmentIds": [
      "prom_queen",
      "missile_split",
      "warding_weapon",
      "aram_spin_to_win"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "3004",
        "2503"
      ],
      "note": "已选【无限循环往复】：技能急速轻松破百，有蓝条英雄务必补足【大天使之杖 / 魔宗 / 黯炎火炬】蓝量续航防空蓝",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "超高技能频率下优先补法强放大每轮技能伤害"
        },
        {
          "statKey": "ad",
          "reason": "高频物理技能循环下优先补攻击与穿透"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/infiniterecursion_small.png"
  },
  {
    "id": "infernal_conduit",
    "name": "炼狱导管",
    "enName": "ARAM_InfernalConduit",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "技能施加可无限叠加灼烧，每次灼烧跳伤缩短全部基础技能剩余冷却",
    "description": "你的技能命中英雄时施加持续 3 秒、可无限叠加并刷新的魔法灼烧；你的所有技能与符文灼烧每次跳伤都会将全部基础技能冷却缩短 0.08 秒（注：装备灼烧不触发减CD）。",
    "baseScore": 80,
    "winRate": 50.97,
    "pickRate": 2.44,
    "games": 88702,
    "tags": [
      "无限叠灼烧",
      "多目标极速减CD",
      "持续法师天胡"
    ],
    "aliases": [
      "炼狱导管",
      "导管",
      "炼狱",
      "烧烤"
    ],
    "pinyin": "lydg lianyudaoguan daoguan",
    "tips": "布兰德、莉莉娅、阿木木、萨科、蛇女天胡棱彩！5v5 团战同时烧到三四个人时基础技能几乎秒刷；搭配【火上浇油 / 高压锅】符文灼烧还能叠加减 CD！",
    "bestRoles": [
      "fighter",
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "brand",
      "lillia",
      "amumu",
      "shaco",
      "cassiopeia"
    ],
    "synergyAugmentIds": [
      "dont_change_the_channel",
      "aram_divine_domain",
      "warding_weapon",
      "veil_of_warding"
    ],
    "specialBonuses": [
      {
        "modeTag": "海斗机制亮点",
        "effect": "5v5 团战多目标同时灼烧时冷却返还叠加极快，基础技能几乎无真空期",
        "scoreBonus": 5
      }
    ],
    "buildPatch": {
      "addItemIds": [
        "6653",
        "2503",
        "3116"
      ],
      "note": "已选【炼狱导管】：搭配【黯炎火炬 + 兰德里的折磨 + 瑞莱的冰晶节杖】双重灼烧与减速留人，基础技能无缝连发",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "高频技能与多层灼烧极吃法术穿透"
        },
        {
          "statKey": "haste",
          "reason": "加快起手挂灼烧的循环节奏"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/infernalconduit_small.png"
  },
  {
    "id": "scopiest_weapons",
    "name": "最万用的瞄准镜",
    "enName": "ARAM_ScopiestWeapons",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "近战获得 250 额外攻击距离，远程获得 150 额外攻击距离",
    "description": "永久巨幅提升普通攻击距离：近战英雄获得 250 额外攻击距离，远程英雄获得 150 额外攻击距离。",
    "baseScore": 79,
    "winRate": 50.6,
    "pickRate": 2.62,
    "games": 95166,
    "tags": [
      "近战+250射程",
      "远程+150射程",
      "洲际平A空间"
    ],
    "aliases": [
      "最万用的瞄准镜",
      "万用瞄准镜",
      "瞄准镜"
    ],
    "pinyin": "zwydmzj wymzj mzj miaozhunjing scopiest weapons",
    "tips": "女警、艾希、金克丝拿到射程直接突破 750~800 码（点塔都不挨塔打），蛮王、狗头、小丑拿到 250 码长臂猿平 A 对手根本拉扯不开。",
    "bestRoles": [
      "marksman",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "tryndamere",
      "ashe",
      "kled",
      "shaco",
      "nasus"
    ],
    "synergyAugmentIds": [
      "nature_is_healing",
      "aram_terror",
      "aram_endless_hunt",
      "masterof_duality"
    ],
    "buildPatch": {
      "addItemIds": [
        "3094",
        "2523",
        "3085"
      ],
      "note": "已选【最万用的瞄准镜】：搭配【疾射火炮 / 海克斯镜片 C44 / 卢安娜的飓风】化身洲际炮台，屏幕边缘无伤清场",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "极致射程优势下攻速收益最大化"
        },
        {
          "statKey": "crit",
          "reason": "超远距离暴击点杀敌方脆皮"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/scopiestweapons_small.png"
  },
  {
    "id": "goldrend",
    "name": "夺金",
    "enName": "Goldrend",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "攻击或技能伤敌附带50~150额外魔伤，并获30金币与25%爆发移速（每英雄30秒）",
    "description": "用普攻或技能伤害敌方英雄时，额外造成 50~150（+40%额外AD/+20%AP）魔法伤害，并为你提供 30 金币与 1.5 秒 25% 移速（对每名敌方英雄独立计算 30 秒冷却）。",
    "baseScore": 79,
    "winRate": 50.42,
    "pickRate": 0.73,
    "games": 26400,
    "tags": [
      "五目标独立打钱",
      "每30秒一轮150金",
      "消耗加速兼备"
    ],
    "aliases": [
      "夺金"
    ],
    "pinyin": "dj goldrend",
    "tips": "注意冷却是按「每名敌方英雄」独立算 30 秒！韦鲁斯、泽拉斯、冰鸟、提莫、大头一轮 AOE 蹭遍对面五人就能进账 150 金加五段爆发消耗，经济滚雪球飞快。",
    "bestRoles": [
      "marksman",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "varus",
      "xerath",
      "anivia",
      "teemo",
      "heimerdinger"
    ],
    "synergyAugmentIds": [
      "giftofthe_drowned",
      "rise",
      "veil_of_warding",
      "aram_fey_magic"
    ],
    "buildPatch": {
      "addItemIds": [
        "2503",
        "6655"
      ],
      "note": "已选【夺金】：对 5 名敌方英雄独立计 30 秒冷却，范围 Poke 技能每半分钟蹭遍全队即可极速刷钱提早六神装",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "高频范围消耗卡点收割全队赏金"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/goldrend_small.png"
  },
  {
    "id": "final_form",
    "name": "最终形态",
    "enName": "FinalForm",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "施放终极技能后10秒内获 50% 最大生命护盾、20% 全能吸血与 30% 移速",
    "description": "施放终极技能后进入 10 秒最终形态：立即获得 50% 最大生命值护盾、20% 全能吸血与 30% 额外移动速度（20 秒冷却）。",
    "baseScore": 79,
    "winRate": 50.4,
    "pickRate": 2.14,
    "games": 77591,
    "tags": [
      "开大50%最大生命盾",
      "20%全能吸血+30%移速",
      "20秒短CD形态怪神牌"
    ],
    "aliases": [
      "最终形态"
    ],
    "pinyin": "zzxt final form",
    "tips": "内置冷却仅 20 秒！杰斯、妖姬、卡萨丁、泽丽、盲僧等短 CD 大招/切换形态英雄每 20 秒就能开一次半管血巨盾+20%吸血+30%移速，超模到离谱！",
    "bestRoles": [
      "assassin",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "leesin",
      "leblanc",
      "jayce",
      "zeri",
      "kassadin"
    ],
    "synergyAugmentIds": [
      "aram_purist_caster",
      "veil_of_warding",
      "third_times_the_harm",
      "bonk"
    ],
    "buildPatch": {
      "addItemIds": [
        "3073",
        "3118",
        "6696"
      ],
      "note": "已选【最终形态】：内置冷却仅 20 秒，短大招英雄或补大招急速装（【海克斯注力刚壁 / 残疫 / 公理圆弧】）几乎每波交锋都能顶半管血盾冲脸",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "压低终极技能冷却，卡满 20 秒内置冷却高频变身"
        },
        {
          "statKey": "health",
          "reason": "抬高开大瞬间 50% 最大生命值护盾厚度"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/finalform_small.png"
  },
  {
    "id": "mosh_monster",
    "name": "热舞怪兽",
    "enName": "MoshMonster",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "持续型大招开启期间获300~750生命并减速周围50%，参与击杀永久成长血量与减速圈",
    "description": "仅持续型大招英雄可刷出：大招开启期间获得 300~750 额外生命值并使周围 350 码敌人减速 50%；参与击杀永久提升该额外生命值与减速半径（开大期间击杀三倍成长！）。",
    "baseScore": 78,
    "winRate": 49.97,
    "pickRate": 0.22,
    "games": 8147,
    "tags": [
      "开大巨额加血+50%减速圈",
      "开大助攻三倍永久成长",
      "奥拉夫炼金剑魔"
    ],
    "aliases": [
      "热舞怪兽"
    ],
    "pinyin": "rwgs mosh monster",
    "tips": "奥拉夫、辛吉德、锐雯、剑魔、俄洛伊开大冲阵自带冰杖级 50% 强减速光环加几百血，开大期间混几个头后减速圈大到覆盖半座桥！",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "olaf",
      "singed",
      "riven",
      "aatrox",
      "illaoi"
    ],
    "synergyAugmentIds": [
      "get_jinxed",
      "kill_secured",
      "aram_circleof_death",
      "aram_stuck_in_here_with_me"
    ],
    "buildPatch": {
      "addItemIds": [
        "3073",
        "6610",
        "3065"
      ],
      "note": "已选【热舞怪兽】：开大期间参与击杀享 3 倍永久成长，可补大招急速与持续战装备确保每波团战开大收割",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短大招冷却以更频繁开启强化光环叠三倍成长"
        },
        {
          "statKey": "health",
          "reason": "叠加基础坦度支撑开大冲入人群粘人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_prismatic.png"
  },
  {
    "id": "mystic_punch",
    "name": "秘术冲拳",
    "enName": "ARAM_MysticPunch",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "每次触发攻击特效使你的所有技能剩余冷却时间直接缩减 1.25 秒",
    "description": "你的普通攻击（及附带攻击特效的技能）每次触发攻击特效时，都会使你所有技能的剩余冷却时间直接缩短 1.25 秒！",
    "baseScore": 78,
    "winRate": 49.85,
    "pickRate": 2.23,
    "games": 80828,
    "tags": [
      "每A减1.25秒全技能CD",
      "虚幻武器零CD神搭",
      "狗熊人马剑姬贾克斯"
    ],
    "aliases": [
      "秘术冲拳",
      "冲拳"
    ],
    "pinyin": "mscq mishuchongquan mystic punch",
    "tips": "沃利贝尔（Q/W 无限咬无限拍盾！）、赫卡里姆、菲奥娜、永恩、贾克斯、剑圣、EZ 拿到直接化身永动机；若再配【虚幻武器 / 双刀流 / 羊刀】技能直接零冷却！",
    "bestRoles": [
      "fighter",
      "tank",
      "assassin"
    ],
    "bestChampionIds": [
      "volibear",
      "hecarim",
      "fiora",
      "yone",
      "jax"
    ],
    "synergyAugmentIds": [
      "golden_snowball",
      "aram_dashing",
      "poltergeist",
      "upgrade_ravenous"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "3124",
        "3153"
      ],
      "note": "已选【秘术冲拳】：每次攻击特效直接减全技能 1.25 秒冷却，搭配高攻速或【三相之力 / 鬼索的狂暴之刃 / 破败】实现无缝无限技能",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "攻速越快每秒削减的技能冷却秒数越多"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/mysticpunch_small.png"
  },
  {
    "id": "courageofthe_colossus",
    "name": "巨像的勇气",
    "enName": "ARAM_CourageoftheColossus",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "每次定身或缚地敌方英雄获得 150~450（+4%最大生命）可叠加护盾",
    "description": "每次定身或缚地敌方英雄时，获得持续 3 秒、吸收 150~450（+4%最大生命值）伤害的护盾（每次施法 5 秒冷却，不同技能触发的护盾值可叠加）。",
    "baseScore": 76,
    "winRate": 49.07,
    "pickRate": 1.3,
    "games": 47205,
    "tags": [
      "硬控即刷厚盾",
      "多控制护盾叠加",
      "开团前排神牌"
    ],
    "aliases": [
      "巨像的勇气",
      "巨像"
    ],
    "pinyin": "jxdyq jx juxiangdeyongqi courageofthe colossus",
    "tips": "注意冷却是按「每次独立施法」计 5 秒！锐雯（Q3+W 连控叠双盾！）、茂凯、蕾欧娜、阿利斯塔、泰坦一套多段控制下去瞬间叠出上千护盾无伤开团。",
    "bestRoles": [
      "tank",
      "support"
    ],
    "bestChampionIds": [
      "riven",
      "maokai",
      "zilean",
      "leona",
      "alistar"
    ],
    "synergyAugmentIds": [
      "aram_searing_dawn",
      "aram_endless_hunt",
      "aram_upgrade_sheen",
      "its_go_time"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2502",
        "3119"
      ],
      "note": "已选【巨像的勇气】：多段硬控可连续叠加最大生命护盾，搭配【心之钢 / 末日寒冬(凛冬之临) / 无终恨意】进场肉到绝望",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短各控制技能冷却，团战无缝续满巨像护盾"
        },
        {
          "statKey": "health",
          "reason": "提升每次定身触发的最大生命百分比护盾值"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/courageofthecolossus_small.png"
  },
  {
    "id": "ominous_pact",
    "name": "不祥契约",
    "enName": "OminousPact",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "施法消耗5%当前生命，随已损失生命值获得至多150法强、50%移速与20%全能吸血",
    "description": "你的技能每次施放会额外消耗 5% 当前生命值；作为回报，根据自身已损失生命值比例（30% 血时吃满）动态获得至多 75~150 法强、50% 额外移速与 20% 全能吸血。",
    "baseScore": 76,
    "winRate": 49.07,
    "pickRate": 1.01,
    "games": 36689,
    "tags": [
      "自扣当前血换法强移速吸血",
      "吸血鬼铁男绝配",
      "最高20%全能吸血"
    ],
    "aliases": [
      "不祥契约"
    ],
    "pinyin": "bxqy ominous pact",
    "tips": "弗拉基米尔、维克托、莫德凯撒、辛吉德拿到极猛：扣的是「当前生命值」所以残血几乎不扣血，却能白拿 150 法强 + 50% 移速 + 20% 全能吸血反手把血吸回来！纯脆皮无回复长手法师慎选。",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "viktor",
      "vladimir",
      "varus",
      "mordekaiser",
      "singed"
    ],
    "synergyAugmentIds": [
      "aram_tap_dancer",
      "aram_pandoras_box",
      "aram_minionmancer",
      "tickle_monster"
    ],
    "buildPatch": {
      "addItemIds": [
        "4633",
        "3065",
        "3157"
      ],
      "note": "已选【不祥契约】：压低血线可获高达 150 法强、50% 移速与 20% 全能吸血，配【裂隙制造者 + 振奋盔甲】半血锁血站撸极强",
      "anvilBoosts": [
        {
          "statKey": "omnivamp",
          "reason": "与残血 20% 全能吸血叠加抵消技能自损血量"
        },
        {
          "statKey": "health",
          "reason": "更高血量池让半血安全线更厚防被斩杀"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/wisdomofages_small.png"
  },
  {
    "id": "blade_waltz",
    "name": "利刃华尔兹",
    "enName": "ARAM_BladeWaltz",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "获召唤师技能：进入不可选取状态对敌群连续瞬移突斩 8 次并附带 50% 攻击特效",
    "description": "将一个召唤师技能替换为【利刃华尔兹】（45 秒冷却）：进入不可选取无敌状态，在 1.75 秒内对附近敌方英雄连续瞬移斩击至多 8 次，造成高额物理伤害并每次施加 50% 效能的攻击特效！",
    "baseScore": 76,
    "winRate": 49.04,
    "pickRate": 0.81,
    "games": 29588,
    "tags": [
      "1.75秒不可选取无敌",
      "8段斩击触发特效",
      "老版剑姬大招重现"
    ],
    "aliases": [
      "利刃华尔兹",
      "华尔兹",
      "利刃",
      "剑姬老R"
    ],
    "pinyin": "lrhez lirenhuaerzi",
    "tips": "易大师、厄加特、稻草人（开大进场接华尔兹不可选取吸满全场！）、贝蕾亚与刺客进场规避集火并连触发 8 次攻击特效的集锦神技！",
    "bestRoles": [
      "fighter",
      "assassin",
      "tank"
    ],
    "bestChampionIds": [
      "masteryi",
      "fiddlesticks",
      "urgot",
      "tahmkench",
      "briar"
    ],
    "synergyAugmentIds": [
      "aram_earthwake",
      "aram_juiced",
      "double_time",
      "aram_double_tap"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "6676",
        "3074"
      ],
      "note": "已选【利刃华尔兹】：8 段不可选取斩击均可触发 50% 攻击特效与处决，物理系配【破败 / 收集者 / 贪欲九头蛇】进场清残血无解",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "放大 8 段物理突斩总伤害"
        },
        {
          "statKey": "penetration",
          "reason": "提高多段物理斩击对后排脆皮的秒杀线"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/bladewaltz_small.png"
  },
  {
    "id": "big_shot",
    "name": "大腕",
    "enName": "BigShot",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "75%总攻速转化为暴击伤害，并额外获得+40攻击力、+10%额外攻击力与+35%爆伤",
    "description": "将你 75% 的总攻击速度转化为暴击伤害（每 1% 攻速转 0.67% 暴击伤害），并立即额外获得 40 攻击力、10% 额外攻击力与 35% 暴击伤害！",
    "baseScore": 76,
    "winRate": 48.96,
    "pickRate": 2.33,
    "games": 84597,
    "tags": [
      "攻速转海量爆伤",
      "+40AD+35%爆伤",
      "一枪秒人重炮"
    ],
    "aliases": [
      "大腕"
    ],
    "pinyin": "dw big shot",
    "tips": "注意它会吃掉你 75% 的总攻速换成恐怖爆伤——所以千万别给纯平A攻速流拿，而是给卢锡安（大招子弹数吃攻速转爆伤）、船长（一桶毁天灭地！）、斯莫德、烬、男枪或配【珠光护手】的技能暴击英雄拿，一发暴击三四千！",
    "bestRoles": [
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "lucian",
      "gangplank",
      "smolder",
      "akshan",
      "samira"
    ],
    "synergyAugmentIds": [
      "jeweled_gauntlet",
      "aram_stats_on_stats_on_stats",
      "jeweled_bracelet",
      "aram_endless_hunt"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "6676",
        "3036"
      ],
      "note": "已选【大腕】：攻速已被转化为海量暴击伤害，优先堆满 100% 暴击率与高攻击/穿甲（【无尽之刃 + 收集者 + 大穿甲】）走一击必杀重炮流",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "超高暴击伤害面板下必须优先凑满 100% 暴击率"
        },
        {
          "statKey": "ad",
          "reason": "享受 +10% 额外 AD 与巨额爆伤双重放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/bigshot_small.png"
  },
  {
    "id": "jeweled_gauntlet",
    "name": "珠光护手",
    "enName": "ARAM_JeweledGauntlet",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "你的所有技能均可产生暴击（145%+爆伤），并获得 25%（每100AP+4.5%）暴击率",
    "description": "你的技能现在可以产生暴击（造成 145% + 额外暴击伤害），并立即获得 25%（每拥有 100 法术强度额外 +4.5%）暴击几率（与珠光手镯同拿时大招可触发双重暴击）。",
    "baseScore": 76,
    "winRate": 48.89,
    "pickRate": 7.37,
    "games": 267529,
    "tags": [
      "全技能可暴击",
      "法强自动转暴击率",
      "爆发核弹T0"
    ],
    "aliases": [
      "珠光护手",
      "宝石手套",
      "法爆",
      "珠光"
    ],
    "pinyin": "zghs zghuoshou bsshou fabao",
    "tips": "斯莫德、佛耶戈、卢锡安、尼菈、库奇及所有爆发法师/物理技能刺客的核弹神牌！法系堆到五六百法强自带 50%+ 暴击，跨界补一把无尽之刃或拿暴击锻体直接一发技能秒全场！",
    "bestRoles": [
      "marksman",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "smolder",
      "viego",
      "lucian",
      "nilah",
      "corki"
    ],
    "synergyAugmentIds": [
      "big_shot",
      "mosh_monster",
      "jeweled_bracelet",
      "terraind"
    ],
    "specialBonuses": [
      {
        "modeTag": "海斗机制亮点",
        "effect": "法强自动提供额外暴击率，搭配暴击锻体或无尽之刃极易达成满爆核弹",
        "scoreBonus": 4
      }
    ],
    "buildPatch": {
      "addItemIds": [
        "4645",
        "3031",
        "3089"
      ],
      "note": "已选【珠光护手】：全技能可暴击且吃额外爆伤，法系优先【影焰 + 大帽】（满装可跨界补【无尽之刃】+30%爆伤），物理技能流直奔【无尽之刃】",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "将技能暴击率推向 100% 并直接放大技能暴击伤害"
        },
        {
          "statKey": "ap",
          "reason": "法强同时提升技能基础伤害与额外暴击率转化"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/jeweledgauntlet_small.png"
  },
  {
    "id": "echo_cast",
    "name": "回响施放",
    "enName": "EchoCast",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "施放指定技能时派出不可选取分身冲向鼠标位置，0.25秒后再次完整施放该技能",
    "description": "升级你的一个指定技能：每次施放该技能时，召唤一个不可选取的复制体以 1000 移速冲向鼠标指针位置（最远 500 码），并在 0.25 秒后完整复刻再放一次该技能！",
    "baseScore": 76,
    "winRate": 48.87,
    "pickRate": 0.9,
    "games": 32794,
    "tags": [
      "分身前冲双倍技能",
      "卡牌胜率65%神牌",
      "安全距离双连控/双爆发"
    ],
    "aliases": [
      "回响施放"
    ],
    "pinyin": "hxsf echo cast",
    "tips": "崔斯特（卡牌大师拿到胜率高达 65.19%！本体黄牌+分身冲上去再甩一张牌双倍控杀）、妮蔻、布里茨（分身往前跑 500 码再出钩！）、阿萝拉拿到直接改变英雄上限！施法时记得把鼠标指向想要分身前压的方向。",
    "bestRoles": [
      "marksman",
      "mage"
    ],
    "bestChampionIds": [
      "twistedfate",
      "neeko",
      "blitzcrank",
      "aurora",
      "renekton"
    ],
    "synergyAugmentIds": [
      "recoil",
      "trusty_weapon",
      "aram_scoped_weapons",
      "glass_cannon"
    ],
    "buildPatch": {
      "addItemIds": [
        "3100",
        "3089",
        "3158"
      ],
      "note": "已选【回响施放】：单次施法打出本体+前突分身双倍技能效果，优先堆技能急速与核心爆发装最大化双施法压制力",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短强化技能冷却，高频召唤分身打出双倍控制与爆发"
        },
        {
          "statKey": "ap",
          "reason": "本体与分身两段技能同时吃满法强收益"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_prismatic.png"
  },
  {
    "id": "masterof_duality",
    "name": "物法皆修",
    "enName": "ARAM_MasterofDuality",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "每次普攻无限叠加法术强度，每次技能伤害无限叠加额外攻击力（持续交战不掉）",
    "description": "普攻命中获得 6~18 法术强度，伤害型技能每次施法获得 3~9 额外攻击力（持续 5 秒，持续攻击或施法即无限叠加并刷新持续时间！）。",
    "baseScore": 75,
    "winRate": 48.86,
    "pickRate": 1.14,
    "games": 41253,
    "tags": [
      "平A无限叠AP",
      "放技能无限叠AD",
      "双修与法转物天花板"
    ],
    "aliases": [
      "物法皆修",
      "双修大师"
    ],
    "pinyin": "wfjx wufajiexiu masterof duality",
    "tips": "凯尔、赵信、龙女、大嘴、贾克斯、卡莎、韦鲁斯只要团战不断平 A，十秒就能叠出两三百法强；若再配【魔法转物理 + 羊刀/飓风】，叠出的海量法强还会实时全变攻击力！",
    "bestRoles": [
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "xinzhao",
      "yunara",
      "kayle",
      "malphite",
      "shyvana"
    ],
    "synergyAugmentIds": [
      "aram_fey_magic",
      "overkill",
      "missile_split",
      "aram_tap_dancer"
    ],
    "buildPatch": {
      "addItemIds": [
        "3124",
        "3115",
        "3085"
      ],
      "note": "已选【物法皆修】：攻击频率直接决定法强无限叠层速度，核心必绑【鬼索的狂暴之刃 + 纳什之牙 / 卢安娜的飓风】一秒叠数十点面板",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "攻速越快，团战几秒内叠出的无限法强越高"
        },
        {
          "statKey": "omnivamp",
          "reason": "拉长团战站撸存活秒数即可把双攻叠上天际"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/masterofduality_small.png"
  },
  {
    "id": "third_times_the_harm",
    "name": "伤不过三",
    "enName": "ThirdTimesTheHarm",
    "tier": "prismatic",
    "category": "onhit",
    "shortDesc": "对同一英雄每第3次普攻造成6%/3%最大生命真实伤害，且每次触发永久成长该真伤",
    "description": "普通攻击对敌方英雄施加 4 秒印记，每第 3 次攻击特效命中同一目标会获得 1 层永久层数，并造成近战 6% / 远程 3% 目标最大生命值（外加每层 +10/+5 固定值）的额外真实伤害！",
    "baseScore": 75,
    "winRate": 48.8,
    "pickRate": 0.79,
    "games": 28796,
    "tags": [
      "自带薇恩W三环真伤",
      "触发永久无限涨真伤",
      "卡特大招秒叠层"
    ],
    "aliases": [
      "伤不过三"
    ],
    "pinyin": "sbgs third times the harm",
    "tips": "卡特琳娜（开大转圈附带攻击特效，一秒打出好几次三环真伤且疯狂叠永久层数，胜率暴涨 +11%！）、卑尔维斯、龙女、狼人、赵信、剑圣拿到打坦克跟切纸一样！",
    "bestRoles": [
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "katarina",
      "belveth",
      "shyvana",
      "warwick",
      "xinzhao"
    ],
    "synergyAugmentIds": [
      "aram_dashing",
      "lich_brain",
      "aram_ultimate_unstoppable",
      "celestial_body"
    ],
    "buildPatch": {
      "addItemIds": [
        "3124",
        "3153",
        "6672"
      ],
      "note": "已选【伤不过三】：等于全员自带无限成长的薇恩三环真伤！【鬼索的狂暴之刃】幻影打击可极速触发三环真伤与永久叠层",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "攻速直接决定打出每第 3 击百分比真伤的频率"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/silverbeats_small.png"
  },
  {
    "id": "prom_queen",
    "name": "舞会女王",
    "enName": "PromQueen",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "每35秒宝冠降临自动开启6秒洛大招：+50%移速并击倒魅惑所有撞到的敌人1.5秒",
    "description": "每 35 秒头顶降下闪耀宝冠（提前 2.5 秒预警），随后自动开启持续 6 秒的洛终极技能【惊鸿过隙】：获得幽灵状态与 50% 额外移速，撞到的所有敌方英雄都会被击倒并魅惑 1.5 秒！",
    "baseScore": 75,
    "winRate": 48.59,
    "pickRate": 0.28,
    "games": 10348,
    "tags": [
      "每35秒自动洛大招",
      "撞人集体魅惑1.5秒",
      "前排冲阵团控神技"
    ],
    "aliases": [
      "舞会女王"
    ],
    "pinyin": "whnw prom queen",
    "tips": "看到自己头顶宝冠开始下落（2.5 秒倒计时）就立刻捏好雪球或加速往前压！塔里克（魅惑接E眩晕必中！）、瑟提、塞恩、派克、石头人开着 50% 加速在五人堆里跑一圈全员魅惑 1.5 秒！",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "taric",
      "sett",
      "sion",
      "pyke",
      "malphite"
    ],
    "synergyAugmentIds": [
      "aram_ice_cold",
      "infinite_recursion",
      "fish_bait",
      "aram_firefox"
    ],
    "buildPatch": {
      "addItemIds": [
        "2065",
        "3742"
      ],
      "note": "已选【舞会女王】：宝冠落地后 6 秒内碰谁魅惑谁，搭配移速防装或【舒瑞娅的战歌 / 亡者的板甲】一轮冲刺即可串烧魅惑敌方后排",
      "anvilBoosts": [
        {
          "statKey": "movespeed",
          "reason": "6 秒魅惑持续期间移速越快，能撞到魅惑的敌人越多"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/promqueen_small.png"
  },
  {
    "id": "biggest_snowball_ever",
    "name": "史上最大雪球",
    "enName": "BiggestSnowballEver",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "雪球获100急速且变为无视小兵的巨型雪球，砸中英雄范围爆炸造成高额魔伤并群体击飞！",
    "description": "升级你的雪球（未带雪球可替换召唤师技能获得）：雪球获得 100 技能急速、体积巨幅变大且直接穿透小兵与野怪（沿途眩晕小兵），命中敌方英雄时大范围爆炸造成 200~350（+100%额外AD/+60%AP）魔法伤害、群体击飞 0.75 秒并减速 20%！",
    "baseScore": 75,
    "winRate": 48.57,
    "pickRate": 1.9,
    "games": 69163,
    "tags": [
      "穿兵巨型雪球",
      "远程群体击飞核弹",
      "雪球100急速几秒一个"
    ],
    "aliases": [
      "史上最大雪球"
    ],
    "pinyin": "sszdxq biggest snowball ever",
    "tips": "最爽的一点是「直接无视穿过整波兵线」！对面躲在兵后面完全没用，十几秒一个远程石头人小大招直接把后排炸飞（光靠一段砸人打 Poke 击飞都不用二段飞过去送！亚索队友更是能直接接大！）。",
    "bestRoles": [
      "assassin",
      "tank",
      "fighter"
    ],
    "bestChampionIds": [
      "lucian",
      "lissandra",
      "tryndamere",
      "zoe",
      "udyr"
    ],
    "synergyAugmentIds": [
      "aram_draw_your_sword",
      "courageofthe_colossus",
      "aram_searing_dawn",
      "aram_snowday"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/biggestsnowballever_small.png"
  },
  {
    "id": "squishy_slappy_grab",
    "name": "软弹啪叽抓",
    "enName": "SquishySlappyGrab",
    "tier": "prismatic",
    "category": "utility",
    "shortDesc": "靠近敌人自动伸出灵链栓住800码全体敌军，下次普攻把所有人一把拽到脸上眩晕并获双抗盾",
    "description": "敌方进入 450 码后 1.5 秒自动向 800 码内所有敌方英雄射出灵链（30 秒冷却）；4 秒内你的下一次普攻会将所有被链住的敌人强行拽向你 350~450 码、造成 15% 额外生命魔伤与短暂眩晕，并按拉拽人数为你叠加高额双抗护盾！",
    "baseScore": 75,
    "winRate": 48.45,
    "pickRate": 0.7,
    "games": 25507,
    "tags": [
      "平A集体五人拉拽聚怪",
      "按人数叠70%双抗厚盾",
      "开团毁天灭地"
    ],
    "aliases": [
      "软弹啪叽抓"
    ],
    "pinyin": "rdpjz squishy slappy grab",
    "tips": "皇子、石头人、酒桶、塞恩、龙女进场挂上链子平 A 一下，直接像发条大招一样把对面分散的五个人全扯到一块，己方队友随便接个 AOE 直接团灭！",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "jarvaniv",
      "malphite",
      "gragas",
      "sion",
      "shyvana"
    ],
    "synergyAugmentIds": [
      "flashy",
      "deft",
      "aram_stats_on_stats",
      "aram_pandoras_box"
    ],
    "buildPatch": {
      "addItemIds": [
        "6665",
        "2502",
        "3084"
      ],
      "note": "已选【软弹啪叽抓】：拉人伤害吃 15% 额外生命值，且每拉一人生成的护盾享 70% 额外双抗加成，纯肉双抗前排开团无敌",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "每拉中一人生成的护盾都享有 70% 额外护甲+70% 额外魔抗加成"
        },
        {
          "statKey": "health",
          "reason": "提升集体拉拽的额外生命值魔法伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/squishyslappygrab_small.png"
  },
  {
    "id": "totentanz",
    "name": "死之舞",
    "enName": "Totentanz",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "获召唤师技能：闪烁进场6秒无敌锁血，6秒内参与击杀则瞬回出生点并巨额回血，未杀敌则直接处决自己！",
    "description": "将一个召唤师技能替换为【与死亡共舞一曲】：闪烁进场签下 6 秒生死契约，期间免疫死亡（最低锁 25 血，血上限随秒数下压）；6 秒内若成功参与击杀英雄，立即解除契约瞬移返回原地、回复 250~1000（+1000%穿甲/法穿）血量并返还 20 秒冷却；若 6 秒内一人未杀则被拽回深渊直接处决！",
    "baseScore": 74,
    "winRate": 48.1,
    "pickRate": 0.4,
    "games": 14426,
    "tags": [
      "6秒无敌强换后排",
      "拿到助攻即满血瞬移撤退",
      "6秒没杀到人自己必死！"
    ],
    "aliases": [
      "死之舞"
    ],
    "pinyin": "szw totentanz",
    "tips": "高风险高上限刺客神牌！卡萨丁、奇亚娜、飞机、纳亚菲利、男刀千万别在双方满血对峙时乱按——专门盯着对面半血残血C位按契约闪进去无敌强杀（或蹭个助攻），杀完自动满血瞬移回安全位置，零代价万军丛中取首级！",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "kassadin",
      "yunara",
      "qiyana",
      "corki",
      "naafiri"
    ],
    "synergyAugmentIds": [
      "bouncing_bees",
      "aram_symphonyof_war",
      "aram_double_tap",
      "giant_slayer"
    ],
    "buildPatch": {
      "addItemIds": [
        "6676",
        "4645",
        "3142"
      ],
      "note": "已选【死之舞】：务必在敌方出现残血可斩杀目标时再开启 6 秒契约进场！高穿甲/法穿既能确保 6 秒内必拿击杀履约，又能按 10 倍穿透放大履约回血",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "既确保 6 秒契约期内稳定斩杀履约，每 1 点固定穿透还额外+10点履约回血"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/totentanz_small.png"
  },
  {
    "id": "cant_touch_this",
    "name": "你摸不到",
    "enName": "ARAM_CantTouchThis",
    "tier": "prismatic",
    "category": "survivability",
    "shortDesc": "施放终极技能后立即获得持续 2 秒的完全免疫伤害无敌状态（8秒冷却）",
    "description": "施放你的终极技能后，立即进入持续 2 秒的完全免疫伤害无敌状态（仅 8 秒内置冷却！）。",
    "baseScore": 72,
    "winRate": 47.38,
    "pickRate": 1.49,
    "games": 54191,
    "tags": [
      "开大2秒无敌",
      "8秒超短内置冷却！",
      "蜘蛛杰斯乌迪尔卡特神牌"
    ],
    "aliases": [
      "你摸不到",
      "别想碰我",
      "无敌大招",
      "摸不到"
    ],
    "pinyin": "nmbd nimobudao bxpw biexiangpengwo",
    "tips": "注意内置冷却只有 8 秒！伊莉丝（变蜘蛛形态就算开大，每 8 秒白嫖一次 2 秒真无敌！）、杰斯（切形态触发）、乌迪尔（觉醒触发）、乐芙兰、卡特琳娜、派克进场开大 2 秒完全不掉血，刺客与形态英雄天胡保命牌！",
    "bestRoles": [
      "assassin"
    ],
    "bestChampionIds": [
      "elise",
      "katarina",
      "leblanc",
      "udyr",
      "jayce"
    ],
    "synergyAugmentIds": [
      "fish_bait",
      "apex_inventor",
      "giftofthe_drowned",
      "poltergeist"
    ],
    "buildPatch": {
      "addItemIds": [
        "3157",
        "6696"
      ],
      "note": "已选【你摸不到】：开大即享 2 秒无敌（8 秒内置CD），爆发刺客/法师进场打满 2 秒无敌爆发后再接【中娅沙漏】2.5 秒凝滞，团战足足 4.5 秒无法被杀！",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "压低大招冷却更频繁触发 2 秒无敌窗口"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/canttouchthis_small.png"
  },
  {
    "id": "ultimate_awakening",
    "name": "终极唤醒",
    "enName": "UltimateAwakening",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "+30大招急速；施放终极技能立即重置全部基础技能冷却，并获15秒300基础技能急速！",
    "description": "获得 30 终极技能急速；施放终极技能时立即重置所有基础技能的冷却时间，并在接下来 15 秒内获得高达 300 基础技能急速（20 秒内置冷却）！",
    "baseScore": 72,
    "winRate": 47.35,
    "pickRate": 2.06,
    "games": 74961,
    "tags": [
      "开大重置全小技能",
      "开大15秒真无限火力(300急速)",
      "+30大招急速"
    ],
    "aliases": [
      "终极唤醒"
    ],
    "pinyin": "zjhx ultimate awakening",
    "tips": "赫卡里姆、嘉文四世（EQ 挑飞接 R 瞬间重置 EQ 再挑飞，随后 15 秒 300 急速无限 EQ！）、璐璐、鳄鱼、龙女、锐雯：先打完一轮 QWE 再按 R 瞬间全刷新，接下来 15 秒直接进入官方无限火力模式！",
    "bestRoles": [
      "tank",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "hecarim",
      "jarvaniv",
      "lulu",
      "renekton",
      "shyvana"
    ],
    "synergyAugmentIds": [
      "aram_endless_hunt",
      "aram_spirit_bomb",
      "double_defense",
      "sound_barrier"
    ],
    "buildPatch": {
      "addItemIds": [
        "3073",
        "6696",
        "3118",
        "3003"
      ],
      "note": "已选【终极唤醒】：开大即送全技能刷新+15秒300急速无限火力！搭配大招急速装（【公理圆弧 / 海克斯注力刚壁 / 残疫】）与足额蓝量装每波团都开无限火力",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短大招冷却以更频繁开启 15 秒 300 急速狂暴状态"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/zerohour_small.png"
  },
  {
    "id": "overloaded",
    "name": "超负荷",
    "enName": "Overloaded",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "每当你施放任何其他技能时，都会立即完全重置你的【指定】技能冷却时间！",
    "description": "升级你的一个指定技能：每当你施放任何一个其他技能时，该指定技能的冷却时间都会立即被完全重置归零！",
    "baseScore": 70,
    "winRate": 46.25,
    "pickRate": 1.61,
    "games": 58395,
    "tags": [
      "放任意技能秒刷指定技能！",
      "奇亚娜瑞兹蜘蛛艾翁无限连",
      "真正的零CD永动机"
    ],
    "aliases": [
      "超负荷"
    ],
    "pinyin": "cfh overloaded",
    "tips": "奇亚娜（放 W/E 秒刷 Q，无限隐身草 Q 或斩杀岩 Q，胜率暴涨 +6%！）、瑞兹（原本就刷 Q，现在连 W 禁锢或 E 都能无限互刷！）、艾翁（无限种豆套盾或无限放根深敌固！）、伊芙琳、蜘蛛一旦刷在主力技能上，按一下别的键就重置，零冷却滚键盘！",
    "bestRoles": [
      "mage"
    ],
    "bestChampionIds": [
      "qiyana",
      "ryze",
      "evelynn",
      "ivern",
      "elise"
    ],
    "synergyAugmentIds": [
      "aram_rabble_rousing",
      "aram_overflow",
      "aram_stuck_in_here_with_me",
      "totentanz"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "3004",
        "2503"
      ],
      "note": "已选【超负荷】：其他技能每次施放都会秒刷你的强化技能，一秒两三发技能蓝条瞬间见底，有蓝英雄必须优先做【大天使 / 魔宗 / 黯炎火炬】撑满蓝池",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短其他触发器技能的冷却=每秒无限重置强化主技能"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_prismatic.png"
  },
  {
    "id": "surge_field",
    "name": "电涌力场",
    "enName": "SurgeField",
    "tier": "prismatic",
    "category": "haste",
    "shortDesc": "获召唤师技能【电涌力场】：脚下展开10秒领域获+150技能急速、+40%移速且所有伤敌追射30%魔伤飞弹",
    "description": "将一个召唤师技能替换为【电涌力场】：在脚下召唤持续 10 秒的 300 码电涌领域（首次走出力场时力场会自动跟随瞬移到你新位置一次！）；站在力场内你直接获得 150 技能急速、40% 移动速度，且你对敌方英雄造成的任何伤害都会自动追射造成 30% 折前伤害的魔法飞弹！",
    "baseScore": 68,
    "winRate": 45.27,
    "pickRate": 0.19,
    "games": 6793,
    "tags": [
      "10秒领域内+150急速+40%移速",
      "所有伤害额外追射30%折前魔伤！",
      "首次出圈力场自动跟随一次"
    ],
    "aliases": [
      "电涌力场"
    ],
    "pinyin": "dylc surge field",
    "tips": "开团站定输出时按电涌力场=直接开启 10 秒「150急速无限火力 + 全伤害增幅30%折前魔伤」！记住小细节：第一次走出力场圈时力场会自动瞬移跟上你一次，所以完全支持往前追进一步继续站在圈里狂轰滥炸！",
    "bestRoles": [
      "mage",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "xerath",
      "heimerdinger",
      "karthus",
      "ashe",
      "missfortune"
    ],
    "synergyAugmentIds": [
      "erosion",
      "aram_leg_day",
      "aram_upgrade_ie",
      "specialized_empowerment"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "2503"
      ],
      "note": "已选【电涌力场】：开启力场的 10 秒内享 150 技能急速与 30% 折前魔伤飞弹，备足法力池即可在力场开启窗口倾泻十几个技能融化全队",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "力场追射按你触发伤害的 30%「折前」数值结算魔法飞弹，法穿收益极高"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/surgefield_small.png"
  },
  {
    "id": "rise",
    "name": "登峰造极境",
    "enName": "RISE",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "大招伤害参与击杀英雄后5秒内可免费重放一次大招（至多连重放2次，且每次重放伤害递增+25%！）",
    "description": "用你的终极技能伤害敌方英雄并在 3 秒内将其击杀时，5 秒内可免费再次施放一次该终极技能（单次初始大招至多触发 2 次重放，合计连放 3 次大招！且每次重放的伤害比上一次递增提升 25%！）！",
    "baseScore": 64,
    "winRate": 43.75,
    "pickRate": 0.98,
    "games": 35421,
    "tags": [
      "大招杀人连放3次大招！",
      "二段+25%伤/三段+56%伤",
      "收割型爆发大招上限牌"
    ],
    "aliases": [
      "登峰造极境"
    ],
    "pinyin": "dfzjj rise",
    "tips": "注意触发条件比【终极刷新】严格——必须先用大招打中目标并在 3 秒内拿到击杀（所以纯控制无伤大招别选）！专门留大招去斩杀对面残血第一人，杀掉瞬间解锁 +25% 伤害的第二发大招，再杀再解锁第三发大招完成一人毁灭团战！",
    "bestRoles": [
      "marksman",
      "fighter",
      "mage"
    ],
    "bestChampionIds": [
      "warwick",
      "nocturne",
      "azir",
      "reksai",
      "tristana"
    ],
    "synergyAugmentIds": [
      "goldrend",
      "hand_of_baron",
      "bouncing_bees",
      "its_go_time"
    ],
    "buildPatch": {
      "addItemIds": [
        "6676",
        "4645",
        "3089"
      ],
      "note": "已选【登峰造极境】：务必捏住大招瞄准敌方半血/残血目标确保 3 秒内击杀触发重放！搭配【收集者 / 影焰】斩杀装可极大幅度提高首杀刷新成功率",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "确保第一发大招稳稳斩杀目标解锁 +25% 递增的二三段连环大招"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/zerohour_large.png"
  },
  {
    "id": "glass_cannon",
    "name": "玻璃大炮",
    "enName": "GlassCannon",
    "tier": "prismatic",
    "category": "damage",
    "shortDesc": "最大生命值被永久锁定在70%上限不可超过，换取你造成的所有伤害额外附带25%/15%折前真实伤害！",
    "description": "你的生命值上限被锁定在最大生命值的 70%（任何治疗与机制均无法超过 70% 血条阈值）；作为回报，你造成的所有伤害都会额外附带相当于折前伤害 25%（近战）/ 15%（远程）的真实伤害！",
    "baseScore": 64,
    "winRate": 43.5,
    "pickRate": 0.81,
    "games": 29562,
    "tags": [
      "锁死70%血上限",
      "全伤害附15%~25%折前真伤！",
      "冰鸟死歌超远炮台专属"
    ],
    "aliases": [
      "玻璃大炮",
      "大炮",
      "脆皮炮台"
    ],
    "pinyin": "bldp bolidapao",
    "tips": "高风险刀尖跳舞牌！因为血条永久少 30%，一旦被刺客雪球贴脸极易被秒——最适合有两条命/诈尸的英雄（冰鸟有蛋、死歌死后输出、扎克、时光）或绝对摸不到的超远炮台与隐身刺客；注意护盾不受 70% 血上限限制（大天使/超强大脑护盾可补回容错）！",
    "bestRoles": [
      "marksman",
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "anivia",
      "fiddlesticks",
      "leblanc",
      "nidalee",
      "taliyah"
    ],
    "synergyAugmentIds": [
      "aram_pandoras_box",
      "echo_cast",
      "aram_minionmancer",
      "quest_ultra_hydra"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "3157",
        "3102"
      ],
      "note": "已选【玻璃大炮】：生命值上限锁在 70% 但护盾不受上限限制！强烈推荐补【炽天使之拥(大天使) / 中娅沙漏 / 女妖面纱】用护盾与无敌弥补 30% 血条缺口，安稳倾泻高额折前真伤",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "基础伤害配合额外 15%~25% 折前真实伤害双管齐下融化一切"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/glasscannon_small.png"
  },
  {
    "id": "aram_wee_woo_wee_woo",
    "name": "喂呜喂呜",
    "enName": "ARAM_WeeWooWeeWoo",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "朝残血友军移动获至多 50% 移速，对残血目标的治疗护盾至多 +50%",
    "description": "面向附近友军移动时根据其已损失生命值获得至多 50% 额外移速；同时你的治疗与护盾效果根据目标已损失生命值提升至多 50%。",
    "baseScore": 80,
    "tags": [
      "救护车加速",
      "残血急救放大",
      "保护神牌"
    ],
    "aliases": [
      "喂呜喂呜"
    ],
    "pinyin": "wwww aram wee woo wee woo",
    "tips": "队友越残你的移速越快、奶盾越厚，卡尔玛、米利欧、璐璐与索拉卡保前排丝血锁血能力极强。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "karma",
      "milio",
      "lulu",
      "senna",
      "renata"
    ],
    "synergyAugmentIds": [
      "nature_is_healing",
      "aram_ok_boomerang",
      "overloaded",
      "aram_stats_on_stats"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "3107",
        "3222"
      ],
      "note": "已选【喂呜喂呜】：残血治疗护盾至多放大 50%，搭配【救赎 / 米凯尔的祝福 / 月石】丝血抬人极稳",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "与残血最高 50% 治疗护盾增幅叠乘"
        },
        {
          "statKey": "haste",
          "reason": "保证关键时刻技能随时在手急救队友"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/weewooweewoo_small.png"
  },
  {
    "id": "aram_quest_steel_your_heart",
    "name": "钢化你心",
    "enName": "ARAM_Quest_SteelYourHeart",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "任务：心之钢叠满 300 额外生命后，心之钢每次叠血收益提升 200%",
    "description": "任务：持有【心之钢】并通过庞然吞食累计获得超过 300 额外生命值。奖励：完成后心之钢每次触发获得的永久额外生命值直接提升 200%（三倍叠钢）。",
    "baseScore": 80,
    "tags": [
      "心之钢任务",
      "三倍叠血",
      "万血巨兽"
    ],
    "aliases": [
      "钢化你心"
    ],
    "pinyin": "ghnx aram quest steel your heart",
    "tips": "塞恩、慎、塔姆、蒙多等坦克看到必锁，第一件裸出心之钢进人群敲满 300 血后，血条会以三倍速度直冲万血。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "sion",
      "shen",
      "tahmkench",
      "drmundo",
      "kled"
    ],
    "synergyAugmentIds": [
      "aram_quest_void_immolation",
      "aram_stats_on_stats_on_stats",
      "forged_by_the_master",
      "apex_inventor"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2501",
        "3748",
        "2502"
      ],
      "note": "已选【钢化你心】：第一件必须裸出【心之钢】尽早叠满 300 额外血量激活三倍叠血，后续补【霸王血铠 / 巨型九头蛇 / 无终恨意】吃满万血收益",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "配合三倍心之钢迅速突破万血门槛"
        },
        {
          "statKey": "resist",
          "reason": "超高生命值底子下补双抗有效血量翻倍"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/quest_steelyourheart_small.png"
  },
  {
    "id": "aram_tank_engine",
    "name": "坦克引擎",
    "enName": "ARAM_TankEngine",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "每次参与击杀叠层：每层+5%最大生命值与体型（阵亡损失65%层数）",
    "description": "每次参与击杀敌方英雄获得 1 层无限叠加层数，每层使你的最大生命值与体型提升 5%；阵亡时会损失当前 65% 的层数。",
    "baseScore": 80,
    "tags": [
      "不死滚雪球",
      "每层+5%总血量",
      "保命第一"
    ],
    "aliases": [
      "坦克引擎"
    ],
    "pinyin": "tkyq aram tank engine",
    "tips": "塔姆、慎、蒙多、克烈等难死前排连混十几个助攻直接翻倍血量；核心秘诀是残血及时后撤保KDA，一旦送头会掉 65% 层数。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "tahmkench",
      "reksai",
      "shen",
      "drmundo",
      "kled"
    ],
    "synergyAugmentIds": [
      "aram_circleof_death",
      "tickle_monster",
      "surge_field",
      "aram_scoped_weapons"
    ],
    "buildPatch": {
      "addItemIds": [
        "3083",
        "3084",
        "2501"
      ],
      "note": "已选【坦克引擎】：阵亡会掉 65% 层数，强烈推荐补【狂徒铠甲】脱战回满血拒绝送头，稳稳保住巨额百分比生命层数",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "每层 +5% 最大生命值与基础血量乘算放大"
        },
        {
          "statKey": "resist",
          "reason": "提高容错防止阵亡掉层"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/tank_engine_small.png"
  },
  {
    "id": "aram_all_for_you",
    "name": "全心为你",
    "enName": "ARAM_AllForYou",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "对友方英雄施加的所有治疗与护盾效果直接提升 30%",
    "description": "你对友方英雄（不含自身）施加的治疗效果和护盾效果直接提升 30%。",
    "baseScore": 80,
    "tags": [
      "对队友奶盾+30%",
      "纯正保排",
      "软辅高胜率"
    ],
    "aliases": [
      "全心为你"
    ],
    "pinyin": "qxwn aram all for you",
    "tips": "30% 独立增幅远高于常规单件装备（注意仅对友军生效，不对自身生效），赛娜、璐璐、米利欧、巴德保核能力直接拉满。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "senna",
      "lulu",
      "bard",
      "milio",
      "karma"
    ],
    "synergyAugmentIds": [
      "aram_mountain_soul",
      "nature_is_healing",
      "aram_fey_magic",
      "aram_ultimate_unstoppable"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "3107",
        "6621"
      ],
      "note": "已选【全心为你】：对友军治疗与护盾提升 30%，优先出【月石再生器 / 救赎 / 黎明核心】最大化保排奶盾量",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "与对友军 30% 独立护盾治疗增幅叠乘"
        },
        {
          "statKey": "haste",
          "reason": "更频繁给队友套盾抬血"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/allforyou_small.png"
  },
  {
    "id": "aram_critical_healing",
    "name": "会心治疗",
    "enName": "ARAM_CriticalHealing",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "获得 25% 暴击率，治疗与护盾按暴击率几率暴击（效果提升 40%）",
    "description": "获得 25% 暴击几率；你的治疗与护盾现在有等同于暴击几率的概率产生暴击，使治疗量或护盾值提升 40%（每次施法 5 秒冷却）。",
    "baseScore": 80,
    "tags": [
      "奶盾可暴击",
      "+25%暴击率",
      "暴击流尼菈赛娜"
    ],
    "aliases": [
      "会心治疗"
    ],
    "pinyin": "hxzl aram critical healing",
    "tips": "尼菈、赛娜（自带暴击率轻松满爆奶盾！）、巴德与软辅皆宜，搭配毁坏仪式或暴击锻体就能稳定刷出 +40% 暴击厚盾大奶。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "nilah",
      "karma",
      "bard",
      "senna",
      "milio"
    ],
    "synergyAugmentIds": [
      "aram_juiced",
      "aram_divine_intervention",
      "aram_bread_and_cheese",
      "overloaded"
    ],
    "buildPatch": {
      "addItemIds": [
        "123430",
        "6617"
      ],
      "note": "已选【会心治疗】：暴击率可让治疗与护盾暴击 +40%，法系软辅可搭配【毁坏仪式】补暴击率与护盾联动",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "提高治疗与护盾触发 +40% 暴击的概率"
        },
        {
          "statKey": "heal_shield",
          "reason": "基础奶盾量与 40% 暴击增幅叠乘"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/criticalhealing_small.png"
  },
  {
    "id": "aram_soul_siphon",
    "name": "灵魂虹吸",
    "enName": "ARAM_SoulSiphon",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "获得 25% 暴击率，所有暴击伤害（含技能暴击）按实际伤害的 12% 治疗自身",
    "description": "获得 25% 暴击几率，且你的所有暴击（包括普攻暴击、艾希 W、泰隆近战 Q 及珠光护手技能暴击）都会按折后实际伤害的 12% 治疗自身。",
    "baseScore": 80,
    "tags": [
      "+25%暴击率",
      "暴击回血12%",
      "普攻技能暴击通吃"
    ],
    "aliases": [
      "灵魂虹吸"
    ],
    "pinyin": "lhhx aram soul siphon",
    "tips": "不仅暴击射手一枪回一大口，连艾希 W、船长桶子、男刀 Q 甚至带【珠光护手】的技能暴击都能触发 12% 回血！",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "ashe",
      "yunara",
      "zeri",
      "gangplank",
      "yone"
    ],
    "synergyAugmentIds": [
      "surge_field",
      "fish_bait",
      "upgrade_sword_of_blossom",
      "warding_weapon"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3085"
      ],
      "note": "已选【灵魂虹吸】：自带 25% 暴击率与 12% 暴击回血，搭配【无尽之刃 / 卢安娜的飓风】多目标暴击抽血极猛",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "满暴击率确保每一发普攻都稳定触发回血"
        },
        {
          "statKey": "ad",
          "reason": "放大暴击伤害基数同步提高单次吸血量"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/soulsiphon_small.png"
  },
  {
    "id": "bursting_teeth",
    "name": "牙仙子",
    "enName": "BurstingTeeth",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "2.5秒内打掉英雄25%血量会震落牙齿，拾取每颗永久+3穿甲与+3法穿",
    "description": "在 2.5 秒内对敌方英雄造成不低于其 25% 最大生命值的折后伤害时，目标会掉落一颗牙齿（每目标 4 秒冷却）；拾取每颗牙齿永久获得 3 穿甲与 3 固定法术穿透。",
    "baseScore": 80,
    "tags": [
      "打爆发捡双穿",
      "永久无限成长",
      "近战爆发神牌"
    ],
    "aliases": [
      "牙仙子"
    ],
    "pinyin": "yxz bursting teeth",
    "tips": "盖伦、莎弥拉、安蓓萨、凯隐、卡萨丁贴身打出一套爆发顺脚就把牙捡了，中后期轻松白嫖三四十点永久双穿，脆皮根本扛不住；手太长捡不到牙的远程慎拿。",
    "bestRoles": [
      "assassin",
      "marksman",
      "fighter"
    ],
    "bestChampionIds": [
      "garen",
      "samira",
      "ambessa",
      "kayn",
      "kassadin"
    ],
    "synergyAugmentIds": [
      "aram_rabble_rousing",
      "aram_terror",
      "titans_pulse",
      "totentanz"
    ],
    "buildPatch": {
      "addItemIds": [
        "6676",
        "4645"
      ],
      "note": "已选【牙仙子】：2.5 秒打掉 25% 血即可爆牙叠永久双穿，配合高爆发装备贴身收割滚起极高固定穿透",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "叠加永久穿甲/法穿让对脆皮伤害直逼真实伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/questburstingteeth_small.png"
  },
  {
    "id": "aram_outlaws_grit",
    "name": "狂徒豪气",
    "enName": "ARAM_OutlawsGrit",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "每次冲刺或闪烁获得 12 护甲与魔抗（持续15秒，叠满5层共+60双抗）",
    "description": "每次使用冲刺或闪烁技能获得持续 15 秒的 12 护甲与 12 魔法抗性，至多叠加 5 层（共 +60 双抗），每次触发刷新持续时间。",
    "baseScore": 80,
    "tags": [
      "位移叠60双抗",
      "15秒超长持续",
      "多段位移神牌"
    ],
    "aliases": [
      "狂徒豪气"
    ],
    "pinyin": "kthq aram outlaws grit",
    "tips": "15 秒持续时间极容易全程续满 5 层（常驻 +60 护甲和 60 魔抗）！凯隐、纳亚菲利、锐雯、卡莉丝塔、卢锡安打团硬得像半肉重装。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "kayn",
      "naafiri",
      "riven",
      "kalista",
      "lucian"
    ],
    "synergyAugmentIds": [
      "kill_secured",
      "tickle_monster",
      "veil_of_warding",
      "aram_scoped_weapons"
    ],
    "buildPatch": {
      "addItemIds": [
        "6333",
        "6610"
      ],
      "note": "已选【狂徒豪气】：多段位移常驻 +60 双抗，配合【死亡之舞 / 焚天】吸血与减伤进场极难被秒",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "常驻 60 双抗底子下补生命值收益极高"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/outlawsgrit_small.png"
  },
  {
    "id": "aram_dawnbringers_resolve",
    "name": "黎明使者的坚决",
    "enName": "ARAM_DawnbringersResolve",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "生命值跌破 50% 时在 3 秒内回复 30% 最大生命值（45秒冷却，阵亡重置）",
    "description": "当生命值跌至 50% 以下时，在 3 秒内快速回复共 30% 最大生命值（45 秒冷却，阵亡后立即重置冷却）。",
    "baseScore": 80,
    "tags": [
      "半血回30%总血",
      "45秒短冷却",
      "前排第二条命"
    ],
    "aliases": [
      "黎明使者的坚决"
    ],
    "pinyin": "lmszdjj aram dawnbringers resolve",
    "tips": "奎桑提、纳尔、猴子、巨魔等前排每波团战都能稳定触发一次 30% 最大生命大回血，配合振奋盔甲更是直接回近四成血。",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "ksante",
      "gnar",
      "wukong",
      "karma",
      "trundle"
    ],
    "synergyAugmentIds": [
      "typhoon",
      "you_spin_me_right_round",
      "aram_circleof_death",
      "aram_searing_dawn"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "3084",
        "3053"
      ],
      "note": "已选【黎明使者的坚决】：跌破半血自动回 30% 最大生命值，搭配【振奋盔甲】提升 25% 回血量并补【斯特拉克的挑战护手】防爆发秒杀",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "最大生命值越高，30% 百分比回血数额越惊人"
        },
        {
          "statKey": "heal_shield",
          "reason": "直接放大 30% 最大生命值触发回血量"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/dawnbringersresolve_small.png"
  },
  {
    "id": "aram_scopier_weapons",
    "name": "更万用的瞄准镜",
    "enName": "ARAM_ScopierWeapons",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "近战获得 200 额外攻击距离，远程获得 100 额外攻击距离",
    "description": "永久提升普通攻击距离：近战英雄获得 200 额外攻击距离，远程英雄获得 100 额外攻击距离。",
    "baseScore": 80,
    "tags": [
      "近战+200射程",
      "远程+100射程",
      "无伤拉扯"
    ],
    "aliases": [
      "更万用的瞄准镜"
    ],
    "pinyin": "gwydmzj aram scopier weapons",
    "tips": "远程+100 码已经等同于常驻半个大嘴 W，而近战（巨魔、蛮王、克烈、乌迪尔）+200 码更是隔着兵线就能隔山打牛追着人砍！",
    "bestRoles": [
      "marksman",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "ashe",
      "trundle",
      "tryndamere",
      "kled",
      "udyr"
    ],
    "synergyAugmentIds": [
      "ominous_pact",
      "fish_bait",
      "masterof_duality",
      "aram_marksmage"
    ],
    "buildPatch": {
      "addItemIds": [
        "3094",
        "2523"
      ],
      "note": "已选【更万用的瞄准镜】：远程射手搭配【疾射火炮 / 海克斯镜片 C44】可在敌方开团半径外超远距离安全点杀",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "超远安全射程下堆攻速能白嫖更多发普攻"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/scopierweapons_small.png"
  },
  {
    "id": "aram_overflow",
    "name": "溢流",
    "enName": "ARAM_Overflow",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "技能蓝耗翻倍，换取基础+10%（每100最大法力再+0.5%）伤害与治疗护盾增幅",
    "description": "你的技能法力消耗翻倍；作为回报，你造成的伤害以及治疗与护盾效果提升 10%（每拥有 100 最大法力值额外再提升 0.5%，4000 蓝即常驻 +30% 伤害与奶盾！）。",
    "baseScore": 80,
    "tags": [
      "蓝耗翻倍换高增伤",
      "最大法力缩放",
      "瑞兹米利欧神牌"
    ],
    "aliases": [
      "溢流"
    ],
    "pinyin": "yl aram overflow",
    "tips": "瑞兹（4000+ 法力值直接常驻 30% 全增伤！）、卡萨丁、米利欧等出女神泪+时光/回蓝装的英雄必拿；搭配【蓝色屏障】蓝耗翻倍反而刷盾翻倍！无女神泪缺蓝法师慎选。",
    "bestRoles": [
      "mage"
    ],
    "bestChampionIds": [
      "ryze",
      "milio",
      "udyr",
      "lulu",
      "hecarim"
    ],
    "synergyAugmentIds": [
      "overloaded",
      "blue_barrier",
      "missile_split",
      "aram_searing_dawn"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "6657",
        "3004"
      ],
      "note": "已选【溢流】：技能蓝耗翻倍且最大法力值直转百分比增伤，必须绑定【大天使之杖 + 时光之杖】（或物理系【魔宗】）撑高蓝池与回蓝",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "高法强与 20%~30% 溢流全局增伤乘算爆发惊人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/overflow_small.png"
  },
  {
    "id": "aram_from_beginning_to_end",
    "name": "有始有终",
    "enName": "ARAM_FromBeginningToEnd",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "同时获得【先攻】与【黑暗收割】两个基石符文",
    "description": "同时获得【先攻】（先手增伤并按伤害爆金币）与【黑暗收割】（收割半血以下敌人永久叠层爆发）双基石符文。",
    "baseScore": 80,
    "tags": [
      "先攻打钱增伤",
      "黑暗收割成长",
      "爆发Poke双修"
    ],
    "aliases": [
      "有始有终"
    ],
    "pinyin": "ysyz aram from beginning to end",
    "tips": "兰博、乌迪尔、奎因、男刀及长手爆发法师拿到既能靠先攻每波蹭出大笔经济，单线频繁残血打架还能把黑暗收割叠到二三十层。",
    "bestRoles": [
      "assassin",
      "mage",
      "marksman"
    ],
    "bestChampionIds": [
      "udyr",
      "rumble",
      "quinn",
      "yunara",
      "talon"
    ],
    "synergyAugmentIds": [
      "terraind",
      "dont_change_the_channel",
      "aram_rabble_rousing",
      "aram_stats"
    ],
    "buildPatch": {
      "addItemIds": [
        "6655",
        "4646",
        "6676"
      ],
      "note": "已选【有始有终】：先手远程爆发吃满先攻增伤打钱，残局压过半血线自动触发黑暗收割连环收头",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "高穿透同时放大先攻真伤转化与黑暗收割斩杀伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/frombeginningtoend_small.png"
  },
  {
    "id": "upgrade_ravenous",
    "name": "升级：贪欲九头蛇",
    "enName": "Upgrade_Ravenous",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "立即+500金，升级贪欲九头蛇：吸血提至20%，且技能命中也能触发顺劈",
    "description": "立即获得 500 金币，并升级【贪欲九头蛇】：生命偷取提升至 20%，且你的所有技能命中敌人时也会触发九头蛇范围顺劈（每技能 1 秒冷却）。",
    "baseScore": 80,
    "tags": [
      "送500金币",
      "20%高额吸血",
      "技能触发九头蛇顺劈"
    ],
    "aliases": [
      "升级：贪欲九头蛇"
    ],
    "pinyin": "sjtyjts upgrade ravenous",
    "tips": "奥拉夫（扔斧头远程炸顺劈！）、鳄鱼、巨魔、劫、纳亚菲利拿到白赚 500 金，技能带范围顺劈配合 20% 吸血清兵团战回血极猛。",
    "bestRoles": [
      "fighter",
      "tank",
      "assassin"
    ],
    "bestChampionIds": [
      "olaf",
      "renekton",
      "trundle",
      "zed",
      "naafiri"
    ],
    "synergyAugmentIds": [
      "aram_slap_around",
      "aram_tank_it_or_leave_it",
      "aram_firefox",
      "mystic_guard"
    ],
    "buildPatch": {
      "addItemIds": [
        "3074",
        "6333",
        "3065"
      ],
      "note": "已选【升级：贪欲九头蛇】：利用赠送的 500 金优先合成【贪欲九头蛇】，技能与普攻双重顺劈享 20% 高额吸血",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "直接放大贪欲九头蛇顺劈范围伤害与回血量"
        },
        {
          "statKey": "haste",
          "reason": "高频丢技能远程触发升级版顺劈"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradesheen_small.png"
  },
  {
    "id": "aram_vulnerability",
    "name": "易损",
    "enName": "ARAM_Vulnerability",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "获得 25% 暴击率，你的装备伤害效果与持续伤害效果均可产生暴击",
    "description": "获得 25% 暴击几率，且你的所有装备伤害与持续伤害（DoT）现在均可以暴击，造成 145%（受额外暴击伤害加成）暴击伤害。",
    "baseScore": 80,
    "tags": [
      "装备与持续伤可暴击",
      "+25%暴击率",
      "无尽联动放大"
    ],
    "aliases": [
      "易损"
    ],
    "pinyin": "ys aram vulnerability",
    "tips": "卢锡安、船长、斯莫德、乌迪尔、提莫、火男皆可玩出花活：持续流血/灼烧技能、海妖/电刀/破败/日炎/大面具等装备伤害全都能暴击，出无尽之刃还能再加 30% 爆伤！",
    "bestRoles": [
      "marksman",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "lucian",
      "gangplank",
      "smolder",
      "tryndamere",
      "udyr"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "chain_reaction",
      "dive_bomber",
      "upgrade_ravenous"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "6653",
        "3087"
      ],
      "note": "已选【易损】：装备与持续伤害均可暴击（145%+额外爆伤），暴击体系补【无尽之刃】或持续法师叠暴击都能大幅拔高跳伤",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "直接提升装备特效与持续灼烧/流血的暴击频率和爆伤"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/vulnerability_small.png"
  },
  {
    "id": "little_extra_help",
    "name": "小小的额外帮助",
    "enName": "LittleExtraHelp",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "在你的普攻强化持续技能开启期间，额外获得150/100射程与75%/40%攻速",
    "description": "升级你的一个持续型普攻强化技能：在该技能激活持续期间，额外为你提供 150（近战）/ 100（远程）攻击距离与 75%（近战）/ 40%（远程）攻击速度。",
    "baseScore": 80,
    "tags": [
      "开技能加射程攻速",
      "艾希大嘴剑圣老鼠",
      "爆发窗口质变"
    ],
    "aliases": [
      "小小的额外帮助"
    ],
    "pinyin": "xxdewbz little extra help",
    "tips": "艾希开 Q、大嘴开 W、老鼠开 R、轮子妈开 W（远程+100射程+40%攻速）以及剑圣开 E（近战+150射程+75%攻速）期间输出环境和火力瞬间拉满！",
    "bestRoles": [
      "support",
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "ashe",
      "kogmaw",
      "masteryi",
      "sivir",
      "twitch"
    ],
    "synergyAugmentIds": [
      "aram_ultimate_unstoppable",
      "aram_quest_urfs_champion",
      "kill_secured",
      "giftofthe_drowned"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3124",
        "3085"
      ],
      "note": "已选【小小的额外帮助】：强化技能开启期间射程与攻速双暴涨，搭配特效或暴击核心装在爆发窗口期一轮扫平团战",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短持续型强化技能的真空期，提高长手高攻速覆盖率"
        },
        {
          "statKey": "attack_speed",
          "reason": "叠加爆发窗口期攻速倾泻火力"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "aram_transmute_prismatic",
    "name": "质变：棱彩阶",
    "enName": "ARAM_TransmutePrismatic",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "用黄金槽位立即随机置换为 1 个棱彩阶强化符文",
    "description": "将当前黄金阶选取直接升级置换为 1 个随机棱彩阶强化符文。",
    "baseScore": 80,
    "tags": [
      "黄金升棱彩",
      "越阶搏上限",
      "全英雄可搏"
    ],
    "aliases": [
      "质变：棱彩阶"
    ],
    "pinyin": "zblcj aram transmute prismatic",
    "tips": "当黄金轮三个选项都比较平庸时，直接点质变：棱彩阶越级拿棱彩，大概率赚出远超黄金阶的机制上限。",
    "bestRoles": [
      "assassin",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "leblanc",
      "zaahen",
      "talon",
      "ambessa",
      "lucian"
    ],
    "synergyAugmentIds": [
      "surge_field",
      "mighty_shield",
      "titans_pulse",
      "aram_mountain_soul"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/transmuteprismatic_small.png"
  },
  {
    "id": "aram_marksmage",
    "name": "神射法师",
    "enName": "ARAM_Marksmage",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "你的普通攻击额外附带相当于 75% 法术强度的物理伤害",
    "description": "你的每次普通攻击都会额外造成相当于你 75% 法术强度的物理伤害（与纳什之牙、巫妖之祸完美叠加）。",
    "baseScore": 80,
    "tags": [
      "普攻附75%AP物理伤",
      "法系平A质变",
      "物魔混伤难防"
    ],
    "aliases": [
      "神射法师"
    ],
    "pinyin": "ssfs aram marksmage",
    "tips": "每刀白附 75% AP 的物理伤害！凯尔、阿兹尔（沙兵吃攻击特效！）、塞拉斯（被动转圈每刀多 75% AP！）、艾克、皎月、卡牌拿到平 A 痛到离谱，且物魔混伤敌方极难出防装。",
    "bestRoles": [
      "marksman",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "sylas",
      "kayle",
      "azir",
      "senna",
      "bard"
    ],
    "synergyAugmentIds": [
      "mighty_shield",
      "overextender",
      "terraind",
      "trusty_weapon"
    ],
    "buildPatch": {
      "addItemIds": [
        "3115",
        "3089",
        "3100"
      ],
      "note": "已选【神射法师】：每次普攻附带 75% 法强伤害，必走【纳什之牙 + 灭世者的死亡之帽 + 巫妖之祸】高法强攻速流",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "每 100 法强直接让每次普攻多加 75 点物理伤害"
        },
        {
          "statKey": "attack_speed",
          "reason": "提高攻击频率倾泻 75% AP 普攻附伤"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/marksmage_small.png"
  },
  {
    "id": "aram_stats_on_stats",
    "name": "属性叠属性！",
    "enName": "ARAM_StatsOnStats",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "立即获得 3 个属性锻造器，且有更高概率开出黄金阶与棱彩阶属性",
    "description": "立即获得 3 个【属性锻造器】，并且出现黄金阶与棱彩阶高品质属性锻造器的概率大幅提升。",
    "baseScore": 80,
    "tags": [
      "立得3次高品质锻体",
      "纯面板压制",
      "前期节奏极强"
    ],
    "aliases": [
      "属性叠属性！"
    ],
    "pinyin": "sxdsx aram stats on stats",
    "tips": "开出黄金或棱彩双穿/攻击/法强/双抗直接领先对面大半件装备面板，前期对拼压制力极稳，适合不挑特殊机制的数值型英雄。",
    "bestRoles": [
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "braum",
      "illaoi",
      "sejuani",
      "elise",
      "evelynn"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "squishy_slappy_grab",
      "aram_wee_woo_wee_woo",
      "salvation"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/statsonstats_small.png"
  },
  {
    "id": "aram_upgrade_ie",
    "name": "升级：无尽之刃",
    "enName": "ARAM_Upgrade_IE",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "立即+500金与+25%暴击率；装备无尽之刃后每次攻击额外获至多50%暴击率的随机爆伤",
    "description": "立即获得 500 金币与 25% 暴击几率，并升级【无尽之刃】：装备无尽之刃后额外获得每 0.25 秒动态波动的额外暴击伤害（上限为你暴击几率的 50%，满爆即至多再 +50% 暴击伤害！）。",
    "baseScore": 80,
    "tags": [
      "送500金+25%暴击",
      "无尽爆伤再飙升",
      "暴击射手必拿"
    ],
    "aliases": [
      "升级：无尽之刃"
    ],
    "pinyin": "sjwjzr aram upgrade ie",
    "tips": "白送 500 金 + 价值 1000 金的 25% 暴击率，买出无尽之刃后更是两件装备就凑够高暴击+恐怖爆伤，艾希、老鼠、永恩、霞及带珠光护手的英雄拿到爆发炸裂。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "ashe",
      "twitch",
      "yone",
      "zeri",
      "xayah"
    ],
    "synergyAugmentIds": [
      "surge_field",
      "overextender",
      "totentanz",
      "jeweled_gauntlet"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3036"
      ],
      "note": "已选【升级：无尽之刃】：自带 25% 暴击率与 500 启动金，必须第一时间合成【无尽之刃】解锁额外随机高额爆伤被动",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "满 100% 暴击率可同时解锁无尽升级被动的最高 50% 额外爆伤上限"
        },
        {
          "statKey": "ad",
          "reason": "放大超高暴击伤害乘区的单枪斩杀线"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradeie_small.png"
  },
  {
    "id": "aram_with_haste",
    "name": "急急小子",
    "enName": "ARAM_WithHaste",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "获得相当于你 70% 技能急速的额外移动速度",
    "description": "获得相当于你 70% 技能急速的额外固定移动速度（例如 100 技能急速直接常驻 +70 移动速度，超过再穿一双二级鞋）。",
    "baseScore": 80,
    "tags": [
      "急速转高额移速",
      "法师辅助风筝神牌",
      "尤里卡绝配"
    ],
    "aliases": [
      "急急小子"
    ],
    "pinyin": "jjxz aram with haste",
    "tips": "辛德拉、安妮、娜美、烈娜塔、安蓓萨堆高技能急速后全程像开了疾跑一样走位拉扯；若与【尤里卡 / 无限循环往复】同局拿到，移速轻松破 550！",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "syndra",
      "annie",
      "nami",
      "renata",
      "ambessa"
    ],
    "synergyAugmentIds": [
      "terraind",
      "upgrade_ravenous",
      "brass_blast",
      "aram_earthwake"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158",
        "4629",
        "3161"
      ],
      "note": "已选【急急小子】：每 10 点技能急速额外赠送 7 点固定移速，优先选高技能急速装备（【明朗之靴 / 星界驱驰 / 朔极之矛】）双收益拉满",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "每点技能急速同步转化为常驻移动速度"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/withhaste_small.png"
  },
  {
    "id": "aram_ok_boomerang",
    "name": "回力OK镖",
    "enName": "ARAM_OkBoomerang",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "每 7 秒自动朝附近敌人投掷一枚往返造成伤害的回力镖",
    "description": "每 7 秒自动朝附近敌人投掷一枚纳尔风格的往返回力镖，对路径上的敌人造成两段伤害。",
    "baseScore": 80,
    "tags": [
      "每7秒自动远程消耗",
      "往返两段穿透",
      "长手白嫖补伤"
    ],
    "aliases": [
      "回力OK镖"
    ],
    "pinyin": "hlokb aram ok boomerang",
    "tips": "卡莎、伊泽瑞尔、巴德、梅尔、彗对线期站兵线侧翼每 7 秒自动多一发远程穿透消耗，清线压血线完全不耗蓝。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "kaisa",
      "ezreal",
      "bard",
      "mel",
      "hwei"
    ],
    "synergyAugmentIds": [
      "aram_wee_woo_wee_woo",
      "missile_split",
      "aram_ocean_soul",
      "aram_multishot"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/okboomerang_small.png"
  },
  {
    "id": "aram_minionmancer",
    "name": "仆从大师",
    "enName": "ARAM_Minionmancer",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "你的所有召唤物获得 40% 伤害、40% 最大生命值与 40% 体型提升",
    "description": "你的所有召唤物（炮台、分身、荆棘花、沙兵、小鬼、提伯斯、小菊等）获得 40% 伤害提升、40% 最大生命值提升与 40% 体型增大。",
    "baseScore": 80,
    "tags": [
      "召唤物伤害血量+40%",
      "大头小丑婕拉专属",
      "无召唤物勿选"
    ],
    "aliases": [
      "仆从大师"
    ],
    "pinyin": "pcds aram minionmancer",
    "tips": "黑默丁格、萨科、婕拉、安妮、艾翁、约里克、玛尔扎哈专属强牌（炮台和盒子又肉又痛极难清）；没有召唤物的英雄拿了完全白板，切勿误选。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "heimerdinger",
      "shaco",
      "zyra",
      "azir",
      "yorick"
    ],
    "synergyAugmentIds": [
      "missile_split",
      "ominous_pact",
      "glass_cannon",
      "aram_witchful_thinking"
    ],
    "buildPatch": {
      "addItemIds": [
        "6653",
        "2503",
        "3116"
      ],
      "note": "已选【仆从大师】：召唤物血量与伤害提升 40%，搭配【兰德里的折磨 + 黯炎火炬 + 瑞莱的冰晶节杖】召唤物每次攻击都能挂满灼烧与减速",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "同步提高召唤物面板与 +40% 独立伤害乘区"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/minionmancer_small.png"
  },
  {
    "id": "aram_rabble_rousing",
    "name": "活力焕发",
    "enName": "ARAM_RabbleRousing",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "施放指定技能时立即治疗自身（受额外AD/AP/额外生命加成，长CD技能回血再+50%）",
    "description": "强化你的一个指定技能：每次施放该技能时立即为自身回复 30~100（+25%额外AD / +15%AP / +5%额外生命值）生命值，技能冷却越长回血量至多额外提升 50%。",
    "baseScore": 80,
    "tags": [
      "放技能即回血",
      "双攻生命三加成",
      "无伤赖线消耗"
    ],
    "aliases": [
      "活力焕发"
    ],
    "pinyin": "hlhf aram rabble rousing",
    "tips": "索拉卡（弥补自身扣血消耗！）、铁男、婕拉、米利欧等每次按指定技能都能白回一口血，在大乱斗消耗拉锯战里续航非常扎实。",
    "bestRoles": [
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "soraka",
      "mordekaiser",
      "zyra",
      "milio",
      "leesin"
    ],
    "synergyAugmentIds": [
      "overloaded",
      "escape_plan",
      "bursting_teeth",
      "aram_from_beginning_to_end"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065"
      ],
      "note": "已选【活力焕发】：每次施放强化技能直接回血，前排补【振奋盔甲】或高频技能装可持续赖线不回家",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "更高技能释放频率直接转化为总回血量"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/rabblerousing_small.png"
  },
  {
    "id": "dark_wind",
    "name": "贪欲束缚",
    "enName": "DarkWind",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "用指定控制技能定身/缚地英雄时附带额外魔伤，并按额外生命值大口回血",
    "description": "强化你的一个定身或缚地技能：命中敌方英雄时额外造成魔法伤害，并为你回复 75~300（+5%AP / +12%额外生命值）生命值（长冷却控制技能回血至多再 +50%）。",
    "baseScore": 80,
    "tags": [
      "控人高额回血",
      "最高18%额外生命回复",
      "乌鸦铁男日女"
    ],
    "aliases": [
      "贪欲束缚"
    ],
    "pinyin": "tysf dark wind",
    "tips": "斯维因 E、莫德凯撒 E、蕾欧娜、烈娜塔、酒桶每次控到人都自带一口 12%~18% 额外生命值的大奶，前排开团反手锁血能力显著增强。",
    "bestRoles": [
      "support",
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "swain",
      "mordekaiser",
      "renata",
      "leona",
      "gragas"
    ],
    "synergyAugmentIds": [
      "you_spin_me_right_round",
      "tickle_monster",
      "upgrade_ravenous",
      "brass_blast"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "3084"
      ],
      "note": "已选【贪欲束缚】：控制回血享高额额外生命值加成，前排搭配【振奋盔甲 + 高血量防装】每次控人都像喝大药",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "直接放大每次控制命中的百分比额外生命回复"
        },
        {
          "statKey": "haste",
          "reason": "更短控制冷却提高回血触发频率"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradehubris_small.png"
  },
  {
    "id": "aram_recursion",
    "name": "循环往复",
    "enName": "ARAM_Recursion",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "直接获得 60 技能急速",
    "description": "直接获得 60 技能急速（相当于基础技能冷却直接缩短近四成）。",
    "baseScore": 80,
    "tags": [
      "+60技能急速",
      "即拿即成型",
      "法师辅助战士通用"
    ],
    "aliases": [
      "循环往复"
    ],
    "pinyin": "xhwf aram recursion",
    "tips": "没有任何前置条件的扎实 60 技能急速，乌鸦、璐璐、烈娜塔、安妮、纳尔等吃技能循环的英雄拿到第一波团就能多打一轮控制与爆发。",
    "bestRoles": [
      "support",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "swain",
      "lulu",
      "renata",
      "annie",
      "gnar"
    ],
    "synergyAugmentIds": [
      "aram_terror",
      "aram_rabble_rousing",
      "hands_off_the_talent",
      "upgrade_sword_of_blossom"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "2503"
      ],
      "note": "已选【循环往复】：自带 60 高额技能急速，有蓝条法师记得补足蓝量装支撑高频甩技能",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "冷却已大幅充裕，锻体优先补法强/穿透提高单技能质量"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/recursion_small.png"
  },
  {
    "id": "aram_upgrade_sheen",
    "name": "升级：耀光",
    "enName": "ARAM_Upgrade_Sheen",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "立即+250金，升级所有耀光系成装：咒刃额外附带4%目标最大生命伤并回3.5%自身最大血",
    "description": "立即获得 250 金币，并永久升级所有咒刃装备（三相之力 / 巫妖之祸 / 冰脉护手 / 夺萃之镰）：每次触发咒刃额外造成目标 4% 最大生命值物理伤害，并治疗你自己 3.5% 最大生命值！",
    "baseScore": 80,
    "tags": [
      "咒刃附4%最大生命打肉",
      "每发咒刃回3.5%最大血",
      "三相巫妖冰拳质变"
    ],
    "aliases": [
      "升级：耀光"
    ],
    "pinyin": "sjyg aram upgrade sheen",
    "tips": "格温、鳄鱼、小炮、约里克、伊泽瑞尔、卡牌、狗头拿到后每 1.5 秒卡一次技能接平 A，既能敲掉前排 4% 最大生命又能给自己回 3.5% 最大生命，换血永动机！",
    "bestRoles": [
      "marksman",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "gwen",
      "renekton",
      "tristana",
      "yorick",
      "ezreal"
    ],
    "synergyAugmentIds": [
      "its_go_time",
      "aram_stuck_in_here_with_me",
      "third_times_the_harm",
      "mercys_strike"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "3100",
        "6662",
        "3508"
      ],
      "note": "已选【升级：耀光】：必须合成一件咒刃核心装（战士/EZ出【三相之力】、法系出【巫妖之祸】、坦克出【冰脉护手】、暴击射手出【夺萃之镰】）激活百分比打肉与回血",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "卡准 1.5 秒咒刃内置冷却持续触发 4% 最大生命打击与回血"
        },
        {
          "statKey": "health",
          "reason": "自身最大生命值越高，每次咒刃触发的 3.5% 回血量越高"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradesheen_small.png"
  },
  {
    "id": "aram_get_excited",
    "name": "罪恶快感",
    "enName": "ARAM_GetExcited",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "参与击杀敌方英雄后，立即获得持续 4 秒的 100% 额外移速与 15% 总攻速",
    "description": "获得金克丝被动：每当你参与击杀敌方英雄时，立即获得持续 4 秒的 100% 额外移动速度与 15% 总攻击速度！",
    "baseScore": 80,
    "tags": [
      "助攻飙车+100%移速",
      "总攻速+15%",
      "残局连环收割"
    ],
    "aliases": [
      "罪恶快感"
    ],
    "pinyin": "zekg aram get excited",
    "tips": "刀妹、艾希、安蓓萨、狗熊、龙女及所有腿短射手/重装战士团战只要混到第一个助攻，瞬间开启疯狗模式连追五人收割全场。",
    "bestRoles": [
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "irelia",
      "ashe",
      "ambessa",
      "volibear",
      "shyvana"
    ],
    "synergyAugmentIds": [
      "aram_stats",
      "trusty_weapon",
      "lonely_warrior",
      "giftofthe_drowned"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/getexcited_small.png"
  },
  {
    "id": "steadfast_presence",
    "name": "超坚定风采",
    "enName": "SteadfastPresence",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "常驻+20%韧性与+16%额外双抗；生命值低于40%时翻倍为+40%韧性与+32%额外双抗",
    "description": "获得 20% 韧性并使额外护甲和额外魔法抗性提升 16%；当生命值低于 40% 时加成直接翻倍为 40% 韧性与 32% 额外双抗提升！",
    "baseScore": 80,
    "tags": [
      "残血+32%额外双抗",
      "残血+40%韧性免控",
      "波比鳄鱼前排铁壁"
    ],
    "aliases": [
      "超坚定风采"
    ],
    "pinyin": "cjdfc steadfast presence",
    "tips": "波比（与自身残血双抗被动叠乘硬到打不动！）、鳄鱼、剑魔、石头人等重装坦克在 40% 血以下突然多出三成双抗和 40% 韧性，敌方最后一套斩杀经常算错伤害被反杀。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "poppy",
      "renekton",
      "reksai",
      "aatrox",
      "malphite"
    ],
    "synergyAugmentIds": [
      "aram_sonic_boom",
      "overextender",
      "mighty_shield",
      "aram_tank_it_or_leave_it"
    ],
    "buildPatch": {
      "addItemIds": [
        "6665",
        "2502",
        "3053"
      ],
      "note": "已选【超坚定风采】：残血额外双抗放大 32%，搭配【千变者贾修】（战斗再+30%额外双抗）与【无终恨意 / 血手】残血硬如磐石",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "双抗面板越高，残血 +32% 百分比双抗放大收益越惊人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/steadfastpresence_small.png"
  },
  {
    "id": "aram_terror",
    "name": "惊惧",
    "enName": "ARAM_Terror",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "施放指定技能时，自动恐惧周围 450 码内所有敌人 1.75 秒（30秒冷却）",
    "description": "强化你的一个指定技能：施放该技能时会对自身周围 450 码内所有敌人施加长达 1.75 秒的范围群体恐惧（30 秒冷却）。",
    "baseScore": 80,
    "tags": [
      "施法自带450码群恐1.75秒",
      "冲阵断技能神牌",
      "30秒内置冷却"
    ],
    "aliases": [
      "惊惧"
    ],
    "pinyin": "jj aram terror",
    "tips": "鳄鱼 E、剑魔、奥拉夫、狗头等近战贴脸英雄冲进人堆按技能直接白送一个 1.75 秒稻草人级群体恐惧，瞬间打断敌方引导与反打节奏（留意 30 秒冷却别在空处空放强化技能）。",
    "bestRoles": [
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "renekton",
      "aatrox",
      "olaf",
      "nasus",
      "zeri"
    ],
    "synergyAugmentIds": [
      "aram_inferno_triggered",
      "aram_recursion",
      "aram_threadthe_needle",
      "aram_circleof_death"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/desecrator_large.png"
  },
  {
    "id": "aram_bang_bang",
    "name": "狙神飞星",
    "enName": "ARAM_BangBang",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "任务：600码外技能命中英雄15次后，每次远距技能命中自动天降流星（距离越远范围伤害翻3倍）",
    "description": "任务：在至少 600 码外用技能命中敌方英雄 15 次。奖励：此后每次在 600 码外技能命中英雄都会召唤流星轰炸（每目标 8 秒冷却），距离越远流星爆炸半径与伤害最高提升至 330%（享最高 115% 额外 AD + 46% AP 加成）！",
    "baseScore": 80,
    "tags": [
      "15次远射秒做完",
      "超远技能天降巨型陨石",
      "泽拉斯烬巴德萨勒芬妮"
    ],
    "aliases": [
      "狙神飞星"
    ],
    "pinyin": "jsfx aram bang bang",
    "tips": "单线大乱斗 600 码外丢 15 下技能两三分钟就能做完任务！泽拉斯、烬（W/R 超远距离直接砸出半座桥大的满额 3.3 倍巨型陨石！）、炸弹人、萨勒芬妮、韦鲁斯远程压制力炸裂。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "xerath",
      "bard",
      "seraphine",
      "jhin",
      "azir"
    ],
    "synergyAugmentIds": [
      "golden_snowball",
      "impassable",
      "echo_cast",
      "arcane_axiom"
    ],
    "buildPatch": {
      "addItemIds": [
        "4628",
        "6655"
      ],
      "note": "已选【狙神飞星】：600 码外触发且距离越远陨石越大越痛，绑定【视界专注】（同样 600 码触发显形）超远轰炸绝配",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "放大本体远程技能与天降流星两段轰炸伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/questbangbang_small.png"
  },
  {
    "id": "aram_searing_dawn",
    "name": "炽烈黎明",
    "enName": "ARAM_SearingDawn",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "你的伤害技能会给敌人挂日光标记，友军下次攻击或技能引爆造成40~200额外魔伤",
    "description": "获得蕾欧娜被动【日光】：你的伤害型技能为敌人标记日光，友军的下一次普攻或技能命中会引爆标记造成 40~200（随等级提升）额外魔法伤害（每目标 0.75 秒冷却）。",
    "baseScore": 80,
    "tags": [
      "全队集火引爆器",
      "每0.75秒一轮标记",
      "AOE辅助法坦首选"
    ],
    "aliases": [
      "炽烈黎明"
    ],
    "pinyin": "cllm aram searing dawn",
    "tips": "内置冷却仅 0.75 秒！炼金毒雾、莫甘娜 W、安妮提伯斯、加里奥、火男、婕拉一个大范围持续技能盖在五人身上，队友在旁边突突几下每秒都在劈里啪啦引爆日光伤害！",
    "bestRoles": [
      "support",
      "mage",
      "tank"
    ],
    "bestChampionIds": [
      "annie",
      "galio",
      "taliyah",
      "singed",
      "braum"
    ],
    "synergyAugmentIds": [
      "aram_dawnbringers_resolve",
      "echo_cast",
      "brass_blast",
      "aram_overflow"
    ],
    "buildPatch": {
      "addItemIds": [
        "3116",
        "2503"
      ],
      "note": "已选【炽烈黎明】：大范围持续伤害技能可每 0.75 秒给敌方全员续上日光印记，配合队友集火补出成吨团队伤害",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "保持群体技能不断档为队友全程挂满日光标记"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/searingdawn_small.png"
  },
  {
    "id": "aram_bread_and_cheese",
    "name": "面包和奶酪",
    "enName": "ARAM_BreadAndCheese",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "你的 E 技能直接获得 100 技能急速",
    "description": "你的第三个基础技能（E 技能）直接获得 100 技能急速（冷却时间直接减半以上）。",
    "baseScore": 80,
    "tags": [
      "E技能+100急速",
      "米利欧卡尔玛双盾无缝",
      "小法E无限框人"
    ],
    "aliases": [
      "面包和奶酪"
    ],
    "pinyin": "mbhnl aram bread and cheese",
    "tips": "拿之前先看一眼自己英雄的 E 是不是核心技能！米利欧 E（双层加速盾无缝套）、卡尔玛 E、娜美 E、蒙多 E、龙龟 E（无限嘲讽）、维迦 E（几秒一个扭曲空间围栏！）、布里茨 E（无限击飞拳）拿到强到不讲理！",
    "bestRoles": [
      "support",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "milio",
      "karma",
      "nami",
      "drmundo",
      "rammus"
    ],
    "synergyAugmentIds": [
      "aram_divine_intervention",
      "aram_draw_your_sword",
      "aram_critical_healing",
      "sonata"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "aram_divine_intervention",
    "name": "神圣干预",
    "enName": "ARAM_DivineIntervention",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "每35秒自动召唤宝石大招星光，2.5秒后使自身与周围400码全体友军无敌2.5秒！",
    "description": "每 35 秒自动施放塔里克终极技能【宇宙之辉】：2.5 秒星光降落后，使你自己和周围 400 码内所有友方英雄进入持续 2.5 秒的完全免疫伤害无敌状态！",
    "baseScore": 80,
    "tags": [
      "每35秒自动群体无敌2.5秒",
      "五人抱团推塔团战神技",
      "看到星光往队友靠"
    ],
    "aliases": [
      "神圣干预"
    ],
    "pinyin": "ssgy aram divine intervention",
    "tips": "全队看到你头顶开始落宝石星光（2.5 秒延迟）就立刻往你 400 码圈里靠拢，星光落下的 2.5 秒全员无敌直接反打团灭对面！凯隐、盲僧、铁男、龙龟冲阵和抱团辅助拿了都能左右胜局。",
    "bestRoles": [
      "support",
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "kayn",
      "leesin",
      "mordekaiser",
      "karma",
      "rammus"
    ],
    "synergyAugmentIds": [
      "aram_stats",
      "aram_shrink_ray",
      "rise",
      "aram_bread_and_cheese"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/slowactingpainkillers_small.png"
  },
  {
    "id": "fish_bait",
    "name": "鲨鱼诱饵",
    "enName": "FishBait",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "阵亡后无敌移动3.5秒并减速周围40%，随后巨鲨破土吞噬造成30%已损生命魔伤并群体击飞1秒",
    "description": "受到致命伤害阵亡时进入 3.5 秒不可阻挡无敌游魂状态（固定 400 移速、无视碰撞并减速周围敌人 40%），你可以自由走位瞄准敌方后排；3.5 秒结束时脚下跃出巨鲨造成 120~350（+30%目标已损失生命值）范围魔法伤害并群体击飞 1 秒！",
    "baseScore": 80,
    "tags": [
      "死后无敌走位3.5秒",
      "30%已损失生命斩杀巨鲨",
      "群体击飞1秒控场"
    ],
    "aliases": [
      "鲨鱼诱饵"
    ],
    "pinyin": "syye fish bait",
    "tips": "努努、墨菲特、芮尔、男刀、妮蔻开团冲进后排吃光对面技能死掉后，直接无敌减速粘着对面残血双C走 3.5 秒，巨鲨一口 30% 已损失生命咬死残血再接 1 秒击飞让队友全收掉！",
    "bestRoles": [
      "mage"
    ],
    "bestChampionIds": [
      "nunu",
      "malphite",
      "talon",
      "rell",
      "neeko"
    ],
    "synergyAugmentIds": [
      "cant_touch_this",
      "aram_dashing",
      "aram_omni_soul",
      "aram_quickstep"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/fishbait_small.png"
  },
  {
    "id": "aram_bread_and_butter",
    "name": "面包和黄油",
    "enName": "ARAM_BreadAndButter",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "你的 Q 技能直接获得 100 技能急速",
    "description": "你的第一个基础技能（Q 技能）直接获得 100 技能急速（冷却时间直接减半以上）。",
    "baseScore": 80,
    "tags": [
      "Q技能+100急速",
      "猪妹狗头巨魔塔姆",
      "主Q英雄无限放"
    ],
    "aliases": [
      "面包和黄油"
    ],
    "pinyin": "mbhhy aram bread and butter",
    "tips": "瑟庄妮（几秒一发 Q 顶飞）、内瑟斯（无限敲 Q 叠层）、特朗德尔、塔姆（无限舌头晕人回血）、布里茨（几秒一钩！）、莫甘娜、拉克丝等核心在 Q 上的英雄拿到就是半个无限火力。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "sejuani",
      "garen",
      "nasus",
      "trundle",
      "tahmkench"
    ],
    "synergyAugmentIds": [
      "upgrade_sword_of_blossom",
      "terraind",
      "hand_of_baron",
      "prom_queen"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "3003",
        "3004"
      ],
      "note": "已选【面包和黄油】：Q 技能冷却直接减半，技能接普攻英雄配【三相之力 / 巫妖之祸】卡满咒刃，高耗蓝英雄补女神泪装防空蓝",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "Q 技能频率已翻倍，优先补输出面板"
        },
        {
          "statKey": "ad",
          "reason": "高频物理 Q 技能优先补攻击与穿透"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "aram_bread_and_jam",
    "name": "面包和果酱",
    "enName": "ARAM_BreadAndJam",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "你的 W 技能直接获得 100 技能急速",
    "description": "你的第二个基础技能（W 技能）直接获得 100 技能急速（冷却时间直接减半以上）。",
    "baseScore": 80,
    "tags": [
      "W技能+100急速",
      "大嘴全程开W/妖姬无限踩",
      "主W英雄质变"
    ],
    "aliases": [
      "面包和果酱"
    ],
    "pinyin": "mbhgj aram bread and jam",
    "tips": "克格莫（生化弹幕全程无缝常驻不掉射程！）、德莱文、乐芙兰（几秒一踩魔影迷踪！）、芮尔、锤石（无限灯笼）、艾希（2秒一排万箭齐发！）、基兰、塞拉斯（无限 W 弑君突刺吸血！）看到必拿！",
    "bestRoles": [
      "support",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "kogmaw",
      "draven",
      "leblanc",
      "rell",
      "thresh"
    ],
    "synergyAugmentIds": [
      "aram_endless_hunt",
      "overextender",
      "poltergeist",
      "tickle_monster"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "specialized_empowerment",
    "name": "威能之追求",
    "enName": "SpecializedEmpowerment",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "任务：用指定技能命中敌方英雄 10 次后，该技能造成的伤害永久提升 30%",
    "description": "任务：用系统指定的技能命中敌方英雄 10 次（单次施法对每名英雄计 1 次）。奖励：完成后该技能造成的伤害永久提升 30%！",
    "baseScore": 80,
    "tags": [
      "命中10次即做完",
      "核心技能永久+30%伤",
      "单核主技能英雄优选"
    ],
    "aliases": [
      "威能之追求"
    ],
    "pinyin": "wnzzq specialized empowerment",
    "tips": "在 5v5 大乱斗里命中 10 次英雄两分钟就能轻松完成；看清它点名的是不是你的主力输出技能（如果是主力伤害技能，永久 +30% 独立乘区稳赚；如果绑在纯护盾或无伤害技能上就别选）。",
    "bestRoles": [
      "mage",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "irelia",
      "trundle",
      "naafiri",
      "zilean",
      "vayne"
    ],
    "synergyAugmentIds": [
      "surge_field",
      "overextender",
      "dont_change_the_channel",
      "aram_stackosaurus_rex"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/marksmage_small.png"
  },
  {
    "id": "aram_threadthe_needle",
    "name": "穿针引线",
    "enName": "ARAM_ThreadtheNeedle",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "直接获得 18% 护甲穿透与 18% 法术穿透",
    "description": "直接获得 18% 百分比护甲穿透与 18% 百分比法术穿透。",
    "baseScore": 80,
    "tags": [
      "+18%护甲穿透",
      "+18%法术穿透",
      "物魔混伤双修优选"
    ],
    "aliases": [
      "穿针引线"
    ],
    "pinyin": "czyx aram threadthe needle",
    "tips": "格温、阿兹尔、卡莉丝塔、飞机、大嘴、卡牌、凯尔、武器等物魔混伤英雄平时很难同时买轻语和法穿棒，一张牌直接补齐 18% 双百分比穿透打前排很实用。",
    "bestRoles": [
      "assassin",
      "marksman",
      "mage"
    ],
    "bestChampionIds": [
      "kalista",
      "gwen",
      "azir",
      "nocturne",
      "shyvana"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "aram_terror",
      "aram_draw_your_sword",
      "surge_field"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/threadtheneedle_small.png"
  },
  {
    "id": "aram_specialized_recursion",
    "name": "急速之追求",
    "enName": "ARAM_SpecializedRecursion",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "任务：指定技能命中英雄10次获+80技能急速，累计命中30次升至+160技能急速！",
    "description": "两阶技能专精任务：用指定技能命中敌方英雄 10 次获得 +80 该技能急速；累计命中满 30 次后升级为该技能永久获得 +160 技能急速！",
    "baseScore": 80,
    "tags": [
      "满任务单技能+160急速！",
      "30次命中轻松达成",
      "布隆防盾格温阿木木剑姬"
    ],
    "aliases": [
      "急速之追求"
    ],
    "pinyin": "jszzq aram specialized recursion",
    "tips": "比面包系列上限更高的 +160 单技能急速！看清绑定的技能容易用它蹭满 30 次英雄（例如布隆 Q、格温 Q、阿木木、剑姬 Q、各类远程 Poke 技能），做完二阶任务后该技能冷却只剩原本的三分之一左右！",
    "bestRoles": [
      "support",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "braum",
      "gwen",
      "amumu",
      "fiora",
      "briar"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "fish_bait",
      "aram_multishot",
      "aram_sonic_boom"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "3004"
      ],
      "note": "已选【急速之追求】：做完 30 次命中任务后该技能享 +160 急速，高频连发耗蓝激增，有蓝条英雄注意备足法力续航",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "核心技能冷却已压缩至极限，优先补法强/攻击放大单发威力"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "aram_shrink_ray",
    "name": "缩小射线",
    "enName": "ARAM_ShrinkRay",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "你的普攻会使目标体型缩小 85%，并使其造成的全部伤害降低 15%（持续3秒，平A持续刷新）",
    "description": "普通攻击命中会将目标变成袖珍小人（体型缩小 85%），并使其造成的全部伤害降低 15%，持续 3 秒（每次普攻刷新持续时间）！",
    "baseScore": 80,
    "tags": [
      "平A废掉敌方大核15%伤害",
      "飓风一箭同时缩小三人！",
      "团队保护神牌"
    ],
    "aliases": [
      "缩小射线"
    ],
    "pinyin": "sxsx aram shrink ray",
    "tips": "给对面冲脸刺客或核心大C挂上一发平 A 就等于全程套了个迷你虚弱（少 15% 伤害）！艾希、厄加特、韦鲁斯出【卢安娜的飓风】一箭出去对面三个人同时变蚂蚁小人集体减伤 15%！注意：如果你队友拿了【巨人杀手】，别乱缩小对面坦克以免影响巨人杀手体型差增伤。",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "ashe",
      "shyvana",
      "urgot",
      "varus",
      "poppy"
    ],
    "synergyAugmentIds": [
      "upgrade_sword_of_blossom",
      "aram_divine_intervention",
      "aram_searing_dawn",
      "ominous_pact"
    ],
    "buildPatch": {
      "addItemIds": [
        "3085"
      ],
      "note": "已选【缩小射线】：远程射手搭配【卢安娜的飓风】分裂箭可一枪同时给敌方 3 名英雄全程挂上 -15% 伤害减益光环",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "无缝刷新多目标 -15% 虚弱减伤效果"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/shrinkray_small.png"
  },
  {
    "id": "aram_quickstep",
    "name": "快步",
    "enName": "ARAM_Quickstep",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "每次施放你的指定技能时，都会同时朝鼠标指针方向冲刺至多 350 码",
    "description": "升级你的一个指定技能：每次施放该技能时，都会让你同时朝着鼠标指针方向快速冲刺至多 350 码！",
    "baseScore": 80,
    "tags": [
      "放技能自带350码滑步！",
      "无位移重装变安蓓萨",
      "联动大地苏醒/快中求稳"
    ],
    "aliases": [
      "快步"
    ],
    "pinyin": "kb aram quickstep",
    "tips": "直接给短腿英雄装上滑板鞋/安蓓萨引擎！约里克、盖伦、蛮王、机器人（开 W/E 瞬间往前多滑 350 码出钩！）、铁男放技能自带一段 350 码位移；如果再拿到【大地苏醒 / 快中求稳 / 狂徒豪气】，每次放这个技能都算冲刺触发爆炸和护盾！",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "malphite",
      "yorick",
      "tryndamere",
      "garen",
      "blitzcrank"
    ],
    "synergyAugmentIds": [
      "hextech_soul",
      "heavy_is_the_crown",
      "fish_bait",
      "you_spin_me_right_round"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "pinball_snowball",
    "name": "弹球",
    "enName": "PinballSnowball",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "雪球+50急速且附100~500额外真伤；撞桥边墙体可弹射至多4次，每次弹射重置射程、变大+增伤+减30%CD！",
    "description": "升级你的雪球（未带雪球可替换获得）：雪球获得 50 急速并附带 100~500 额外真实伤害；射向地形墙体时会像弹珠一样反弹（至多反弹 4 次），每次反弹都会重置飞行距离、体积变大 25%、伤害提高 20% 并立刻缩短雪球 30% 剩余冷却！",
    "baseScore": 80,
    "tags": [
      "墙体反弹巨型真伤弹珠",
      "弹4次体积翻倍+80%真伤且秒刷CD",
      "窄桥斜射快乐摸奖"
    ],
    "aliases": [
      "弹球"
    ],
    "pinyin": "dq pinball snowball",
    "tips": "千万别直着往前扔！故意斜着朝桥边两侧墙壁扔雪球——在窄桥左右墙壁之间乒乒乓乓连弹三四下后，雪球会变成巨无霸附带近千点真实伤害砸进后排，而且弹 3 下雪球 CD 当场就转好了又能扔下一颗！",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "locke",
      "gragas",
      "nami",
      "lissandra",
      "leblanc"
    ],
    "synergyAugmentIds": [
      "aram_juiced",
      "aram_draw_your_sword",
      "goldrend",
      "third_times_the_harm"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/pinballsnowball_small.png"
  },
  {
    "id": "enchanting_butterflies",
    "name": "迷人蝴蝶",
    "enName": "EnchantingButterflies",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "为友军治疗或套盾聚集至多 7 只蝴蝶，下次伤敌全数射出打爆发",
    "description": "为友方英雄提供治疗或护盾时在身边聚集蝴蝶（上限 7 只）；下次对敌方英雄造成伤害时发射全部蝴蝶，受法强、额外生命值与治疗护盾强度三重加成造成高额魔法伤害。",
    "baseScore": 89,
    "winRate": 54.9,
    "pickRate": 1.3,
    "games": 47344,
    "tags": [
      "奶盾转爆发",
      "护盾强度增伤",
      "软辅补伤"
    ],
    "aliases": [
      "迷人蝴蝶"
    ],
    "pinyin": "mrhd enchanting butterflies",
    "tips": "悠米、卡尔玛、艾翁与娑娜给队友套盾后蹭一下敌人就能打出大几百点蝴蝶爆发，软辅也能补足可观斩杀线。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "yuumi",
      "karma",
      "ivern",
      "sona",
      "senna"
    ],
    "synergyAugmentIds": [
      "aram_stackosaurus_rex",
      "aram_sustaining_strike",
      "aram_pandoras_box",
      "kill_secured"
    ],
    "buildPatch": {
      "addItemIds": [
        "6621",
        "6617",
        "6616"
      ],
      "note": "已选【迷人蝴蝶】：蝴蝶伤害高度受益于治疗护盾强度与法强，优先出【黎明核心 / 月石 / 流水法杖】",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "每 1% 治疗护盾强度都直接转化高额蝴蝶伤害"
        },
        {
          "statKey": "ap",
          "reason": "同步提高护盾厚度与蝴蝶法强加成"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/enchantedbuttery_small.png"
  },
  {
    "id": "sonata",
    "name": "咏叹奏鸣",
    "enName": "Sonata",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "每 10 秒自动交替释放娑娜治疗护盾光环与群体移速光环",
    "description": "每 10 秒自动交替施放强化版【坚毅咏叹调】（治疗自身与最残血友军并展开法强加成护盾光环）与【迅捷奏鸣曲】（为自身和周围友军提供爆发移动速度光环）。",
    "baseScore": 86,
    "winRate": 53.83,
    "pickRate": 0.82,
    "games": 29810,
    "tags": [
      "自动奶盾",
      "自动群加速",
      "光环永动"
    ],
    "aliases": [
      "咏叹奏鸣"
    ],
    "pinyin": "ytzm sonata",
    "tips": "完全不占操作且受法强与治疗护盾加成，还能自动触发香炉、流水法杖和月石被动，软辅与中后排法师拿到全队受益。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "milio",
      "janna",
      "renata",
      "lulu",
      "karma"
    ],
    "synergyAugmentIds": [
      "goldrend",
      "chain_reaction",
      "ethereal_weapon",
      "aram_minionmancer"
    ],
    "buildPatch": {
      "addItemIds": [
        "6616",
        "3504",
        "6617"
      ],
      "note": "已选【咏叹奏鸣】：每 10 秒自动群盾群奶可直接触发【流水法杖 / 炽热香炉 / 月石再生器】团队增益",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "放大自动咏叹调的治疗量与群体护盾厚度"
        },
        {
          "statKey": "ap",
          "reason": "咏叹调治疗 60% AP、护盾 40% AP 高系数缩放"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/sonata_small.png"
  },
  {
    "id": "still_here",
    "name": "屹立不倒",
    "enName": "StillHere",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "随自身已损失生命值获得至多 200% 攻击速度与 35% 生命偷取",
    "description": "根据你当前的已损失生命值比例，动态获得至多 200% 额外攻击速度与至多 35% 生命偷取。",
    "baseScore": 85,
    "winRate": 53.22,
    "pickRate": 4.65,
    "games": 168983,
    "tags": [
      "残血狂暴",
      "至多200%攻速",
      "35%吸血锁血"
    ],
    "aliases": [
      "屹立不倒"
    ],
    "pinyin": "ylbd still here",
    "tips": "泰达米尔（开大空血吃满 200% 攻速）、奥拉夫、卡莉丝塔与射手反杀神牌，越残攻速和吸血越夸张。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "tryndamere",
      "ashe",
      "kalista",
      "zeri",
      "corki"
    ],
    "synergyAugmentIds": [
      "warding_weapon",
      "overextender",
      "aram_multishot",
      "poltergeist"
    ],
    "buildPatch": {
      "addItemIds": [
        "6673",
        "6333",
        "3153"
      ],
      "note": "已选【屹立不倒】：低血量享超高攻速与吸血，补【不朽盾弓 / 死亡之舞】防被满血瞬秒即可锁在半血以下疯狂吸回来",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "配合残血高额攻速与吸血快速抽血锁血"
        },
        {
          "statKey": "ad",
          "reason": "放大高攻速与 35% 生命偷取的单次回复量"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/stillhere_small.png"
  },
  {
    "id": "soul_eater",
    "name": "吞噬灵魂",
    "enName": "SoulEater",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "每次定身/缚地敌方英雄永久+30生命值（非首轮拿取起步自带300血）",
    "description": "每次定身或缚地敌方英雄永久获得 30 最大生命值（每次施法 5 秒冷却，可无限叠加）；若并非你的第一个强化符文，拿取时直接额外获赠 300 生命值。",
    "baseScore": 85,
    "winRate": 53.21,
    "pickRate": 1.27,
    "games": 46169,
    "tags": [
      "硬控永久叠血",
      "第二轮送300血",
      "团控前排"
    ],
    "aliases": [
      "吞噬灵魂"
    ],
    "pinyin": "tslh soul eater",
    "tips": "茂凯、泰坦、阿利斯塔、辛吉德、剑魔等高频带控前排一场轻松叠上千血，搭配心之钢与日炎收益极高。",
    "bestRoles": [
      "tank",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "maokai",
      "nautilus",
      "alistar",
      "singed",
      "aatrox"
    ],
    "synergyAugmentIds": [
      "aram_purist_caster",
      "aram_zealot",
      "pressure_cooker",
      "mighty_shield"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2502",
        "3068"
      ],
      "note": "已选【吞噬灵魂】：每次硬控永久涨血，搭配【心之钢 / 日炎圣盾 / 无终恨意】把高额血量转化为团战伤害与续航",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短控制技能冷却，加快永久生命值叠层"
        },
        {
          "statKey": "resist",
          "reason": "高永久生命值搭配双抗坦度倍增"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/souleater_small.png"
  },
  {
    "id": "the_boom_and_the_bass",
    "name": "鼓声暴起 低音轰鸣",
    "enName": "TheBoomAndTheBass",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "施法后下次普攻获 200% 攻速、额外魔法伤害与 75%~150% 爆发移速",
    "description": "施放技能后 6 秒内的下一次普攻获得 200% 攻速加成，附带受额外攻击力与法强加成的魔法伤害，并提供 2 秒内衰减的 75%~150% 高额移动速度。",
    "baseScore": 85,
    "winRate": 53.03,
    "pickRate": 4.75,
    "games": 172440,
    "tags": [
      "咒刃爆发加速",
      "200%瞬间攻速",
      "进出拉扯"
    ],
    "aliases": [
      "鼓声暴起 低音轰鸣"
    ],
    "pinyin": "gsbqdyhm the boom and the bass",
    "tips": "赫卡里姆（移速直接转高额攻击力！）、希瓦娜、蔚、李青等技能穿插普攻战士拿到机动性与爆发双飞跃。",
    "bestRoles": [
      "fighter",
      "assassin",
      "marksman"
    ],
    "bestChampionIds": [
      "hecarim",
      "shyvana",
      "zaahen",
      "vi",
      "leesin"
    ],
    "synergyAugmentIds": [
      "mystic_punch",
      "terraind",
      "aram_stuck_in_here_with_me",
      "upgrade_sword_of_blossom"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "3100",
        "3161"
      ],
      "note": "已选【鼓声暴起 低音轰鸣】：每次技能接普攻自带爆发加速与魔伤，搭配【三相之力 / 巫妖之祸】双咒刃一击伤害极高",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "更频繁释放技能刷新强化普攻与爆发移速"
        },
        {
          "statKey": "movespeed",
          "reason": "叠加爆发移速强化拉扯（人马直接转攻击力）"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/theboomandthebass_small.png"
  },
  {
    "id": "weapon_of_destiny",
    "name": "命运之武器",
    "enName": "WeaponOfDestiny",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "锁定背包第一件传说装备，每次参与击杀永久提升该装备 200 金币属性",
    "description": "锁定你背包栏位中第一件符合条件的传说级装备（不可再出售），此后每次参与击杀敌方英雄都会永久为该装备均匀注入价值 200 金币的面板属性（若升级为巫师帽或终极九头蛇可继承层数）。",
    "baseScore": 84,
    "winRate": 52.74,
    "pickRate": 7.22,
    "games": 262312,
    "tags": [
      "首件无限成长",
      "每次助攻+200金属性",
      "注意装备栏顺序"
    ],
    "aliases": [
      "命运之武器"
    ],
    "pinyin": "myzwq weapon of destiny",
    "tips": "拿牌前先把最想要成长的核心输出大件拖到背包第 1 格（锁定后不可出售！），大乱斗二三十次助攻直接养出一件双倍属性神装。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "ambessa",
      "twitch",
      "riven",
      "corki",
      "missfortune"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "aram_ok_boomerang",
      "aram_spin_to_win",
      "heavy_is_the_crown"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3089",
        "3078"
      ],
      "note": "已选【命运之武器】：拿牌或买出核心传说装时务必将主力大件放在背包第 1 格，通过频繁参团混助攻无限拔高面板",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "多打团蹭助攻加快命运之武器永久属性成长"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/protagonistssignatureweapon_small.png"
  },
  {
    "id": "armored_impact",
    "name": "装甲冲击",
    "enName": "ArmoredImpact",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "施法后下次普攻对目标及周围造成 25~125（+220%额外护甲）范围物理伤害",
    "description": "施放技能后 10 秒内的下一次普攻会对目标及周围敌人造成 25~125（随等级提升）外加 220% 额外护甲的范围物理伤害。",
    "baseScore": 83,
    "winRate": 52.49,
    "pickRate": 1.93,
    "games": 69950,
    "tags": [
      "220%护甲加成",
      "护甲版咒刃",
      "纯甲坦克核爆"
    ],
    "aliases": [
      "装甲冲击"
    ],
    "pinyin": "zjcj armored impact",
    "tips": "高达 220% 额外护甲加成！波比、奎桑提、内瑟斯、锤石、蕾欧娜堆满 200+ 额外护甲后，技能接一巴掌能打出五六百范围爆发。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "nasus",
      "poppy",
      "ksante",
      "thresh",
      "leona"
    ],
    "synergyAugmentIds": [
      "you_spin_me_right_round",
      "aram_stats",
      "trusty_weapon",
      "its_go_time"
    ],
    "buildPatch": {
      "addItemIds": [
        "6662",
        "3075",
        "3110",
        "2502"
      ],
      "note": "已选【装甲冲击】：享受 220% 额外护甲超高加成，优先堆【冰脉护手 / 荆棘之甲 / 冰霜之心 / 无终恨意】高护甲装",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "每点额外护甲按 220% 比例转化为范围普攻爆发"
        },
        {
          "statKey": "haste",
          "reason": "频繁施法触发护甲冲击顺劈"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/armoredimpact_small.png"
  },
  {
    "id": "salvation",
    "name": "拯救",
    "enName": "Salvation",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "跌破50%血释放冲击波：击退近身敌人造成伤害，并大范围治疗全体友军",
    "description": "生命值跌至 50% 以下时（70 秒冷却），0.5 秒后释放 1200 码冲击波：击退 600 码内敌方英雄并造成伤害，同时为大范围内自身与全体友军回复 200~550（+200%额外AD/+120%AP）高额生命值。",
    "baseScore": 83,
    "winRate": 52.15,
    "pickRate": 1.63,
    "games": 59032,
    "tags": [
      "半血群体大奶",
      "近身防突击退",
      "高AD/AP双加成"
    ],
    "aliases": [
      "拯救"
    ],
    "pinyin": "zj salvation",
    "tips": "回血系数高达 200% 额外 AD 与 120% AP！杰斯、人马、霞、璐璐等高面板英雄半血一炸既能推开刺客又能瞬间奶满附近全队。",
    "bestRoles": [
      "marksman",
      "assassin",
      "mage"
    ],
    "bestChampionIds": [
      "lulu",
      "jayce",
      "hecarim",
      "locke",
      "xayah"
    ],
    "synergyAugmentIds": [
      "flashy",
      "aram_searing_dawn",
      "aram_stats_on_stats",
      "aram_mountain_soul"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/salvation_small.png"
  },
  {
    "id": "sap_magic",
    "name": "吸元秘术",
    "enName": "SapMagic",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "强化普攻附带额外物理伤害并回复8%最大生命值（每次施法缩减3秒冷却）",
    "description": "每 20 秒强化下次普攻：额外造成 80~300（+5%额外生命值）物理伤害，并治疗自身 50~250（+8%最大生命值）；每次施放技能都会将该冷却缩短 3 秒。",
    "baseScore": 82,
    "winRate": 51.97,
    "pickRate": 2.44,
    "games": 88548,
    "tags": [
      "8%最大生命回血",
      "施法减CD",
      "近战永动机"
    ],
    "aliases": [
      "吸元秘术"
    ],
    "pinyin": "xyms sap magic",
    "tips": "完美复刻茂凯被动！内瑟斯、扎克、雷克塞、约里克、鳄鱼高频丢小技能两三秒就能敲出一口 8% 最大生命大回血。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "reksai",
      "nasus",
      "zac",
      "yorick",
      "renekton"
    ],
    "synergyAugmentIds": [
      "aram_double_tap",
      "aram_purist_caster",
      "aram_vulnerability",
      "aram_sonic_boom"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "3084",
        "3078"
      ],
      "note": "已选【吸元秘术】：回血按 8% 最大生命值结算且施法减 3 秒冷却，配【振奋盔甲 + 高血量/高急速装备】几秒吸一大口",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "直接抬高每次普攻 8% 最大生命值回血与额外生命附伤"
        },
        {
          "statKey": "haste",
          "reason": "高频施法不断缩减吸元秘术 3 秒冷却"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/mercysstrike_small.png"
  },
  {
    "id": "bonk",
    "name": "邦！",
    "enName": "Bonk",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "强化你的普攻强化技能：对主目标增伤 30%，并对周围敌人溅射 30% 伤害",
    "description": "升级你的一个强化普攻类技能：使该次强化普攻对主目标造成的伤害提升 30%，同时对目标周围敌人造成 30% 范围溅射伤害。",
    "baseScore": 82,
    "winRate": 51.66,
    "pickRate": 0.72,
    "games": 25973,
    "tags": [
      "强化A增伤30%",
      "自带AOE顺劈",
      "敲头神牌"
    ],
    "aliases": [
      "邦！"
    ],
    "pinyin": "b bonk",
    "tips": "内瑟斯 Q、贾克斯 W、特朗德尔 Q、孙悟空 Q、俄洛伊 W 拿到后一锤子下去多 30% 伤害还能炸周围一圈人，单点爆破变群体核弹。",
    "bestRoles": [
      "fighter",
      "tank",
      "marksman"
    ],
    "bestChampionIds": [
      "nasus",
      "jax",
      "trundle",
      "illaoi",
      "wukong"
    ],
    "synergyAugmentIds": [
      "aram_stackosaurus_rex",
      "aram_endless_hunt",
      "aram_double_tap",
      "totentanz"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "6610"
      ],
      "note": "已选【邦！】：强化普攻伤害提升 30% 并带范围溅射，搭配【三相之力 / 焚天】一锤爆发极度夸张",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "放大强化普攻基础面板与 30% 增伤乘区"
        },
        {
          "statKey": "haste",
          "reason": "缩短强化普攻技能冷却高频敲人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/bonk_large.png"
  },
  {
    "id": "bees",
    "name": "小蜜蜂！！！",
    "enName": "BEES",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "技能命中投掷蜂巢爆炸减速，2秒内造成高额魔伤并施加4次40%攻击特效",
    "description": "技能命中敌方英雄时投掷蜂巢（15~10 秒冷却），落地对 425 码内敌人造成 2 秒群体魔法伤害（享 150% 额外 AD + 70% AP 加成）与 20% 减速，并在前 1 秒内对命中目标连续施加 4 次 40% 效能的攻击特效（同时视为持续范围技能伤害）。",
    "baseScore": 81,
    "winRate": 51.56,
    "pickRate": 6.23,
    "games": 226350,
    "tags": [
      "技能触发4次特效",
      "双修高加成",
      "范围灼烧减速"
    ],
    "aliases": [
      "小蜜蜂！！！"
    ],
    "pinyin": "xmf bees",
    "tips": "卡莎（一发 W 接蜜蜂瞬间叠满电浆！）、艾克（直接打满三环！）、韦鲁斯（叠满枯萎箭袋）、塔姆与狗熊拿到胜率暴涨！",
    "bestRoles": [
      "mage",
      "marksman",
      "support"
    ],
    "bestChampionIds": [
      "kaisa",
      "ekko",
      "volibear",
      "varus",
      "tahmkench"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "recoil",
      "warding_weapon",
      "overextender"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3115",
        "6653"
      ],
      "note": "已选【小蜜蜂！！！】：蜂巢既吃 150% 额外 AD / 70% AP 又连打 4 次攻击特效与技能特效，特效装与灼烧装均可瞬间拉满",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "放大蜂巢范围魔法伤害与技能联动"
        },
        {
          "statKey": "ad",
          "reason": "蜂巢享有高达 150% 额外攻击力加成"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/bees_small.png"
  },
  {
    "id": "mercys_strike",
    "name": "仁慈打击",
    "enName": "MercysStrike",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "用指定技能治疗/套盾友军后，下次普攻+300射程、+75%攻速与最大生命魔伤",
    "description": "强化一个治疗或护盾技能：施放后使你下一次普攻增加 300 射程、75% 攻速，并附带敌方 2.5%（每 10% 治疗护盾强度额外 +2%）最大生命值的魔法伤害。",
    "baseScore": 81,
    "winRate": 51.45,
    "pickRate": 0.39,
    "games": 14315,
    "tags": [
      "奶盾后超远重炮",
      "最大生命百分比伤",
      "巴德赛娜绝配"
    ],
    "aliases": [
      "仁慈打击"
    ],
    "pinyin": "rcdj mercys strike",
    "tips": "巴德、烈娜塔、赛娜、娑娜套盾回血后反手一发 +300 码超远平 A 能打掉前排一大截百分比血量，护盾强度越高抽人越痛！",
    "bestRoles": [
      "marksman",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "bard",
      "renata",
      "senna",
      "sona",
      "ivern"
    ],
    "synergyAugmentIds": [
      "hands_off_the_talent",
      "aram_multishot",
      "aram_upgrade_sheen",
      "aram_homeguard"
    ],
    "buildPatch": {
      "addItemIds": [
        "124011",
        "3504",
        "6621"
      ],
      "note": "已选【仁慈打击】：每 10% 治疗护盾强度都额外增加 2% 目标最大生命魔法伤害，搭配【花晓之剑 / 炽热香炉 / 黎明核心】一枪打肉极痛",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "直接大幅提高强化普攻的最大生命百分比伤害"
        },
        {
          "statKey": "haste",
          "reason": "频繁套盾刷新超远百分比强化普攻"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "warlock_juicebox",
    "name": "术士果汁盒",
    "enName": "WarlockJuicebox",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "获得 10%（每 100 法术强度额外 +3%）全能吸血",
    "description": "获得 10% 基础全能吸血，且每拥有 100 法术强度额外提升 3% 全能吸血（500 法强即高达 25% 全能吸血）。",
    "baseScore": 81,
    "winRate": 51.44,
    "pickRate": 5.13,
    "games": 186177,
    "tags": [
      "法强成长全能吸血",
      "法师无泉水续航",
      "后期25%+吸血"
    ],
    "aliases": [
      "术士果汁盒"
    ],
    "pinyin": "ssgzh warlock juicebox",
    "tips": "大乱斗法师最稀缺的吸血续航牌！沙皇、冰女、小鱼人、阿狸、瑞兹后期五六百法强自带 25%+ 全能吸血，清一波兵或打套团直接回满血。",
    "bestRoles": [
      "mage",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "azir",
      "lissandra",
      "fizz",
      "ahri",
      "ryze"
    ],
    "synergyAugmentIds": [
      "tickle_monster",
      "third_times_the_harm",
      "fish_bait",
      "titans_pulse"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "4633"
      ],
      "note": "已选【术士果汁盒】：法强越高全能吸血越高，补【灭世者的死亡之帽 / 裂隙制造者】化身打不死的吸血法核",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "同时提升技能伤害与全能吸血百分比"
        },
        {
          "statKey": "omnivamp",
          "reason": "叠加全能吸血强化残局站撸续航"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/warlockjuicebox_small.png"
  },
  {
    "id": "takeem_down_down_down",
    "name": "将他们放倒倒倒",
    "enName": "TakeemDownDownDown",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "普攻与技能附带魔伤并叠层，叠满5层引爆10%目标已损失生命魔伤并大口回血",
    "description": "普攻和技能命中英雄附带额外魔法伤害并叠加印记；第 5 层引爆额外造成 75~275（+10%目标已损失生命值）魔法伤害，并按折后伤害的 67%（远程折半）治疗自身。",
    "baseScore": 81,
    "winRate": 51.25,
    "pickRate": 3.83,
    "games": 139048,
    "tags": [
      "五环斩杀回血",
      "普攻技能双叠层",
      "近战冲阵强牌"
    ],
    "aliases": [
      "将他们放倒倒倒"
    ],
    "pinyin": "jtmfddd takeem down down down",
    "tips": "人马（开 W+Q 瞬间打满五环！）、纳亚菲利、小鱼人、潘森（强化 W 三连击秒叠）、赵信冲脸一套连招瞬间触发斩杀加回血，注意远程英雄收益折半。",
    "bestRoles": [
      "fighter",
      "assassin",
      "tank"
    ],
    "bestChampionIds": [
      "hecarim",
      "naafiri",
      "fizz",
      "pantheon",
      "xinzhao"
    ],
    "synergyAugmentIds": [
      "blade_waltz",
      "warding_weapon",
      "titans_pulse",
      "upgrade_death_dance"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "6610",
        "6333"
      ],
      "note": "已选【将他们放倒倒倒】：近战高频技能穿插普攻极易引爆 5 层斩杀与 67% 伤害回血，搭配冲阵半肉战士装锁血极猛",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "加快普攻穿插技能引爆五环的频率"
        },
        {
          "statKey": "haste",
          "reason": "缩短多段技能冷却持续触发五环回血"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/takeemdowndowndown_small.png"
  },
  {
    "id": "big_brain",
    "name": "超强大脑",
    "enName": "ARAM_BigBrain",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "获得相当于 300% 法术强度的常驻护盾（重生及耗尽 70 秒后刷新）",
    "description": "获得一层吸收相当于你 300% 法术强度伤害的常驻护盾（直至被击破为止）；每次重生时或护盾被击破 70 秒后自动重新生成。",
    "baseScore": 80,
    "winRate": 50.85,
    "pickRate": 1.66,
    "games": 60126,
    "tags": [
      "300%法强巨盾",
      "不破永久常驻",
      "脆皮法核铠甲"
    ],
    "aliases": [
      "超强大脑"
    ],
    "pinyin": "cqdn chaoqiangdanao big brain",
    "tips": "300% 法强转化率极其夸张——后期 600 法强出门就顶着 1800 血的白盾！维迦、卡牌、辛德拉等高法强脆皮拿到再也不怕刺客和冷枪 Poke。",
    "bestRoles": [
      "mage",
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "veigar",
      "twistedfate",
      "kogmaw",
      "syndra",
      "locke"
    ],
    "synergyAugmentIds": [
      "terraind",
      "aram_dont_blink",
      "rise",
      "brass_blast"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "3003"
      ],
      "note": "已选【超强大脑】：每 1 点法强直接给 3 点常驻护盾，优先直奔【灭世者的死亡之帽】把输出与两千厚盾同步拉满",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "每 100 法强等于额外 300 点常驻生命护盾"
        },
        {
          "statKey": "resist",
          "reason": "高双抗可大幅提高这层 300% 法强护盾的抗击打质量"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/bigbrain_small.png"
  },
  {
    "id": "shrink_engine",
    "name": "缩小引擎",
    "enName": "ShrinkEngine",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "参与击杀叠层：每层+8急速、+1%移速并缩小4%体型（阵亡掉65%层数）",
    "description": "每次参与击杀敌方英雄获得 1 层无限叠加层数：每层提供 8 技能急速、1% 移动速度并缩小 4% 体型（体型最多缩小 80%）；阵亡时损失 65% 层数。",
    "baseScore": 80,
    "winRate": 50.71,
    "pickRate": 4.58,
    "games": 166515,
    "tags": [
      "助攻叠海量急速",
      "迷你高移速",
      "保KDA神牌"
    ],
    "aliases": [
      "缩小引擎"
    ],
    "pinyin": "sxyq shrink engine",
    "tips": "洛、艾翁、蛇女、婕拉等好混助攻且不容易死的后排/游走英雄叠十几层就有上百急速加袖珍体型，走位极难被非指向技能摸到；切记残血别硬换保层数。",
    "bestRoles": [
      "support",
      "mage",
      "marksman"
    ],
    "bestChampionIds": [
      "rakan",
      "ivern",
      "cassiopeia",
      "shen",
      "zyra"
    ],
    "synergyAugmentIds": [
      "aram_empowered_by_the_faithful",
      "empyrean_promise",
      "mystic_guard",
      "double_defense"
    ],
    "buildPatch": {
      "addItemIds": [
        "3157",
        "3089"
      ],
      "note": "已选【缩小引擎】：阵亡会掉 65% 层数，法系可早补【中娅沙漏】保命锁层数，轻松维持破百技能急速",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "层数提供海量免费急速，锻体专注补输出面板"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/shrinkengine_small.png"
  },
  {
    "id": "phenomenal_evil",
    "name": "超凡邪恶",
    "enName": "ARAM_PhenomenalEvil",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "技能命中英雄永久 +1 法强（非首轮拿取起步额外获赠 40 法强）",
    "description": "获得维迦被动：每次用技能伤害敌方英雄永久获得 1 法术强度（全局 1 秒、同次施法 3 秒内置冷却）；若并非你的第一个强化符文，首次叠层时直接额外获赠 40 法术强度。",
    "baseScore": 80,
    "winRate": 50.71,
    "pickRate": 4.29,
    "games": 155875,
    "tags": [
      "技能无限叠法强",
      "第二轮送40AP",
      "持续AOE必拿"
    ],
    "aliases": [
      "超凡邪恶"
    ],
    "pinyin": "cfxe phenomenal evil",
    "tips": "莉莉娅、大头、乌迪尔、火男、莫甘娜在单线 5v5 环境里一局轻松叠 150~250 点免费法强，第二轮以后拿还白送 40 法强保底。",
    "bestRoles": [
      "mage",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "lillia",
      "xinzhao",
      "udyr",
      "heimerdinger",
      "vladimir"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "aram_dont_blink",
      "overextender",
      "dont_change_the_channel"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "2503"
      ],
      "note": "已选【超凡邪恶】：无限成长法强与【灭世者的死亡之帽】+30% 总法强乘区完美联动，中后期法强轻松破七八百",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短技能冷却更频繁蹭人叠永久法强"
        },
        {
          "statKey": "ap",
          "reason": "与大帽一起放大海量成长法强收益"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/aram_phenomenalevil_small.png"
  },
  {
    "id": "ethereal_weapon",
    "name": "虚幻武器",
    "enName": "ARAM_EtherealWeapon",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "你的技能伤害可附带攻击特效（每个目标 1 秒冷却）",
    "description": "你的所有伤害型技能在命中敌人时都会施加一次攻击特效（对每个目标有 1 秒冷却时间）。",
    "baseScore": 79,
    "winRate": 50.48,
    "pickRate": 2.78,
    "games": 100927,
    "tags": [
      "技能带攻击特效",
      "破败巫妖触发器",
      "秘术冲拳永动"
    ],
    "aliases": [
      "虚幻武器",
      "技能特效"
    ],
    "pinyin": "xhwq xuhuanwuqi ethereal weapon",
    "tips": "凯尔、塔姆（Q 远程叠被动舌头）、艾克（技能直接触发被动与巫妖）、皎月、提莫（蘑菇都能触发攻击特效！）、伊泽瑞尔质变神牌！",
    "bestRoles": [
      "assassin",
      "tank",
      "marksman"
    ],
    "bestChampionIds": [
      "kayle",
      "tahmkench",
      "ekko",
      "diana",
      "teemo"
    ],
    "synergyAugmentIds": [
      "sonata",
      "you_spin_me_right_round",
      "mystic_punch",
      "third_times_the_harm"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3100",
        "3115",
        "3078"
      ],
      "note": "已选【虚幻武器】：所有技能均附带攻击特效，按定位优先配【巫妖之祸 / 纳什之牙】（法系）或【破败王者之刃 / 三相之力】（物理）",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "高频丢技能隔空触发攻击特效"
        },
        {
          "statKey": "attack_speed",
          "reason": "技能与普攻交替触发双重特效"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/etherealweapon_small.png"
  },
  {
    "id": "growth_spurt",
    "name": "生机迸发",
    "enName": "GrowthSpurt",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "获召唤师技能：瞬间变大击飞400码内敌人1秒，并获7秒高额额外生命值",
    "description": "将一个召唤师技能替换为【生机迸发】：瞬间增大 50% 体型，击飞周围 400 码内所有敌人 1 秒，并在接下来 7 秒内获得 300（+20%最大生命值）额外生命值。",
    "baseScore": 79,
    "winRate": 50.46,
    "pickRate": 1.26,
    "games": 45856,
    "tags": [
      "瞬发群体击飞",
      "+20%最大生命",
      "雪球连招群控"
    ],
    "aliases": [
      "生机迸发"
    ],
    "pinyin": "sjbf growth spurt",
    "tips": "猪妹、石头人、奥恩、蝎子带雪球飞进人堆再按生机迸发，等于多一个瞬发大招群体击飞 1 秒加 20% 巨额血量暴涨！",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "sejuani",
      "malphite",
      "ornn",
      "yorick",
      "skarner"
    ],
    "synergyAugmentIds": [
      "recoil",
      "aram_searing_dawn",
      "aram_terror",
      "critical_rhythm"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2502"
      ],
      "note": "已选【生机迸发】：开启时按自身 20% 最大生命值暴涨血量并群控，搭配高血量前排装冲阵开团极猛",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "放大开启时 +20% 最大生命值的暴涨幅度"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/growthspurt_small.png"
  },
  {
    "id": "heavy_is_the_crown",
    "name": "王冠之重",
    "enName": "HeavyIsTheCrown",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "交战降移速换10%双攻与总攻速加成，每次参与击杀叠层+5%面板（阵亡掉半）",
    "description": "进入战斗 1.5 秒后总移速降低 5%，换取 +10 额外攻击/+25 法强，且额外攻击力、法强与总攻速均提升 10%；每次参与击杀叠 1 层【背负】（每层再 +5% 双攻与总攻速、多减 2.5% 移速，上限减 50% 移速；阵亡损失一半层数，脱战恢复原移速）。",
    "baseScore": 79,
    "winRate": 50.43,
    "pickRate": 1.23,
    "games": 44680,
    "tags": [
      "献祭移速换狂暴面板",
      "助攻无限叠双攻攻速",
      "远程炮台与位移怪"
    ],
    "aliases": [
      "王冠之重"
    ],
    "pinyin": "wgzz heavy is the crown",
    "tips": "叠上七八层后直接多出 45%~50% 的额外 AD、AP 和总攻速！莎弥拉、锐雯（靠位移走路不受减速影响）以及女警、烬、轮子妈远程站桩输出收益极高。",
    "bestRoles": [
      "assassin",
      "marksman",
      "fighter"
    ],
    "bestChampionIds": [
      "samira",
      "riven",
      "jhin",
      "caitlyn",
      "sivir"
    ],
    "synergyAugmentIds": [
      "aram_quickstep",
      "overkill",
      "aram_stackosaurus_rex",
      "aram_tank_it_or_leave_it"
    ],
    "buildPatch": {
      "addItemIds": [
        "3009",
        "3031",
        "3089"
      ],
      "note": "已选【王冠之重】：层数越高双攻与总攻速百分比乘区越恐怖，怕腿短可穿【轻灵之靴】或靠位移技能规避移速惩罚",
      "anvilBoosts": [
        {
          "statKey": "movespeed",
          "reason": "弥补背负层数带来的战斗移速折损"
        },
        {
          "statKey": "ad",
          "reason": "吃满高额百分比额外攻击力放大"
        },
        {
          "statKey": "ap",
          "reason": "吃满高额百分比法术强度放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/heavyisthecrown_small.png"
  },
  {
    "id": "pressure_cooker",
    "name": "高压锅",
    "enName": "PressureCooker",
    "tier": "gold",
    "category": "quest",
    "shortDesc": "每秒对周围叠加0.5%自身最大生命灼烧，完成三阶任务后范围扩至600码且双倍叠烧",
    "description": "每秒对周围敌方英雄施加持续 3 秒、每秒造成你 0.5% 最大生命值的可无限叠加魔法灼烧；随累计灼烧伤害完成三阶任务（1500/13500/28500），范围从 300 码扩至 500 码、叠层速度翻倍（每秒叠2层）、最终扩至 600 码大范围熔炉！",
    "baseScore": 79,
    "winRate": 50.38,
    "pickRate": 1.34,
    "games": 48500,
    "tags": [
      "无限叠生命灼烧",
      "满任务600码双倍烧",
      "坦克版慢炖进化"
    ],
    "aliases": [
      "高压锅"
    ],
    "pinyin": "gyg pressure cooker",
    "tips": "纯正海克斯大乱斗坦克神牌！塞恩、牛头、扎克、波比、大树出完心之钢站在人堆里做完二三阶任务后，600 码半径每秒叠两层最大生命灼烧，站着不动都能把敌方全队烫融化。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "sion",
      "alistar",
      "zac",
      "poppy",
      "maokai"
    ],
    "synergyAugmentIds": [
      "soul_eater",
      "fish_bait",
      "aram_snowday",
      "aram_mountain_soul"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2502",
        "3068",
        "8020"
      ],
      "note": "已选【高压锅】：灼烧按自身最大生命值结算且无限叠层，必走【心之钢 + 无终恨意 + 深渊面具（+12%魔伤放大）】纯肉熔炉流",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "自身最大生命值越高，每秒无限叠加的灼烧跳伤越恐怖"
        },
        {
          "statKey": "resist",
          "reason": "活得越久高压锅叠层呈指数级爆炸"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/questpressurecooker_small.png"
  },
  {
    "id": "celestial_body",
    "name": "星界躯体",
    "enName": "ARAM_CelestialBody",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "立即获得 1500 额外生命值，但你造成的伤害降低 10%",
    "description": "立即获得 1500 额外生命值，但你造成的伤害降低 10%。",
    "baseScore": 79,
    "winRate": 50.29,
    "pickRate": 1.84,
    "games": 66756,
    "tags": [
      "开局+1500血",
      "伤害-10%",
      "纯坦硬辅神牌"
    ],
    "aliases": [
      "星界躯体",
      "星界",
      "加血"
    ],
    "pinyin": "xjqt xingjiequti",
    "tips": "1500 额外血量相当于开局直接多穿一件半狂徒（而且能直接凑够狂徒铠甲的 2000 额外血门槛！），瑟提、皇子、牛头、布隆等前排硬辅无脑拿，纯输出C位勿选。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "sett",
      "jarvaniv",
      "reksai",
      "nunu",
      "alistar"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "aram_circleof_death",
      "recoil",
      "forged_by_the_master"
    ],
    "buildPatch": {
      "addItemIds": [
        "3083",
        "3084",
        "2501"
      ],
      "note": "已选【星界躯体】：自带 1500 额外生命值，第一件直接出【狂徒铠甲】即可瞬间激活 2000 额外血脱战回满被动！重装补【霸王血铠】还能把 1500 血转成攻击力",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "已有 1500 巨额生命底子，锻体优先堆双抗有效坦度翻倍"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/celestialbody_small.png"
  },
  {
    "id": "donation",
    "name": "捐赠",
    "enName": "Donation",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "立即直接获得 1750 金币",
    "description": "拿取后立即获得 1750 金币，直接加速核心大件成型。",
    "baseScore": 78,
    "winRate": 49.8,
    "pickRate": 1.78,
    "games": 64613,
    "tags": [
      "立得1750金币",
      "提前半件大装",
      "滚雪球提速"
    ],
    "aliases": [
      "捐赠"
    ],
    "pinyin": "jz donation",
    "tips": "7 级或 11 级刚阵亡回商店时选捐赠，直接多拎半件核心成装出门打一波装备差团战，特别适合急需三件套发力的英雄。",
    "bestRoles": [
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "singed",
      "wukong",
      "garen",
      "renekton",
      "annie"
    ],
    "synergyAugmentIds": [
      "terraind",
      "aram_divine_intervention",
      "aram_windspeakers_blessing",
      "aram_slap_around"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/donation_small.png"
  },
  {
    "id": "upgrade_stormsurge",
    "name": "升级：风暴狂涌",
    "enName": "Upgrade_Stormsurge",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "立即+500金，升级风暴狂涌：雷击改为350码范围10%+最大生命爆炸并传染次级雷击",
    "description": "立即获得 500 金币，并永久升级【风暴狂涌】：风啸延迟雷击改为对 350 码范围造成 10%（每 100 AP +2%）最大生命值魔法伤害，且被波及的其他敌方英雄也会被传染挂上一轮同等风啸雷击！",
    "baseScore": 76,
    "winRate": 49.27,
    "pickRate": 5.06,
    "games": 183902,
    "tags": [
      "送500金币",
      "风暴狂涌连环传染核爆",
      "最大生命百分比雷击"
    ],
    "aliases": [
      "升级：风暴狂涌"
    ],
    "pinyin": "sjfbky upgrade stormsurge",
    "tips": "窄桥五人抱团神级升级牌！妖姬、炸弹人、阿萝拉、爆发法师一套打在一人身上触发风啸，就能在人堆里炸出 14%~20% 最大生命范围雷击并连环传染二段雷暴！",
    "bestRoles": [
      "mage",
      "assassin",
      "support"
    ],
    "bestChampionIds": [
      "leblanc",
      "ziggs",
      "aurora",
      "shaco",
      "udyr"
    ],
    "synergyAugmentIds": [
      "brass_blast",
      "blade_waltz",
      "you_spin_me_right_round",
      "aram_infernal_soul"
    ],
    "buildPatch": {
      "addItemIds": [
        "4646",
        "4645",
        "3089"
      ],
      "note": "已选【升级：风暴狂涌】：必须第一时间合成【风暴狂涌】，搭配【影焰 + 灭世者的死亡之帽】把连环雷击最大生命百分比推上 20%+",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "每 100 法强额外提升 2% 目标最大生命值雷击爆炸伤害"
        },
        {
          "statKey": "penetration",
          "reason": "确保首轮技能轻松打掉 25% 血线稳定挂上连环风啸"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradehubris_small.png"
  },
  {
    "id": "critical_rhythm",
    "name": "暴击律动",
    "enName": "CriticalRhythm",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "获得 25% 暴击率，每次暴击叠加 6% 攻击速度（叠满 10 层共 +60% 攻速）",
    "description": "获得 25% 暴击几率，且你的每次暴击都会提供持续 6 秒的 6% 额外攻击速度，至多叠加 10 层（共 +60% 攻速）。",
    "baseScore": 76,
    "winRate": 49.12,
    "pickRate": 2.9,
    "games": 105456,
    "tags": [
      "+25%暴击率",
      "暴击叠60%攻速",
      "单牌价值2500金"
    ],
    "aliases": [
      "暴击律动"
    ],
    "pinyin": "bjld critical rhythm",
    "tips": "自带 25% 暴击率 + 打团叠满 60% 攻速，单张黄金卡面板等价于一件完整幻影之舞！艾希、小炮、韦鲁斯等暴击射手拿完省出一件攻速装直奔无尽大穿甲。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "ashe",
      "tristana",
      "warwick",
      "trundle",
      "varus"
    ],
    "synergyAugmentIds": [
      "fortified",
      "growth_spurt",
      "chain_reaction",
      "aram_earthwake"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3036",
        "3085"
      ],
      "note": "已选【暴击律动】：自带 25% 暴击率与至多 60% 攻速，无需重复堆纯攻速小件，优先做【无尽之刃 + 大穿甲】高攻满爆三件套",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "满暴击后开团几秒即可全程锁满 +60% 攻速"
        },
        {
          "statKey": "ad",
          "reason": "配合高攻速满爆打出成吨秒伤"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/criticalrhythm_small.png"
  },
  {
    "id": "jeweled_bracelet",
    "name": "珠光手镯",
    "enName": "JeweledBracelet",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "获得 25% 暴击率，你的终极技能现在可以暴击（与珠光护手同拿大招可双重暴击！）",
    "description": "获得 25% 暴击几率，且你的终极技能现在可以产生暴击（造成 145% + 额外暴击伤害）；若同时拥有【珠光护手】，你的终极技能甚至能判定双重暴击叠乘毁天灭地！",
    "baseScore": 76,
    "winRate": 49.02,
    "pickRate": 2.39,
    "games": 86895,
    "tags": [
      "大招可暴击",
      "+25%暴击率",
      "配珠光大招双暴击"
    ],
    "aliases": [
      "珠光手镯"
    ],
    "pinyin": "zgsz jeweled bracelet",
    "tips": "卢锡安（圣枪洗礼每一发子弹都能暴击！）、女枪（大招满屏暴击）、男枪、飞机、凯南、稻草人神牌；如果同局再拿到【珠光护手 + 无尽之刃】，一发大招双重暴击直接清屏！",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "lucian",
      "draven",
      "graves",
      "corki",
      "nilah"
    ],
    "synergyAugmentIds": [
      "big_shot",
      "jeweled_gauntlet",
      "flow_of_spirit",
      "mystic_guard"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "4645",
        "6676"
      ],
      "note": "已选【珠光手镯】：终极技能可暴击且自带 25% 暴击率，物理大招流必出【无尽之刃 + 收集者】，法系大招流配【影焰】爆发翻倍",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "直接拉高终极技能暴击率与暴击伤害"
        },
        {
          "statKey": "penetration",
          "reason": "穿透配合大招暴击一轮清场"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "overextender",
    "name": "过量延伸者",
    "enName": "Overextender",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "启用强化回城，且出门加农炮射程提至12000~18000码、极速飞行且落地伤害+50%",
    "description": "开启强化回城功能（可主动回泉水买装备再坐炮出来！），且基地加农炮射程大幅延伸至 12000~18000 码、飞行速度暴涨、落地轰炸伤害提升 50%（180~690 魔法伤害）并击飞敌人！",
    "baseScore": 75,
    "winRate": 48.63,
    "pickRate": 0.22,
    "games": 8051,
    "tags": [
      "解锁回城补装",
      "全图超远加农炮空降",
      "开团绕后奇兵"
    ],
    "aliases": [
      "过量延伸者"
    ],
    "pinyin": "glysz overextender",
    "tips": "大乱斗罕见允许你「打赢团残血不送头，直接回城买完大件再坐 18000 码超远快炮直接砸进敌方后排脸上开团」的战术奇牌！机器人、牛头、死歌、塞恩空降砸人极度快乐。",
    "bestRoles": [
      "tank",
      "fighter"
    ],
    "bestChampionIds": [
      "blitzcrank",
      "alistar",
      "karthus",
      "sion",
      "thresh"
    ],
    "synergyAugmentIds": [
      "aram_cruelty",
      "erosion",
      "upgrade_death_dance",
      "aram_dawnbringers_resolve"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/overextender_small.png"
  },
  {
    "id": "magic_missile",
    "name": "魔法飞弹",
    "enName": "ARAM_MagicMissile",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "技能伤敌追射3枚飞弹，按飞行距离共造成1%~3%目标最大生命值的真实伤害",
    "description": "用技能伤害敌方英雄时额外发射 3 枚魔法飞弹，根据与目标的距离（1000 码达上限）每枚造成 0.33%~1%（3 枚合计 1%~3%）目标最大生命值的真实伤害（同次施法每 6 秒触发一次）。",
    "baseScore": 75,
    "winRate": 48.62,
    "pickRate": 4.01,
    "games": 145746,
    "tags": [
      "远程最大生命真伤",
      "1000码满额3%真伤",
      "高频消耗打肉核心"
    ],
    "aliases": [
      "魔法飞弹",
      "飞弹",
      "追踪导弹"
    ],
    "pinyin": "mffd mofafeidan feidan",
    "tips": "注意有两个细节：① 距离越远真伤越高（1000 码拉满 3% 最大生命真伤）；② 按每次独立施法算冷却！蛇女高频 E、沙皇、提莫蘑菇、大头、泽拉斯远程连甩小技能打肉飞快！",
    "bestRoles": [
      "mage",
      "support",
      "marksman"
    ],
    "bestChampionIds": [
      "cassiopeia",
      "fiddlesticks",
      "azir",
      "annie",
      "lissandra"
    ],
    "synergyAugmentIds": [
      "aram_stuck_in_here_with_me",
      "mighty_shield",
      "overextender",
      "brass_blast"
    ],
    "buildPatch": {
      "addItemIds": [
        "6653",
        "2503",
        "3116"
      ],
      "note": "已选【魔法飞弹】：高频独立小技能在远距离拉扯可连续打出最大生命百分比真伤，配【兰德里 + 黯炎火炬 + 冰杖】折磨前排无解",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "释放独立技能次数越多，发射百分比真伤飞弹的轮次越多"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/maps/particles/kiwi/magicmissile_small.png"
  },
  {
    "id": "its_critical",
    "name": "关键暴击",
    "enName": "ARAM_ItsCritical",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "直接获得 50% 暴击几率",
    "description": "直接获得 50% 暴击几率（直接省下两件暴击装的暴击率槽位！）。",
    "baseScore": 75,
    "winRate": 48.57,
    "pickRate": 1.59,
    "games": 57631,
    "tags": [
      "直给50%暴击率",
      "两件装备即100%满爆",
      "多腾两格出防装/特效"
    ],
    "aliases": [
      "关键暴击"
    ],
    "pinyin": "gjbj guanjianbaoji its critical",
    "tips": "单卡直接给价值 2000 金的 50% 暴击率！只需买「无尽之刃 + 大穿甲」两件装就能直接凑满 100% 暴击，剩下三个格子全出饮血剑、破败、死亡之舞或防装，成型又快又肉！",
    "bestRoles": [
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "belveth",
      "nocturne",
      "ashe",
      "sivir",
      "yone"
    ],
    "synergyAugmentIds": [
      "dive_bomber",
      "aram_stats",
      "escape_plan",
      "spell_volley"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3036",
        "3072"
      ],
      "note": "已选【关键暴击】：自带 50% 暴击率，切勿再买超过 2 件暴击装以免暴击溢出浪费！出完【无尽之刃 + 大穿甲】满爆后直接转【饮血剑 / 防装】",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "暴击率已白送一半，锻体全力堆攻击力与爆伤收益最高"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/itscritical_small.png"
  },
  {
    "id": "endless_decimation",
    "name": "无尽大杀四方",
    "enName": "EndlessDecimation",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "交战每8秒自动挥砍460码诺手外圈Q：外圈高额伤害并每命中1名英雄回18%已损失血且减CD",
    "description": "战斗状态下每 8 秒自动蓄力 1.25 秒挥出 460 码强化版诺手【大杀四方】（享 60% 总 AD + 40% AP 加成，内圈伤害减半）：外圈每刮中 1 名敌方英雄为你回复 18% 已损失生命值并缩减 10% 冷却（最低 3 秒一转）！",
    "baseScore": 75,
    "winRate": 48.48,
    "pickRate": 1.81,
    "games": 65670,
    "tags": [
      "自动诺手外圈刮",
      "每刮1人回18%已损血",
      "近战拉扯神牌"
    ],
    "aliases": [
      "无尽大杀四方"
    ],
    "pinyin": "wjdssf endless decimation",
    "tips": "铁男、雷克塞、巨魔、洛、蔚等中近程英雄只要稍微卡一下 240~460 码外圈身位，自动一斧子刮到三个人瞬间回满半管血，而且双攻都吃加成！",
    "bestRoles": [
      "tank",
      "fighter"
    ],
    "bestChampionIds": [
      "mordekaiser",
      "reksai",
      "rakan",
      "trundle",
      "vi"
    ],
    "synergyAugmentIds": [
      "recoil",
      "aram_stats",
      "aram_firefox",
      "terraind"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "3053"
      ],
      "note": "已选【无尽大杀四方】：外圈每命中一名英雄即回 18% 已损失生命值，重装战士配【振奋盔甲 / 血手】控住外圈距离回血极猛",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "已损失生命值基数越大，外圈 18%×人数百分比回血越夸张"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/endlessdecimate_small.png"
  },
  {
    "id": "double_time",
    "name": "翻倍时间",
    "enName": "DoubleTime",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "4秒内用2个不同技能命中英雄时，第二下额外造成10%最大法力值魔法伤害并永久+25蓝量",
    "description": "在 4 秒内用 2 个不同技能伤害同一名敌方英雄时，第二个技能额外附带相当于你 10% 最大法力值的魔法伤害，并永久增加 25 最大法力值（永久涨蓝每 4 秒一次）。",
    "baseScore": 75,
    "winRate": 48.43,
    "pickRate": 1.18,
    "games": 42822,
    "tags": [
      "双技能连招附10%最大蓝量伤",
      "永久无限叠法力值",
      "瑞兹冰鸟法核核爆"
    ],
    "aliases": [
      "翻倍时间"
    ],
    "pinyin": "fbsj double time",
    "tips": "10% 最大法力值伤害是什么概念？瑞兹、卡萨丁、冰鸟或出大天使+时光的法师堆到 4000 蓝，随便 EQ 二连第二下就白附 400 点额外魔法爆发，而且本身还在一直永久涨蓝！",
    "bestRoles": [
      "mage",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "ryze",
      "neeko",
      "nunu",
      "anivia",
      "brand"
    ],
    "synergyAugmentIds": [
      "aram_endless_hunt",
      "aram_sustaining_strike",
      "blade_waltz",
      "golden_snowball"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "6657",
        "2503"
      ],
      "note": "已选【翻倍时间】：连招二段直接附带 10% 最大法力值爆发！必出【大天使之杖 + 时光之杖 + 黯炎火炬】把蓝量池堆上三四千",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "更频繁打出双技能连招触发 10% 最大法力爆伤与永久叠蓝"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/aram_phenomenalevil_large.png"
  },
  {
    "id": "recoil",
    "name": "反冲",
    "enName": "Recoil",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "你的指定技能伤害直接提升 25%，且施放时会向面朝反方向后跳冲刺 450 码",
    "description": "升级你的一个指定技能：使该技能造成的伤害提升 25%，并且在施放瞬间让你向面朝方向的反方向快速后跳冲刺 450 码！",
    "baseScore": 74,
    "winRate": 48.25,
    "pickRate": 1.28,
    "games": 46584,
    "tags": [
      "指定技能增伤25%",
      "施法自带450码位移",
      "反身鼠标可向前突进！"
    ],
    "aliases": [
      "反冲"
    ],
    "pinyin": "fc recoil",
    "tips": "高手进阶技巧：它是朝「人物面朝反方向」跳 450 码！正常甩技能等于放完自动向后风筝拉开 450 码（卡牌、薇古丝、泽拉斯刺客根本摸不到）；想追击时回头背对敌人秒放技能还能当向前突进用！而且这 450 码后跳还能触发【大地苏醒 / 暗影疾奔 / 快中求稳】！",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "twistedfate",
      "vex",
      "xerath",
      "ziggs",
      "teemo"
    ],
    "synergyAugmentIds": [
      "echo_cast",
      "growth_spurt",
      "mystic_guard",
      "aram_im_the_juggernaut"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "firebrand",
    "name": "火上浇油",
    "enName": "ARAM_Firebrand",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "每次普攻施加持续5秒、每秒0.4%目标最大生命值（共2%）的可无限叠加魔法灼烧",
    "description": "普通攻击命中施加持续 5 秒、每秒造成目标 0.4% 最大生命值（单层共 2%）魔法伤害的灼烧；该灼烧可无限叠加且每次普攻都会刷新全部层数的持续时间！",
    "baseScore": 74,
    "winRate": 48.21,
    "pickRate": 1.59,
    "games": 57827,
    "tags": [
      "平A无限叠百分比灼烧",
      "每次普攻刷新全部层数",
      "联动炼狱导管减CD"
    ],
    "aliases": [
      "火上浇油"
    ],
    "pinyin": "hsjy huoshangjiaoyou firebrand",
    "tips": "只要一直平 A 不停断超过 5 秒，目标身上的百分比最大生命灼烧层数会越叠越高（10 刀就是每秒 4% 最大生命灼烧！），而且这个灼烧算符文灼烧，能直接联动触发【炼狱导管】疯狂刷技能冷却！",
    "bestRoles": [
      "support",
      "marksman"
    ],
    "bestChampionIds": [
      "ashe",
      "illaoi",
      "viego",
      "kalista",
      "yorick"
    ],
    "synergyAugmentIds": [
      "upgrade_sword_of_blossom",
      "blade_waltz",
      "swift_and_safe",
      "spell_volley"
    ],
    "buildPatch": {
      "addItemIds": [
        "3124",
        "3085",
        "3153"
      ],
      "note": "已选【火上浇油】：羊刀双倍特效与飓风分裂箭可同时给多人叠起十几层无限刷新的最大生命灼烧，打万血坦克极快",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "攻速越快，5 秒窗口内叠起并刷新的百分比灼烧层数越多"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/firebrand_small.png"
  },
  {
    "id": "nature_is_healing",
    "name": "自然即是治愈",
    "enName": "NatureIsHealing",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "进入草丛时在1.5秒内回复 40~300（+15%已损失生命值）血量（每片草丛独立20秒冷却）",
    "description": "踏入草丛时在 1.5 秒内快速回复 40~300（+15%自身已损失生命值）生命值（注意：按每片不同草丛独立计算 20 秒冷却！）。",
    "baseScore": 74,
    "winRate": 48.13,
    "pickRate": 0.68,
    "games": 24759,
    "tags": [
      "进草回15%+已损失血",
      "每片草丛独立算20秒CD",
      "无狂徒前排移动血包"
    ],
    "aliases": [
      "自然即是治愈"
    ],
    "pinyin": "zrjszy nature is healing",
    "tips": "注意冷却是按「每一片草丛」独立算 20 秒！嚎哭深渊桥边左右两三片草丛轮流钻一圈，残血前排（布隆、克烈、盖伦、机器人）不用等狂徒就能直接回满大半管血！",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "braum",
      "karma",
      "kled",
      "orianna",
      "garen"
    ],
    "synergyAugmentIds": [
      "aram_wee_woo_wee_woo",
      "its_go_time",
      "aram_all_for_you",
      "nightstalking"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065"
      ],
      "note": "已选【自然即是治愈】：桥边多片草丛独立计 20 秒冷却，换血后顺路依次钻不同草丛即可连续触发 15%+ 已损失生命回复",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "自身血量上限越高，进草回复 15% 已损失生命值的数额越大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/natureishealing_small.png"
  },
  {
    "id": "impassable",
    "name": "不动如山",
    "enName": "ARAM_Impassable",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "同时获得冷却缩短至15秒的【余震】与【冰川增幅】双基石符文",
    "description": "同时获得海斗强化版【余震】（定身获高额双抗并爆裂魔伤，冷却缩至 15 秒）与【冰川增幅】（定身铺开3道冰川减速带并降低敌方对队友 15% 伤害，冷却缩至 15 秒）双基石！",
    "baseScore": 74,
    "winRate": 48.05,
    "pickRate": 0.76,
    "games": 27447,
    "tags": [
      "15秒短CD余震+冰川",
      "控人加双抗又给全队减伤",
      "硬辅坦克标配"
    ],
    "aliases": [
      "不动如山"
    ],
    "pinyin": "bdrs budongrushan impassable",
    "tips": "布隆、努努、塞恩、日女、牛头、锤石、婕拉只要定身一个敌人，自己加余震巨额双抗，地上还铺满冰川减速带让对面打你队友少 15% 伤害；无硬控技能英雄勿选。",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "braum",
      "nunu",
      "sion",
      "sylas",
      "zyra"
    ],
    "synergyAugmentIds": [
      "aram_bang_bang",
      "upgrade_death_dance",
      "fish_bait",
      "aram_transmute_gold"
    ],
    "buildPatch": {
      "addItemIds": [
        "2502",
        "3190"
      ],
      "note": "已选【不动如山】：每 15 秒定身一次即可同时触发余震高双抗与冰川团队减伤带，前排先手开团收益极稳",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "卡准 15 秒双基石内置冷却频繁先手控场"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/impassable_small.png"
  },
  {
    "id": "one_hit_wonder",
    "name": "单曲红人",
    "enName": "OneHitWonder",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "指定技能不再享受技能急速减CD，改为每 10 点技能急速使该技能伤害提升 7.5%！",
    "description": "你的一个指定技能冷却时间固定不再受益于技能急速，作为交换：你每拥有 10 点技能急速（含装备、锻体、尤里卡及面包系专属急速），该技能造成的伤害就提升 7.5%（100 急速直接增伤 +75%！）！",
    "baseScore": 74,
    "winRate": 48,
    "pickRate": 2.43,
    "games": 88259,
    "tags": [
      "急速变恐怖核弹增伤",
      "100急速=单技能+75%伤",
      "杰斯奇亚娜岩雀基兰"
    ],
    "aliases": [
      "单曲红人"
    ],
    "pinyin": "dqhr one hit wonder",
    "tips": "注意看清它绑定的是哪个技能！杰斯（一炮轰掉脆皮大半管血！）、奇亚娜、岩雀、基兰、薇古丝如果绑在高爆发技能上，狂堆技能急速（若再遇尤里卡/无限循环/面包系+100急速）一发技能增伤 100%~150% 直接秒天秒地！",
    "bestRoles": [
      "fighter",
      "mage",
      "marksman"
    ],
    "bestChampionIds": [
      "jayce",
      "qiyana",
      "taliyah",
      "zilean",
      "vex"
    ],
    "synergyAugmentIds": [
      "fish_bait",
      "brass_blast",
      "eureka",
      "infinite_recursion"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158",
        "3161",
        "4629",
        "4628"
      ],
      "note": "已选【单曲红人】：每 10 点技能急速直接使强化技能伤害 +7.5%！装备与锻体全力堆高技能急速，把单发技能叠成一击必杀核弹",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "每 10 点技能急速直接转化为该技能 +7.5% 独立核爆增伤"
        },
        {
          "statKey": "penetration",
          "reason": "超高技能倍率搭配穿透一发秒杀后排"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "terraind",
    "name": "地形专家",
    "enName": "Terraind",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "你的生成地形技能周围每秒对敌人造成范围魔法伤害（大招地形如沙皇/皇子伤害翻3倍！）",
    "description": "仅拥有生成地形技能的英雄可刷出：你生成的地形（冰墙、柱子、沙皇人墙、皇子天崩地裂、岩雀石墙、掘墓尸墙等）每秒对周围敌人造成 20~180（+20%AP）范围魔法伤害；若该地形是终极技能，伤害直接翻 3 倍至每秒 60~540（+60%AP）！",
    "baseScore": 73,
    "winRate": 47.94,
    "pickRate": 0.21,
    "games": 7687,
    "tags": [
      "地形变灼烧雷池",
      "大招地形每秒540+60%AP！",
      "沙皇巨魔岩雀皇子冰鸟"
    ],
    "aliases": [
      "地形专家"
    ],
    "pinyin": "dxzj terraind",
    "tips": "阿兹尔（禁军之墙推过去卡在窄桥中间每秒 540+60%AP 烫死一片！）、特朗德尔（柱子带大面具冰杖灼烧！）、塔莉垭、嘉文四世、艾尼维亚、约里克专属奇牌，而且该伤害算范围技能伤害，能完美触发大面具、黑火炬与冰杖！",
    "bestRoles": [
      "fighter"
    ],
    "bestChampionIds": [
      "azir",
      "trundle",
      "taliyah",
      "jarvaniv",
      "anivia"
    ],
    "synergyAugmentIds": [
      "aram_ocean_soul",
      "donation",
      "skilled_sniper",
      "aram_from_beginning_to_end"
    ],
    "buildPatch": {
      "addItemIds": [
        "6653",
        "3116",
        "2503"
      ],
      "note": "已选【地形专家】：地形持续伤害视为范围技能效果！法系搭配【兰德里的折磨 + 瑞莱的冰晶节杖】柱子/墙体卡在窄桥里封路又灼烧",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "更频繁立墙封锁窄桥地形持续烫人"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/lightningstrikes_small.png"
  },
  {
    "id": "get_jinxed",
    "name": "罪恶快感！",
    "enName": "GetJinxed",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "获召唤师技能：无敌骑乘可转向的金克丝超究极飞弹冲锋，撞击敌军炸出最高24%已损生命AOE",
    "description": "将一个召唤师技能替换为【罪恶快感！】：原地起跳无敌骑上一枚可鼠标微调转向的超级飞弹（飞行 2.6 秒后飙至 1400 极速），撞上敌方英雄或地形时大范围爆炸（飞得越远伤害最高翻 8 倍至 640+96%额外AD+64%AP+24%目标已损失生命）！",
    "baseScore": 73,
    "winRate": 47.89,
    "pickRate": 1.56,
    "games": 56616,
    "tags": [
      "无敌骑导弹开团",
      "超远斩杀24%已损生命",
      "锐雯青钢影凯南冰女"
    ],
    "aliases": [
      "罪恶快感！"
    ],
    "pinyin": "zekg get jinxed",
    "tips": "飞行全程无敌不可选取！凯南、冰女、锐雯、卡蜜尔、稻草人从自家一塔后方骑导弹加速冲刺直撞对面后排人堆，落地满额 8 倍爆炸伤害接大招控场节目效果与实战威力双拉满！",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "riven",
      "camille",
      "kennen",
      "lissandra",
      "missfortune"
    ],
    "synergyAugmentIds": [
      "mosh_monster",
      "aram_multishot",
      "aram_stackosaurus_rex",
      "third_times_the_harm"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/overextender_small.png"
  },
  {
    "id": "flashy",
    "name": "闪现向前",
    "enName": "ARAM_Flashy",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "你的闪现拥有 3 层充能，每次闪现之间仅 2 秒间隔（120秒回满3层）",
    "description": "你的【闪现】变为拥有 3 层充能，连续施放间隔仅 2 秒（每 120 秒充能回满全部 3 层；未带闪现可替换获得，且解锁后续刷出【闪光弹】的资格）。",
    "baseScore": 73,
    "winRate": 47.72,
    "pickRate": 1.04,
    "games": 37933,
    "tags": [
      "三连闪现！",
      "间隔仅2秒",
      "开团切后排无解"
    ],
    "aliases": [
      "闪现向前"
    ],
    "pinyin": "sxxq flashy",
    "tips": "安蓓萨、瑟提、安妮、牛头、劫、佛耶戈、卡莉丝塔团战三段连闪进出根本防不胜防；而且只有拿了这张牌，后面才有资格刷出联动白银神牌【闪光弹（闪现爆炸+阵亡重置闪现）】！",
    "bestRoles": [
      "assassin",
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "ambessa",
      "kalista",
      "quinn",
      "zed",
      "viego"
    ],
    "synergyAugmentIds": [
      "aram_stats",
      "salvation",
      "squishy_slappy_grab",
      "veil_of_warding"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158"
      ],
      "note": "已选【闪现向前】：三连闪现战略价值极高，穿【明朗之靴】提供召唤师技能急速可进一步缩短三层闪现整体回充周期",
      "anvilBoosts": [
        {
          "statKey": "movespeed",
          "reason": "三段闪现配合移速实现绝对机动压制"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/flashy_small.png"
  },
  {
    "id": "apex_inventor",
    "name": "尖端发明家",
    "enName": "ARAM_ApexInventor",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "获得 100 装备急速（所有装备的主动技能与内置被动冷却时间直接缩短 50%）",
    "description": "获得 100 装备急速（等同于所有带冷却的装备主动与被动效果直接享受 50% 冷却缩减！）。",
    "baseScore": 73,
    "winRate": 47.54,
    "pickRate": 1.05,
    "games": 38261,
    "tags": [
      "装备CD直接减半",
      "心之钢恨意焚天金身翻倍刷",
      "装备流天花板"
    ],
    "aliases": [
      "尖端发明家",
      "发明家",
      "装备CD",
      "尖端"
    ],
    "pinyin": "jdfmj jianduanfamingjia famingjia",
    "tips": "前排拿了出【心之钢 + 无终恨意（2秒吸一轮！）+ 末日寒冬（几秒一个盾）】，战士出【焚天（3秒敲一轮必爆回血！）】，法师出【卢登 + 中娅沙漏（一分钟不到一个金身）】，辅助出【救赎 + 鸟盾 + 坩埚】全都是双倍触发频率！",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "aurelionsol",
      "vex",
      "briar",
      "zac",
      "lulu"
    ],
    "synergyAugmentIds": [
      "aram_firefox",
      "cant_touch_this",
      "aram_circleof_death",
      "you_spin_me_right_round"
    ],
    "specialBonuses": [
      {
        "modeTag": "海斗机制亮点",
        "effect": "装备内置冷却直接减半，心之钢、无终恨意、焚天与救赎在 5v5 团战中触发频率翻倍",
        "scoreBonus": 5
      }
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "2502",
        "6610",
        "3157",
        "6655",
        "3107"
      ],
      "note": "已选【尖端发明家】：装备冷却直接减半！按你的英雄定位优先选择带内置冷却的核心装（坦克【心之钢+无终恨意】/ 战士【焚天】/ 法师【卢登+中娅】/ 辅助【救赎+鸟盾】）",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "心之钢与无终恨意翻倍触发收益极吃血量池"
        },
        {
          "statKey": "haste",
          "reason": "人物技能与短CD装备同步高频循环"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/apexinventor_small.png"
  },
  {
    "id": "crimson_cobalt",
    "name": "深红钴蓝闪光",
    "enName": "CrimsonCobalt",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "指定技能伤敌挂4秒印记，普攻引爆印记造成高额魔法伤害并直接返还该技能65%总冷却！",
    "description": "升级你的一个指定技能：命中敌方英雄挂上 4 秒标记，你的下次普攻消耗标记额外造成 100~250（+70%额外AD / +35%AP）魔法伤害，并直接将该技能当前冷却缩减其总冷却的 65%！",
    "baseScore": 72,
    "winRate": 47.37,
    "pickRate": 2.97,
    "games": 107766,
    "tags": [
      "平A引爆直接返65%总CD！",
      "70%额外AD+35%AP爆发",
      "蜘蛛赛娜卡牌巨魔"
    ],
    "aliases": [
      "深红钴蓝闪光"
    ],
    "pinyin": "shglsg crimson cobalt",
    "tips": "只要技能打中人接一发平 A，那个技能瞬间砍掉 65% 总冷却（配合本身装备急速等于一A直接秒刷新！）！赛娜（Q 穿人接 A 秒刷 Q！）、卡牌（黄牌定住接 A 马上又下一张黄牌！）、蜘蛛、巨魔、卢锡安连招丝滑无比。",
    "bestRoles": [
      "fighter",
      "tank",
      "marksman"
    ],
    "bestChampionIds": [
      "elise",
      "senna",
      "trundle",
      "twistedfate",
      "mordekaiser"
    ],
    "synergyAugmentIds": [
      "aram_earthwake",
      "you_spin_me_right_round",
      "mosh_monster",
      "aram_shrink_ray"
    ],
    "buildPatch": {
      "addItemIds": [
        "3078",
        "3100",
        "3094"
      ],
      "note": "已选【深红钴蓝闪光】：技能命中必须接一发普攻才能引爆伤害并返还 65% 总冷却，配【三相之力 / 巫妖之祸 / 疾射火炮】一发平 A 双重爆发秒刷技能",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "加快技能后衔接普攻抽爆印记的出手速度"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "skilled_sniper",
    "name": "老练狙神",
    "enName": "ARAM_SkilledSniper",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "600码外用基础技能命中敌方英雄时，直接缩减该技能 80%（持续伤65%）总冷却时间！",
    "description": "在至少 600 码距离外用非终极技能命中敌方英雄时，立即将该技能当前冷却缩减其总冷却时间的 80%（持续伤害型技能缩减 65%）！",
    "baseScore": 72,
    "winRate": 47.31,
    "pickRate": 2.31,
    "games": 83761,
    "tags": [
      "远距命中秒减80%冷却",
      "一秒一发超远重炮",
      "维克兹女枪泽拉斯杰斯"
    ],
    "aliases": [
      "老练狙神",
      "狙神"
    ],
    "pinyin": "lljs laolianjushen skilled sniper",
    "tips": "注意只要命中就可以连珠炮狂甩（但空技能就没返还）！维克兹 Q、厄运小姐 E（65% 返还满地枪林弹雨）、泽拉斯 Q/W、杰斯加强炮、伊泽瑞尔 Q/W、奈德丽标枪、莫甘娜 Q 一旦摸中人就是机关枪连射！",
    "bestRoles": [
      "support",
      "mage",
      "marksman"
    ],
    "bestChampionIds": [
      "missfortune",
      "velkoz",
      "swain",
      "taliyah",
      "anivia"
    ],
    "synergyAugmentIds": [
      "terraind",
      "echo_cast",
      "aram_stackosaurus_rex",
      "get_jinxed"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "3004",
        "2503",
        "4628"
      ],
      "note": "已选【老练狙神】：600 码外命中返还 80% 冷却连发极度耗蓝，必须早出【大天使 / 魔宗 / 黯炎火炬】保蓝量，并配【视界专注】吃满 600 码显形联动",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "冷却已靠命中返还 80%，锻体全力堆穿透与双攻拔高每炮伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/skilledsniper_small.png"
  },
  {
    "id": "nightstalking",
    "name": "夜狩",
    "enName": "Nightstalking",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "参与击杀敌方英雄后立即进入 1.5 秒隐身状态，并获得 40% 额外移动速度",
    "description": "对敌方英雄造成伤害后的 3 秒内参与击杀该目标，立即进入持续 1.5 秒的隐形状态并获得 40% 额外移动速度（攻击或施法会提前破隐）。",
    "baseScore": 72,
    "winRate": 47.29,
    "pickRate": 1.95,
    "games": 70741,
    "tags": [
      "击杀秒隐身+40%移速",
      "复刻旧版暮刃被动",
      "刺客战士切完潇洒拉出"
    ],
    "aliases": [
      "夜狩"
    ],
    "pinyin": "ys nightstalking",
    "tips": "老版暮刃隐身被动完美回归！卡蜜尔、卡西奥佩娅、厄运小姐、佐伊、螳螂、男刀、剑圣进场秒掉一人瞬间隐身消失 1.5 秒调整身位等下一套技能 CD，对面根本没法集火锁定你。",
    "bestRoles": [
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "camille",
      "cassiopeia",
      "missfortune",
      "zoe",
      "nunu"
    ],
    "synergyAugmentIds": [
      "hands_off_the_talent",
      "nature_is_healing",
      "aram_cruelty",
      "apex_inventor"
    ],
    "buildPatch": {
      "addItemIds": [
        "6676",
        "6698"
      ],
      "note": "已选【夜狩】：参与击杀立刻隐身 1.5 秒断敌方锁定，配合高爆发收割装打完一套隐身拉扯等第二轮技能",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "提高进场第一套秒人成功率以稳定触发击杀隐身"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/nightstalking_small.png"
  },
  {
    "id": "pin_cushion",
    "name": "豪猪",
    "enName": "PinCushion",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "承受英雄伤害攒满槽后向四周迸发尖针，造成125%额外双抗加成的物理伤害与减速",
    "description": "承受敌方英雄伤害积攒能量，攒满后自动向周围 400 码迸发尖针，造成 75~200（+125%额外护甲 +125%额外魔抗）物理伤害并减速 30%（持续 2 秒）。",
    "baseScore": 71,
    "winRate": 46.94,
    "pickRate": 0.53,
    "games": 19207,
    "tags": [
      "挨打自动爆刺",
      "125%双抗双加成",
      "龙龟波比加里奥"
    ],
    "aliases": [
      "豪猪"
    ],
    "pinyin": "hz pin cushion",
    "tips": "伤害同时吃 125% 额外护甲 + 125% 额外魔抗！拉莫斯（开 W 双抗翻倍一炸近千伤！）、波比、加里奥、鳄鱼冲进人堆挨打越狠炸得越痛。",
    "bestRoles": [
      "tank",
      "support"
    ],
    "bestChampionIds": [
      "rammus",
      "renekton",
      "yorick",
      "poppy",
      "galio"
    ],
    "synergyAugmentIds": [
      "mighty_shield",
      "aram_ultimate_unstoppable",
      "aram_protein_shake",
      "aram_omni_soul"
    ],
    "buildPatch": {
      "addItemIds": [
        "6665",
        "3075",
        "2502"
      ],
      "note": "已选【豪猪】：尖针伤害享 125% 额外护甲 + 125% 额外魔抗加成，优先出【千变者贾修 / 荆棘之甲 / 无终恨意】高双抗装",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "每点护甲与魔抗都按 125% 比例转化为范围爆刺伤害"
        },
        {
          "statKey": "health",
          "reason": "撑足血量在人堆里多次触发尖针迸发"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/pincushion_small.png"
  },
  {
    "id": "upgrade_sundered_sky",
    "name": "升级：焚天",
    "enName": "Upgrade_SunderedSky",
    "tier": "gold",
    "category": "survivability",
    "shortDesc": "立即+500金，升级焚天：每目标暴击回血冷却缩至5秒，且回血量提升至15%自身已损失生命值！",
    "description": "立即获得 500 金币，并永久升级【焚天】：光盾打击对每名目标的内置冷却缩短至 5 秒，且治疗效果大幅提升至回复你 15% 的已损失生命值！",
    "baseScore": 71,
    "winRate": 46.92,
    "pickRate": 0.5,
    "games": 17982,
    "tags": [
      "送500金币",
      "焚天5秒一轮回15%已损血",
      "五人团轮流敲一圈直接满血"
    ],
    "aliases": [
      "升级：焚天"
    ],
    "pinyin": "sjft upgrade sundered sky",
    "tips": "约里克、奥拉夫、内瑟斯、俄洛伊、锐雯、剑魔拿到白送 500 金裸出焚天，团战五个人挨个敲一棒子就是 5 次暴击 + 5 口 15% 已损失生命暴奶，5 秒后第一名目标冷却又转好了！",
    "bestRoles": [
      "fighter",
      "tank",
      "assassin"
    ],
    "bestChampionIds": [
      "yorick",
      "olaf",
      "nasus",
      "illaoi",
      "riven"
    ],
    "synergyAugmentIds": [
      "aram_stats_on_stats_on_stats",
      "bouncing_bees",
      "aram_quickstep",
      "aram_infernal_soul"
    ],
    "buildPatch": {
      "addItemIds": [
        "6610",
        "3065",
        "3053"
      ],
      "note": "已选【升级：焚天】：利用 500 启动金第一时间直奔【焚天】，搭配【振奋盔甲】+25% 治疗放大，团战切换不同目标轮流平 A 根本打不死",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "自身最大生命值越高，每棒 15% 已损失生命值回复量越恐怖"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradeie_small.png"
  },
  {
    "id": "its_killing_time",
    "name": "杀戮时间到了",
    "enName": "ARAM_ItsKillingTime",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "施放终极技能时给敌方全体5人挂劫大招印记，存储5秒内你对其40%实际伤害引爆为真实伤害！",
    "description": "施放你的终极技能时，立即对地图上所有敌方英雄挂上持续 5 秒的死亡印记（仅 8 秒内置冷却！）；印记会记录这 5 秒内你对各目标造成的 40% 折后伤害，并在 5 秒后引爆造成等额真实伤害！",
    "baseScore": 71,
    "winRate": 46.7,
    "pickRate": 2.75,
    "games": 99728,
    "tags": [
      "开大给敌方全体挂劫印记！",
      "5秒全部输出再爆40%真伤",
      "仅8秒内置CD形态怪也能刷"
    ],
    "aliases": [
      "杀戮时间到了",
      "杀戮时间",
      "劫大招"
    ],
    "pinyin": "slsjdl shalusjidaole shalushijian",
    "tips": "相当于开大后的 5 秒内你打出的所有伤害直接再多结算 40% 真实伤害！酒桶、诺手、稻草人、乌迪尔（8秒觉醒开一次挂全队印记！）、卡特、火男、女枪一套大招灌进人群，5 秒后啪啪啪连环真伤收头！",
    "bestRoles": [
      "mage",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "gragas",
      "darius",
      "udyr",
      "fiddlesticks",
      "mel"
    ],
    "synergyAugmentIds": [
      "poltergeist",
      "aram_empowered_by_the_faithful",
      "flashy",
      "third_times_the_harm"
    ],
    "buildPatch": {
      "addItemIds": [
        "4645",
        "6676"
      ],
      "note": "已选【杀戮时间到了】：开大后 5 秒窗口内打出的伤害越高，二段 40% 真实伤害引爆越致命！优先走高爆发秒人出装在 5 秒内倾泻全部火力",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "提高前 5 秒折后实际伤害=等比例放大 5 秒后的 40% 真伤引爆数额！"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/itskillingtime_small.png"
  },
  {
    "id": "arcane_axiom",
    "name": "奥术公理",
    "enName": "ArcaneAxiom",
    "tier": "gold",
    "category": "haste",
    "shortDesc": "参与击杀敌方英雄时，立即返还终极技能 15%~30% 的总冷却时间",
    "description": "对敌方英雄造成伤害后的 3 秒内参与击杀该目标，立即返还你终极技能 15%~30%（随等级提升）的总冷却时间！",
    "baseScore": 71,
    "winRate": 46.66,
    "pickRate": 2.81,
    "games": 102018,
    "tags": [
      "每拿1个助攻返至多30%大招CD",
      "法系坦克也能用公理圆弧",
      "团战一场开两次大招"
    ],
    "aliases": [
      "奥术公理"
    ],
    "pinyin": "asgl arcane axiom",
    "tips": "相当于全英雄通用的强化版【公理圆弧】！炸弹人、辛吉德、奥拉夫、死歌、石头人、卡特琳娜在后期团战混到三四个头，大招当场转好直接开出整场团战第二个大招！",
    "bestRoles": [
      "mage",
      "assassin",
      "support"
    ],
    "bestChampionIds": [
      "ziggs",
      "singed",
      "olaf",
      "riven",
      "draven"
    ],
    "synergyAugmentIds": [
      "squishy_slappy_grab",
      "aram_bang_bang",
      "aram_wee_woo_wee_woo",
      "fish_bait"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/arcaneaxiom_small.png"
  },
  {
    "id": "chain_reaction",
    "name": "连锁反应",
    "enName": "ChainReaction",
    "tier": "gold",
    "category": "damage",
    "shortDesc": "指定击退技能把敌人推撞到其他英雄或墙体时，引发连环击飞眩晕与高额爆炸（大招翻2.5倍！）",
    "description": "仅拥有击退技能的英雄可刷出：被你指定技能击退的敌人若撞到其他敌方英雄，双方同受 100~400 魔伤并击飞 0.5 秒；若撞上地形墙体则反弹受 150~800 魔伤并击飞+眩晕共 1.25 秒！若该击退是终极技能（如纳尔/酒桶/盲僧），碰撞伤害直接翻 2.5 倍至最高 2000 魔法伤害！",
    "baseScore": 70,
    "winRate": 46.39,
    "pickRate": 0.7,
    "games": 25318,
    "tags": [
      "击退撞墙/撞人连环核爆",
      "大招击退撞墙最高2000伤！",
      "纳尔酒桶波比盲僧薇恩巨魔"
    ],
    "aliases": [
      "连锁反应"
    ],
    "pinyin": "lsfy chain reaction",
    "tips": "嚎哭深渊整条桥两边全都是墙体！纳尔一掌把人拍墙上直接额外炸出最高 2000 魔法伤害加连环眩晕击飞！酒桶大招炸散五人互相撞人撞墙更是满屏乒乓球连环爆！",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "gnar",
      "gragas",
      "thresh",
      "ziggs",
      "leesin"
    ],
    "synergyAugmentIds": [
      "aram_vulnerability",
      "sonata",
      "aram_slime_time",
      "fruitify"
    ],
    "buildPatch": {
      "addItemIds": [
        "4628",
        "3158"
      ],
      "note": "已选【连锁反应】：嚎哭深渊两侧皆是窄墙，尽量斜向出招把敌人推撞到桥边墙体或人群上触发高额二段击飞爆炸",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "缩短击退技能冷却高频打保龄球撞墙爆发"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "brass_blast",
    "name": "黄铜爆音",
    "enName": "BrassBlast",
    "tier": "gold",
    "category": "utility",
    "shortDesc": "获召唤师技能【黄铜爆音】：蓄力吹响巨型喇叭，对700+码扇形造成高额魔伤并将敌群击退500+码",
    "description": "将一个召唤师技能替换为【黄铜爆音】：举起大喇叭蓄力（0.25~2.5 秒，若被打断返还 50% 冷却），松开按键向 700+ 码扇形吹出强力音爆，造成最高 200~700（+125%额外AD/+90%AP）魔法伤害并将扇形内所有敌人强行击退 500+ 码！",
    "baseScore": 69,
    "winRate": 45.77,
    "pickRate": 0.65,
    "games": 23648,
    "tags": [
      "700码超大扇形群体击退",
      "高额双攻加成AOE",
      "保排防突进&联动连锁反应"
    ],
    "aliases": [
      "黄铜爆音"
    ],
    "pinyin": "htby brass blast",
    "tips": "注意默认是按住蓄力、松手发射！佐伊、玛尔扎哈、阿狸等无自保法师面对刺客重装冲脸时一喇叭直接把整队人吹飞 500 码；巨魔/冰鸟立柱子在敌人身后吹喇叭（或配【连锁反应】全员撞墙击飞）更是能打出成吨爆发！",
    "bestRoles": [
      "support",
      "mage",
      "tank"
    ],
    "bestChampionIds": [
      "zoe",
      "trundle",
      "malzahar",
      "lissandra",
      "ahri"
    ],
    "synergyAugmentIds": [
      "aram_searing_dawn",
      "aram_cruelty",
      "one_hit_wonder",
      "ominous_pact"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/camo_large.png"
  },
  {
    "id": "tickle_monster",
    "name": "嗡嗡怪兽",
    "enName": "TickleMonster",
    "tier": "gold",
    "category": "onhit",
    "shortDesc": "将全部额外攻击力按1AD=1.75%攻速全额转化为攻速，且每次普攻附带5~50额外魔法伤害",
    "description": "将你的所有额外攻击力按每 1 额外攻击力转 1.75% 额外攻击速度的比例全部转化为攻速，同时使你的每次普通攻击附带 5~50（随等级提升）额外魔法伤害攻击特效！",
    "baseScore": 68,
    "winRate": 45.66,
    "pickRate": 0.83,
    "games": 30015,
    "tags": [
      "1点AD转1.75%超高攻速",
      "自带普攻魔伤特效",
      "大嘴韦鲁斯狗熊沙皇法特效流"
    ],
    "aliases": [
      "嗡嗡怪兽"
    ],
    "pinyin": "wwgs tickle monster",
    "tips": "千万别给纯物理技能刺客拿（会把额外AD全变攻速导致AD技能没加成）！专门给靠「普攻触发百分比/法系特效」的英雄（韦鲁斯 W、大嘴 W、狗熊被动闪电、沙皇、巴德、天使、老鼠毒），一把 50 AD 的海妖/破败直接暴涨 120%+ 攻速化身每秒四五刀的激光抽血机！",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "varus",
      "volibear",
      "azir",
      "bard",
      "irelia"
    ],
    "synergyAugmentIds": [
      "aram_im_the_juggernaut",
      "ominous_pact",
      "dark_wind",
      "aram_outlaws_grit"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3115",
        "3124",
        "3091"
      ],
      "note": "已选【嗡嗡怪兽】：所有额外 AD 都会以 1:1.75% 超高倍率转成攻速（切勿走暴击物理技能流），必须全力出【破败 / 鬼索的狂暴之刃 / 纳什之牙 / 智慧末刃】纯攻击特效装备！",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "法系特效（纳什/韦鲁斯/大嘴/狗熊/凯尔）搭配突破天际的攻速收益极高"
        },
        {
          "statKey": "omnivamp",
          "reason": "超高频特效射击配合吸血站撸回血极稳"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/ticklemonster_small.png"
  },
  {
    "id": "aram_stackosaurus_rex",
    "name": "叠角龙",
    "enName": "ARAM_StackosaurusRex",
    "tier": "silver",
    "category": "quest",
    "shortDesc": "技能获取的永久成长层数直接提升 100%（翻倍叠层）",
    "description": "每当你通过英雄技能获得永久叠加层数时，获得的层数提升 100%（双倍叠层）。",
    "baseScore": 75,
    "tags": [
      "双倍叠层",
      "成长英雄专属",
      "后期无解"
    ],
    "aliases": [
      "叠角龙"
    ],
    "pinyin": "djl aram stackosaurus rex",
    "tips": "赛娜、铸星龙王、斯莫德、科加斯、维迦、内瑟斯、斯维因等自带技能永久叠层英雄的质变神牌，成型速度直接快一倍。",
    "bestRoles": [
      "support",
      "marksman",
      "mage"
    ],
    "bestChampionIds": [
      "senna",
      "aurelionsol",
      "smolder",
      "chogath",
      "swain"
    ],
    "synergyAugmentIds": [
      "enchanting_butterflies",
      "hands_off_the_talent",
      "bonk",
      "dont_change_the_channel"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158",
        "3161",
        "4629"
      ],
      "note": "已选【叠角龙】：技能永久叠层效率翻倍，补高技能急速装备高频施法抢叠层数提前接管后期",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "更高技能释放频率直接等于双倍叠层速度"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/stackosaurusrex_small.png"
  },
  {
    "id": "aram_slime_time",
    "name": "史莱姆时间",
    "enName": "ARAM_SlimeTime",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "每 6 秒自动爆裂粘液造成最大生命魔法伤害，命中英雄掉落回血组织",
    "description": "每 6 秒自动向周围 450 码释放粘液造成敌方最大生命值百分比魔法伤害；命中敌方英雄时会掉落粘液组织，踩中可回复自身 6%~15% 最大生命值（敌方踩中则会踩碎）。",
    "baseScore": 75,
    "tags": [
      "自动百分比伤",
      "捡泥巴回血",
      "贴脸前排"
    ],
    "aliases": [
      "史莱姆时间"
    ],
    "pinyin": "slmsj aram slime time",
    "tips": "努努、塞拉斯、瑟提、布隆等贴身肉搏英雄每 6 秒白嫖一发范围百分比伤还能捡组织回大口血，记得顺路踩绿泥回血。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "nunu",
      "sylas",
      "sett",
      "zaahen",
      "braum"
    ],
    "synergyAugmentIds": [
      "chain_reaction",
      "fish_bait",
      "fruitify",
      "aram_circleof_death"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "2502",
        "3084"
      ],
      "note": "已选【史莱姆时间】：粘液回血按自身最大生命值百分比结算，配【振奋盔甲】+25% 治疗放大与高血量防装续航拉满",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "粘液拾取直接按自身最大生命值百分比回血"
        },
        {
          "statKey": "resist",
          "reason": "站得住才能在人群中持续踩粘液回血"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/slimetime_small.png"
  },
  {
    "id": "aram_upgrade_immolate",
    "name": "升级：献祭",
    "enName": "ARAM_Upgrade_Immolate",
    "tier": "silver",
    "category": "quest",
    "shortDesc": "立即+250金，熔渣/日炎/璀璨回响每次献祭灼烧敌方英雄额外跳12金币",
    "description": "立即获得 250 金币，并升级【斑比的熔渣 / 日炎圣盾 / 璀璨回响 / 虚空献祭】：献祭光环每次灼烧到敌方英雄都会按人数每跳为你提供 12 金币（分身不计）。",
    "baseScore": 75,
    "tags": [
      "日炎印钞机",
      "贴脸疯狂打钱",
      "经济碾压"
    ],
    "aliases": [
      "升级：献祭"
    ],
    "pinyin": "sjxj aram upgrade immolate",
    "tips": "前排坦克前期拿到直接先出斑比的熔渣进人群烫人，一场团战能凭空烫出几百上千金币，比全场C位先满六神装加锻体！",
    "bestRoles": [
      "tank",
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "skarner",
      "sion",
      "diana",
      "chogath",
      "alistar"
    ],
    "synergyAugmentIds": [
      "aram_endless_hunt",
      "aram_stats",
      "aram_rabble_rousing",
      "rise"
    ],
    "buildPatch": {
      "addItemIds": [
        "3068",
        "6664"
      ],
      "note": "已选【升级：献祭】：必须第一时间购买【斑比的熔渣】并升级【日炎圣盾】或【璀璨回响】，贴身灼烧快速滚起巨额经济差",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "撑高血量拉长贴身存活时间=烫出更多金币与锻体"
        },
        {
          "statKey": "resist",
          "reason": "站进五人堆里持续触发献祭印钞"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradeimmolate_small.png"
  },
  {
    "id": "aram_heavy_hitter",
    "name": "重量级打击手",
    "enName": "ARAM_HeavyHitter",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "普通攻击额外附带相当于自身 3.5% 最大生命值的物理伤害",
    "description": "你的每次普通攻击都会附带相当于自身 3.5% 最大生命值的额外物理伤害。",
    "baseScore": 75,
    "tags": [
      "血量转普攻伤",
      "3.5%最大生命",
      "肉装平A流"
    ],
    "aliases": [
      "重量级打击手"
    ],
    "pinyin": "zljdjs aram heavy hitter",
    "tips": "厄加特（W 高频射击完美触发！）、雷克塞、特朗德尔、塞恩与心之钢坦克拿到，纯出肉装平 A 都像巨型九头蛇一样痛。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "urgot",
      "reksai",
      "trundle",
      "diana",
      "sion"
    ],
    "synergyAugmentIds": [
      "typhoon",
      "fruitify",
      "recoil",
      "forged_by_the_master"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "3748",
        "2501"
      ],
      "note": "已选【重量级打击手】：每次普攻附带 3.5% 自身最大生命值伤害，搭配【心之钢 + 巨型九头蛇】双生命特效叠加伤害惊人",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "最大生命值直接转化为每次普攻的额外物理伤害"
        },
        {
          "statKey": "attack_speed",
          "reason": "提高普攻频率高频触发 3.5% 最大生命附伤"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/heavyhitter_small.png"
  },
  {
    "id": "aram_sonic_boom",
    "name": "天音爆",
    "enName": "ARAM_SonicBoom",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "为友军提供增益、治疗或护盾时，对其周围敌人造成真实伤害并减速30%",
    "description": "每当你为友军提供增益、治疗或护盾效果时，对其周围 450 码内敌人造成 30~150 真实伤害并施加 2 秒 30% 减速（2 秒冷却）。",
    "baseScore": 75,
    "tags": [
      "套盾爆真伤",
      "附带群体减速",
      "贴前排留人"
    ],
    "aliases": [
      "天音爆"
    ],
    "pinyin": "tyb aram sonic boom",
    "tips": "悠米挂在前排身上、璐璐或拉克丝给冲阵战士套盾，每 2 秒就能在敌方人堆里炸一圈真实伤害加 30% 群体减速，留人极好用。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "yuumi",
      "lulu",
      "lux",
      "karma",
      "orianna"
    ],
    "synergyAugmentIds": [
      "aram_purist_caster",
      "steadfast_presence",
      "aram_upgrade_zh",
      "sap_magic"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "3504",
        "6616"
      ],
      "note": "已选【天音爆】：给冲脸前排套盾/增益即可每 2 秒在人堆炸真伤与减速，配【月石 / 香炉 / 流水杖】联动极佳",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "卡准 2 秒内置冷却持续触发天音爆真伤减速"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/sonicboom_small.png"
  },
  {
    "id": "titans_pulse",
    "name": "保持坚定",
    "enName": "TitansPulse",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "指定技能命中英雄永久叠加护甲或魔抗（非首轮拿取起步自带20双抗）",
    "description": "强化你的一个指定技能：命中敌方英雄时根据对方伤害类型永久获得 2~3 护甲或魔法抗性（每目标 5 秒冷却，无限叠加）；若非首轮拿取，起步直接获赠 20 护甲与 20 魔抗。",
    "baseScore": 75,
    "tags": [
      "永久无限叠双抗",
      "第二轮送20双抗",
      "持久战铁板"
    ],
    "aliases": [
      "保持坚定"
    ],
    "pinyin": "bcjd titans pulse",
    "tips": "阿木木、人马、扎克、石头人等范围技能前排冲进人堆一次蹭五人就能狂叠双抗，第二轮以后拿还白送 20 双抗起步。",
    "bestRoles": [
      "fighter",
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "amumu",
      "hecarim",
      "zac",
      "malphite",
      "zed"
    ],
    "synergyAugmentIds": [
      "aram_firefox",
      "hand_of_baron",
      "aram_infernal_soul",
      "aram_homeguard"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "3083",
        "6665"
      ],
      "note": "已选【保持坚定】：技能蹭人即可永久叠高双抗，出装优先撑【心之钢 / 狂徒铠甲】高血量与【千变者贾修】百分比双抗放大",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "免费永久双抗配合生命值锻体有效血量最高"
        },
        {
          "statKey": "haste",
          "reason": "高频施法加快永久双抗叠层"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_silver.png"
  },
  {
    "id": "aram_homeguard",
    "name": "家园卫士",
    "enName": "ARAM_Homeguard",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "获得 100% 额外移动速度，受到伤害后失效 6 秒",
    "description": "获得 100% 额外移动速度；受到伤害后该加成暂停 6 秒，6 秒未受伤害后重新激活。",
    "baseScore": 75,
    "tags": [
      "100%脱战飙车",
      "极速上线摸奖",
      "长手拉扯"
    ],
    "aliases": [
      "家园卫士"
    ],
    "pinyin": "jyws aram homeguard",
    "tips": "妖姬、炸弹人、彗、斯莫德等手长消耗英雄上线快得像坐火箭，无伤甩技能白嫖对面根本追不上。",
    "bestRoles": [
      "mage",
      "support",
      "marksman"
    ],
    "bestChampionIds": [
      "leblanc",
      "malzahar",
      "smolder",
      "ziggs",
      "hwei"
    ],
    "synergyAugmentIds": [
      "aram_dawnbringers_resolve",
      "aram_stackosaurus_rex",
      "aram_mountain_soul",
      "titans_pulse"
    ],
    "buildPatch": {
      "addItemIds": [
        "4628",
        "6655"
      ],
      "note": "已选【家园卫士】：未受伤害时常驻 +100% 移速，远距离拉扯无伤 Poke 效率极高",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "利用超高机动走位高频丢技能白嫖"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/homeguard_small.png"
  },
  {
    "id": "aram_shadow_runner",
    "name": "暗影疾奔",
    "enName": "ARAM_ShadowRunner",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "冲刺、闪烁、传送或离开潜行后，获得持续 2 秒的 300 移动速度",
    "description": "每次使用冲刺、闪烁、传送类技能或脱离潜行状态后，立即获得持续 2 秒的 300 额外移动速度。",
    "baseScore": 75,
    "tags": [
      "位移后+300移速",
      "卡莉丝塔永驻",
      "刺客战士拉扯"
    ],
    "aliases": [
      "暗影疾奔"
    ],
    "pinyin": "ayjb aram shadow runner",
    "tips": "安蓓萨、卡莉丝塔（每跳一下都算冲刺，全程常驻 +300 移速！）、薇恩、阿萝拉、格温拉扯能力直接拉满，配合【唯快不破】还能白嫖高额增伤！",
    "bestRoles": [
      "assassin",
      "support",
      "marksman"
    ],
    "bestChampionIds": [
      "ambessa",
      "kalista",
      "vayne",
      "aurora",
      "gwen"
    ],
    "synergyAugmentIds": [
      "fish_bait",
      "aram_stuck_in_here_with_me",
      "aram_dont_blink",
      "you_spin_me_right_round"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/shadowrunner_small.png"
  },
  {
    "id": "aram_tank_it_or_leave_it",
    "name": "会心防御",
    "enName": "ARAM_TankItOrLeaveIt",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "获得 25% 暴击率，按暴击率（上限50%概率）使所受伤害降低 20%",
    "description": "获得 25% 暴击几率，并获得等同于暴击几率的会心防御概率（上限 50% 概率）：触发时使所受该次伤害降低 20%。",
    "baseScore": 75,
    "tags": [
      "+25%暴击率",
      "50%概率减伤20%",
      "近战暴击容错"
    ],
    "aliases": [
      "会心防御"
    ],
    "pinyin": "hxfy aram tank it or leave it",
    "tips": "白银阶既送 25% 暴击率（价值 1000 金），凑到 50% 暴击后还自带常驻半数伤害减免 20%，尼菈、德莱文、剑圣、卑尔维斯与千珏性价比拉满。",
    "bestRoles": [
      "fighter",
      "assassin",
      "marksman"
    ],
    "bestChampionIds": [
      "nilah",
      "draven",
      "masteryi",
      "belveth",
      "kindred"
    ],
    "synergyAugmentIds": [
      "upgrade_ravenous",
      "heavy_is_the_crown",
      "aram_stackosaurus_rex",
      "poltergeist"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "6673"
      ],
      "note": "已选【会心防御】：自带 25% 暴击率且再出一件暴击装即可满 50% 会心减伤上限，更快凑齐满爆无尽体系",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "快速补满 100% 暴击率同时锁满 50% 减伤触发率"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/tankitorleaveit_small.png"
  },
  {
    "id": "aram_spin_to_win",
    "name": "旋转至胜",
    "enName": "ARAM_SpinToWin",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "旋转类技能获得 30 技能急速且伤害大幅提升（旋转大招增伤更高）",
    "description": "你的旋转类技能获得 30 技能急速并造成更高伤害，旋转类终极技能享受更高额的增伤幅度。",
    "baseScore": 75,
    "tags": [
      "旋转技能专精",
      "+30急速与增伤",
      "德莱文卡特盖伦"
    ],
    "aliases": [
      "旋转至胜"
    ],
    "pinyin": "xzzs aram spin to win",
    "tips": "注意德莱文的 Q（旋转飞斧！）、卡特琳娜被动与 R、盖伦 E、凯隐 Q、蛮王 E、莎弥拉 R、猴子 R 全都算旋转技能，契合英雄拿到白银顶棱彩！",
    "bestRoles": [
      "marksman",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "draven",
      "katarina",
      "kayn",
      "ahri",
      "nocturne"
    ],
    "synergyAugmentIds": [
      "aram_draw_your_sword",
      "aram_quest_wooglets_witchcap",
      "aram_upgrade_zh",
      "third_times_the_harm"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/spintowin_small.png"
  },
  {
    "id": "aram_goredrink",
    "name": "渴血",
    "enName": "ARAM_Goredrink",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "直接获得 15% 全能吸血",
    "description": "直接获得 15% 全能吸血（物理、魔法与真实伤害均可按比例回复生命值）。",
    "baseScore": 75,
    "tags": [
      "15%全能吸血",
      "白银通用续航",
      "物理法系通吃"
    ],
    "aliases": [
      "渴血"
    ],
    "pinyin": "kx aram goredrink",
    "tips": "大乱斗血包稀缺，白银阶直接给 15% 全能吸血让刺客（劫、小鱼人）、技能射手（女枪、男枪）和法师都能靠清兵打架快速回满状态。",
    "bestRoles": [
      "assassin",
      "marksman",
      "fighter"
    ],
    "bestChampionIds": [
      "zed",
      "missfortune",
      "fizz",
      "graves",
      "chogath"
    ],
    "synergyAugmentIds": [
      "hand_of_baron",
      "surge_field",
      "aram_ultimate_unstoppable",
      "prom_queen"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/goredrink_small.png"
  },
  {
    "id": "aram_dont_blink",
    "name": "唯快不破",
    "enName": "ARAM_DontBlink",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "你每比目标多 10 点移动速度，对其造成的全部伤害就提升 1%",
    "description": "你每比攻击目标多 10 点移动速度，对其造成的伤害就会提升 1%（例如移速比被减速的目标高 250 点，直接增伤 25%！）。",
    "baseScore": 75,
    "tags": [
      "移速差转增伤",
      "减速敌人也增伤",
      "白银高上限"
    ],
    "aliases": [
      "唯快不破"
    ],
    "pinyin": "wkbp aram dont blink",
    "tips": "注意是算你和目标的「移速差」：你加速（泽丽、卡莎、剑姬、人马、暗影疾奔）或者把对面减速（冰杖、艾希、赛瑞尔达）都能直接拉高增伤百分比！",
    "bestRoles": [
      "marksman",
      "assassin",
      "support"
    ],
    "bestChampionIds": [
      "zeri",
      "kaisa",
      "evelynn",
      "kennen",
      "fiora"
    ],
    "synergyAugmentIds": [
      "hand_of_baron",
      "aram_omni_soul",
      "hextech_soul",
      "bouncing_bees"
    ],
    "buildPatch": {
      "addItemIds": [
        "3009",
        "3046",
        "4629",
        "3116"
      ],
      "note": "已选【唯快不破】：自身加移速或给敌方挂减速均可拉大移速差增伤，搭配【轻灵之靴 / 幻影之舞 / 星界驱驰 / 冰杖】轻松白嫖 15%~25% 增伤",
      "anvilBoosts": [
        {
          "statKey": "movespeed",
          "reason": "每 10 点移速直接转化为 1% 全伤害增幅"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/dontblink_small.png"
  },
  {
    "id": "aram_leg_day",
    "name": "练腿日",
    "enName": "ARAM_LegDay",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "直接获得 50 额外移动速度与 50% 减速抗性",
    "description": "直接获得 50 额外移动速度与 50% 减速抗性（超过一整双三速鞋的移速与抗减速属性）。",
    "baseScore": 75,
    "tags": [
      "+50移速",
      "+50%抗减速",
      "短腿战坦救星"
    ],
    "aliases": [
      "练腿日"
    ],
    "pinyin": "ltr aram leg day",
    "tips": "狼人、铁男、潘森、宝石、盖伦、诺手等怕被冰杖/艾希风筝的短腿英雄拿到，白银阶直接白赚一双超级三速鞋，贴脸粘人极舒服。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "warwick",
      "evelynn",
      "mordekaiser",
      "pantheon",
      "taric"
    ],
    "synergyAugmentIds": [
      "sound_barrier",
      "surge_field",
      "mighty_shield",
      "hands_off_the_talent"
    ],
    "buildPatch": {
      "addItemIds": [
        "3009",
        "3742"
      ],
      "note": "已选【练腿日】：自带 50 移速与 50% 减速抗性，再配【亡者的板甲 / 轻灵之靴】敌方减速控场几乎无法阻挡你贴脸",
      "anvilBoosts": [
        {
          "statKey": "movespeed",
          "reason": "极致移速配合抗减速强行冲散敌方后排"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/legday_small.png"
  },
  {
    "id": "aram_ocean_soul",
    "name": "海洋龙魂",
    "enName": "ARAM_OceanSoul",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "获得【海洋龙魂】，对敌方英雄造成伤害后持续回复高额生命与法力",
    "description": "获得海斗强化版【海洋龙魂】（基础回血值提升至 100+额外双攻生命法力加成）：对敌方英雄造成伤害后在数秒内持续回复高额生命值与法力值。",
    "baseScore": 75,
    "tags": [
      "打人即回血回蓝",
      "白银最强赖线",
      "全职业通用"
    ],
    "aliases": [
      "海洋龙魂"
    ],
    "pinyin": "hylh aram ocean soul",
    "tips": "在大乱斗禁泉水回血规则下，白银阶的海洋龙魂含金量极高，随便丢个技能蹭到人就能一直回血回蓝，前期对线换血稳赚不亏。",
    "bestRoles": [
      "support",
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "lulu",
      "amumu",
      "vex",
      "missfortune",
      "elise"
    ],
    "synergyAugmentIds": [
      "terraind",
      "hand_of_baron",
      "aram_ok_boomerang",
      "dont_change_the_channel"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/oceansoul_small.png"
  },
  {
    "id": "aram_zealot",
    "name": "狂热者",
    "enName": "ARAM_Zealot",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "获得 35% 攻速与 25% 暴击率（每 100 法强额外再 +5% 攻速与 +5% 暴击率）",
    "description": "获得 35% 额外攻击速度与 25% 暴击几率；此外每拥有 100 法术强度还会额外再提供 5% 攻击速度与 5% 暴击几率。",
    "baseScore": 75,
    "tags": [
      "白银送35%攻速+25%暴击",
      "法强还能额外成长",
      "凯尔双修战士神牌"
    ],
    "aliases": [
      "狂热者"
    ],
    "pinyin": "krz aram zealot",
    "tips": "光是白银阶基础给的 35% 攻速 + 25% 暴击率就已经价值近 1900 金币（所有物理暴击射手/战士拿了都血赚），凯尔、龙女、卡牌等带法强平A英雄更是能涨到 60%+ 攻速与 50% 暴击！",
    "bestRoles": [
      "marksman",
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "vi",
      "nocturne",
      "kayle",
      "shyvana",
      "viego"
    ],
    "synergyAugmentIds": [
      "soul_eater",
      "upgrade_ravenous",
      "echo_cast",
      "surge_field"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3115"
      ],
      "note": "已选【狂热者】：白银阶直接赠送 35% 攻速与 25% 暴击率，物理暴击流直奔【无尽之刃】，凯尔等法系平A流配【纳什之牙】吃满法强成长",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "结合赠送的 25%+ 暴击率迅速达成满暴击"
        },
        {
          "statKey": "ad",
          "reason": "高攻速高暴击底子下优先补攻击面板"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/zealot_small.png"
  },
  {
    "id": "aram_lightem_up",
    "name": "点亮他们！",
    "enName": "ARAM_LightemUp",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "每第 4 次普通攻击额外发射 4 枚魔法飞弹造成附带魔法伤害",
    "description": "每第 4 次普通攻击会额外发射 4 枚魔法飞弹，对目标造成额外魔法伤害（攻击特效）。",
    "baseScore": 75,
    "tags": [
      "四环魔法飞弹",
      "攻速特效联动",
      "白银平A补伤"
    ],
    "aliases": [
      "点亮他们！"
    ],
    "pinyin": "dltm aram lightem up",
    "tips": "艾希、奎因、凯尔、沙皇、厄加特（W 极速打满每 4 次攻击！）以及出羊刀/飓风的高攻速射手白银阶稳定补伤牌。",
    "bestRoles": [
      "marksman",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "ashe",
      "quinn",
      "kayle",
      "azir",
      "urgot"
    ],
    "synergyAugmentIds": [
      "kill_secured",
      "veil_of_warding",
      "aram_divine_domain",
      "aram_infernal_soul"
    ],
    "buildPatch": {
      "addItemIds": [
        "3124",
        "3085"
      ],
      "note": "已选【点亮他们！】：攻速越快触发第 4 击飞弹越频繁，特效流射手配【鬼索的狂暴之刃 / 卢安娜的飓风】收益更佳",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "大幅加快每 4 次普攻的飞弹触发频率"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/lightemup_small.png"
  },
  {
    "id": "aram_firefox",
    "name": "火狐",
    "enName": "ARAM_Firefox",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "自动获得移速并周期性召唤 3 道环绕烈焰自动追击附近可见英雄造成魔伤",
    "description": "周期性自动触发阿狸狐火：为你提供移动速度加成，并召唤 3 道环绕烈焰自动锁定射程内最近的可见敌方英雄造成魔法伤害。",
    "baseScore": 75,
    "tags": [
      "自动追踪狐火",
      "周期性加移速",
      "近战法坦贴脸补伤"
    ],
    "aliases": [
      "火狐"
    ],
    "pinyin": "hh aram firefox",
    "tips": "酒桶、蛇女、努努、阿卡丽、冰女等中近距离缠斗英雄不用分心操作就能持续自动放狐火加速蹭血，还能顺带触发法系装备特效。",
    "bestRoles": [
      "assassin",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "gragas",
      "cassiopeia",
      "nunu",
      "akali",
      "lissandra"
    ],
    "synergyAugmentIds": [
      "titans_pulse",
      "upgrade_ravenous",
      "apex_inventor",
      "prom_queen"
    ],
    "buildPatch": {
      "addItemIds": [
        "6653",
        "3116"
      ],
      "note": "已选【火狐】：自动追踪烈焰可稳定触发技能特效，中近程法师配【兰德里的折磨 / 瑞莱的冰晶节杖】粘人消耗极舒服",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "提高自动环绕狐火的每轮追踪伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/firfox_small.png"
  },
  {
    "id": "aram_slap_around",
    "name": "扇巴掌",
    "enName": "ARAM_SlapAround",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "每次定身或缚地英雄叠加 6 攻击力或 10 法强（无限叠，阵亡损失50%层数）",
    "description": "每次定身或缚地敌方英雄获得 6 额外攻击力或 10 法术强度（每次施法 5 秒冷却，无限叠加）；阵亡时损失当前 50% 层数。",
    "baseScore": 75,
    "tags": [
      "硬控无限叠双攻",
      "白银高成长",
      "剑魔薇古丝铁男"
    ],
    "aliases": [
      "扇巴掌"
    ],
    "pinyin": "sbz aram slap around",
    "tips": "剑魔（三段 Q 击飞每波狂叠！）、薇古丝、莫德凯撒、辛吉德等自带稳定控制且能吸血站场的英雄叠十层就多 60 AD 或 100 AP；残血记得惜命保一半以上层数。",
    "bestRoles": [
      "fighter",
      "support",
      "tank"
    ],
    "bestChampionIds": [
      "aatrox",
      "vex",
      "mordekaiser",
      "singed",
      "zaahen"
    ],
    "synergyAugmentIds": [
      "mighty_shield",
      "upgrade_ravenous",
      "aram_purist_caster",
      "blade_waltz"
    ],
    "buildPatch": {
      "addItemIds": [
        "3157",
        "6333"
      ],
      "note": "已选【扇巴掌】：阵亡会损失 50% 双攻层数，补【中娅沙漏 / 死亡之舞】提高存活率即可常驻上百法强或几十攻击力",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "更短控制冷却更快叠高适应之力层数"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/slaparound_small.png"
  },
  {
    "id": "upgrade_death_dance",
    "name": "升级：死亡之舞",
    "enName": "Upgrade_DeathDance",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "立即+250金，升级死亡之舞：流血缓伤提至40%/15%，参与击杀瞬间回高额血量",
    "description": "立即获得 250 金币，并升级【死亡之舞】：无视痛苦延迟流血比例提升至近战 40% / 远程 15%，且参与击杀后的回血加成提升至 125% 额外 AD 并改为瞬间立即回满（无需再等 2 秒持续跳血）！",
    "baseScore": 75,
    "tags": [
      "近战40%硬缓伤",
      "击杀瞬回125%额外AD",
      "物理收割战神"
    ],
    "aliases": [
      "升级：死亡之舞"
    ],
    "pinyin": "sjswzw upgrade death dance",
    "tips": "白银阶把死亡之舞直接强化成神话级收割甲！男刀、尼菈、俄洛伊、剑魔、锐雯进场硬吃爆发不死，只要混到一个头瞬间原地一口暴奶几百血继续砍！",
    "bestRoles": [
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "talon",
      "nilah",
      "illaoi",
      "trundle",
      "garen"
    ],
    "synergyAugmentIds": [
      "overextender",
      "third_times_the_harm",
      "impassable",
      "aram_double_tap"
    ],
    "buildPatch": {
      "addItemIds": [
        "6333",
        "3053",
        "3065"
      ],
      "note": "已选【升级：死亡之舞】：必出【死亡之舞】激活 40% 缓伤与参与击杀瞬发 125% 额外 AD 暴奶，重装搭配高攻击力装备越杀血越多",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "击杀瞬回生命值享有高达 125% 额外攻击力加成"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradedeathdance_small.png"
  },
  {
    "id": "double_defense",
    "name": "加固护盾",
    "enName": "DoubleDefense",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "强化你的指定护盾技能：目标当前已损失生命值越多，护盾厚度至多提升 60%",
    "description": "升级你的一个自带护盾技能：根据受护盾目标的已损失生命值比例，将该护盾的吸收量提升 0%~60%！",
    "baseScore": 75,
    "tags": [
      "残血套盾厚60%",
      "丝血救命神牌",
      "铁男风女米利欧"
    ],
    "aliases": [
      "加固护盾"
    ],
    "pinyin": "jghd double defense",
    "tips": "莫德凯撒（残血开 W 白盾直接厚 60%！）、迦娜、米利欧、卡尔玛、璐璐残血急救能力大幅提升，越到丝血护盾越打不穿。",
    "bestRoles": [
      "support",
      "tank",
      "mage"
    ],
    "bestChampionIds": [
      "mordekaiser",
      "janna",
      "milio",
      "karma",
      "rakan"
    ],
    "synergyAugmentIds": [
      "ultimate_awakening",
      "shrink_engine",
      "hand_of_baron",
      "chain_reaction"
    ],
    "buildPatch": {
      "addItemIds": [
        "3065",
        "6617"
      ],
      "note": "已选【加固护盾】：低血量套盾至多增厚 60%，前排配【振奋盔甲】或软辅配【月石再生器】残血锁血极稳",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "基础护盾强度与最高 60% 残血护盾增幅叠乘"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_silver.png"
  },
  {
    "id": "aram_transmute_gold",
    "name": "质变：黄金阶",
    "enName": "ARAM_TransmuteGold",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "用白银槽位立即随机置换为 1 个黄金阶强化符文",
    "description": "将当前白银阶选取直接升级置换为 1 个随机黄金阶强化符文。",
    "baseScore": 75,
    "tags": [
      "白银升黄金",
      "越阶提上限",
      "白银卡差时首选"
    ],
    "aliases": [
      "质变：黄金阶"
    ],
    "pinyin": "zbhjj aram transmute gold",
    "tips": "白银轮另外两张都不契合时无脑选质变：黄金阶，稳稳高出全场的白银档位一截强度。",
    "bestRoles": [
      "assassin",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "akali",
      "diana",
      "evelynn",
      "aphelios",
      "samira"
    ],
    "synergyAugmentIds": [
      "aram_terror",
      "impassable",
      "upgrade_sundered_sky",
      "totentanz"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/transmutegold_small.png"
  },
  {
    "id": "aram_sustaining_strike",
    "name": "虹吸",
    "enName": "ARAM_SustainingStrike",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "用你的指定技能对敌方英雄造成伤害时，按折后实际伤害的 30% 治疗自身",
    "description": "升级你的一个指定伤害技能：该技能对敌方英雄造成伤害时，会按折后实际伤害的 30% 直接治疗你自己（范围伤害命中多人不衰减！）。",
    "baseScore": 75,
    "tags": [
      "指定技能30%高额吸血",
      "AOE不衰减",
      "尼菈龙王佛耶戈"
    ],
    "aliases": [
      "虹吸"
    ],
    "pinyin": "hx aram sustaining strike",
    "tips": "注意它的 30% 技能吸血对范围技能命中多人不打折！尼菈 Q、铸星龙王 Q、佛耶戈 Q、薇恩等主力输出技能扫到人堆里一口就能吸回半管血。",
    "bestRoles": [
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "nilah",
      "vayne",
      "trundle",
      "viego",
      "aurelionsol"
    ],
    "synergyAugmentIds": [
      "aram_earthwake",
      "mindto_matter",
      "double_time",
      "enchanting_butterflies"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_silver.png"
  },
  {
    "id": "aram_stats",
    "name": "属性！",
    "enName": "ARAM_Stats",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "立即获得 2 个属性锻造器（更高概率出现黄金与棱彩锻造器）",
    "description": "立即获得 2 个【属性锻造器】，且开出黄金阶与棱彩阶属性锻造器的概率提升。",
    "baseScore": 75,
    "tags": [
      "白银立得2次锻体",
      "纯面板实惠",
      "全英雄零废牌"
    ],
    "aliases": [
      "属性！"
    ],
    "pinyin": "sx aram stats",
    "tips": "白银轮保底极稳的万金油牌，两次高阶概率锻体经常直接开出穿透、技能急速或双攻百分比，前期对线立刻占优。",
    "bestRoles": [
      "support",
      "mage",
      "assassin"
    ],
    "bestChampionIds": [
      "brand",
      "caitlyn",
      "gragas",
      "twitch",
      "chogath"
    ],
    "synergyAugmentIds": [
      "flashy",
      "aram_divine_intervention",
      "aram_spirit_bomb",
      "aram_get_excited"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/stats_small.png"
  },
  {
    "id": "aram_witchful_thinking",
    "name": "巫师式思考",
    "enName": "ARAM_WitchfulThinking",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "随等级直接获得 20~80 法术强度",
    "description": "直接获得随英雄等级成长的 20~80 法术强度。",
    "baseScore": 75,
    "tags": [
      "直加20~80法强",
      "白银扎实面板",
      "大帽尤里卡基石"
    ],
    "aliases": [
      "巫师式思考"
    ],
    "pinyin": "wsssk aram witchful thinking",
    "tips": "白银阶简单粗暴的法强面板补充，吸血鬼、凯尔、萨科、AP 赵信及各类法师拿来配合大帽放大很实在。",
    "bestRoles": [
      "mage",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "xinzhao",
      "shaco",
      "udyr",
      "vladimir",
      "kayle"
    ],
    "synergyAugmentIds": [
      "its_go_time",
      "tickle_monster",
      "aram_minionmancer",
      "aram_ok_boomerang"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089"
      ],
      "note": "已选【巫师式思考】：免费白嫖最高 80 法强面板，中后期合成【灭世者的死亡之帽】进一步放大 30%",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "继续堆高法强面板放大技能系数"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/witchfulthinking_small.png"
  },
  {
    "id": "aram_scoped_weapons",
    "name": "万用瞄准镜",
    "enName": "ARAM_ScopedWeapons",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "近战获得 75 额外攻击距离，远程获得 50 额外攻击距离",
    "description": "永久提升普通攻击距离：近战英雄获得 75 额外攻击距离，远程英雄获得 50 额外攻击距离。",
    "baseScore": 75,
    "tags": [
      "白银永久加射程",
      "近战+75/远程+50",
      "走A卡距离利器"
    ],
    "aliases": [
      "万用瞄准镜"
    ],
    "pinyin": "wymzj aram scoped weapons",
    "tips": "白银阶很舒服的手感提升牌，狗熊、格温（剪刀更长！）、金克丝、塞恩、厄加特拿了都能明显更容易摸到对面后排。",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "volibear",
      "gwen",
      "jinx",
      "sion",
      "urgot"
    ],
    "synergyAugmentIds": [
      "echo_cast",
      "poltergeist",
      "aram_mountain_soul",
      "aram_outlaws_grit"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/scopedweapons_small.png"
  },
  {
    "id": "aram_mountain_soul",
    "name": "山脉龙魂",
    "enName": "ARAM_MountainSoul",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "获得【山脉龙魂】，脱离战斗数秒后自动刷新一层吸收伤害的护盾",
    "description": "获得【山脉龙魂】（若已拥有则改为获得另一条随机龙魂）：一小段时间未受伤害后自动刷新一层常驻护盾。",
    "baseScore": 75,
    "tags": [
      "脱战自动刷白盾",
      "抗Poke消耗",
      "白银稳健生存"
    ],
    "aliases": [
      "山脉龙魂"
    ],
    "pinyin": "smlh aram mountain soul",
    "tips": "面对敌方泽拉斯、杰斯、炸弹人等远程消耗阵容时非常好用，每波上去清线换血前都能白顶一层护盾吃掉对面第一发冷枪。",
    "bestRoles": [
      "mage"
    ],
    "bestChampionIds": [
      "mordekaiser",
      "malphite",
      "xerath",
      "lux",
      "ashe"
    ],
    "synergyAugmentIds": [
      "aram_all_for_you",
      "aram_infernal_soul",
      "aram_scoped_weapons",
      "aram_homeguard"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/mountainsoul_small.png"
  },
  {
    "id": "aram_upgrade_collector",
    "name": "升级：收集者",
    "enName": "ARAM_Upgrade_Collector",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "立即+250金，升级收集者：每次击杀英雄处决线+0.5%（最高12.5%血直接斩杀！）且赏金翻倍",
    "description": "立即获得 250 金币，并永久升级【收集者】：每次击杀敌方英雄都会使收集者的处决生命阈值永久提高 0.5%（叠满 15 头高达 12.5% 最大生命直接处决！），且每次击杀赏金翻倍至 50 金币！",
    "baseScore": 75,
    "tags": [
      "最高12.5%血量直接斩杀",
      "杀人双倍赏金+50金",
      "白银收割神牌"
    ],
    "aliases": [
      "升级：收集者"
    ],
    "pinyin": "sjsjz aram upgrade collector",
    "tips": "白银阶上限极度夸张的成长牌！前期裸出收集者抢满 15 个人头后，连 10000 血坦克剩 1250 血都会被你擦一下直接 9999 真伤处决，而且每个头多给 50 金经济起飞！",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "quinn",
      "zaahen",
      "akshan",
      "garen",
      "twitch"
    ],
    "synergyAugmentIds": [
      "aram_quest_urfs_champion",
      "aram_stats",
      "aram_stats_on_stats_on_stats",
      "rise"
    ],
    "buildPatch": {
      "addItemIds": [
        "6676",
        "3031",
        "3142"
      ],
      "note": "已选【升级：收集者】：必须第一件立刻裸出【收集者】尽早抢人头叠满 12.5% 最大生命处决线与每头 50 金赏金",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "高穿甲配合 12.5% 高额处决线轻松收割残局"
        },
        {
          "statKey": "crit",
          "reason": "衔接收集者自带的 25% 暴击率转暴击爆发体系"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradecollector_small.png"
  },
  {
    "id": "aram_upgrade_zh",
    "name": "升级：中娅",
    "enName": "ARAM_Upgrade_ZH",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "立即+250金，升级护臂/中娅/巫师帽：金身CD缩至45秒，且开启无敌金身期间可解控并+50%移速自由移动！",
    "description": "立即获得 250 金币，并永久升级【探索者的护臂 / 中娅沙漏 / 沃格勒特的巫师帽】：中娅冷却缩减至 45 秒，且开启金身凝滞时净化控制并允许你顶着金色无敌雕塑以 +50% 移速自由移动！",
    "baseScore": 75,
    "tags": [
      "移动金身！",
      "金身CD缩至45秒",
      "稻草人兰博炼金凯南天胡"
    ],
    "aliases": [
      "升级：中娅"
    ],
    "pinyin": "sjzy aram upgrade zh",
    "tips": "白银阶最逆天的机制改写牌——金色无敌小人能顶着 +50% 移速追着对面跑 2.5 秒！费德提克（开大变移动金身追着五个人吸！）、兰博（开 Q 喷火移动金身）、辛吉德、凯南、莫甘娜、乌鸦看到必锁！",
    "bestRoles": [
      "fighter",
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "fiddlesticks",
      "rumble",
      "singed",
      "malzahar",
      "kayle"
    ],
    "synergyAugmentIds": [
      "aram_spin_to_win",
      "aram_sonic_boom",
      "aram_endless_hunt",
      "aram_ok_boomerang"
    ],
    "buildPatch": {
      "addItemIds": [
        "3157"
      ],
      "note": "已选【升级：中娅】：必须合成【中娅沙漏】（45秒超短CD），开启无敌凝滞后以 +50% 移速自由追击或丝血无敌撤回塔下",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "无敌移动进场毫无生存顾虑，放心拉满法强输出"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/upgradezh_small.png"
  },
  {
    "id": "aram_purist_caster",
    "name": "纯粹主义者 - 术师",
    "enName": "ARAM_Purist_Caster",
    "tier": "silver",
    "category": "haste",
    "shortDesc": "所有技能总冷却直接缩短 10%（独立乘区），并将全部额外攻速转化为技能急速",
    "description": "使你所有技能的总冷却时间直接缩减 10%（在技能急速计算之后再乘算 -10%！），并将你所有的额外攻击速度按每 1% 攻速转 0.65 技能急速的比例转化为技能急速。",
    "baseScore": 75,
    "tags": [
      "总冷却独立-10%",
      "额外攻速转急速",
      "纯施法者提速"
    ],
    "aliases": [
      "纯粹主义者 - 术师"
    ],
    "pinyin": "cczyzss aram purist caster",
    "tips": "不仅能把攻速成长/纳什等额外攻速全转成急速，那个「总冷却时间再缩减 10%」是突破技能急速边际递减的独立乘区！纯法师、软辅（悠米、安妮、卡牌、加里奥）拿了极赚；依赖平A攻速的英雄千万别拿！",
    "bestRoles": [
      "mage",
      "support",
      "marksman"
    ],
    "bestChampionIds": [
      "twistedfate",
      "yuumi",
      "annie",
      "sylas",
      "galio"
    ],
    "synergyAugmentIds": [
      "group_hug",
      "aram_hellbent",
      "soul_eater",
      "aram_sonic_boom"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158",
        "3115"
      ],
      "note": "已选【纯粹主义者 - 术师】：所有额外攻速都会被转为技能急速（切勿走平A攻速流），连【纳什之牙】的 50% 攻速都会变成 47.5 技能急速！",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "配合独立 10% 总冷却缩减将技能真空期压到极致"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/puristcaster_small.png"
  },
  {
    "id": "aram_ice_cold",
    "name": "冰寒",
    "enName": "ARAM_IceCold",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "你的所有减速效果会使目标的移动速度额外再多降低 75 点",
    "description": "你的所有减速效果（包含技能减速与冰杖、赛瑞尔达、冰拳、兰顿等装备减速）都会使目标的移动速度额外再降低 75 点固定移速。",
    "baseScore": 75,
    "tags": [
      "减速额外-75固定移速",
      "冰杖艾希寸步难行",
      "联动唯快不破增伤"
    ],
    "aliases": [
      "冰寒"
    ],
    "pinyin": "bh aram ice cold",
    "tips": "铸星龙王（E 黑洞+冰杖直接把人定在原地吸！）、艾希、火男、婕拉、冰鸟及任何出冰杖/赛瑞尔达的英雄拿到后，被你摸到的人移速直接掉到两百出头像慢动作一样；配【唯快不破】更是白送 7.5%+ 增伤！",
    "bestRoles": [
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "aurelionsol",
      "kaisa",
      "vladimir",
      "brand",
      "renata"
    ],
    "synergyAugmentIds": [
      "prom_queen",
      "aram_mountain_soul",
      "dont_change_the_channel",
      "chain_reaction"
    ],
    "buildPatch": {
      "addItemIds": [
        "3116",
        "6694",
        "6662"
      ],
      "note": "已选【冰寒】：自带减速或出【瑞莱的冰晶节杖 / 赛瑞尔达的怨恨 / 冰脉护手】即可让一切技能附带极强的定身级减速",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "持续不断覆盖减速场让敌方短腿寸步难行"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/icecold_small.png"
  },
  {
    "id": "aram_juiced",
    "name": "注魔",
    "enName": "ARAM_Juiced",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "普攻对英雄附带相当于你 7%（远程5.6%）最大法力值的额外魔法伤害，且该伤害可暴击",
    "description": "你的普通攻击对敌方英雄额外造成相当于你 7%（近战）/ 5.6%（远程）最大法力值的魔法伤害（攻击特效），且该附伤可以产生暴击！",
    "baseScore": 75,
    "tags": [
      "普攻附7%最大蓝量魔伤",
      "附伤还能暴击！",
      "魔切冰心平A流奇兵"
    ],
    "aliases": [
      "注魔"
    ],
    "pinyin": "zm aram juiced",
    "tips": "算一下数值就知道多狠：3000 法力值每 A 一刀直接白附 210（远程 168）点魔法伤害而且还能暴击！出魔宗/吸蓝刀/冰心的平A英雄（EZ、卢锡安、霞、塞拉斯、魔腾、卡萨丁、卡牌）拿了每刀都是重击；无蓝条英雄千万别选！",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "nocturne",
      "sylas",
      "kindred",
      "gragas",
      "vi"
    ],
    "synergyAugmentIds": [
      "kill_secured",
      "giftofthe_drowned",
      "aram_dashing",
      "pinball_snowball"
    ],
    "buildPatch": {
      "addItemIds": [
        "3004",
        "3110",
        "3003",
        "3508"
      ],
      "note": "已选【注魔】：每刀附带 5.6%~7% 最大法力值可暴击魔伤（无蓝条勿选），物理平A流配【魔宗】或法系配【大天使 + 纳什】每刀多打两百魔伤",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "提高普攻频率倾泻最大法力百分比附伤"
        },
        {
          "statKey": "crit",
          "reason": "注魔的法力百分比附伤支持暴击进一步翻倍"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/juiced_small.png"
  },
  {
    "id": "aram_infernal_soul",
    "name": "炼狱龙魂",
    "enName": "ARAM_InfernalSoul",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "获得【炼狱龙魂】，普攻或技能命中敌人时周期性引发范围爆炸伤害",
    "description": "获得【炼狱龙魂】（若已拥有则获另一条随机龙魂）：普攻或技能命中敌人时周期性引发一次享双攻与额外生命加成的范围爆炸。",
    "baseScore": 75,
    "tags": [
      "周期性小范围爆炸",
      "双攻生命通吃",
      "白银稳定补爆发"
    ],
    "aliases": [
      "炼狱龙魂"
    ],
    "pinyin": "lylh aram infernal soul",
    "tips": "白银阶零门槛爆发补充牌，莉莉娅、妖姬、酒桶、死歌及各类 Poke 英雄每过几秒摸一下敌人就能多炸一团 AOE 压血线。",
    "bestRoles": [
      "mage"
    ],
    "bestChampionIds": [
      "lillia",
      "leblanc",
      "gragas",
      "nami",
      "karthus"
    ],
    "synergyAugmentIds": [
      "aram_mountain_soul",
      "titans_pulse",
      "upgrade_sundered_sky",
      "aram_lightem_up"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/infernalsoul_small.png"
  },
  {
    "id": "aram_snowday",
    "name": "下雪天",
    "enName": "ARAM_Snowday",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "你的雪球伤害直接翻倍（+100%伤害），且雪球获得 100 技能急速",
    "description": "升级你的雪球（未带雪球可替换获得）：雪球造成的真实伤害提升 100%（双倍真伤），且雪球获得 100 技能急速（冷却直接减半）；与其它雪球系海克斯可完美叠加！",
    "baseScore": 75,
    "tags": [
      "雪球双倍真伤",
      "雪球CD直接减半",
      "联动最大雪球/神圣雪球/弹球"
    ],
    "aliases": [
      "下雪天"
    ],
    "pinyin": "xxt aram snowday",
    "tips": "蝎子、佐伊（频繁捡/放召唤师技能飙车打被动！）、蒙多、狗头、阿木木十几秒一个高伤雪球近身；若和【史上最大雪球 / 神圣雪球 / 弹球】同拿更是雪球流究极完全体！",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "skarner",
      "zoe",
      "drmundo",
      "nasus",
      "sejuani"
    ],
    "synergyAugmentIds": [
      "aram_stats_on_stats_on_stats",
      "aram_pandoras_box",
      "hand_of_baron",
      "aram_hellbent"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/snowday_small.png"
  },
  {
    "id": "aram_ultimate_unstoppable",
    "name": "终极不可阻挡",
    "enName": "ARAM_UltimateUnstoppable",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "施放终极技能后立即获得持续 3 秒的完全控制免疫（不可阻挡，8秒内置冷却）",
    "description": "施放你的终极技能后，立即获得持续 3 秒的控制免疫（不可阻挡）状态（仅 8 秒内置冷却！）。",
    "baseScore": 75,
    "tags": [
      "开大3秒免控不可阻挡！",
      "8秒短CD防打断神牌",
      "尼菈卡特稻草人女枪卢锡安"
    ],
    "aliases": [
      "终极不可阻挡"
    ],
    "pinyin": "zjbkzd aram ultimate unstoppable",
    "tips": "白银阶专门拯救一切「怕大招被硬控打断」或「冲阵怕被反手控死」英雄的神牌！尼菈、卡特琳娜、厄运小姐、卢锡安、费德提克、努努、马尔扎哈、剑圣开大后 3 秒全身金光免控，对面日女泰坦锤石一点办法都没有！",
    "bestRoles": [
      "assassin"
    ],
    "bestChampionIds": [
      "nilah",
      "brand",
      "yunara",
      "naafiri",
      "kayle"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "pin_cushion",
      "typhoon",
      "aram_draw_your_sword"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/ultimateunstoppable_small.png"
  },
  {
    "id": "warding_weapon",
    "name": "自适应防护",
    "enName": "WardingWeapon",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "指定技能命中敌方英雄时，按对方伤害类型叠加持续6秒的7~12护甲或魔抗（4秒冷却）",
    "description": "升级你的一个指定技能：命中敌方英雄时，根据目标的自适应伤害类型为你叠加持续 6 秒的 7~12 护甲或魔法抗性（4 秒冷却，持续交战可多层叠加）。",
    "baseScore": 75,
    "tags": [
      "主技能蹭人叠双抗",
      "针对敌方物理/法系自动适配",
      "人马亚索俄洛伊"
    ],
    "aliases": [
      "自适应防护"
    ],
    "pinyin": "zsyfh warding weapon",
    "tips": "人马 Q、亚索 Q、俄洛伊等 4 秒以内短冷却技能在团战里持续刮人就能稳定叠起几十点针对性抗性，白银阶前排缠斗补肉小牌。",
    "bestRoles": [
      "fighter",
      "tank"
    ],
    "bestChampionIds": [
      "hecarim",
      "yasuo",
      "illaoi",
      "karthus",
      "ksante"
    ],
    "synergyAugmentIds": [
      "ultimate_recursion",
      "aram_circleof_death",
      "giant_slayer",
      "aram_symphonyof_war"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_silver.png"
  },
  {
    "id": "you_spin_me_right_round",
    "name": "转得我眩晕了",
    "enName": "YouSpinMeRightRound",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "获召唤师技能阿克尚【骄行荡寇】（仅10秒CD！）：抓墙荡秋千绕圈自动扫射并施加攻击特效",
    "description": "将一个召唤师技能替换为阿克尚 E 技能【骄行荡寇】（落地后仅 10 秒超短冷却！）：朝桥边墙体射出钩爪绕墙摆荡，摆荡期间每 0.23 秒自动射击最近敌人并附带攻击特效，三段可主动跳向目标位置补最后一枪！",
    "baseScore": 75,
    "tags": [
      "10秒CD无限阿克尚荡秋千！",
      "窄桥两侧全是墙随便钩",
      "摆荡自动触发攻击特效"
    ],
    "aliases": [
      "转得我眩晕了"
    ],
    "pinyin": "zdwxyl you spin me right round",
    "tips": "嚎哭深渊两边紧贴着全是墙，每 10 秒就能钩墙荡一圈秀翻全场！锤石、塞恩、塔姆等笨重前排瞬间拥有顶级远距离切入逃生机动性，特效英雄摆荡扫射还能一路挂特效。",
    "bestRoles": [
      "tank",
      "fighter"
    ],
    "bestChampionIds": [
      "thresh",
      "sion",
      "tahmkench",
      "sett",
      "malphite"
    ],
    "synergyAugmentIds": [
      "armored_impact",
      "dark_wind",
      "aram_dawnbringers_resolve",
      "aram_symphonyof_war"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/youspinmerightround_small.png"
  },
  {
    "id": "aram_flashbang",
    "name": "闪光弹",
    "enName": "ARAM_Flashbang",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "（需先拥有闪现向前才可刷出）每次闪现落地引发300码范围高伤减速爆炸，且每次阵亡直接重置闪现冷却！",
    "description": "专属进阶牌（仅在已拥有【闪现向前】时才可刷出）：每次使用闪现都会在落点引发 300 码爆炸，造成 70~240（+70%总AD/+60%AP）魔法伤害并减速 35%；且每次你阵亡重生都会立即重置闪现冷却！",
    "baseScore": 75,
    "tags": [
      "闪现向前专属二阶神牌",
      "三连闪现变三连范围核爆",
      "阵亡直接重置3层闪现！"
    ],
    "aliases": [
      "闪光弹"
    ],
    "pinyin": "sgd aram flashbang",
    "tips": "一旦前面拿了【闪现向前】刷出这张白银牌无脑秒锁！不仅每闪一下炸一团 70%AD+60%AP 范围爆发加减速，最离谱的是「每次阵亡直接把 3 层闪现全部刷满」，复活出来永远满 3 层闪现随便贴脸三连闪轰炸！",
    "bestRoles": [
      "mage",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [],
    "synergyAugmentIds": [
      "flashy"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/flashbang_small.png"
  },
  {
    "id": "sound_barrier",
    "name": "音之屏障",
    "enName": "Sound_Barrier",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "套盾同时赋予目标幽灵状态与 20%~40%（受护盾强度加成）爆发移速",
    "description": "你对自身或友军施加护盾时，同时赋予目标无视碰撞的幽灵状态，并在 1.5 秒内提供 20%~40%（每 1% 治疗护盾强度额外 +0.5%）衰减移速。",
    "baseScore": 85,
    "winRate": 53.15,
    "pickRate": 0.34,
    "games": 12234,
    "tags": [
      "套盾爆发加速",
      "无视碰撞",
      "风筝拉扯"
    ],
    "aliases": [
      "音之屏障"
    ],
    "pinyin": "yzpz sound barrier",
    "tips": "璐璐、卡尔玛、奥莉安娜、塔里克与赛娜套盾瞬间就能帮队友拉出极高移速躲技能或冲阵追人。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "lulu",
      "karma",
      "senna",
      "taric",
      "orianna"
    ],
    "synergyAugmentIds": [
      "aram_leg_day",
      "aram_fey_magic",
      "brass_blast",
      "aram_archmage"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "3190",
        "6616"
      ],
      "note": "已选【音之屏障】：移速加成随治疗护盾强度继续增长，搭配【月石再生器 / 钢铁烈阳之匣】可让全队群体加速冲锋",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "每 1% 治疗护盾强度额外提供 0.5% 套盾移速"
        },
        {
          "statKey": "haste",
          "reason": "高频刷盾让队友全程保持高机动拉扯"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/swiftandsafe_small.png"
  },
  {
    "id": "blue_barrier",
    "name": "蓝色屏障",
    "enName": "BlueBarrier",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "每次消耗法力值都生成相当于蓝耗 200%~450% 的可叠加护盾",
    "description": "每当你消耗法力值施法时，立即获得相当于所花费法力值 200%~450%（随等级提升，单次上限 300~800）的护盾，持续 1.5 秒，多次施法护盾值可叠加。",
    "baseScore": 84,
    "winRate": 52.79,
    "pickRate": 1.76,
    "games": 64094,
    "tags": [
      "耗蓝即刷盾",
      "护盾可叠加",
      "高蓝耗神牌"
    ],
    "aliases": [
      "蓝色屏障"
    ],
    "pinyin": "lspz blue barrier",
    "tips": "卡萨丁（满层 R 高蓝耗直接刷满上限厚盾！）、瑞兹、娑娜、大嘴等高频耗蓝英雄拿到坦度瞬间翻倍。",
    "bestRoles": [
      "assassin",
      "mage",
      "support"
    ],
    "bestChampionIds": [
      "kassadin",
      "ryze",
      "sona",
      "xinzhao",
      "kogmaw"
    ],
    "synergyAugmentIds": [
      "aram_overflow",
      "golden_snowball",
      "aram_spin_to_win",
      "overloaded"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "6657",
        "2522"
      ],
      "note": "已选【蓝色屏障】：消耗法力直接按 2~4.5 倍转护盾，优先出【大天使之杖 / 时光之杖 / 实现器】撑足蓝池支撑高频刷盾",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "高频施法耗蓝不断叠加蓝色屏障护盾"
        },
        {
          "statKey": "heal_shield",
          "reason": "进一步放大每次耗蓝生成的护盾厚度"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/bluenote_small.png"
  },
  {
    "id": "flow_of_spirit",
    "name": "灵魂乐流",
    "enName": "FlowOfSpirit",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "施放指定技能时为你提供持续 4 秒的 60%~120% 爆发攻击速度",
    "description": "强化你的一个指定技能：每次施放该技能时，为你提供持续 4 秒的 60%~120%（随等级提升）额外攻击速度。",
    "baseScore": 83,
    "winRate": 52.48,
    "pickRate": 1.28,
    "games": 46650,
    "tags": [
      "施法巨额攻速",
      "60%~120%攻速",
      "战士射手皆宜"
    ],
    "aliases": [
      "灵魂乐流"
    ],
    "pinyin": "lhll flow of spirit",
    "tips": "孙悟空、格温、泰达米尔、特朗德尔等近战或射手放完技能直接拉满翻倍攻速，省下一整件纯攻速装的经济转堆攻击/法强。",
    "bestRoles": [
      "marksman",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "wukong",
      "zaahen",
      "gwen",
      "tryndamere",
      "trundle"
    ],
    "synergyAugmentIds": [
      "aram_stuck_in_here_with_me",
      "spell_volley",
      "adapt",
      "aram_dawnbringers_resolve"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3115",
        "3078"
      ],
      "note": "已选【灵魂乐流】：技能自带 60%~120% 高额爆发攻速，出装优先补高攻击/法强或攻击特效大件把攻速转化为实打实的输出",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "高额免费攻速放大每刀物理面板收益"
        },
        {
          "statKey": "ap",
          "reason": "格温/沙皇等法系平A英雄放大每次普攻附伤"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_gold.png"
  },
  {
    "id": "escape_plan",
    "name": "逃跑计划",
    "enName": "EscapePlan",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "跌破35%生命值时获65%最大生命护盾、150%移速并缩小80%体型（5秒）",
    "description": "生命值跌至 35% 以下时，立即获得持续 5 秒的 65% 最大生命值衰减护盾、150% 衰减移动速度，且体型缩小 80%（75 秒冷却）。",
    "baseScore": 83,
    "winRate": 52.39,
    "pickRate": 2.63,
    "games": 95686,
    "tags": [
      "65%最大生命盾",
      "变小飙车逃生",
      "防秒杀神牌"
    ],
    "aliases": [
      "逃跑计划"
    ],
    "pinyin": "tpjh escape plan",
    "tips": "白银阶超强保命牌！65% 最大生命巨盾加迷你体型飙车，无论是脆皮射手防刺客突脸，还是嘉文/狼人冲阵骗完技能全身而退都极稳。",
    "bestRoles": [
      "fighter",
      "marksman",
      "assassin"
    ],
    "bestChampionIds": [
      "aphelios",
      "jarvaniv",
      "kalista",
      "warwick",
      "illaoi"
    ],
    "synergyAugmentIds": [
      "aram_rabble_rousing",
      "its_critical",
      "aram_draw_your_sword",
      "aram_circleof_death"
    ],
    "buildPatch": {
      "addItemIds": [
        "3053",
        "6673"
      ],
      "note": "已选【逃跑计划】：残血自带 65% 最大生命厚盾与加速，冲阵或输出走位容错大幅提升",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "护盾厚度按 65% 最大生命值比例直接放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/escapeplan_small.png"
  },
  {
    "id": "first_aid_kit",
    "name": "急救用具",
    "enName": "ARAM_FirstAidKit",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "直接获得 20% 治疗和护盾强度",
    "description": "直接获得 20% 治疗和护盾强度（对自身与友军的治疗护盾均生效）。",
    "baseScore": 82,
    "winRate": 52.02,
    "pickRate": 0.83,
    "games": 30152,
    "tags": [
      "20%奶盾强度",
      "白银超高性价比",
      "自身友军通吃"
    ],
    "aliases": [
      "急救用具"
    ],
    "pinyin": "jjyj first aid kit",
    "tips": "白银阶里数值极扎实的续航牌，不仅软辅必拿，带花晓之剑或高护盾技能的英雄拿了也能白嫖相当于一件半禁忌雕像的属性。",
    "bestRoles": [
      "support",
      "mage"
    ],
    "bestChampionIds": [
      "milio",
      "karma",
      "sona",
      "renata",
      "senna"
    ],
    "synergyAugmentIds": [
      "overloaded",
      "aram_multishot",
      "shrink_engine",
      "aram_stats"
    ],
    "buildPatch": {
      "addItemIds": [
        "6617",
        "6621",
        "124011"
      ],
      "note": "已选【急救用具】：自带 20% 治疗护盾强度，搭配【月石再生器 / 黎明核心 / 花晓之剑】收益极高",
      "anvilBoosts": [
        {
          "statKey": "heal_shield",
          "reason": "继续堆高治疗护盾强度放大团队续航"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/firstaidkit_small.png"
  },
  {
    "id": "blunt_force",
    "name": "大力",
    "enName": "ARAM_BluntForce",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "总攻击力直接提升 20%",
    "description": "使你的总攻击力直接提升 20%。",
    "baseScore": 82,
    "winRate": 51.88,
    "pickRate": 4.74,
    "games": 172042,
    "tags": [
      "总AD+20%",
      "白银顶级数值",
      "物理大核必拿"
    ],
    "aliases": [
      "大力"
    ],
    "pinyin": "dl blunt force",
    "tips": "白银阶最纯粹的物理数值怪（实装高达 +20% 总攻击力！），锐雯、雷恩加尔、女警、烬、艾希等高 AD 面板英雄越到后期加成越夸张。",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "riven",
      "rengar",
      "ashe",
      "caitlyn",
      "garen"
    ],
    "synergyAugmentIds": [
      "takeem_down_down_down",
      "aram_quickstep",
      "totentanz",
      "rise"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3072"
      ],
      "note": "已选【大力】：总攻击力直接放大 20%，出高攻击力大件（【无尽之刃 / 饮血剑 / 霸王血铠】）面板收益最高",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "所有攻击力锻体均享受 +20% 总攻击力乘区放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/bluntforce_small.png"
  },
  {
    "id": "esc_apade",
    "name": "魔法转物理",
    "enName": "ARAM_escAPADe",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "将所有法术强度转化为额外攻击力，并使总攻击力再提升 15%",
    "description": "将你的所有法术强度按每 1.66 法强转 1 额外攻击力的比例转化为额外攻击力，并使你的总攻击力提升 15%。",
    "baseScore": 81,
    "winRate": 51.53,
    "pickRate": 1.52,
    "games": 55134,
    "tags": [
      "法强全转AD",
      "总攻击力+15%",
      "混伤转纯物理核爆"
    ],
    "aliases": [
      "魔法转物理",
      "法转物"
    ],
    "pinyin": "mfzwl fzw mofazhuanwuli escapade",
    "tips": "本身物理收益高、甚至哪怕不出法强装只吃 +15% 总攻击力都极赚；搭配【物法皆修】或【鬼索的狂暴之刃 / 斯塔缇克电刃】更是一点法强都不浪费全变高额 AD！",
    "bestRoles": [
      "marksman",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "sivir",
      "rengar",
      "aphelios",
      "shyvana",
      "jarvaniv"
    ],
    "synergyAugmentIds": [
      "its_go_time",
      "upgrade_sword_of_blossom",
      "swift_and_safe",
      "aram_quest_urfs_champion"
    ],
    "buildPatch": {
      "addItemIds": [
        "3031",
        "3124",
        "3087"
      ],
      "note": "已选【魔法转物理】：所有法强全转攻击力且总 AD +15%，高 AD 大件或带双修面板的【羊刀 / 电刀】都能吃满全额物理加成",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "总攻击力 +15% 乘区大幅放大物理面板"
        },
        {
          "statKey": "attack_speed",
          "reason": "配合物法皆修或双修特效装快速转化高额攻击力"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/escapade_small.png"
  },
  {
    "id": "mindto_matter",
    "name": "由心及物",
    "enName": "ARAM_MindtoMatter",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "使你的最大生命值提升，数额相当于你 50% 的最大法力值",
    "description": "使你的最大生命值提升，提升数额等同于你最大法力值的 50%（例如 3000 法力值直接白送 1500 最大生命值）。",
    "baseScore": 81,
    "winRate": 51.31,
    "pickRate": 1.37,
    "games": 49892,
    "tags": [
      "50%蓝量转生命",
      "白银神级坦度",
      "瑞兹卡萨丁必拿"
    ],
    "aliases": [
      "由心及物"
    ],
    "pinyin": "yxjw youxinjiwu mindto matter",
    "tips": "瑞兹、卡萨丁、法师与冰心前排的白银阶神牌，一把女神泪成装加时光/冰心就能白嫖一两千血量，脆皮法师再也不怕被刺客一套秒。",
    "bestRoles": [
      "assassin",
      "mage",
      "marksman"
    ],
    "bestChampionIds": [
      "ryze",
      "kassadin",
      "hecarim",
      "annie",
      "sylas"
    ],
    "synergyAugmentIds": [
      "dont_change_the_channel",
      "aram_backto_basics",
      "aram_sustaining_strike",
      "aram_stats"
    ],
    "buildPatch": {
      "addItemIds": [
        "3003",
        "3004",
        "6657",
        "3119",
        "3110"
      ],
      "note": "已选【由心及物】：每 2 点法力值额外白送 1 点生命值，按自身定位优先补【大天使 / 魔宗 / 时光之杖 / 凛冬之临 / 冰霜之心】高蓝量装",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "高法力转化出上千额外血量后补双抗性价比极高"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/mindtomatter_small.png"
  },
  {
    "id": "fruitify",
    "name": "水果化",
    "enName": "Fruitify",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "参与击杀敌方英雄时在原地爆出 3~6 颗蜜糖果实，踩中回复 6% 血蓝",
    "description": "参与击杀敌方英雄时在其阵亡处掉落 3~6 颗（随等级提升）持续 10 秒的蜜糖果实；己方英雄踩中每颗可回复 6% 最大生命值与 6% 最大法力值（或能量/怒气）。",
    "baseScore": 81,
    "winRate": 51.29,
    "pickRate": 0.63,
    "games": 23008,
    "tags": [
      "击杀爆回血果",
      "全队续航回蓝",
      "顺风滚雪球"
    ],
    "aliases": [
      "水果化"
    ],
    "pinyin": "sgh fruitify",
    "tips": "大乱斗没有泉水且血包刷新慢，打赢一波团满地都是果子，全队吃一圈直接满血满蓝继续推塔，压制力极强。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "lulu",
      "ornn",
      "sejuani",
      "diana",
      "lissandra"
    ],
    "synergyAugmentIds": [
      "golden_snowball",
      "overloaded",
      "chain_reaction",
      "aram_ultimate_unstoppable"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/fruitseason_small.png"
  },
  {
    "id": "erosion",
    "name": "侵蚀",
    "enName": "ARAM_Erosion",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "每次伤害削减目标 1.5% 护甲与魔抗，至多叠 20 层共削减 30% 双抗",
    "description": "每次对敌人造成伤害都会削减其 1.5% 护甲与魔法抗性（持续 4 秒），至多叠加 20 层，合计削减目标 30% 护甲与魔法抗性。",
    "baseScore": 80,
    "winRate": 51.11,
    "pickRate": 2.22,
    "games": 80542,
    "tags": [
      "团队削30%双抗",
      "白银打肉神牌",
      "持续伤害秒满层"
    ],
    "aliases": [
      "侵蚀",
      "减双抗",
      "破甲"
    ],
    "pinyin": "qs qinshi",
    "tips": "稻草人、火男、玛尔扎哈、龙王、乌迪尔等高频多段/持续伤害英雄 2 秒就能把对面全队双抗削掉 30%，己方 AD 和 AP 队友一起吃满破防红利！",
    "bestRoles": [
      "mage",
      "support",
      "tank"
    ],
    "bestChampionIds": [
      "fiddlesticks",
      "brand",
      "udyr",
      "malzahar",
      "aurelionsol"
    ],
    "synergyAugmentIds": [
      "surge_field",
      "overextender",
      "aram_stackosaurus_rex",
      "warding_weapon"
    ],
    "buildPatch": {
      "addItemIds": [
        "6653",
        "2503"
      ],
      "note": "已选【侵蚀】：持续跳伤可迅速叠满 20 层（30% 双抗击碎），法系搭配【兰德里的折磨 / 黯炎火炬】让敌方前排双抗形同虚设",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "30% 百分比减抗再叠自身穿透打肉接近真伤"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/erosion_small.png"
  },
  {
    "id": "deft",
    "name": "灵巧",
    "enName": "ARAM_Deft",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "直接获得 60% 额外攻击速度",
    "description": "直接获得 60% 额外攻击速度（相当于两双狂战士胫甲的攻速总和）。",
    "baseScore": 80,
    "winRate": 51.06,
    "pickRate": 2.55,
    "games": 92749,
    "tags": [
      "+60%攻速",
      "白银顶级数值",
      "解放攻速格子"
    ],
    "aliases": [
      "灵巧"
    ],
    "pinyin": "lq deft",
    "tips": "白银阶直接给价值 1500 金的 60% 攻速，艾希、克烈、尼菈、老鼠等射手/战士前期走 A 手感瞬间拉满，甚至可以把鞋子或攻速位腾给高攻/破甲装。",
    "bestRoles": [
      "marksman",
      "support",
      "assassin"
    ],
    "bestChampionIds": [
      "ashe",
      "kled",
      "nilah",
      "kennen",
      "twitch"
    ],
    "synergyAugmentIds": [
      "upgrade_sword_of_blossom",
      "squishy_slappy_grab",
      "hand_of_baron",
      "giftofthe_drowned"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3031",
        "6672"
      ],
      "note": "已选【灵巧】：自带 60% 巨额攻速，首件直接做高攻击或特效核心件即可打出极高秒伤",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "高额免费攻速完美放大每点攻击力面板收益"
        },
        {
          "statKey": "crit",
          "reason": "高攻速配高暴击团战输出拉满"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/deft_small.png"
  },
  {
    "id": "swift_and_safe",
    "name": "快中求稳",
    "enName": "SwiftAndSafe",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "冲刺或闪烁后立即获得持续 2 秒的护盾（5 秒冷却）",
    "description": "使用冲刺或闪烁类技能后，立即获得持续 2 秒、吸收 65~290（+65%总攻击力/+26%法强）伤害的护盾（5 秒冷却）。",
    "baseScore": 80,
    "winRate": 51.04,
    "pickRate": 1.16,
    "games": 42120,
    "tags": [
      "位移刷高AD盾",
      "5秒短CD",
      "突进换血无伤"
    ],
    "aliases": [
      "快中求稳"
    ],
    "pinyin": "kzqw swift and safe",
    "tips": "护盾高达 65% 总攻击力加成且仅 5 秒冷却！安蓓萨、纳亚菲利、卡莉丝塔、塞拉斯、锐雯每次位移上去换血都自带几百点白盾。",
    "bestRoles": [
      "assassin",
      "fighter",
      "mage"
    ],
    "bestChampionIds": [
      "ambessa",
      "naafiri",
      "kalista",
      "sylas",
      "riven"
    ],
    "synergyAugmentIds": [
      "mighty_shield",
      "its_go_time",
      "aram_stats",
      "typhoon"
    ],
    "buildPatch": {
      "addItemIds": [
        "6692",
        "3161"
      ],
      "note": "已选【快中求稳】：每 5 秒位移即可刷出高 AD/AP 加成护盾，短位移战士刺客频繁进出无伤换血",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "护盾享有高达 65% 总攻击力加成"
        },
        {
          "statKey": "haste",
          "reason": "保证每 5 秒都有位移技能准时刷盾"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/swiftandsafe_small.png"
  },
  {
    "id": "lich_brain",
    "name": "巫妖大脑",
    "enName": "LichBrain",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "获得 30（+4% 额外生命值）法术强度",
    "description": "获得 30 基础法术强度，并额外获得相当于你 4% 额外生命值的法术强度（例如 3000 额外生命值提供 150 法强）。",
    "baseScore": 79,
    "winRate": 50.43,
    "pickRate": 2.25,
    "games": 81671,
    "tags": [
      "额外生命转法强",
      "法坦双收益",
      "白银高性价比"
    ],
    "aliases": [
      "巫妖大脑"
    ],
    "pinyin": "wydn lich brain",
    "tips": "塔姆、弗拉基米尔（被动法强与血量双向奔赴！）、沃利贝尔、瑞兹（配由心及物）、努努与心之钢法坦拿到白嫖上百点法强。",
    "bestRoles": [
      "tank",
      "fighter",
      "support"
    ],
    "bestChampionIds": [
      "tahmkench",
      "vladimir",
      "volibear",
      "ryze",
      "nunu"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "overextender",
      "aram_quest_steel_your_heart",
      "mindto_matter"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "4633",
        "6657"
      ],
      "note": "已选【巫妖大脑】：额外生命值按 4% 转法强，搭配【裂隙制造者】（同样 2% 额外生命转法强）或【时光之杖 / 心之钢】肉度输出兼得",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "每 100 生命值同步转化为额外法术强度"
        },
        {
          "statKey": "ap",
          "reason": "叠加法强提升技能与法坦换血伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/lichbrain_small.png"
  },
  {
    "id": "dont_change_the_channel",
    "name": "别停止引导",
    "enName": "DontChangeTheChannel",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "引导技能期间每秒生成一层受攻击力、法强与额外生命加成的护盾",
    "description": "当你引导技能时，每引导 1 秒都会获得一层吸收 50~200（+50%总AD/+25%AP/+10%额外生命）伤害的护盾（停止引导后快速衰减）。",
    "baseScore": 79,
    "winRate": 50.25,
    "pickRate": 0.41,
    "games": 14871,
    "tags": [
      "引导每秒刷盾",
      "龙王稻草人蔚专属",
      "站桩引导防断"
    ],
    "aliases": [
      "别停止引导"
    ],
    "pinyin": "btzyd dont change the channel",
    "tips": "铸星龙王（按住 Q 喷火全程每秒刷几百厚盾！）、费德提克（跳大吸人）、蔚、潘森、卡特琳娜、努努等带引导技能英雄专属宝藏白银牌；无引导技能英雄勿拿。",
    "bestRoles": [
      "mage"
    ],
    "bestChampionIds": [
      "aurelionsol",
      "vi",
      "fiddlesticks",
      "pantheon",
      "ksante"
    ],
    "synergyAugmentIds": [
      "mindto_matter",
      "aram_stackosaurus_rex",
      "infernal_conduit",
      "aram_from_beginning_to_end"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/dontchangethechannel_small.png"
  },
  {
    "id": "forged_by_the_master",
    "name": "大师铸就",
    "enName": "ForgedByTheMaster",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "使你的所有装备特效与强化符文造成的伤害直接提升 45%",
    "description": "使你的所有装备效果和强化符文效果所造成的伤害直接提升 45%！",
    "baseScore": 78,
    "winRate": 50.01,
    "pickRate": 3.17,
    "games": 115295,
    "tags": [
      "装备与海克斯伤+45%",
      "白银隐藏神牌",
      "日炎面具心之钢核爆"
    ],
    "aliases": [
      "大师铸就"
    ],
    "pinyin": "dszj forged by the master",
    "tips": "白银阶最离谱的特效放大器（实装高达 +45%！）：心之钢一锤、日炎/高压锅灼烧、兰德里/黑火炬、卢登/电刀/破败/海妖、炼狱导管/小蜜蜂/魔法飞弹伤害全涨 45%！",
    "bestRoles": [
      "tank",
      "mage",
      "fighter"
    ],
    "bestChampionIds": [
      "shen",
      "zac",
      "leona",
      "rammus",
      "ornn"
    ],
    "synergyAugmentIds": [
      "third_times_the_harm",
      "aram_earthwake",
      "pin_cushion",
      "aram_stackosaurus_rex"
    ],
    "buildPatch": {
      "addItemIds": [
        "3084",
        "6653",
        "2503",
        "3068",
        "3153"
      ],
      "note": "已选【大师铸就】：装备被动伤害直接提升 45%！按英雄定位优先选择自带高装备伤害的【心之钢 / 日炎 / 兰德里 / 黑火炬 / 破败 / 海妖】",
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "双穿进一步放大 +45% 后的高额装备与符文特效伤害"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/forgedbythemaster_small.png"
  },
  {
    "id": "no_mana_no_problem",
    "name": "没法力，没问题",
    "enName": "NoManaNoProblem",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "装备提供的法力值按 10:1 全额转化为法术强度，且总法术强度再提升 15%",
    "description": "将你从装备获得的所有法力值按每 10 点装备法力转 1 法术强度的比例转化为法术强度，并使你的总法术强度额外提升 15%（注意装备蓝量被转化后基础蓝池不再增加）。",
    "baseScore": 78,
    "winRate": 49.78,
    "pickRate": 2.22,
    "games": 80482,
    "tags": [
      "装备蓝量转AP",
      "总法强+15%",
      "白银小大帽"
    ],
    "aliases": [
      "没法力，没问题"
    ],
    "pinyin": "mflmwt no mana no problem",
    "tips": "白银阶居然给 +15% 总法强！蜘蛛、莉莉娅、阿卡丽等不缺蓝法刺光吃 15% 总法强就血赚；出卢登/黑火炬（600蓝=额外白送60法强+15%总AP）单件法强直接破 180！注意重度吃蓝池上限的卡萨丁慎选。",
    "bestRoles": [
      "mage",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "elise",
      "lillia",
      "aurora",
      "twistedfate",
      "akali"
    ],
    "synergyAugmentIds": [
      "aram_stuck_in_here_with_me",
      "kill_secured",
      "aram_divine_domain",
      "chain_reaction"
    ],
    "buildPatch": {
      "addItemIds": [
        "6655",
        "2503",
        "3089"
      ],
      "note": "已选【没法力，没问题】：每 600 装备蓝量直接多转 60 法强且总法强 +15%，出【卢登的回声 / 黯炎火炬 + 灭世者的死亡之帽】单件法强极度夸张",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "所有法强均享受 +15% 总法术强度乘区放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/nomananoproblem_small.png"
  },
  {
    "id": "veil_of_warding",
    "name": "防护面纱",
    "enName": "VeilOfWarding",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "每 30 秒自动生成一层法术护盾格挡下一个敌方技能（受伤不重置读条）",
    "description": "每 30 秒自动生成一层法术护盾，格挡下一个命中你的敌方技能（固定 30 秒冷却，期间受到英雄伤害不会打断护盾刷新计时！）。",
    "baseScore": 77,
    "winRate": 49.37,
    "pickRate": 0.54,
    "games": 19610,
    "tags": [
      "30秒固定刷魔盾",
      "挨打不断读条",
      "刺客射手免控进场"
    ],
    "aliases": [
      "防护面纱"
    ],
    "pinyin": "fhms veil of warding",
    "tips": "比女妖面纱和夜之锋刃更强的是：挨打根本不会重置它的 30 秒刷新读条！男刀、泽丽、剑圣、卢锡安省下一整件夜之锋刃的格子就能顶盾无脑切入。",
    "bestRoles": [
      "assassin",
      "marksman"
    ],
    "bestChampionIds": [
      "talon",
      "zeri",
      "lucian",
      "akshan",
      "masteryi"
    ],
    "synergyAugmentIds": [
      "goldrend",
      "aram_lightem_up",
      "aram_outlaws_grit",
      "dual_wield"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/poltergeist_small.png"
  },
  {
    "id": "lonely_warrior",
    "name": "孤勇者",
    "enName": "LonelyWarrior",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "600 码内每有 1 名敌方英雄，获得 15% 攻击速度、10 护甲与 10 魔抗",
    "description": "周围 600 码内每存在 1 名敌方英雄，你就会获得 15% 额外攻击速度、10 额外护甲与 10 额外魔法抗性（冲进五人堆即 +75% 攻速与 +50 双抗！）。",
    "baseScore": 76,
    "winRate": 49.28,
    "pickRate": 1.3,
    "games": 47359,
    "tags": [
      "1v5满层+75%攻速50双抗",
      "白银冲阵神牌",
      "人越多越能打"
    ],
    "aliases": [
      "孤勇者"
    ],
    "pinyin": "gyz lonely warrior",
    "tips": "凯隐、黛安娜、洛、内瑟斯、贝蕾亚、贾克斯冲进敌方人堆的瞬间白嫖高达 60%~75% 攻速和 40~50 双抗，越是混战中心面板越夸张。",
    "bestRoles": [
      "tank",
      "fighter"
    ],
    "bestChampionIds": [
      "kayn",
      "diana",
      "rakan",
      "nasus",
      "briar"
    ],
    "synergyAugmentIds": [
      "overextender",
      "aram_endless_hunt",
      "chain_reaction",
      "mighty_shield"
    ],
    "buildPatch": {
      "addItemIds": [
        "2502",
        "6333",
        "6665"
      ],
      "note": "已选【孤勇者】：冲入人群至多白嫖 75% 攻速与 50 双抗，配【无终恨意 / 千变者贾修 / 死亡之舞】在五人堆里又肉攻速又快",
      "anvilBoosts": [
        {
          "statKey": "health",
          "reason": "高双抗加成下补足生命值撑起团战站场空间"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/adamant_small.png"
  },
  {
    "id": "mystic_guard",
    "name": "秘术卫士",
    "enName": "MysticGuard",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "立即获得 20 魔法抗性，并使你的所有额外魔法抗性提升 25%",
    "description": "立即获得 20 额外魔法抗性，并使你的总额外魔法抗性提升 25%。",
    "baseScore": 76,
    "winRate": 49.2,
    "pickRate": 1.44,
    "games": 52251,
    "tags": [
      "+20魔抗",
      "额外魔抗再+25%",
      "多AP阵容克星"
    ],
    "aliases": [
      "秘术卫士"
    ],
    "pinyin": "msws mystic guard",
    "tips": "看到对面三四个法师/法刺时拿这张白银牌，出一件败魔或自然之力直接突破 200+ 魔抗，对面法师打你完全不掉血。",
    "bestRoles": [
      "tank",
      "fighter"
    ],
    "bestChampionIds": [
      "sylas",
      "wukong",
      "kayn",
      "reksai",
      "lissandra"
    ],
    "synergyAugmentIds": [
      "recoil",
      "upgrade_ravenous",
      "shrink_engine",
      "aram_dashing"
    ],
    "buildPatch": {
      "addItemIds": [
        "2504",
        "4401",
        "3065"
      ],
      "note": "已选【秘术卫士】：所有额外魔抗放大 25%，面对敌方法核出【败魔 / 自然之力 / 振奋盔甲】魔抗收益巨幅放大",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "魔抗锻体同步享受 +25% 额外魔抗加成"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/mysticguard_small.png"
  },
  {
    "id": "adapt",
    "name": "物理转魔法",
    "enName": "ARAM_ADAPt",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "将所有额外攻击力按 1:1.67 转化为法术强度，并使总法术强度再提升 15%",
    "description": "将你的所有额外攻击力按每 0.6 额外攻击力转 1 法术强度（即 1 额外 AD = 1.67 AP）的比例转化为法术强度，并使总法术强度额外提升 15%！",
    "baseScore": 76,
    "winRate": 49.08,
    "pickRate": 3.24,
    "games": 117707,
    "tags": [
      "1点AD转1.67法强",
      "总法强+15%",
      "魔切青龙千法黑科技"
    ],
    "aliases": [
      "物理转魔法"
    ],
    "pinyin": "wlzmf adapt",
    "tips": "白银阶逆天神牌：就算一件 AD 装不出，光吃 +15% 总法强就已经是半顶大帽；若反出【魔宗(魔切) + 朔极之矛 + 大帽】，高额廉价 AD 按 1.67 倍转 AP 再乘大帽，法强轻松破千还能白吃魔切与青龙刀 12% 技能增伤！",
    "bestRoles": [
      "mage",
      "assassin",
      "fighter"
    ],
    "bestChampionIds": [
      "xinzhao",
      "azir",
      "gwen",
      "tahmkench",
      "bard"
    ],
    "synergyAugmentIds": [
      "flow_of_spirit",
      "prom_queen",
      "endless_decimation",
      "swift_and_safe"
    ],
    "buildPatch": {
      "addItemIds": [
        "3089",
        "3004",
        "3161"
      ],
      "note": "已选【物理转魔法】：每 1 点额外 AD 转 1.67 法强且总法强+15%！既可纯法出【大帽】吃 15% 法强放大，也可走【魔宗 + 朔极之矛 + 大帽】黑科技破千法强",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "享受 +15% 总法强与大帽双重百分比乘区"
        },
        {
          "statKey": "ad",
          "reason": "每点额外攻击力锻体都会按 1.67 倍转化为更高法强并再乘 1.15！"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/adapt_small.png"
  },
  {
    "id": "twinfire",
    "name": "双生火焰",
    "enName": "Twinfire",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "获得 25% 暴击率；技能伤敌额外发射 1~4 枚魔法飞弹（随暴击率增加数量）",
    "description": "获得 25% 暴击几率；伤害型技能命中敌方英雄时额外发射 1（每 33.3% 暴击率 +1 枚，满爆共 4 枚）飞弹造成双攻加成的魔法伤害（5 秒冷却）。",
    "baseScore": 76,
    "winRate": 49.06,
    "pickRate": 3.86,
    "games": 140252,
    "tags": [
      "+25%暴击率",
      "技能追射多枚飞弹",
      "珠光法爆最佳副牌"
    ],
    "aliases": [
      "双生火焰"
    ],
    "pinyin": "sshy twinfire",
    "tips": "沙皇、安妮、兰博及带【珠光护手 / 珠光手镯 / 毁坏仪式】的暴击法师拿到极赚：白银阶直接补齐 25% 暴击率缺口还能每 5 秒多打一串追踪飞弹。",
    "bestRoles": [
      "mage",
      "marksman",
      "support"
    ],
    "bestChampionIds": [
      "azir",
      "xinzhao",
      "annie",
      "rumble",
      "wukong"
    ],
    "synergyAugmentIds": [
      "overkill",
      "upgrade_death_dance",
      "fruitify",
      "prom_queen"
    ],
    "buildPatch": {
      "addItemIds": [
        "4645",
        "123430",
        "3031"
      ],
      "note": "已选【双生火焰】：自带 25% 暴击率且暴击越高飞弹越多，与【珠光护手 / 毁坏仪式】暴击法核或双修暴击体系高度契合",
      "anvilBoosts": [
        {
          "statKey": "crit",
          "reason": "每凑够 33.3% 暴击率都能让技能多射出一枚追踪飞弹"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/twinfire_small.png"
  },
  {
    "id": "fortified",
    "name": "坚不可破",
    "enName": "Fortified",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "立即获得 20 护甲，并使你的所有额外护甲提升 25%",
    "description": "立即获得 20 额外护甲，并使你的总额外护甲提升 25%。",
    "baseScore": 75,
    "winRate": 48.76,
    "pickRate": 1.6,
    "games": 58231,
    "tags": [
      "+20护甲",
      "额外护甲再+25%",
      "纯菜刀队爹妈牌"
    ],
    "aliases": [
      "坚不可破"
    ],
    "pinyin": "jbkp fortified",
    "tips": "对面三个以上物理射手/刺客/战士时必拿的白银铁板牌，石头人、波比、龙龟、狼人堆两件护甲装直接突破三四百护甲，联动【装甲冲击】伤害还能再翻一截。",
    "bestRoles": [
      "tank",
      "support",
      "fighter"
    ],
    "bestChampionIds": [
      "warwick",
      "renekton",
      "malphite",
      "rakan",
      "poppy"
    ],
    "synergyAugmentIds": [
      "critical_rhythm",
      "you_spin_me_right_round",
      "fish_bait",
      "kill_secured"
    ],
    "buildPatch": {
      "addItemIds": [
        "3075",
        "3143",
        "2502",
        "3110"
      ],
      "note": "已选【坚不可破】：所有额外护甲放大 25%，对抗物理阵容出【荆棘之甲 / 兰顿之兆 / 无终恨意 / 冰霜之心】护甲面板爆炸",
      "anvilBoosts": [
        {
          "statKey": "resist",
          "reason": "护甲锻体同步享受 +25% 额外护甲放大"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/fortified_small.png"
  },
  {
    "id": "typhoon",
    "name": "台风",
    "enName": "ARAM_Typhoon",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "每次普攻额外向附近另一名敌人发射 30% AD 飞弹并完整施加攻击特效",
    "description": "你的每次普通攻击都会自动向附近另一名敌人（优先锁定英雄）发射一枚造成 30% 攻击力物理伤害并完整施加攻击特效的飞弹（近战远程通用！）。",
    "baseScore": 75,
    "winRate": 48.74,
    "pickRate": 1.74,
    "games": 63323,
    "tags": [
      "白银迷你飓风",
      "近战也能分裂特效",
      "100%触发攻击特效"
    ],
    "aliases": [
      "台风",
      "小飓风"
    ],
    "pinyin": "tf taifeng typhoon",
    "tips": "最珍贵的一点：卢安娜的飓风只能远程买，但【台风】连近战（剑圣、贝蕾亚、卑尔维斯、贾克斯、狼人）都能用！远程射手更是能出飓风叠加「台风+飓风」双分裂箭雨！",
    "bestRoles": [
      "fighter",
      "tank",
      "support"
    ],
    "bestChampionIds": [
      "masteryi",
      "briar",
      "belveth",
      "urgot",
      "jax"
    ],
    "synergyAugmentIds": [
      "aram_dawnbringers_resolve",
      "aram_circleof_death",
      "swift_and_safe",
      "aram_ultimate_unstoppable"
    ],
    "buildPatch": {
      "addItemIds": [
        "3153",
        "3124",
        "3085"
      ],
      "note": "已选【台风】：副目标飞弹完整触发 100% 攻击特效，必配【破败王者之刃 / 鬼索的狂暴之刃】（远程叠【卢安娜的飓风】双分裂清场极快）",
      "anvilBoosts": [
        {
          "statKey": "attack_speed",
          "reason": "每次普攻双目标触发特效，攻速收益直接翻倍"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/typhoon_small.png"
  },
  {
    "id": "its_go_time",
    "name": "前进时间到",
    "enName": "ItsGoTime",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "开启你的指定持续型技能期间，额外获得 25%~45% 移动速度",
    "description": "升级你的一个持续型状态技能：在该技能持续生效期间，额外为你提供 25%~45%（随等级提升）移动速度。",
    "baseScore": 75,
    "winRate": 48.73,
    "pickRate": 0.62,
    "games": 22415,
    "tags": [
      "开技能飙车+25%~45%移速",
      "拉扯追击兼备",
      "白银机动牌"
    ],
    "aliases": [
      "前进时间到"
    ],
    "pinyin": "qjsjd its go time",
    "tips": "艾希 Q、狼人 W/E、女枪 W、锐雯 R、炼金 Q 等持续状态技能一开就白拿最高 45% 移速，追杀和躲非指向技能非常丝滑。",
    "bestRoles": [
      "support"
    ],
    "bestChampionIds": [
      "ashe",
      "warwick",
      "malphite",
      "missfortune",
      "riven"
    ],
    "synergyAugmentIds": [
      "aram_witchful_thinking",
      "aram_circleof_death",
      "aram_upgrade_sheen",
      "nature_is_healing"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_silver.png"
  },
  {
    "id": "kill_secured",
    "name": "杀意翻涌",
    "enName": "KillSecured",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "朝着生命值低于 40% 的敌方英雄移动时，获得 60% 额外移动速度",
    "description": "获得沃里克血猎体验：面朝生命值低于 40% 的敌方英雄移动时，获得 60% 额外移动速度。",
    "baseScore": 74,
    "winRate": 48.31,
    "pickRate": 0.81,
    "games": 29470,
    "tags": [
      "残血追猎+60%移速",
      "单线总有残血加速",
      "近战收割开团"
    ],
    "aliases": [
      "杀意翻涌"
    ],
    "pinyin": "syfy kill secured",
    "tips": "大乱斗一条桥上几乎时刻都有低于 40% 血不回家的残血敌人，泰坦、贾克斯、巨魔、蛮王、酒桶等于全程免费白嫖 +60% 疯狗冲锋移速，对面残血根本不敢露头！",
    "bestRoles": [
      "tank",
      "fighter",
      "assassin"
    ],
    "bestChampionIds": [
      "nautilus",
      "jax",
      "trundle",
      "tryndamere",
      "gragas"
    ],
    "synergyAugmentIds": [
      "aram_outlaws_grit",
      "aram_lightem_up",
      "mosh_monster",
      "aram_juiced"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/killsecure_small.png"
  },
  {
    "id": "hextech_soul",
    "name": "海克斯科技龙魂",
    "enName": "HextechSoul",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "获得【海克斯科技龙魂】，普攻或技能周期性触发连锁闪电造成伤害与群体减速",
    "description": "获得【海克斯科技龙魂】（若已拥有则获另一条随机龙魂）：周期性使你的下一次普攻或伤害技能触发连锁闪电，弹射多名敌人造成额外伤害与减速。",
    "baseScore": 74,
    "winRate": 48.24,
    "pickRate": 1.7,
    "games": 61609,
    "tags": [
      "周期性连锁闪电减速",
      "五人抱团弹满全队",
      "白银消耗留人"
    ],
    "aliases": [
      "海克斯科技龙魂"
    ],
    "pinyin": "hkskjlh hextech soul",
    "tips": "窄桥五人站位密集，随便一发远程技能或平 A 就能带出连锁闪电把对面后排一起电减速，方便队友衔接非指向控制。",
    "bestRoles": [
      "mage",
      "support",
      "marksman"
    ],
    "bestChampionIds": [
      "aurelionsol",
      "nidalee",
      "lux",
      "seraphine",
      "heimerdinger"
    ],
    "synergyAugmentIds": [
      "aram_quickstep",
      "aram_dont_blink",
      "echo_cast",
      "missile_split"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/infernalsoul_small.png"
  },
  {
    "id": "mighty_shield",
    "name": "强力护盾",
    "enName": "MightyShield",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "每当你获得任何护盾时，立即获得持续 3 秒的 40~100 适应之力（5秒冷却）",
    "description": "每当你获得护盾（含自身技能盾、队友给的盾、星蚀/血手/大天使/快中求稳盾）时，立即获得持续 3 秒的 40~100（随等级提升）适应之力（5 秒冷却）。",
    "baseScore": 73,
    "winRate": 47.89,
    "pickRate": 0.26,
    "games": 9363,
    "tags": [
      "得盾即+40~100双攻",
      "白银超高面板",
      "皎月拉克丝铁男永恩"
    ],
    "aliases": [
      "强力护盾"
    ],
    "pinyin": "qlhd mighty shield",
    "tips": "白银阶给高达 40~100 适应之力（满级等于白送 100 法强或 60 攻击力）！黛安娜 W、拉克丝 W、铁男 W、兰博 W、永恩 W、锐雯 E 每次开盾打一套直接多一整件大装的输出面板！",
    "bestRoles": [
      "fighter",
      "support",
      "tank"
    ],
    "bestChampionIds": [
      "diana",
      "lux",
      "mordekaiser",
      "rumble",
      "yone"
    ],
    "synergyAugmentIds": [
      "swift_and_safe",
      "pin_cushion",
      "aram_slap_around",
      "aram_marksmage"
    ],
    "buildPatch": {
      "addItemIds": [
        "6692",
        "3003"
      ],
      "note": "已选【强力护盾】：任何护盾均可触发最高 100 适应之力，自带短CD盾或出【星蚀 / 炽天使】每次刷盾对拼爆发暴涨",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "卡准 5 秒冷却持续开盾常驻高额双攻加成"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/mightyshield_small.png"
  },
  {
    "id": "giftofthe_drowned",
    "name": "溺水之赠礼",
    "enName": "GiftoftheDrowned",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "立即获得10~25穿甲，并将所有额外生命值按每100血转5穿甲的比例全额转化为穿甲！",
    "description": "立即获得 10~25（随等级提升）固定穿甲，并将你的所有额外生命值按每 100 额外生命值转 5 穿甲的比例全部转化为穿甲（注意转化后不再保留额外生命值，纯肉坦克切勿误选！）。",
    "baseScore": 73,
    "winRate": 47.7,
    "pickRate": 0.81,
    "games": 29543,
    "tags": [
      "基础送10~25穿甲",
      "每100额外血转5穿甲",
      "脆皮射手刺客白银神牌"
    ],
    "aliases": [
      "溺水之赠礼"
    ],
    "pinyin": "nszzl giftofthe drowned",
    "tips": "千万看清机制：它会把你的额外血量全部抽干变成穿甲！纯坦克选了会瞬间变脆皮暴毙；但物理刺客与穿甲/暴击射手（霞、轮子妈、老鼠、女枪、男刀）原本就不堆血，白银阶直接白拿最高 25 穿甲，买夜之锋刃/黑切还能多转 15~20 穿甲，刀刀真伤！",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "xayah",
      "sivir",
      "twitch",
      "akshan",
      "yunara"
    ],
    "synergyAugmentIds": [
      "goldrend",
      "spell_volley",
      "aram_juiced",
      "cant_touch_this"
    ],
    "buildPatch": {
      "addItemIds": [
        "3814",
        "6676",
        "3142"
      ],
      "note": "已选【溺水之赠礼】：额外生命值会全额转为穿甲（切勿当肉盾冲脸，也无法触发狂徒被动！），走极致物理穿甲爆发秒人路线，【夜之锋刃】既给法术盾又能把250血再多转12.5穿甲",
      "forceItems": true,
      "anvilBoosts": [
        {
          "statKey": "penetration",
          "reason": "叠加巨额固定穿甲打脆皮完全视同真实伤害"
        },
        {
          "statKey": "ad",
          "reason": "超高穿甲底子下每点攻击力都100%灌进敌方血条"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/giftofthedrowned_small.png"
  },
  {
    "id": "dive_bomber",
    "name": "俯冲轰炸",
    "enName": "ARAM_DiveBomber",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "阵亡时原地引爆，对 500 码内所有敌人造成 20% 目标最大生命值的真实伤害",
    "description": "当你阵亡时立即在原地引发剧烈爆炸，对周围 500 码内所有敌人造成相当于其 20% 最大生命值的真实伤害！",
    "baseScore": 73,
    "winRate": 47.67,
    "pickRate": 1.13,
    "games": 40972,
    "tags": [
      "阵亡炸20%最大生命真伤",
      "五人堆里炸一圈全残",
      "冲阵换血稳赚"
    ],
    "aliases": [
      "俯冲轰炸",
      "自爆",
      "炸弹人"
    ],
    "pinyin": "fchz fuchonghongzha zibao",
    "tips": "大乱斗终究要阵亡回商店买装备——鳄鱼、剑圣、盖伦、奇亚娜、努努、死歌冲进敌方五人堆里打完一套技能换掉，原地再炸全场 20% 最大生命真实伤害，对面不管多肉都得陪葬！",
    "bestRoles": [
      "tank"
    ],
    "bestChampionIds": [
      "renekton",
      "masteryi",
      "garen",
      "qiyana",
      "nunu"
    ],
    "synergyAugmentIds": [
      "aram_double_tap",
      "its_go_time",
      "recoil",
      "its_critical"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/cherry/augments/icons/divebomber_small.png"
  },
  {
    "id": "trusty_weapon",
    "name": "可靠武器",
    "enName": "TrustyWeapon",
    "tier": "silver",
    "category": "damage",
    "shortDesc": "指定技能每次命中敌方英雄叠1层友谊（持续6秒无限叠），每层使该技能伤害+5%",
    "description": "升级你的一个指定技能：每次命中敌方英雄叠加 1 层持续 6 秒的友谊层数（可无限叠加并刷新），每层使该技能造成的伤害提升 5%！",
    "baseScore": 73,
    "winRate": 47.53,
    "pickRate": 0.65,
    "games": 23494,
    "tags": [
      "越打越痛无限叠5%",
      "人马Q伊芙琳Q叠满翻倍",
      "短CD范围技能专精"
    ],
    "aliases": [
      "可靠武器"
    ],
    "pinyin": "kkwq trusty weapon",
    "tips": "注意是按命中的敌方英雄叠层且持续刷新！赫卡里姆（人堆里转一发 Q 扫中 4 人直接 +20%，连转三圈 Q 伤害直接翻倍！）、伊芙琳 Q、死歌 Q、格温 Q 等超短 CD 技能叠起来越打越疼；长冷却技能过 6 秒断层的不适合拿。",
    "bestRoles": [
      "mage",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [
      "hecarim",
      "twistedfate",
      "evelynn",
      "zac",
      "gwen"
    ],
    "synergyAugmentIds": [
      "aram_circleof_death",
      "echo_cast",
      "aram_marksmage",
      "recoil"
    ],
    "buildPatch": {
      "addItemIds": [
        "3158",
        "3161"
      ],
      "note": "已选【可靠武器】：必须确保强化技能冷却低于 6 秒才能不断档无限叠高 5%/层增伤，优先补足技能急速不断连击",
      "anvilBoosts": [
        {
          "statKey": "haste",
          "reason": "压缩技能冷却至 3~4 秒以内确保增伤层数全程不断"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/genericabilityaugmenticon_silver.png"
  },
  {
    "id": "poltergeist",
    "name": "吵闹鬼",
    "enName": "Poltergeist",
    "tier": "silver",
    "category": "survivability",
    "shortDesc": "获召唤师技能【吵闹鬼】：一键同时开启持续 5 秒的屏障（110~440护盾）与幽灵疾步（+30%移速）",
    "description": "将一个召唤师技能替换为【吵闹鬼】：施放时同时获得持续 5 秒的【屏障】（吸收 110~440 伤害护盾）与【幽灵疾步】（无视碰撞与 30% 移动速度加成）。",
    "baseScore": 72,
    "winRate": 47.22,
    "pickRate": 0.22,
    "games": 8020,
    "tags": [
      "屏障+疾跑二合一",
      "5秒护盾加30%飙车",
      "无位移射手C位保命"
    ],
    "aliases": [
      "吵闹鬼"
    ],
    "pinyin": "cng poltergeist",
    "tips": "女枪、薇恩、女警、吸血鬼、大嘴等需要疾跑拉扯又怕刺客爆发的 C 位白银实用牌，按一个键同时开盾加无视兵线碰撞疾跑风筝。",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "missfortune",
      "akshan",
      "vayne",
      "caitlyn",
      "vladimir"
    ],
    "synergyAugmentIds": [
      "aram_pandoras_box",
      "aram_threadthe_needle",
      "aram_vulnerability",
      "aram_specialized_recursion"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/poltergeist_small.png"
  },
  {
    "id": "ultimate_recursion",
    "name": "终极循环往复",
    "enName": "UltimateRecursion",
    "tier": "silver",
    "category": "haste",
    "shortDesc": "直接获得 50 终极技能急速",
    "description": "直接获得 50 终极技能急速（终极技能冷却直接缩短三分之一）。",
    "baseScore": 71,
    "winRate": 46.72,
    "pickRate": 3.8,
    "games": 138080,
    "tags": [
      "+50大招急速",
      "白银大招流核心",
      "石头人死歌冰女阿木木"
    ],
    "aliases": [
      "终极循环往复"
    ],
    "pinyin": "zjxhwf ultimate recursion",
    "tips": "白银阶给足足 50 大招急速（远超公理圆弧和残疫自带的大招急速数值），石头人、阿木木、死歌、费德提克、凯南、女枪等一波团战看一个大招的英雄性价比极高。",
    "bestRoles": [
      "mage",
      "support",
      "tank"
    ],
    "bestChampionIds": [
      "riven",
      "kaisa",
      "udyr",
      "twitch",
      "naafiri"
    ],
    "synergyAugmentIds": [
      "warding_weapon",
      "upgrade_sword_of_blossom",
      "chain_reaction",
      "mosh_monster"
    ],
    "buildPatch": {
      "addItemIds": [
        "3118",
        "6696"
      ],
      "note": "已选【终极循环往复】：自带 50 大招急速，若再叠【残疫 / 公理圆弧】大招几十秒一发，每波复活上线都有大招先手",
      "anvilBoosts": [
        {
          "statKey": "ap",
          "reason": "高频大招轰炸补高法强与穿透"
        },
        {
          "statKey": "ad",
          "reason": "物理大招英雄补攻击与穿甲"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/zealot_large.png"
  },
  {
    "id": "hands_off_the_talent",
    "name": "远射天资",
    "enName": "HandsOffTheTalent",
    "tier": "silver",
    "category": "onhit",
    "shortDesc": "在超过你 75% 攻击距离的远端打出的普攻，额外附带 22% 额外AD（+20%AP）物理伤害",
    "description": "当你与目标的距离超过自身总攻击距离的 75% 时，你的普通攻击会额外附带相当于 22% 额外攻击力（+20%法强）的物理伤害。",
    "baseScore": 70,
    "winRate": 46.54,
    "pickRate": 0.68,
    "games": 24831,
    "tags": [
      "卡最远射程平A+22%额外AD",
      "长手射手对点压制",
      "绝配C44镜片与火炮"
    ],
    "aliases": [
      "远射天资"
    ],
    "pinyin": "ystz hands off the talent",
    "tips": "霞、厄斐琉斯（通碧步枪！）、女警、德莱文、金克丝炮形态平时走 A 本来就卡在最远射程边缘（75%~100% 射程区间），几乎每一枪都能白吃 22% 额外 AD 增伤！",
    "bestRoles": [
      "marksman"
    ],
    "bestChampionIds": [
      "xayah",
      "aphelios",
      "yunara",
      "urgot",
      "draven"
    ],
    "synergyAugmentIds": [
      "aram_stackosaurus_rex",
      "mercys_strike",
      "nightstalking",
      "aram_infernal_soul"
    ],
    "buildPatch": {
      "addItemIds": [
        "2523",
        "3094"
      ],
      "note": "已选【远射天资】：卡最远射程边缘平 A 白拿 22% 额外 AD（+20%AP）附伤，与同样距离越远伤害越高的【海克斯镜片 C44 + 疾射火炮】机制完美重合",
      "anvilBoosts": [
        {
          "statKey": "ad",
          "reason": "提升远端普攻的 22% 额外攻击力加成基数"
        }
      ]
    },
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/bonk_large.png"
  },
  {
    "id": "flash2",
    "name": "闪闪现现",
    "enName": "Flash2",
    "tier": "silver",
    "category": "utility",
    "shortDesc": "获得第二个【闪现】召唤师技能（双闪现栏位），并获得 70 召唤师技能急速",
    "description": "将另一个召唤师技能也替换为【闪现】（同时拥有两个独立冷却的闪现按键！），并额外获得 70 召唤师技能急速（闪现冷却缩短超四成）。",
    "baseScore": 66,
    "winRate": 44.37,
    "pickRate": 0.02,
    "games": 773,
    "tags": [
      "双闪现+70召唤师急速",
      "一进一出双闪秀操作",
      "开团脆皮皆可灵活拉扯"
    ],
    "aliases": [
      "闪闪现现"
    ],
    "pinyin": "ssxx flash2",
    "tips": "两个召唤师技能槽全变成 170 秒左右一个的独立闪现，既能闪现开团留第二个闪现撤退，也能让无位移脆皮面对两个刺客轮流切时连交双闪保命。",
    "bestRoles": [
      "mage",
      "fighter",
      "marksman"
    ],
    "bestChampionIds": [],
    "synergyAugmentIds": [
      "flashy"
    ],
    "iconUrl": "https://raw.communitydragon.org/latest/game/assets/assets/ux/kiwi/augments/icons/flash2_small.png"
  }
];
