/**
 * 海克斯大乱斗黑科技置信度评分、官方快照硬核验与三档分流纯逻辑引擎
 *
 * 三档规则：
 * - 一票否决 / < reviewThreshold (默认 55)  -> low (直接淘汰，不写入小程序)
 * - 55 ~ 79 分，或命中风险上限锁封顶 75 分 -> medium (转入维护者审核台 pending_review)
 * - >= approveThreshold (默认 80) 且 0 风险 -> high (直接写入正式流派库 SEED_COMBOS)
 */
import crypto from 'node:crypto';

export const DEFAULT_THRESHOLDS = {
  approveThreshold: 80,
  reviewThreshold: 55,
  riskCapScore: 75,
  similarityMergeThreshold: 0.75,
  similarityVariantThreshold: 0.5,
};

const VALID_STYLE_TAGS = new Set([
  '爆发',
  '无限火力',
  '特效机关枪',
  '不死战神',
  '整活黑科技',
  '刺客秒杀',
]);

const VALID_ENEMY_TAGS = new Set([
  'tanks',
  'fighters',
  'squishy',
  'immobile',
  'healing',
  'assassins',
]);

const VALID_SOURCE_TYPES = new Set([
  'official_data',
  'data_site',
  'youtube',
  'reddit',
  'bilibili',
  'xiaohongshu',
  'nga',
  'user_submit',
  'curator',
]);

const WEB_SOURCE_TYPES = new Set([
  'youtube',
  'reddit',
  'bilibili',
  'xiaohongshu',
  'nga',
  'data_site',
]);

const BOOT_ITEM_IDS = new Set([
  '3020',
  '3006',
  '3008',
  '3158',
  '3047',
  '3111',
  '3009',
  '3117',
  '2422',
]);
const TEAR_ITEM_IDS = new Set(['3042', '3004', '3003', '3040', '3119', '3121', '3070']);
const PURE_AP_SCALING_AUGMENTS = new Set(['eureka', 'phenomenal_evil', 'big_brain']);
const AP_ITEM_HINTS = new Set([
  '6653', '2503', '4645', '3089', '3157', '3116', '3135', '3165', '6655',
  '3115', '3100', '4628', '6657', '3003', '3040', '4629', '4633', '3152', '3137',
  '3102', '8020',
]);
const AD_ITEM_HINTS = new Set([
  '3031', '6672', '3085', '3036', '3033', '3153', '3124', '3042', '3004', '3078',
  '6694', '6676', '3142', '6698', '3161', '3072', '3053', '3748', '3074', '3071',
  '6333', '3026', '3094', '3046', '3087', '3508', '3814', '3156', '6610', '2501',
]);
const TANK_SUPP_ITEM_HINTS = new Set([
  '3084', '2502', '3068', '3075', '3065', '3083', '3504', '6617', '3107', '4401', '3110',
]);

// 常见中文装备俗称 -> Riot Data Dragon 官方中文标准名
export const ITEM_ALIAS_TO_OFFICIAL = {
  大面具: '兰德里的折磨',
  面具: '兰德里的折磨',
  黑火炬: '黯炎火炬',
  大帽: '灭世者的死亡之帽',
  帽子: '灭世者的死亡之帽',
  金身: '中娅沙漏',
  中娅: '中娅沙漏',
  冰杖: '瑞莱的冰晶节杖',
  法穿棒: '虚空之杖',
  鬼书: '莫雷洛秘典',
  卢登: '卢登的配枪',
  无尽: '无尽之刃',
  海妖: '海妖杀手',
  飓风: '卢安娜的飓风',
  大穿甲: '多米尼克领主的致意',
  多米尼克: '多米尼克领主的致意',
  重伤穿甲: '凡性的提醒',
  破败: '破败王者之刃',
  羊刀: '鬼索的狂暴之刃',
  魔切: '魔宗',
  三相: '三相之力',
  赛瑞尔达: '赛瑞尔达的怨恨',
  幽梦: '幽梦之灵',
  穿甲九头蛇: '亵渎九头蛇',
  日炎: '日炎圣盾',
  反甲: '荆棘之甲',
  绿甲: '振奋盔甲',
  振奋: '振奋盔甲',
  血铠: '霸王血铠',
  香炉: '炽热香炉',
  月石: '月石再生器',
  狂徒: '狂徒铠甲',
  法穿鞋: '法师之靴',
  攻速鞋: '狂战士胫甲',
  cd鞋: '明朗之靴',
  明朗鞋: '明朗之靴',
  布甲鞋: '铁板靴',
  水银鞋: '水银之靴',
  魔抗鞋: '水银之靴',
  三速鞋: '轻灵之靴',
  轻灵鞋: '轻灵之靴',
  青龙刀: '朔极之矛',
  朔极: '朔极之矛',
  纳什: '纳什之牙',
  巫妖: '巫妖之祸',
  时光: '时光之杖',
  视界: '视界专注',
  大天使: '大天使之杖',
  炽天使: '大天使之杖',
  炽天使之拥: '大天使之杖',
  星界: '星界驱驰',
  峡谷: '峡谷制造者',
  推推棒: '海克斯科技火箭腰带',
  火箭腰带: '海克斯科技火箭腰带',
  冰心: '冰霜之心',
  兰顿: '兰顿之兆',
  深渊: '深渊面具',
  巨九: '巨型九头蛇',
  贪欲: '贪欲九头蛇',
  挺进: '挺进破坏者',
  血手: '斯特拉克的挑战护手',
  黑切: '黑色切割者',
  死舞: '死亡之舞',
  饮血: '饮血剑',
  饮魔刀: '玛莫提乌斯之噬',
  复活甲: '守护天使',
  火炮: '疾射火炮',
  绿叉: '幻影之舞',
  电刀: '斯塔缇克电刃',
  吸蓝刀: '夺萃之镰',
  夺萃: '夺萃之镰',
  凛冬: '末日寒冬',
  末日寒冬: '凛冬之临',
  败魔: '卡奥斯之拥',
};

// 海克斯常见异名 -> CommunityDragon / 内置标准 ID 或标准名
export const AUGMENT_ALIAS_TO_OFFICIAL = {
  超凡邪恶: 'phenomenal_evil',
  邪恶化身: 'phenomenal_evil',
  全能灵魂: 'phenomenal_evil',
  物理转魔法: 'adapt',
  物转法: 'adapt',
  法转物: '魔法转物理',
  宝石手套: '珠光护手',
  法爆: '珠光护手',
  灵光一闪: '尤里卡',
  别想碰我: '你摸不到',
  华尔兹: '利刃华尔兹',
  导管: '炼狱导管',
  双刀: '双刀流',
  歌利亚: '歌利亚巨人',
  巨杀: '巨人杀手',
  发明家: '尖端发明家',
  杀戮时间: '杀戮时间到了',
  飞弹: '魔法飞弹',
  三闪: 'flashy',
  闪现向前: 'flashy',
  回城: 'cheating_recall',
  双buff: 'buff_buddies',
  霸符兄弟: 'buff_buddies',
  适应之力: 'adapt',
};

// 离线内置大乱斗高频英雄官方字典（含无蓝条标记与伤害属性特征，用于硬冲突检测与新英雄自动建卡）
export const OFFICIAL_CHAMPION_DIRECTORY = [
  { id: 'sion', ddragonKey: 'Sion', name: '亡灵战神', title: '塞恩', aliases: ['老司机', '塞恩'], pinyin: 'se wlzs saien laosiji', roles: ['tank', 'fighter'], manaless: false, pureAdZeroAp: false },
  { id: 'veigar', ddragonKey: 'Veigar', name: '邪恶小法师', title: '维迦', aliases: ['小法', '小法师', '维迦'], pinyin: 'wj xf xexfs weijia xiaofa', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'kogmaw', ddragonKey: 'KogMaw', name: '深渊巨口', title: '克格莫', aliases: ['大嘴', '克格莫'], pinyin: 'kgm dz syjk dazui kegemo', roles: ['marksman', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'amumu', ddragonKey: 'Amumu', name: '殇之木乃伊', title: '阿木木', aliases: ['木木', '阿木木'], pinyin: 'amm mm szmny amumu', roles: ['tank', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'xerath', ddragonKey: 'Xerath', name: '远古巫灵', title: '泽拉斯', aliases: ['法术炮台', '泽拉斯'], pinyin: 'zls ygwl zelasi', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'ziggs', ddragonKey: 'Ziggs', name: '爆破鬼才', title: '吉格斯', aliases: ['炸弹人', '吉格斯'], pinyin: 'jgs zdr bpgc jigesi zhadanren', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'sona', ddragonKey: 'Sona', name: '琴瑟仙女', title: '娑娜', aliases: ['琴女', '娑娜'], pinyin: 'sn qn qsxn suona qinnv', roles: ['support', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'jhin', ddragonKey: 'Jhin', name: '戏命师', title: '烬', aliases: ['瘸子', '烬'], pinyin: 'jin xms ximingshi', roles: ['marksman'], manaless: false, pureAdZeroAp: false },
  { id: 'caitlyn', ddragonKey: 'Caitlyn', name: '皮城女警', title: '凯特琳', aliases: ['女警', '凯特琳'], pinyin: 'ktl nj pcnj kaitelin nvjing', roles: ['marksman'], manaless: false, pureAdZeroAp: false },
  { id: 'sett', ddragonKey: 'Sett', name: '腕豪', title: '瑟提', aliases: ['腕豪', '劲夫', '瑟提'], pinyin: 'st wh jf seti wanhao', roles: ['fighter', 'tank'], manaless: true, pureAdZeroAp: true },
  { id: 'viego', ddragonKey: 'Viego', name: '破败之王', title: '佛耶戈', aliases: ['破败王', '佛耶戈'], pinyin: 'fyg pbzw foyege', roles: ['assassin', 'fighter'], manaless: true, pureAdZeroAp: false },
  { id: 'aatrox', ddragonKey: 'Aatrox', name: '暗裔剑魔', title: '亚托克斯', aliases: ['剑魔', '亚托克斯'], pinyin: 'ytks jm ayjm jianmo yatuokesi', roles: ['fighter'], manaless: true, pureAdZeroAp: true },
  { id: 'drmundo', ddragonKey: 'DrMundo', name: '祖安狂人', title: '蒙多医生', aliases: ['蒙多', '蒙多医生'], pinyin: 'md mdys zakr mengduo', roles: ['tank', 'fighter'], manaless: true, pureAdZeroAp: true },
  { id: 'chogath', ddragonKey: 'Chogath', name: '虚空恐惧', title: '科加斯', aliases: ['大虫子', '虫子', '科加斯'], pinyin: 'kjs dcz xkkj kejiasi dachongzi', roles: ['tank', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'morgana', ddragonKey: 'Morgana', name: '堕落天使', title: '莫甘娜', aliases: ['莫甘娜'], pinyin: 'mgn dlts moganna', roles: ['mage', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'teemo', ddragonKey: 'Teemo', name: '迅捷斥候', title: '提莫', aliases: ['蘑菇', '提百万', '提莫'], pinyin: 'tm xjch timo', roles: ['marksman', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'blitzcrank', ddragonKey: 'Blitzcrank', name: '蒸汽机器人', title: '布里茨', aliases: ['机器人', '布里茨'], pinyin: 'blc jqr zqjqr bulici jiqiren', roles: ['tank', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'thresh', ddragonKey: 'Thresh', name: '魂锁典狱长', title: '锤石', aliases: ['锤石'], pinyin: 'cs hsdyz chuishi', roles: ['support', 'tank'], manaless: false, pureAdZeroAp: false },
  { id: 'zed', ddragonKey: 'Zed', name: '影流之主', title: '劫', aliases: ['儿童劫', '火影劫', '劫'], pinyin: 'jie ylzz', roles: ['assassin'], manaless: true, pureAdZeroAp: true },
  { id: 'darius', ddragonKey: 'Darius', name: '诺克萨斯之手', title: '德莱厄斯', aliases: ['诺手', '小学生之手', '德莱厄斯'], pinyin: 'dles ns nksszs nuoshou', roles: ['fighter', 'tank'], manaless: false, pureAdZeroAp: true },
  { id: 'draven', ddragonKey: 'Draven', name: '荣耀行刑官', title: '德莱文', aliases: ['文森特', '德莱文'], pinyin: 'dlw ryxxg delaiwen', roles: ['marksman'], manaless: false, pureAdZeroAp: true },
  { id: 'garen', ddragonKey: 'Garen', name: '德玛西亚之力', title: '盖伦', aliases: ['大宝剑', '德玛', '盖伦'], pinyin: 'gl dm dmxyzl gailun', roles: ['fighter', 'tank'], manaless: true, pureAdZeroAp: true },
  { id: 'riven', ddragonKey: 'Riven', name: '放逐之刃', title: '锐雯', aliases: ['瑞文', '锐雯'], pinyin: 'rw fzzr ruiwen', roles: ['fighter', 'assassin'], manaless: true, pureAdZeroAp: true },
  { id: 'yone', ddragonKey: 'Yone', name: '封魔剑魂', title: '永恩', aliases: ['永恩'], pinyin: 'ye fmjh yongen', roles: ['assassin', 'fighter'], manaless: true, pureAdZeroAp: true },
  { id: 'vladimir', ddragonKey: 'Vladimir', name: '猩红收割者', title: '弗拉基米尔', aliases: ['吸血鬼', '弗拉基米尔'], pinyin: 'fljme xxg xhsgz xixiegui', roles: ['mage'], manaless: true, pureAdZeroAp: false },
  { id: 'mordekaiser', ddragonKey: 'Mordekaiser', name: '铁铠冥魂', title: '莫德凯撒', aliases: ['铁男', '莫德凯撒'], pinyin: 'mdks tn tkmh tienan', roles: ['fighter', 'mage'], manaless: true, pureAdZeroAp: false },
  { id: 'kaisa', ddragonKey: 'Kaisa', name: '虚空之女', title: '卡莎', aliases: ['卡莎'], pinyin: 'ks xkzn kasha', roles: ['marksman', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'varus', ddragonKey: 'Varus', name: '惩戒之箭', title: '韦鲁斯', aliases: ['维鲁斯', '韦鲁斯'], pinyin: 'wls cjzj weilusi', roles: ['marksman', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'ashe', ddragonKey: 'Ashe', name: '寒冰射手', title: '艾希', aliases: ['寒冰', '艾希'], pinyin: 'ax hb hbss aixi hanbing', roles: ['marksman', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'missfortune', ddragonKey: 'MissFortune', name: '赏金猎人', title: '厄运小姐', aliases: ['女枪', '好运姐', '赏金'], pinyin: 'eyxj nq sjlr nvqiang', roles: ['marksman', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'lucian', ddragonKey: 'Lucian', name: '圣枪游侠', title: '卢锡安', aliases: ['奥巴马', '卢锡安'], pinyin: 'lxa sqyx luxian', roles: ['marksman'], manaless: false, pureAdZeroAp: false },
  { id: 'twitch', ddragonKey: 'Twitch', name: '瘟疫之源', title: '图奇', aliases: ['老鼠', '图奇'], pinyin: 'tq ls wyzy laoshu tuqi', roles: ['marksman', 'assassin'], manaless: false, pureAdZeroAp: false },
  { id: 'tristana', ddragonKey: 'Tristana', name: '麦林炮手', title: '崔丝塔娜', aliases: ['小炮', '崔丝塔娜'], pinyin: 'cstn xp mlps xiaopao', roles: ['marksman'], manaless: false, pureAdZeroAp: false },
  { id: 'samira', ddragonKey: 'Samira', name: '沙漠玫瑰', title: '莎弥拉', aliases: ['莎弥拉'], pinyin: 'sml smmg shamila', roles: ['marksman', 'assassin'], manaless: false, pureAdZeroAp: true },
  { id: 'ahri', ddragonKey: 'Ahri', name: '九尾妖狐', title: '阿狸', aliases: ['狐狸', '阿狸'], pinyin: 'al hl jwyh ali huli', roles: ['mage', 'assassin'], manaless: false, pureAdZeroAp: false },
  { id: 'viktor', ddragonKey: 'Viktor', name: '机械先驱', title: '维克托', aliases: ['三只手', '维克托'], pinyin: 'wkt jxxq weiketuo', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'orianna', ddragonKey: 'Orianna', name: '发条魔灵', title: '奥莉安娜', aliases: ['发条', '奥莉安娜'], pinyin: 'alan ft ftml fatiao', roles: ['mage', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'syndra', ddragonKey: 'Syndra', name: '暗黑元首', title: '辛德拉', aliases: ['球女', '辛德拉'], pinyin: 'xdl qn ahys xindela', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'swain', ddragonKey: 'Swain', name: '诺克萨斯统领', title: '斯维因', aliases: ['乌鸦', '斯维因'], pinyin: 'swy wy nksstl wuya siweiyin', roles: ['mage', 'tank'], manaless: false, pureAdZeroAp: false },
  { id: 'karthus', ddragonKey: 'Karthus', name: '死亡颂唱者', title: '卡尔萨斯', aliases: ['死歌', '卡尔萨斯'], pinyin: 'kess sg swscz sige', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'lillia', ddragonKey: 'Lillia', name: '含羞蓓蕾', title: '莉莉娅', aliases: ['小鹿', '莉莉娅'], pinyin: 'lly xl hxbl liliya xiaolu', roles: ['fighter', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'aurelionsol', ddragonKey: 'AurelionSol', name: '铸星龙王', title: '奥瑞利安·索尔', aliases: ['龙王', '索尔'], pinyin: 'lw zxlw longwang', roles: ['mage'], manaless: false, pureAdZeroAp: false },
  { id: 'karma', ddragonKey: 'Karma', name: '天启者', title: '卡尔玛', aliases: ['扇子妈', '卡尔玛'], pinyin: 'kem szm tqz shanzima kaerma', roles: ['support', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'lulu', ddragonKey: 'Lulu', name: '仙灵女巫', title: '璐璐', aliases: ['露露', '璐璐'], pinyin: 'll xlnw lulu', roles: ['support'], manaless: false, pureAdZeroAp: false },
  { id: 'nami', ddragonKey: 'Nami', name: '唤潮鲛姬', title: '娜美', aliases: ['人鱼', '娜美'], pinyin: 'nm hcjj namei', roles: ['support'], manaless: false, pureAdZeroAp: false },
  { id: 'seraphine', ddragonKey: 'Seraphine', name: '星籁歌姬', title: '萨勒芬妮', aliases: ['歌姬', '茶茶', '萨勒芬妮'], pinyin: 'slfn xlgj salefenni', roles: ['support', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'ornn', ddragonKey: 'Ornn', name: '山隐之焰', title: '奥恩', aliases: ['羊头', '奥恩'], pinyin: 'ae syzy aoen', roles: ['tank'], manaless: false, pureAdZeroAp: false },
  { id: 'tahmkench', ddragonKey: 'TahmKench', name: '河流之王', title: '塔姆', aliases: ['蛤蟆', '鲶鱼', '塔姆'], pinyin: 'tm hlzw tamu', roles: ['tank', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'leona', ddragonKey: 'Leona', name: '曙光女神', title: '蕾欧娜', aliases: ['日女', '曙光', '蕾欧娜'], pinyin: 'lon rn sgns rinv', roles: ['tank', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'nautilus', ddragonKey: 'Nautilus', name: '深海泰坦', title: '诺提勒斯', aliases: ['泰坦', '诺提勒斯'], pinyin: 'ntls tt shtt taitan', roles: ['tank', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'alistar', ddragonKey: 'Alistar', name: '牛头酋长', title: '阿利斯塔', aliases: ['老牛', '牛头'], pinyin: 'alst nt ntqz niutou', roles: ['tank', 'support'], manaless: false, pureAdZeroAp: false },
  { id: 'shaco', ddragonKey: 'Shaco', name: '恶魔小丑', title: '萨科', aliases: ['小丑', '萨科'], pinyin: 'sk xc emxc xiaochou sake', roles: ['assassin', 'mage'], manaless: false, pureAdZeroAp: false },
  { id: 'masteryi', ddragonKey: 'MasterYi', name: '无极剑圣', title: '易', aliases: ['剑圣', '易大师'], pinyin: 'yi js wjjs jiansheng', roles: ['assassin', 'fighter'], manaless: false, pureAdZeroAp: false },
  { id: 'jax', ddragonKey: 'Jax', name: '武器大师', title: '贾克斯', aliases: ['武器', '贾克斯'], pinyin: 'jks wq wqds wuqi jiakesi', roles: ['fighter'], manaless: false, pureAdZeroAp: false },
  { id: 'irelia', ddragonKey: 'Irelia', name: '刀锋舞者', title: '艾瑞莉娅', aliases: ['刀妹', '艾瑞莉娅'], pinyin: 'arly dm dfwz daomei', roles: ['fighter', 'assassin'], manaless: false, pureAdZeroAp: false },
  { id: 'wukong', ddragonKey: 'MonkeyKing', name: '齐天大圣', title: '孙悟空', aliases: ['猴子', '悟空', '孙悟空'], pinyin: 'swk hz qtds houzi sunwukong', roles: ['fighter', 'assassin'], manaless: false, pureAdZeroAp: true },
  { id: 'kayn', ddragonKey: 'Kayn', name: '影流之镰', title: '凯隐', aliases: ['红凯', '蓝凯', '凯隐'], pinyin: 'ky ylzl kaiyin', roles: ['fighter', 'assassin'], manaless: false, pureAdZeroAp: true },
];

// 内置已收录英雄的无蓝条/纯物理特征补充表
const SEED_HERO_TRAITS = {
  yasuo: { manaless: true, pureAdZeroAp: true },
  katarina: { manaless: true, pureAdZeroAp: false },
  pyke: { manaless: false, pureAdZeroAp: true },
};

export function cleanTextKey(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[\s·•!！?？：:，,。.\-_'’"“”\[\]【】()（）/]/g, '');
}

export function toSnakeCase(str) {
  return String(str || '')
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

const OFFICIAL_TO_SHORT_TAG = Object.entries(ITEM_ALIAS_TO_OFFICIAL).reduce((acc, [alias, official]) => {
  if (!acc[official] || (alias.length >= 2 && alias.length < acc[official].length)) {
    acc[official] = alias;
  }
  return acc;
}, {});

function deriveItemShortTag(name, rawShortTag = '') {
  if (rawShortTag && !/[之的]$/.test(rawShortTag)) return rawShortTag;
  if (OFFICIAL_TO_SHORT_TAG[name]) return OFFICIAL_TO_SHORT_TAG[name];
  const sliced = String(name || '').slice(0, 4).replace(/[之的]$/, '');
  return sliced || String(name || '').slice(0, 4);
}

export function stripCdragonMarkup(desc) {
  return String(desc || '')
    .replace(/\{\{\s*Item_Keyword_OnHit\s*\}\}/gi, '攻击特效')
    .replace(/<br\s*\/?>/gi, '；')
    .replace(/<[^>]+>/g, '')
    .replace(/%i:[^%]+%/g, '')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/@[^@]+@%/g, '一定百分比')
    .replace(/@[^@]+@/g, '对应数值')
    .replace(/\s+/g, ' ')
    .replace(/。；+/g, '。')
    .replace(/；+/g, '；')
    .replace(/[；;，,\s]+$/g, '')
    .trim();
}

export function parsePatchPair(patchStr) {
  const m = String(patchStr || '').match(/(\d+)\.(\d+)/);
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]) };
}

export function computePatchDistance(sourcePatch, currentPatch) {
  if (!sourcePatch) return null;
  const src = parsePatchPair(sourcePatch);
  const cur = parsePatchPair(currentPatch);
  if (!src || !cur) return null;
  if (src.major !== cur.major) {
    return Math.abs(cur.major - src.major) * 10;
  }
  return cur.minor - src.minor;
}

/**
 * 构建用于实体解析与补全的综合知识上下文
 */
export function buildCuratorContext({ seedBundle, snapshot, diffReport = null, currentPatch }) {
  const patch = currentPatch || snapshot?.patchVersion || seedBundle.patchVersion || '16.24';
  const seedChampsById = new Map((seedBundle.champions || []).map((c) => [c.id, c]));
  const seedAugsById = new Map((seedBundle.augments || []).map((a) => [a.id, a]));
  const seedItemsById = new Map(Object.entries(seedBundle.items || {}));

  const snapshotItemsById = new Map(Object.entries(snapshot?.items || {}));
  const snapshotItemsByCleanName = new Map();
  for (const [id, it] of snapshotItemsById.entries()) {
    const key = cleanTextKey(it.name);
    const prev = snapshotItemsByCleanName.get(key);
    // 优先保留标准 4 位数字装备 ID（确保腾讯官方图标 CDN game.gtimg.cn/images/lol/act/img/item/{4位ID}.png 100% 可加载）
    if (!prev || (/^\d{4}$/.test(id) && !/^\d{4}$/.test(prev.id))) {
      snapshotItemsByCleanName.set(key, { ...it, id });
    }
  }

  const snapshotAugsByCleanName = new Map();
  const snapshotAugsByApi = new Map();
  for (const ca of snapshot?.augments || []) {
    if (ca.name) snapshotAugsByCleanName.set(cleanTextKey(ca.name), ca);
    if (ca.apiName) snapshotAugsByApi.set(cleanTextKey(ca.apiName), ca);
  }

  const officialChamps = [...OFFICIAL_CHAMPION_DIRECTORY];
  if (Array.isArray(snapshot?.champions)) {
    const roleTagMap = {
      Mage: 'mage',
      Marksman: 'marksman',
      Tank: 'tank',
      Fighter: 'fighter',
      Assassin: 'assassin',
      Support: 'support',
    };
    const existingIds = new Set(officialChamps.map((c) => c.id));
    for (const sc of snapshot.champions) {
      if (sc && sc.id && !existingIds.has(sc.id)) {
        const roles = (sc.tags || []).map((t) => roleTagMap[t]).filter(Boolean);
        const isManaless = sc.partype ? !/法力/.test(sc.partype) : false;
        officialChamps.push({
          id: sc.id,
          ddragonKey: sc.ddragonKey || sc.id,
          name: sc.name,
          title: sc.title,
          aliases: [sc.title, sc.name],
          pinyin: sc.id,
          roles: roles.length > 0 ? roles : ['fighter'],
          manaless: isManaless,
          pureAdZeroAp: false,
        });
      }
    }
  }

  const changedAugIds = new Set((diffReport?.changedAugments || []).map((a) => String(a.id)));
  const changedAugCleanNames = new Set(
    (diffReport?.changedAugments || []).map((a) => cleanTextKey(a.name))
  );
  const removedItemIds = new Set((diffReport?.removedItems || []).map((x) => String(x)));
  const removedAugCleanNames = new Set(
    (diffReport?.removedAugments || []).map((a) => cleanTextKey(a.name))
  );

  return {
    currentPatch: patch,
    seedBundle,
    seedChampsById,
    seedAugsById,
    seedItemsById,
    snapshotItemsById,
    snapshotItemsByCleanName,
    snapshotAugsByCleanName,
    snapshotAugsByApi,
    officialChamps,
    changedAugIds,
    changedAugCleanNames,
    removedItemIds,
    removedAugCleanNames,
  };
}

/**
 * 解析英雄引用（支持 ID / 中文名 / 称号 / 外号 / 英文 Key）
 */
export function resolveChampionRef(ref, ctx) {
  const raw = String(ref || '').trim();
  const clean = cleanTextKey(raw);
  if (!clean) return { found: false, raw };

  for (const ch of ctx.seedBundle.champions) {
    const keys = [ch.id, ch.ddragonKey, ch.title, ch.name, ...(ch.aliases || [])].map(cleanTextKey);
    if (keys.includes(clean)) {
      const dirMatch = ctx.officialChamps.find(
        (oc) => oc.id === ch.id || cleanTextKey(oc.ddragonKey) === cleanTextKey(ch.ddragonKey)
      );
      const traits =
        SEED_HERO_TRAITS[ch.id] ||
        (dirMatch
          ? { manaless: Boolean(dirMatch.manaless), pureAdZeroAp: Boolean(dirMatch.pureAdZeroAp) }
          : { manaless: false, pureAdZeroAp: false });
      return {
        found: true,
        inSeed: true,
        id: ch.id,
        champion: ch,
        traits,
      };
    }
  }

  for (const oc of ctx.officialChamps) {
    const keys = [oc.id, oc.ddragonKey, oc.title, oc.name, ...(oc.aliases || [])].map(cleanTextKey);
    if (keys.includes(clean)) {
      return {
        found: true,
        inSeed: false,
        id: oc.id,
        directoryEntry: oc,
        traits: { manaless: Boolean(oc.manaless), pureAdZeroAp: Boolean(oc.pureAdZeroAp) },
      };
    }
  }

  return { found: false, raw };
}

/**
 * 解析海克斯符文引用（核对 SEED_AUGMENTS + CommunityDragon 最新 225 张官方符文）
 */
export function resolveAugmentRef(ref, ctx) {
  const raw = String(ref || '').trim();
  const aliased = AUGMENT_ALIAS_TO_OFFICIAL[raw] || AUGMENT_ALIAS_TO_OFFICIAL[raw.toLowerCase()] || raw;
  const clean = cleanTextKey(aliased);
  if (!clean) return { found: false, raw };

  if (ctx.removedAugCleanNames.has(clean)) {
    return { found: false, raw, removedInPatch: true };
  }

  for (const aug of ctx.seedBundle.augments) {
    const keys = [aug.id, aug.name, aug.enName, ...(aug.aliases || [])].map(cleanTextKey);
    if (keys.includes(clean)) {
      const hitChange = ctx.changedAugCleanNames.has(cleanTextKey(aug.name));
      return {
        found: true,
        inSeed: true,
        id: aug.id,
        tier: aug.tier,
        name: aug.name,
        augment: aug,
        hitPatchChange: hitChange,
      };
    }
  }

  const cdragon =
    ctx.snapshotAugsByCleanName.get(clean) || ctx.snapshotAugsByApi.get(clean) || null;
  if (cdragon) {
    const genId = toSnakeCase(cdragon.apiName || `aug_${cdragon.id}`);
    const hitChange =
      ctx.changedAugIds.has(String(cdragon.id)) ||
      ctx.changedAugCleanNames.has(cleanTextKey(cdragon.name));

    // 若内置 SEED_AUGMENTS 已按相同 ID 或英文 apiName 收录（即使官方中文译名微调），直接复用内置词条防止重复 ID
    const existingSeedAug = (ctx.seedBundle.augments || []).find(
      (a) =>
        a.id === genId ||
        (cdragon.apiName && cleanTextKey(a.enName) === cleanTextKey(cdragon.apiName))
    );
    if (existingSeedAug) {
      return {
        found: true,
        inSeed: true,
        id: existingSeedAug.id,
        tier: existingSeedAug.tier,
        name: existingSeedAug.name,
        augment: existingSeedAug,
        hitPatchChange:
          hitChange || ctx.changedAugCleanNames.has(cleanTextKey(existingSeedAug.name)),
      };
    }

    const tierMap = { 0: 'silver', 1: 'gold', 2: 'prismatic' };
    const tier = tierMap[cdragon.rarity] || 'gold';
    const cleanDesc = stripCdragonMarkup(cdragon.desc) || `${cdragon.name}官方强化符文`;
    const iconUrl = cdragon.iconSmall
      ? `https://raw.communitydragon.org/latest/game/${cdragon.iconSmall
          .toLowerCase()
          .replace(/^\/lol-game-data\/assets\//, 'assets/')}`
      : undefined;

    const newAugment = {
      id: genId,
      name: cdragon.name,
      enName: cdragon.apiName || genId,
      tier,
      category: 'utility',
      shortDesc: cleanDesc.length > 34 ? `${cleanDesc.slice(0, 33)}…` : cleanDesc,
      description: cleanDesc,
      baseScore: tier === 'prismatic' ? 88 : tier === 'gold' ? 82 : 76,
      tags: ['海斗实装', `${tier === 'prismatic' ? '棱彩' : tier === 'gold' ? '黄金' : '白银'}阶`],
      aliases: [cdragon.name],
      pinyin: genId.replace(/_/g, ' '),
      tips: '根据英雄核心属性与队伍阵容搭配使用。',
      bestRoles: ['mage', 'marksman', 'fighter', 'tank', 'assassin', 'support'],
      bestChampionIds: [],
      synergyAugmentIds: [],
      ...(iconUrl ? { iconUrl } : {}),
    };

    return {
      found: true,
      inSeed: false,
      id: genId,
      tier,
      name: cdragon.name,
      augment: newAugment,
      hitPatchChange: hitChange,
    };
  }

  return { found: false, raw };
}

/**
 * 解析装备引用并执行大乱斗 maps["12"] 可购买硬门禁校验
 */
export function resolveItemRef(ref, ctx) {
  const raw = String(ref || '').trim();
  const aliased = ITEM_ALIAS_TO_OFFICIAL[raw] || ITEM_ALIAS_TO_OFFICIAL[raw.toLowerCase()] || raw;
  const clean = cleanTextKey(aliased);
  if (!clean) return { found: false, raw };

  // 1. 若传入数字 ID
  if (/^\d{4,6}$/.test(raw)) {
    if (ctx.removedItemIds.has(raw)) {
      return { found: false, raw, removedInPatch: true };
    }
    const seedIt = ctx.seedItemsById.get(raw);
    const snapIt = ctx.snapshotItemsById.get(raw);
    // 若官方快照存在（344件大乱斗装备），必须同时位于快照中（3042 魔切为 3004 魔宗升级特例除外）
    const snapshotActive = ctx.snapshotItemsById.size > 0;
    if (seedIt && (!snapshotActive || snapIt || raw === '3042')) {
      return { found: true, inSeed: true, id: raw, item: seedIt };
    }
    if (snapIt) {
      return {
        found: true,
        inSeed: false,
        id: raw,
        item: {
          id: raw,
          name: snapIt.name,
          shortTag: deriveItemShortTag(snapIt.name, snapIt.shortTag),
          cost: snapIt.cost,
          category: '大乱斗实战装备',
          desc: `${snapIt.name}（售价 ${snapIt.cost} 金币），嚎哭深渊可用装备。`,
        },
      };
    }
    return { found: false, raw, nonAramOrRemoved: true };
  }

  // 2. 按名称或别名匹配 SEED_ITEMS
  for (const [id, it] of ctx.seedItemsById.entries()) {
    const keys = [it.name, it.shortTag].map(cleanTextKey);
    if (keys.includes(clean)) {
      if (ctx.removedItemIds.has(id)) {
        return { found: false, raw, removedInPatch: true };
      }
      const snapshotActive = ctx.snapshotItemsById.size > 0;
      if (!snapshotActive || ctx.snapshotItemsById.has(id) || id === '3042') {
        return { found: true, inSeed: true, id, item: it };
      }
    }
  }

  // 3. 按官方中文名匹配 prev-snapshot.json 中的 344 件大乱斗可购买装备
  const snapByName = ctx.snapshotItemsByCleanName.get(clean);
  if (snapByName) {
    if (ctx.removedItemIds.has(snapByName.id)) {
      return { found: false, raw, removedInPatch: true };
    }
    const existingSeed = ctx.seedItemsById.get(snapByName.id);
    if (existingSeed) {
      return { found: true, inSeed: true, id: snapByName.id, item: existingSeed };
    }
    return {
      found: true,
      inSeed: false,
      id: snapByName.id,
      item: {
        id: snapByName.id,
        name: snapByName.name,
        shortTag: deriveItemShortTag(snapByName.name, snapByName.shortTag),
        cost: snapByName.cost,
        category: '大乱斗实战装备',
        desc: `${snapByName.name}（售价 ${snapByName.cost} 金币），嚎哭深渊可用装备。`,
      },
    };
  }

  return { found: false, raw, nonAramOrRemoved: true };
}

/**
 * 为尚未收录进 SEED_CHAMPIONS 的新英雄自动生成完整攻略卡片（满足交叉引用与全页面渲染）
 */
export function synthesizeFullChampionCard({
  directoryEntry,
  explicitGuide = null,
  combo,
  ctx,
  nowCst,
}) {
  const roles = explicitGuide?.roles || directoryEntry.roles || ['fighter'];
  const primaryRole = roles[0] || 'fighter';

  const defaultBootsByRole = {
    mage: '3020',
    marksman: '3006',
    tank: '3047',
    fighter: '3111',
    assassin: '3158',
    support: '3158',
  };

  const defaultCoreByRole = {
    mage: ['2503', '6653', '3157'],
    marksman: ['6672', '3031', '3036'],
    tank: ['3084', '2502', '3065'],
    fighter: ['6610', '3078', '2501'],
    assassin: ['3142', '6698', '6676'],
    support: ['6617', '3504', '3107'],
  };

  const defaultAnvilsByRole = {
    mage: [
      { statKey: 'ap', label: '法术强度', tier: 'T1', reason: '直接提升核心技能伤害系数' },
      { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '加快技能循环频率' },
      { statKey: 'penetration', label: '法术穿透', tier: 'T2', reason: '应对中后期敌方魔抗成长' },
    ],
    marksman: [
      { statKey: 'attack_speed', label: '攻击速度', tier: 'T1', reason: '提升持续走A输出频率' },
      { statKey: 'crit', label: '暴击几率/爆伤', tier: 'T1', reason: '放大中后期普攻爆发' },
      { statKey: 'penetration', label: '护甲穿透', tier: 'T2', reason: '加快处理敌方前排速度' },
    ],
    tank: [
      { statKey: 'health', label: '最大生命值', tier: 'T1', reason: '放大心之钢与坦度上限' },
      { statKey: 'resist', label: '护甲/魔抗双抗', tier: 'T1', reason: '高血量下双抗减伤收益极高' },
      { statKey: 'haste', label: '技能急速', tier: 'T2', reason: '团战打出多轮控制开团' },
    ],
    fighter: [
      { statKey: 'ad', label: '攻击力', tier: 'T1', reason: '提升技能与持续作战伤害' },
      { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '缩短位移与回血技能冷却' },
      { statKey: 'omnivamp', label: '全能吸血', tier: 'T2', reason: '强化进场缠斗续航' },
    ],
    assassin: [
      { statKey: 'penetration', label: '护甲/法术穿透', tier: 'T1', reason: '最大化秒杀后排脆皮斩杀线' },
      { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '缩短进场与大招真空期' },
      { statKey: 'ad', label: '攻击力', tier: 'T2', reason: '提高一套连招基础爆发' },
    ],
    support: [
      { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '高频覆盖护盾治疗与控制' },
      { statKey: 'heal_shield', label: '治疗与护盾强度', tier: 'T1', reason: '抬高团队保护上限' },
      { statKey: 'movespeed', label: '移动速度', tier: 'T2', reason: '提升窄桥走位拉扯容错' },
    ],
  };

  const defaultRecAugsByRole = {
    mage: {
      prismatic: [
        { augmentId: 'jeweled_gauntlet', priority: 'S+', reason: '技能暴击大幅拔高团战爆发上限' },
        { augmentId: 'eureka', priority: 'S', reason: '法强转化为高额技能急速' },
      ],
      gold: [
        { augmentId: 'magic_missile', priority: 'S', reason: '远程技能附带百分比真伤消耗' },
        { augmentId: 'phenomenal_evil', priority: 'S', reason: '单线高频蹭人永久成长法强' },
      ],
      silver: [{ augmentId: 'erosion', priority: 'A', reason: '持续削减敌方双抗利好团队输出' }],
    },
    marksman: {
      prismatic: [
        { augmentId: 'dual_wield', priority: 'S+', reason: '攻速与攻击特效成倍放大' },
        { augmentId: 'giant_slayer', priority: 'S', reason: '克制心之钢大肉前排' },
      ],
      gold: [{ augmentId: 'vampirism', priority: 'S', reason: '补充持续站撸全能吸血续航' }],
      silver: [{ augmentId: 'deft', priority: 'S', reason: '直接提供高性价比攻击速度加成' }],
    },
    tank: {
      prismatic: [
        { augmentId: 'goliath', priority: 'S+', reason: '巨额生命值加成契合前排定位' },
        { augmentId: 'cant_touch_this', priority: 'S', reason: '开大无敌进场吃满第一波集火' },
      ],
      gold: [
        { augmentId: 'apex_inventor', priority: 'S+', reason: '大幅缩短心之钢与无终恨意冷却' },
        { augmentId: 'celestial_body', priority: 'A', reason: '高额固定血量快速成型抗压' },
      ],
      silver: [{ augmentId: 'adamant', priority: 'S', reason: '控制命中叠加双抗越打越硬' }],
    },
    fighter: {
      prismatic: [
        { augmentId: 'cant_touch_this', priority: 'S+', reason: '大招进场无敌防止被集火秒杀' },
        { augmentId: 'blade_waltz', priority: 'S', reason: '不可选取多段突进规避关键控制' },
      ],
      gold: [
        { augmentId: 'apex_inventor', priority: 'S+', reason: '高频触发焚天/心之钢/血手装备冷却' },
        { augmentId: 'vampirism', priority: 'S', reason: '提升近战缠斗回血能力' },
      ],
      silver: [{ augmentId: 'blunt_force', priority: 'A', reason: '稳定按百分比放大攻击力面板' }],
    },
    assassin: {
      prismatic: [
        { augmentId: 'blade_waltz', priority: 'S+', reason: '不可选取切入后排瞬秒脆皮' },
        { augmentId: 'cant_touch_this', priority: 'S+', reason: '开大进场免疫伤害全身而退' },
      ],
      gold: [{ augmentId: 'its_killing_time', priority: 'S+', reason: '大招挂二段高额真实伤害斩杀' }],
      silver: [{ augmentId: 'flashy', priority: 'S', reason: '多段闪现机动切入秀翻全场' }],
    },
    support: {
      prismatic: [{ augmentId: 'eureka', priority: 'S+', reason: '法强转海量急速实现无缝奶盾控制' }],
      gold: [{ augmentId: 'apex_inventor', priority: 'S', reason: '大幅加快救赎与装备特效冷却' }],
      silver: [
        { augmentId: 'first_aid_kit', priority: 'S+', reason: '直接提升治疗与护盾强度' },
        { augmentId: 'buff_buddies', priority: 'A', reason: '回蓝与急速支撑全程消耗续航' },
      ],
    },
  };

  const comboItems = (combo?.coreItemIds || []).filter((id) => !BOOT_ITEM_IDS.has(id));
  const comboBoot = (combo?.coreItemIds || []).find((id) => BOOT_ITEM_IDS.has(id));

  const baseRecs = structuredClone(
    explicitGuide?.recommendedAugments ||
      defaultRecAugsByRole[primaryRole] ||
      defaultRecAugsByRole.fighter
  );
  for (const tier of ['prismatic', 'gold', 'silver']) {
    const rawBucket = Array.isArray(baseRecs[tier]) ? baseRecs[tier] : [];
    const normalizedBucket = [];
    for (const rec of rawBucket) {
      const rAug = resolveAugmentRef(rec?.augmentId, ctx);
      if (rAug.found && !normalizedBucket.some((x) => x.augmentId === rAug.id)) {
        normalizedBucket.push({ ...rec, augmentId: rAug.id });
      }
    }
    baseRecs[tier] = normalizedBucket;
  }

  // 将该英雄本次入选的黑科技核心符文同步注入其分阶推荐顶部
  if (combo) {
    for (const aid of combo.coreAugmentIds || []) {
      const resolved = resolveAugmentRef(aid, ctx);
      if (resolved.found) {
        const bucket = baseRecs[resolved.tier] || baseRecs.gold;
        if (!bucket.some((x) => x.augmentId === resolved.id)) {
          bucket.unshift({
            augmentId: resolved.id,
            priority: 'S+',
            reason: `【${combo.name}】核心质变海克斯`,
          });
        }
      }
    }
  }

  const defaultBuild = {
    id: `build_${directoryEntry.id}_core`,
    name: combo ? `${combo.name}核心出装` : `${directoryEntry.title}海斗主力出装`,
    styleTag: combo?.styleTag || '版本稳健',
    bootsId: comboBoot || defaultBootsByRole[primaryRole] || '3158',
    coreItemIds:
      comboItems.length >= 2
        ? comboItems.slice(0, 4)
        : defaultCoreByRole[primaryRole] || defaultCoreByRole.fighter,
    situationalItemIds: ['3157', '3065'].filter(
      (id) => !comboItems.includes(id) && ctx.seedItemsById.has(id)
    ),
    summary: combo?.subtitle || `${directoryEntry.title}在海克斯大乱斗中的高胜率主力出装路线。`,
    allySynergy: combo?.allySynergy || ['搭配有控制或前排拉扯的队友效果更佳'],
    counterEnemyComps: combo?.counterEnemyComps || ['squishy'],
    avoidEnemyComps: combo?.avoidEnemyComps || ['assassins'],
    provenance: {
      gamePatch: ctx.currentPatch,
      generatedAt: nowCst,
      verifiedAt: nowCst,
      freshness: 'current',
      sources: combo?.provenance?.sources || [
        { type: 'official_data', label: `Riot Data Dragon v${ctx.currentPatch}` },
      ],
    },
  };

  return {
    id: directoryEntry.id,
    ddragonKey: directoryEntry.ddragonKey,
    name: explicitGuide?.name || directoryEntry.name,
    title: explicitGuide?.title || directoryEntry.title,
    aliases: Array.from(
      new Set([directoryEntry.title, ...(directoryEntry.aliases || []), ...(explicitGuide?.aliases || [])])
    ),
    pinyin: explicitGuide?.pinyin || directoryEntry.pinyin || directoryEntry.id,
    roles,
    tier: explicitGuide?.tier || 'T1',
    winRate: explicitGuide?.winRate !== undefined ? explicitGuide.winRate : null,
    pickRate: explicitGuide?.pickRate !== undefined ? explicitGuide.pickRate : null,
    funIndex: explicitGuide?.funIndex !== undefined ? explicitGuide.funIndex : null,
    difficulty: explicitGuide?.difficulty || '中等',
    aramBuff: explicitGuide?.aramBuff || { damageDealt: '0%', damageTaken: '0%' },
    oneLiner:
      explicitGuide?.oneLiner ||
      (combo ? `${combo.name}核心适配英雄，成型后团战统治力极强` : `${directoryEntry.title}海斗实战攻略`),
    recommendedAugments: baseRecs,
    builds:
      Array.isArray(explicitGuide?.builds) && explicitGuide.builds.length > 0
        ? explicitGuide.builds
        : [defaultBuild],
    anvilPriorities:
      (Array.isArray(explicitGuide?.anvilPriorities) && explicitGuide.anvilPriorities.length > 0
        ? explicitGuide.anvilPriorities
        : combo?.anvilPriorities && combo.anvilPriorities.length > 0
        ? combo.anvilPriorities
        : defaultAnvilsByRole[primaryRole]) || defaultAnvilsByRole.fighter,
    comboIds: combo ? [combo.id] : [],
    tips:
      explicitGuide?.tips && explicitGuide.tips.length > 0
        ? explicitGuide.tips
        : combo?.gameplay?.slice(0, 2) || ['围绕核心海克斯强势期抱团推进'],
    pitfalls:
      explicitGuide?.pitfalls && explicitGuide.pitfalls.length > 0
        ? explicitGuide.pitfalls
        : combo?.counters
        ? [combo.counters]
        : ['留意敌方关键控制与针对性重伤/穿透装备'],
    provenance: {
      gamePatch: ctx.currentPatch,
      generatedAt: nowCst,
      verifiedAt: nowCst,
      freshness: 'current',
      sources: combo?.provenance?.sources || [
        { type: 'curator', label: `v${ctx.currentPatch} 攻略扩充核验` },
      ],
    },
  };
}

/**
 * 核心评估函数：对单条候选黑科技流派执行一票否决、五维打分、风险封顶与三档分流判定
 */
export function evaluateCandidateCombo(candidate, ctx, thresholds = DEFAULT_THRESHOLDS, nowCst) {
  const approveThreshold = thresholds.approveThreshold ?? DEFAULT_THRESHOLDS.approveThreshold;
  const reviewThreshold = thresholds.reviewThreshold ?? DEFAULT_THRESHOLDS.reviewThreshold;
  const riskCapScore = thresholds.riskCapScore ?? DEFAULT_THRESHOLDS.riskCapScore;

  const rawChamps = candidate.champions || candidate.championIds || candidate.championNames || [];
  const rawCoreAugs =
    candidate.coreAugments || candidate.coreAugmentIds || candidate.coreAugmentNames || [];
  const rawBonusAugs =
    candidate.bonusAugments || candidate.bonusAugmentIds || candidate.bonusAugmentNames || [];
  const rawCoreItems =
    candidate.coreItems || candidate.coreItemIds || candidate.coreItemNames || [];
  const rawSituationalItems =
    candidate.situationalItems ||
    candidate.situationalItemIds ||
    candidate.situationalItemNames ||
    [];
  const rawSources = candidate.sources || candidate.provenance?.sources || [];

  // ============ 第 1 步：官方快照与硬规则一票否决 ============
  if (!candidate.name || rawChamps.length === 0 || rawCoreAugs.length === 0 || rawCoreItems.length < 2) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: '缺少必要结构字段（必须至少包含套路名、1 名英雄、1 张核心海克斯、2 件核心装备）',
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['关键字段残缺'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  // 来源真实性硬校验
  const validSources = (Array.isArray(rawSources) ? rawSources : [])
    .filter((s) => s && typeof s.label === 'string' && s.label.trim().length > 0)
    .map((s) => ({
      type: VALID_SOURCE_TYPES.has(s.type) ? s.type : 'curator',
      label: s.label.trim(),
      ...(s.refUrl ? { refUrl: String(s.refUrl).trim() } : {}),
    }));

  if (validSources.length === 0) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: '缺少可追溯的来源标注（sources 为空）',
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['无真实出处'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  for (const s of validSources) {
    if (WEB_SOURCE_TYPES.has(s.type) && (!s.refUrl || !/^https?:\/\/\S+/i.test(s.refUrl))) {
      return {
        ok: false,
        hardVeto: true,
        vetoReason: `外部网络平台来源【${s.label}】缺少合法的 http(s) 原始链接 refUrl`,
        finalScore: 0,
        rawScore: 0,
        tier: 'low',
        action: 'reject',
        riskFlags: ['外部来源无有效链接'],
        breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
      };
    }
  }

  // 英雄解析
  const resolvedChamps = rawChamps.map((r) => resolveChampionRef(r, ctx));
  const missingChamp = resolvedChamps.find((c) => !c.found);
  if (missingChamp) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: `英雄【${missingChamp.raw}】无法在官方英雄库中匹配到有效记录`,
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['未知英雄实体'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  // 核心与次选海克斯解析
  const resolvedCoreAugs = rawCoreAugs.map((r) => resolveAugmentRef(r, ctx));
  const missingCoreAug = resolvedCoreAugs.find((a) => !a.found);
  if (missingCoreAug) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: missingCoreAug.removedInPatch
        ? `核心海克斯【${missingCoreAug.raw}】已在当前版本 v${ctx.currentPatch} 被移除`
        : `核心海克斯【${missingCoreAug.raw}】不在当前版本官方海克斯符文库中（疑似其他模式或编造词条）`,
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['非当前海斗有效符文'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  const resolvedBonusAugs = rawBonusAugs
    .map((r) => resolveAugmentRef(r, ctx))
    .filter((a) => a.found);

  // 核心装备大乱斗 maps["12"] 硬校验
  const resolvedCoreItems = rawCoreItems.map((r) => resolveItemRef(r, ctx));
  const invalidItem = resolvedCoreItems.find((it) => !it.found);
  if (invalidItem) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: invalidItem.removedInPatch
        ? `核心装备【${invalidItem.raw}】已在 v${ctx.currentPatch} 移除`
        : `核心装备【${invalidItem.raw}】不在当前版本(v${ctx.currentPatch})嚎哭深渊可购买装备列表中（可能为斗魂竞技场专属或已删除老装备）`,
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['非大乱斗可购装备'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  const resolvedSituationalItems = rawSituationalItems
    .map((r) => resolveItemRef(r, ctx))
    .filter((it) => it.found && !resolvedCoreItems.some((c) => c.id === it.id));

  // 机制硬冲突一票否决（无蓝条英雄出女神泪系装备 / 纯物理零AP收益配纯AP转化符文且0法强装）
  const hasTearItem = resolvedCoreItems.some((it) => TEAR_ITEM_IDS.has(it.id));
  if (hasTearItem && resolvedChamps.every((c) => c.traits?.manaless)) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: `英雄【${resolvedChamps
        .map((c) => c.champion?.title || c.directoryEntry?.title)
        .join('/')}】为无法力值英雄，与女神泪系装备（魔宗/大天使）存在机制硬冲突`,
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['英雄与装备机制硬冲突'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  const hasPureApAug = resolvedCoreAugs.some((a) => PURE_AP_SCALING_AUGMENTS.has(a.id));
  const hasAnyApItem = resolvedCoreItems.some((it) => AP_ITEM_HINTS.has(it.id));
  if (
    candidate.mechanicConflict === true ||
    (hasPureApAug && !hasAnyApItem && resolvedChamps.every((c) => c.traits?.pureAdZeroAp))
  ) {
    return {
      ok: false,
      hardVeto: true,
      vetoReason: '纯物理零法强收益构筑与纯法强转化核心海克斯存在机制硬冲突',
      finalScore: 0,
      rawScore: 0,
      tier: 'low',
      action: 'reject',
      riskFlags: ['英雄与海克斯机制硬冲突'],
      breakdown: { version: 0, officialMatch: 0, crossSource: 0, synergy: 0, completeness: 0 },
    };
  }

  // ============ 第 2 步：五维量化置信度评分与风险标签收集 ============
  const riskFlags = [];
  const addRisk = (flag) => {
    if (!riskFlags.includes(flag)) riskFlags.push(flag);
  };

  // 维度 1：版本时效 (0 ~ 30)
  const sourcePatch = candidate.sourcePatch || candidate.provenance?.gamePatch || '';
  const patchDist = computePatchDistance(sourcePatch, ctx.currentPatch);
  const hitAugDiff =
    candidate.hitPatchChange === true || resolvedCoreAugs.some((a) => a.hitPatchChange);

  let versionScore = 0;
  if (patchDist !== null && patchDist >= 2) {
    versionScore = 0;
    addRisk(`来源版本过旧(v${sourcePatch})`);
  } else if (hitAugDiff) {
    versionScore = 10;
    addRisk('命中当期改动');
  } else if (patchDist === 0 || candidate.publishedInCurrentPatch === true) {
    versionScore = 30;
  } else if (patchDist === 1) {
    versionScore = 20;
    addRisk('跨版本未复核');
  } else {
    versionScore = 12;
    addRisk('跨版本未复核');
  }

  // 维度 2：官方词条吻合度 (0 ~ 25)
  let tierClaimMismatch = false;
  if (candidate.claimedAugmentTiers && typeof candidate.claimedAugmentTiers === 'object') {
    for (const [k, claimedTier] of Object.entries(candidate.claimedAugmentTiers)) {
      const matchedAug = resolvedCoreAugs.find(
        (a) => cleanTextKey(a.name) === cleanTextKey(k) || a.id === k
      );
      if (matchedAug && matchedAug.tier !== claimedTier) {
        tierClaimMismatch = true;
      }
    }
  }
  const hasUnfinishedComponent = resolvedCoreItems.some(
    (it) => !BOOT_ITEM_IDS.has(it.id) && Number(it.item.cost || 3000) < 1500
  );

  let officialMatchScore = 25;
  if (candidate.outdatedDescriptionClaim === true || tierClaimMismatch) {
    officialMatchScore = 6;
    addRisk('词条描述存在旧版偏差');
  } else if (hasUnfinishedComponent || rawBonusAugs.length > resolvedBonusAugs.length) {
    officialMatchScore = 14;
  }

  // 维度 3：多源交叉印证 (0 ~ 20)
  const distinctSourceKeys = new Set(
    validSources.map((s) => (s.refUrl ? s.refUrl.toLowerCase() : `${s.type}:${s.label}`))
  );
  let crossSourceScore = 4;
  if (distinctSourceKeys.size >= 2) {
    crossSourceScore = 20;
  } else if (
    candidate.hasMatchProof === true ||
    candidate.evidenceGrade === 'detailed' ||
    validSources.some((s) => s.type === 'data_site')
  ) {
    crossSourceScore = 12;
  } else {
    crossSourceScore = 4;
    addRisk('单一孤证');
  }

  // 维度 4：机制联动自洽度 (0 ~ 15)
  let synergyScore = 15;
  if (candidate.synergyLevel === 'weak') {
    synergyScore = 0;
  } else if (candidate.synergyLevel === 'generic') {
    synergyScore = 8;
  } else {
    // 默认核验是否具备明确的机制阐述或内置已知联动链
    const gameplayLines = Array.isArray(candidate.gameplay) ? candidate.gameplay : [];
    const hasDetailedGameplay = gameplayLines.join('').length >= 24;
    synergyScore = hasDetailedGameplay ? 15 : 8;
  }

  // 维度 5：实战要素完整度 (0 ~ 10)
  const validCounterComps = (candidate.counterEnemyComps || []).filter((t) =>
    VALID_ENEMY_TAGS.has(t)
  );
  const validAvoidComps = (candidate.avoidEnemyComps || []).filter((t) =>
    VALID_ENEMY_TAGS.has(t)
  );
  const hasAnvils = Array.isArray(candidate.anvilPriorities) && candidate.anvilPriorities.length >= 2;
  const hasGameplay = Array.isArray(candidate.gameplay) && candidate.gameplay.length >= 2;
  const hasCounters = validAvoidComps.length > 0 || Boolean(candidate.counters);
  const inferredSlots = candidate.hasInferredCoreSlots === true;

  if (inferredSlots) {
    addRisk('含推导补全槽位');
  }

  const completenessScore =
    !inferredSlots && validCounterComps.length >= 1 && hasAnvils && hasGameplay && hasCounters
      ? 10
      : 4;

  // ============ 第 3 步：风险上限锁与三档分流 ============
  const rawScore =
    versionScore + officialMatchScore + crossSourceScore + synergyScore + completenessScore;
  const finalScore = riskFlags.length > 0 ? Math.min(rawScore, riskCapScore) : rawScore;

  let tier = 'low';
  let action = 'reject';
  if (finalScore >= approveThreshold && riskFlags.length === 0) {
    tier = 'high';
    action = 'auto_approve';
  } else if (finalScore >= reviewThreshold) {
    tier = 'medium';
    action = 'admin_review';
  }

  const capNote = finalScore < rawScore ? `（原始 ${rawScore} 分，因风险项封顶 ${riskCapScore} 分）` : '';
  const scoreBreakdownText = `版本 ${versionScore}/30 · 词条 ${officialMatchScore}/25 · 信源 ${crossSourceScore}/20 · 联动 ${synergyScore}/15 · 完整度 ${completenessScore}/10${capNote}`;

  const comboId =
    candidate.id && String(candidate.id).startsWith('combo_')
      ? String(candidate.id)
      : `combo_${
          toSnakeCase(
            `${resolvedChamps[0].id}_${resolvedCoreAugs.map((a) => a.id).join('_')}`
          )
            .slice(0, 36)
            .replace(/_+$/, '') || crypto.randomBytes(4).toString('hex')
        }`;

  const normalizedCombo = {
    id: comboId,
    name: String(candidate.name).trim(),
    subtitle:
      String(candidate.subtitle || '').trim() ||
      `${resolvedCoreAugs.map((a) => a.name).join(' + ')} 强力联动构筑`,
    styleTag: VALID_STYLE_TAGS.has(candidate.styleTag) ? candidate.styleTag : '整活黑科技',
    difficulty: ['简单', '中等', '高上限'].includes(candidate.difficulty)
      ? candidate.difficulty
      : '中等',
    funScore: Math.min(5, Math.max(1, Number(candidate.funScore || 5))),
    winPower: Math.min(5, Math.max(1, Number(candidate.winPower || 4))),
    coreAugmentIds: Array.from(new Set(resolvedCoreAugs.map((a) => a.id))),
    bonusAugmentIds: Array.from(
      new Set(
        resolvedBonusAugs
          .map((a) => a.id)
          .filter((id) => !resolvedCoreAugs.some((ca) => ca.id === id))
      )
    ),
    championIds: Array.from(new Set(resolvedChamps.map((c) => c.id))),
    coreItemIds: Array.from(new Set(resolvedCoreItems.map((it) => it.id))),
    situationalItemIds: Array.from(new Set(resolvedSituationalItems.map((it) => it.id))),
    anvilPriorities:
      Array.isArray(candidate.anvilPriorities) && candidate.anvilPriorities.length > 0
        ? candidate.anvilPriorities
        : [
            { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '加快核心技能与海克斯触发循环' },
            { statKey: 'movespeed', label: '移动速度', tier: 'T2', reason: '提升大乱斗拉扯容错' },
          ],
    allySynergy:
      Array.isArray(candidate.allySynergy) && candidate.allySynergy.length > 0
        ? candidate.allySynergy
        : ['搭配前排控制或保护型队友效果更佳'],
    counterEnemyComps: validCounterComps.length > 0 ? validCounterComps : ['squishy'],
    avoidEnemyComps: validAvoidComps,
    gameplay:
      Array.isArray(candidate.gameplay) && candidate.gameplay.length > 0
        ? candidate.gameplay
        : [`围绕核心海克斯【${resolvedCoreAugs.map((a) => a.name).join(' + ')}】成型打团`],
    counters: String(candidate.counters || '留意敌方针对性爆发或重伤穿透出装').trim(),
    provenance: {
      gamePatch: ctx.currentPatch,
      generatedAt: nowCst,
      verifiedAt: nowCst,
      freshness: tier === 'high' ? 'current' : 'needs_review',
      ...(riskFlags.length > 0 ? { patchImpactNote: `待审关注：${riskFlags.join('、')}` } : {}),
      sources: validSources,
    },
  };

  return {
    ok: true,
    hardVeto: false,
    vetoReason: '',
    finalScore,
    rawScore,
    tier,
    action,
    riskFlags,
    scoreBreakdownText,
    breakdown: {
      version: versionScore,
      officialMatch: officialMatchScore,
      crossSource: crossSourceScore,
      synergy: synergyScore,
      completeness: completenessScore,
    },
    combo: normalizedCombo,
    isCurrentPatchSource: patchDist === 0 || candidate.publishedInCurrentPatch === true,
    resolvedEntities: {
      champions: resolvedChamps,
      coreAugments: resolvedCoreAugs,
      bonusAugments: resolvedBonusAugs,
      coreItems: resolvedCoreItems,
      situationalItems: resolvedSituationalItems,
    },
  };
}

function classifyBuildDamageProfile(majorItemIds) {
  let apCount = 0;
  let nonZhonyaApCount = 0;
  let adCount = 0;
  let tankSuppCount = 0;

  for (const id of majorItemIds) {
    if (AP_ITEM_HINTS.has(id)) {
      apCount++;
      if (id !== '3157') nonZhonyaApCount++;
    }
    if (AD_ITEM_HINTS.has(id)) adCount++;
    if (TANK_SUPP_ITEM_HINTS.has(id)) tankSuppCount++;
  }

  const isPureAp = apCount >= 2 && adCount === 0 && tankSuppCount === 0;
  const isPureAd = adCount >= 2 && nonZhonyaApCount === 0 && tankSuppCount === 0;
  return { isPureAp, isPureAd, apCount, adCount, tankSuppCount };
}

function splitComboItems(combo, ctx) {
  const coreIds = Array.isArray(combo?.coreItemIds) ? combo.coreItemIds : [];
  const sitIds = Array.isArray(combo?.situationalItemIds) ? combo.situationalItemIds : [];
  let bootId = '';
  const majorIds = [];

  for (const id of coreIds) {
    if (BOOT_ITEM_IDS.has(id)) {
      if (!bootId) bootId = id;
      continue;
    }
    const r = ctx ? resolveItemRef(id, ctx) : null;
    const cost = r?.found ? Number(r.item.cost || 3000) : 3000;
    if (cost >= 1500 && !majorIds.includes(id)) {
      majorIds.push(id);
    }
  }

  const cleanSit = sitIds.filter((id) => !majorIds.includes(id) && id !== bootId);
  return { bootId, majorIds, sitIds: cleanSit };
}

/**
 * 三维加权相似度计算：海克斯符文 50% + 核心装备 30% + 英雄与职业定位 20%
 * 带两条硬熔断线：
 *   1) 核心质变海克斯零交集 -> 禁止合并
 *   2) 物理与法系出装体系互斥 -> 禁止合并
 */
export function computeComboSimilarity(comboA, comboB, ctx) {
  if (!comboA || !comboB) {
    return {
      totalScore: 0,
      augScore: 0,
      itemScore: 0,
      heroScore: 0,
      blocked: true,
      blockReason: '空对象',
    };
  }

  if (comboA.id && comboB.id && comboA.id === comboB.id) {
    return {
      totalScore: 1,
      augScore: 1,
      itemScore: 1,
      heroScore: 1,
      blocked: false,
      blockReason: '',
    };
  }

  // 1. 海克斯维度 (50%) + 核心零交集熔断
  const coreA = new Set(comboA.coreAugmentIds || []);
  const bonusA = new Set(comboA.bonusAugmentIds || []);
  const allA = new Set([...coreA, ...bonusA]);

  const coreB = new Set(comboB.coreAugmentIds || []);
  const bonusB = new Set(comboB.bonusAugmentIds || []);
  const allB = new Set([...coreB, ...bonusB]);

  const coreAInAllB = [...coreA].filter((id) => allB.has(id)).length;
  const coreBInAllA = [...coreB].filter((id) => allA.has(id)).length;
  const directCoreHits = [...coreA].filter((id) => coreB.has(id)).length;
  const mutualCoreBonusSwap = coreAInAllB > 0 && coreBInAllA > 0;

  if (directCoreHits === 0 && !mutualCoreBonusSwap) {
    return {
      totalScore: 0,
      augScore: 0,
      itemScore: 0,
      heroScore: 0,
      blocked: true,
      blockReason: '核心质变海克斯零交集',
    };
  }

  const minCoreSize = Math.max(1, Math.min(coreA.size, coreB.size));
  const coreOverlap =
    directCoreHits > 0
      ? directCoreHits / minCoreSize
      : 0.45 * ((coreAInAllB / Math.max(1, coreA.size) + coreBInAllA / Math.max(1, coreB.size)) / 2);

  const unionAllAugs = new Set([...allA, ...allB]);
  const interAllAugs = [...allA].filter((id) => allB.has(id)).length;
  const allAugJaccard = unionAllAugs.size > 0 ? interAllAugs / unionAllAugs.size : 0;
  const augScore = 0.75 * coreOverlap + 0.25 * allAugJaccard;

  // 2. 装备维度 (30%) + 物理/法系互斥熔断
  const itemsA = splitComboItems(comboA, ctx);
  const itemsB = splitComboItems(comboB, ctx);
  const profA = classifyBuildDamageProfile(itemsA.majorIds);
  const profB = classifyBuildDamageProfile(itemsB.majorIds);

  if ((profA.isPureAp && profB.isPureAd) || (profA.isPureAd && profB.isPureAp)) {
    return {
      totalScore: 0,
      augScore: Number(augScore.toFixed(4)),
      itemScore: 0,
      heroScore: 0,
      blocked: true,
      blockReason: '物理与法系核心出装体系互斥',
    };
  }

  const directMajorHits = itemsB.majorIds.filter((id) => itemsA.majorIds.includes(id)).length;
  const sitCrossHits =
    itemsB.majorIds.filter((id) => !itemsA.majorIds.includes(id) && itemsA.sitIds.includes(id))
      .length +
    itemsA.majorIds.filter((id) => !itemsB.majorIds.includes(id) && itemsB.sitIds.includes(id))
      .length;
  const minMajorSize = Math.max(1, Math.min(itemsA.majorIds.length, itemsB.majorIds.length));
  const majorRatio = Math.min(1, (directMajorHits + 0.5 * sitCrossHits) / minMajorSize);
  const bootMatch =
    !itemsA.bootId || !itemsB.bootId || itemsA.bootId === itemsB.bootId ? 1.0 : 0.0;
  const itemScore = 0.9 * majorRatio + 0.1 * bootMatch;

  // 3. 英雄与职业定位维度 (20%) + 跨英雄异构机制熔断
  const champsA = comboA.championIds || [];
  const champsB = comboB.championIds || [];
  const sharedChamps = champsA.filter((id) => champsB.includes(id)).length;

  if (champsA.length > 0 && champsB.length > 0 && sharedChamps === 0) {
    const isExactMultiCore =
      coreA.size >= 2 && coreA.size === coreB.size && directCoreHits === coreA.size;
    if (!isExactMultiCore || majorRatio < 0.75) {
      return {
        totalScore: 0,
        augScore: Number(augScore.toFixed(4)),
        itemScore: Number(itemScore.toFixed(4)),
        heroScore: 0,
        blocked: true,
        blockReason: '不同英雄专属机制构筑不跨英雄合并',
      };
    }
  }

  let heroScore = 0;
  if (sharedChamps > 0) {
    heroScore =
      0.7 + 0.3 * (sharedChamps / Math.max(1, Math.min(champsA.length, champsB.length)));
  } else if (ctx) {
    const getRoles = (ids) => {
      const roles = new Set();
      for (const cid of ids) {
        const r = resolveChampionRef(cid, ctx);
        const list = r.champion?.roles || r.directoryEntry?.roles || [];
        for (const role of list) roles.add(role);
      }
      return roles;
    };
    const rolesA = getRoles(champsA);
    const rolesB = getRoles(champsB);
    const sharesRole = [...rolesA].some((r) => rolesB.has(r));
    heroScore = sharesRole ? 0.55 : 0;
  }

  const totalScore = Number(
    (0.5 * augScore + 0.3 * itemScore + 0.2 * heroScore).toFixed(4)
  );

  return {
    totalScore,
    augScore: Number(augScore.toFixed(4)),
    itemScore: Number(itemScore.toFixed(4)),
    heroScore: Number(heroScore.toFixed(4)),
    blocked: false,
    blockReason: '',
  };
}

/**
 * 在候选池（正式库或待审池）中寻找相似度最高且未触发熔断的目标套路
 */
export function findBestSimilarityMatch(comboList, incomingCombo, ctx) {
  let best = null;
  for (let i = 0; i < (comboList || []).length; i++) {
    const target = comboList[i];
    if (!target) continue;
    const sim = computeComboSimilarity(target, incomingCombo, ctx);
    if (sim.blocked) continue;
    if (!best || sim.totalScore > best.totalScore) {
      best = {
        index: i,
        existing: target,
        ...sim,
      };
    }
  }
  return best;
}

export function findDuplicateOrMergeTarget(
  existingCombos,
  incomingCombo,
  ctx = null,
  mergeThreshold = DEFAULT_THRESHOLDS.similarityMergeThreshold
) {
  const best = findBestSimilarityMatch(existingCombos, incomingCombo, ctx);
  if (best && best.totalScore >= mergeThreshold) {
    return best;
  }
  return null;
}

function buildSituationalTipClause(itemId, itemName) {
  if (['3157', '3026', '3053', '3102', '6333'].includes(itemId)) {
    return `敌方刺客或强突脸多时可替换【${itemName}】保命`;
  }
  if (['3165', '3033', '3075', '6609'].includes(itemId)) {
    return `敌方强回复奶妈多时可替换【${itemName}】挂重伤`;
  }
  if (['3135', '3036', '6694', '3071'].includes(itemId)) {
    return `敌方前排抗性成型时可补【${itemName}】破防`;
  }
  if (['3111', '3065', '3091', '3156', '4401'].includes(itemId)) {
    return `敌方法系爆发或控制多时可换【${itemName}】`;
  }
  if (['3158', '3009'].includes(itemId)) {
    return `追求技能循环或拉扯移速时鞋靴可换【${itemName}】`;
  }
  return `特定阵容下末位装备可替换为【${itemName}】`;
}

export function normalizeSourceFingerprint(source) {
  if (!source) return '';
  if (source.refUrl && /^https?:\/\//i.test(source.refUrl)) {
    try {
      const u = new URL(source.refUrl.trim());
      const host = u.hostname.toLowerCase().replace(/^www\./, '');
      const cleanPath = u.pathname.replace(/\/+$/, '').toLowerCase();
      const keepParams = ['v', 'tid', 'id', 'p'];
      const kept = keepParams
        .map((k) => (u.searchParams.has(k) ? `${k}=${u.searchParams.get(k)}` : ''))
        .filter(Boolean)
        .join('&');
      return `url:${host}${cleanPath}${kept ? '?' + kept : ''}`;
    } catch {
      return `url:${String(source.refUrl).trim().toLowerCase()}`;
    }
  }
  return `lbl:${source.type || 'curator'}:${cleanTextKey(source.label)}`;
}

export function countIndependentSources(sources) {
  const urlPrints = new Set();
  const platformTitlePrints = new Set();
  let count = 0;

  for (const s of sources || []) {
    if (!s || !s.label) continue;
    const fp = normalizeSourceFingerprint(s);
    const platTitle = `${s.type || 'curator'}:${cleanTextKey(s.label)}`;
    if (urlPrints.has(fp) || platformTitlePrints.has(platTitle)) {
      continue;
    }
    urlPrints.add(fp);
    platformTitlePrints.add(platTitle);
    count++;
  }
  return count;
}

/**
 * 无损融合两套高相似流派：
 * 1) 核心海克斯取交集稳锚点，差集自动降为 bonusAugmentIds
 * 2) 装备取交集锁 coreItemIds，单鞋防重，非核心差异装自动收入 situationalItemIds 并生成替换提示
 * 3) 过滤与出装属性硬冲突的英雄后合并 championIds
 * 4) 去重合并多平台 sources，仅在新来源属于当前补丁时刷新 verifiedAt / current
 */
export function mergeApprovedCombo(
  existing,
  incoming,
  currentPatch,
  nowCst,
  ctx = null,
  options = {}
) {
  // 1. 海克斯交集留核心，差集转次选
  const sharedCoreAugs = (existing.coreAugmentIds || []).filter((id) =>
    (incoming.coreAugmentIds || []).includes(id)
  );
  const nextCoreAugs =
    sharedCoreAugs.length > 0 ? sharedCoreAugs : [...(existing.coreAugmentIds || [])];
  const diffCoreAugs = [
    ...(existing.coreAugmentIds || []),
    ...(incoming.coreAugmentIds || []),
  ].filter((id) => !nextCoreAugs.includes(id));
  const mergedBonus = Array.from(
    new Set([
      ...diffCoreAugs,
      ...(existing.bonusAugmentIds || []),
      ...(incoming.bonusAugmentIds || []),
    ])
  )
    .filter((id) => !nextCoreAugs.includes(id))
    .slice(0, 5);

  // 2. 装备交集锁骨架 + 单鞋去重 + 差异成装转局势备选装
  const itemsA = splitComboItems(existing, ctx);
  const itemsB = splitComboItems(incoming, ctx);

  const primaryBoot = itemsA.bootId || itemsB.bootId || '';
  const extraBoot =
    itemsA.bootId && itemsB.bootId && itemsA.bootId !== itemsB.bootId ? itemsB.bootId : '';

  const sharedMajors = itemsA.majorIds.filter((id) => itemsB.majorIds.includes(id));
  const aOnlyMajors = itemsA.majorIds.filter((id) => !itemsB.majorIds.includes(id));
  const bOnlyMajors = itemsB.majorIds.filter((id) => !itemsA.majorIds.includes(id));

  const targetMajorCount = Math.min(
    4,
    Math.max(sharedMajors.length, Math.min(itemsA.majorIds.length || 3, 3))
  );
  const nextCoreMajors = [...sharedMajors];
  for (const id of [...aOnlyMajors, ...bOnlyMajors]) {
    if (nextCoreMajors.length >= targetMajorCount) break;
    if (!nextCoreMajors.includes(id)) nextCoreMajors.push(id);
  }

  const nextCoreItems = primaryBoot ? [primaryBoot, ...nextCoreMajors] : nextCoreMajors;
  const diffItemsForSit = [
    ...aOnlyMajors,
    ...bOnlyMajors,
    ...(extraBoot ? [extraBoot] : []),
  ].filter((id) => !nextCoreItems.includes(id));

  const nextSituationalItems = Array.from(
    new Set([...diffItemsForSit, ...itemsA.sitIds, ...itemsB.sitIds])
  )
    .filter((id) => !nextCoreItems.includes(id))
    .slice(0, 4);

  // 3. 自动为差异备选装生成触发场景文案
  let nextCounters = existing.counters || incoming.counters || '';
  if (ctx && diffItemsForSit.length > 0) {
    for (const sitId of diffItemsForSit) {
      const rIt = resolveItemRef(sitId, ctx);
      if (rIt.found && !nextCounters.includes(rIt.item.name)) {
        const clause = buildSituationalTipClause(sitId, rIt.item.name);
        nextCounters = nextCounters ? `${nextCounters}；${clause}` : clause;
      }
    }
  }

  // 4. 英雄兼容性过滤后合并
  const coreProfile = classifyBuildDamageProfile(nextCoreMajors);
  const hasTearCore = nextCoreItems.some((id) => TEAR_ITEM_IDS.has(id));
  const candidateHeroIds = Array.from(
    new Set([...(existing.championIds || []), ...(incoming.championIds || [])])
  );
  const compatibleHeroes = candidateHeroIds.filter((cid) => {
    if ((existing.championIds || []).includes(cid)) return true;
    if (!ctx) return true;
    const rCh = resolveChampionRef(cid, ctx);
    if (!rCh.found) return false;
    if (hasTearCore && rCh.traits?.manaless) return false;
    if (coreProfile.isPureAp && rCh.traits?.pureAdZeroAp) return false;
    return true;
  });

  // 5. 多平台信源按指纹去重叠加
  const seenSourceFp = new Set();
  const mergedSources = [];
  for (const s of [
    ...(existing.provenance?.sources || []),
    ...(incoming.provenance?.sources || []),
  ]) {
    if (!s || !s.label) continue;
    const fp = normalizeSourceFingerprint(s);
    if (!seenSourceFp.has(fp)) {
      seenSourceFp.add(fp);
      mergedSources.push(s);
    }
  }

  const incomingIsCurrent = options.incomingIsCurrentPatch !== false;
  const nextAnvils =
    (existing.anvilPriorities || []).length >= (incoming.anvilPriorities || []).length
      ? existing.anvilPriorities
      : incoming.anvilPriorities;
  const nextGameplay =
    (existing.gameplay || []).join('').length >= (incoming.gameplay || []).join('').length
      ? existing.gameplay
      : incoming.gameplay;

  return {
    ...existing,
    coreAugmentIds: nextCoreAugs,
    bonusAugmentIds: mergedBonus,
    championIds: compatibleHeroes.slice(0, 6),
    coreItemIds: nextCoreItems,
    situationalItemIds: nextSituationalItems,
    anvilPriorities: nextAnvils || existing.anvilPriorities || [],
    gameplay: nextGameplay || existing.gameplay || [],
    counters: nextCounters,
    provenance: {
      ...existing.provenance,
      gamePatch: incomingIsCurrent
        ? currentPatch
        : existing.provenance?.gamePatch || currentPatch,
      verifiedAt: incomingIsCurrent
        ? nowCst
        : existing.provenance?.verifiedAt || nowCst,
      freshness: incomingIsCurrent
        ? 'current'
        : existing.provenance?.freshness || 'current',
      sources: mergedSources,
    },
  };
}

/**
 * 待审池（STAGED_SUBMISSIONS）双孤证合流重算：
 * 结合独立信源防伪校验，动态解除可消解风险项并重算五维总分，判断是否自动毕业转正
 */
export function fuseAndReEvaluateStagedSubmission({
  stagedSubmission,
  incomingEval,
  ctx,
  thresholds = DEFAULT_THRESHOLDS,
  nowCst,
}) {
  const approveThreshold = thresholds.approveThreshold ?? DEFAULT_THRESHOLDS.approveThreshold;
  const riskCapScore = thresholds.riskCapScore ?? DEFAULT_THRESHOLDS.riskCapScore;

  const stagedCombo = stagedSubmission.extractedCombo || {};
  const stagedRisks = Array.isArray(stagedSubmission.riskFlags) ? stagedSubmission.riskFlags : [];
  const incomingRisks = Array.isArray(incomingEval.riskFlags) ? incomingEval.riskFlags : [];

  const fusedCombo = mergeApprovedCombo(
    stagedCombo,
    incomingEval.combo,
    ctx.currentPatch,
    nowCst,
    ctx,
    { incomingIsCurrentPatch: incomingEval.isCurrentPatchSource }
  );

  const allSources = fusedCombo.provenance?.sources || [];
  const independentSourceCount = countIndependentSources(allSources);

  const remainingRisks = [];
  const pushRisk = (r) => {
    if (!remainingRisks.includes(r)) remainingRisks.push(r);
  };

  // 1. 不可自动解除的硬风险（命中当期数值/机制改动、词条描述旧版偏差，必须留给人工过目）
  if (stagedRisks.includes('命中当期改动') || incomingRisks.includes('命中当期改动')) {
    pushRisk('命中当期改动');
  }
  if (
    stagedRisks.includes('词条描述存在旧版偏差') ||
    incomingRisks.includes('词条描述存在旧版偏差')
  ) {
    pushRisk('词条描述存在旧版偏差');
  }

  // 2. 可随双独立信源自动解除的风险项
  if (independentSourceCount < 2) {
    if (stagedRisks.includes('单一孤证') || incomingRisks.includes('单一孤证')) {
      pushRisk('单一孤证');
    }
  }

  const eitherConfirmedCurrentPatch =
    !stagedRisks.some((r) => r.startsWith('跨版本') || r.startsWith('来源版本')) ||
    !incomingRisks.some((r) => r.startsWith('跨版本') || r.startsWith('来源版本'));
  if (!eitherConfirmedCurrentPatch) {
    pushRisk('跨版本未复核');
  }

  const bothInferredSlots =
    stagedRisks.includes('含推导补全槽位') && incomingRisks.includes('含推导补全槽位');
  const sharedConfirmedMajors = splitComboItems(stagedCombo, ctx).majorIds.filter((id) =>
    splitComboItems(incomingEval.combo, ctx).majorIds.includes(id)
  ).length;
  if (bothInferredSlots && sharedConfirmedMajors < 3) {
    pushRisk('含推导补全槽位');
  }

  // 保留近似变体标签（若原草稿与正式库某套路为 0.50~0.74 近似变体，仍需人工决定并入还是独立）
  for (const r of [...stagedRisks, ...incomingRisks]) {
    if (r.includes('近似变体')) pushRisk(r);
  }

  // 3. 重算五维得分
  const versionScore = remainingRisks.includes('命中当期改动')
    ? 10
    : remainingRisks.includes('跨版本未复核')
    ? 20
    : 30;
  const officialMatchScore = remainingRisks.includes('词条描述存在旧版偏差') ? 6 : 25;
  const crossSourceScore =
    independentSourceCount >= 2 ? 20 : Math.max(12, incomingEval.breakdown.crossSource || 4);
  const synergyScore =
    (fusedCombo.gameplay || []).join('').length >= 24
      ? 15
      : Math.max(8, incomingEval.breakdown.synergy || 8);
  const completenessScore =
    !remainingRisks.includes('含推导补全槽位') &&
    (fusedCombo.counterEnemyComps || []).length >= 1 &&
    (fusedCombo.anvilPriorities || []).length >= 2 &&
    (fusedCombo.gameplay || []).length >= 2
      ? 10
      : 4;

  const rawScore =
    versionScore + officialMatchScore + crossSourceScore + synergyScore + completenessScore;
  const finalScore = remainingRisks.length > 0 ? Math.min(rawScore, riskCapScore) : rawScore;
  const shouldPromote = finalScore >= approveThreshold && remainingRisks.length === 0;

  const capNote =
    finalScore < rawScore ? `（原始 ${rawScore} 分，因风险项封顶 ${riskCapScore} 分）` : '';
  const scoreBreakdownText = `双源合流重算：版本 ${versionScore}/30 · 词条 ${officialMatchScore}/25 · 独立信源(${independentSourceCount}) ${crossSourceScore}/20 · 联动 ${synergyScore}/15 · 完整度 ${completenessScore}/10${capNote}`;

  const finalCombo = {
    ...fusedCombo,
    provenance: {
      ...fusedCombo.provenance,
      freshness: shouldPromote ? 'current' : 'needs_review',
      ...(shouldPromote
        ? { patchImpactNote: undefined }
        : { patchImpactNote: `待审关注：${remainingRisks.join('、')}` }),
    },
  };

  return {
    shouldPromote,
    independentSourceCount,
    finalScore,
    rawScore,
    riskFlags: remainingRisks,
    scoreBreakdownText,
    combo: finalCombo,
  };
}
