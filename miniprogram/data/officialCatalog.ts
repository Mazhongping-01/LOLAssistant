import { APP_CONFIG } from '../config/env';
import type {
  AnvilStatRec,
  Augment,
  AugmentCategory,
  AugmentTier,
  Champion,
  DataProvenance,
  ItemInfo,
  RoleType,
} from '../types/index';

/**
 * 由 scripts/sync_pipeline/build_offline_catalog.mjs 基于 Riot Data Dragon (16.24.1)
 * 与 CommunityDragon 最新官方数据自动生成的全量离线图鉴基线。
 * 当 SEED_CHAMPIONS / SEED_AUGMENTS / SEED_ITEMS 中已有手工精修条目时，自动以精修条目优先。
 */

interface CompactOfficialChampion {
  id: string;
  key: string;
  name: string;
  title: string;
  aliases: string[];
  pinyin: string;
  roles: RoleType[];
  mana: 0 | 1;
}

interface CompactOfficialAugment {
  id: string;
  name: string;
  en: string;
  tier: AugmentTier;
  cat: AugmentCategory;
  short: string;
  desc: string;
  score: number;
  pinyin: string;
  roles: RoleType[];
  icon: string;
}

const CDRAGON_ASSET_BASE = 'https://raw.communitydragon.org/latest/game/';

const OFFICIAL_CHAMPION_ROWS: CompactOfficialChampion[] = [
  {"id":"aatrox","key":"Aatrox","name":"暗裔剑魔","title":"亚托克斯","aliases":["亚托克斯","暗裔剑魔","剑魔"],"pinyin":"aatrox ytks ayjm jm","roles":["fighter"],"mana":0},
  {"id":"ahri","key":"Ahri","name":"九尾妖狐","title":"阿狸","aliases":["阿狸","九尾妖狐","狐狸"],"pinyin":"ahri al jwyh hl","roles":["mage","assassin"],"mana":1},
  {"id":"alistar","key":"Alistar","name":"牛头酋长","title":"阿利斯塔","aliases":["阿利斯塔","牛头酋长","牛头","老牛"],"pinyin":"alistar alst ntqz nt ln","roles":["tank","support"],"mana":1},
  {"id":"amumu","key":"Amumu","name":"殇之木乃伊","title":"阿木木","aliases":["阿木木","殇之木乃伊","木木"],"pinyin":"amumu amm szmny mm","roles":["tank","mage"],"mana":1},
  {"id":"ashe","key":"Ashe","name":"寒冰射手","title":"艾希","aliases":["艾希","寒冰射手","寒冰"],"pinyin":"ashe aw hbss hb","roles":["marksman","support"],"mana":1},
  {"id":"aurelionsol","key":"AurelionSol","name":"铸星龙王","title":"奥瑞利安·索尔","aliases":["奥瑞利安·索尔","铸星龙王","龙王","索尔"],"pinyin":"aurelionsol arlase zxlw lw se","roles":["mage"],"mana":1},
  {"id":"blitzcrank","key":"Blitzcrank","name":"蒸汽机器人","title":"布里茨","aliases":["布里茨","蒸汽机器人","机器人"],"pinyin":"blitzcrank blc zqjqr jqr","roles":["tank","support"],"mana":1},
  {"id":"caitlyn","key":"Caitlyn","name":"皮城女警","title":"凯特琳","aliases":["凯特琳","皮城女警","女警"],"pinyin":"caitlyn ktl pcnj nj","roles":["marksman"],"mana":1},
  {"id":"chogath","key":"Chogath","name":"虚空恐惧","title":"科加斯","aliases":["科加斯","虚空恐惧","大虫子","虫子"],"pinyin":"chogath kjs xkkj dcz cz","roles":["tank","mage"],"mana":1},
  {"id":"darius","key":"Darius","name":"诺克萨斯之手","title":"德莱厄斯","aliases":["德莱厄斯","诺克萨斯之手","诺手","小学生之手"],"pinyin":"darius dles nksszs ns xxszs","roles":["fighter","tank"],"mana":1},
  {"id":"draven","key":"Draven","name":"荣耀行刑官","title":"德莱文","aliases":["德莱文","荣耀行刑官","文森特"],"pinyin":"draven dlw ryxxg wst","roles":["marksman"],"mana":1},
  {"id":"drmundo","key":"DrMundo","name":"祖安狂人","title":"蒙多医生","aliases":["蒙多医生","祖安狂人","蒙多"],"pinyin":"drmundo mdys zakr md","roles":["tank","fighter"],"mana":0},
  {"id":"garen","key":"Garen","name":"德玛西亚之力","title":"盖伦","aliases":["盖伦","德玛西亚之力","大宝剑","德玛"],"pinyin":"garen gl dmwyzl dbj dm","roles":["fighter","tank"],"mana":0},
  {"id":"irelia","key":"Irelia","name":"刀锋舞者","title":"艾瑞莉娅","aliases":["艾瑞莉娅","刀锋舞者","刀妹"],"pinyin":"irelia arly dfwz dm","roles":["fighter","assassin"],"mana":1},
  {"id":"jax","key":"Jax","name":"武器大师","title":"贾克斯","aliases":["贾克斯","武器大师","武器"],"pinyin":"jax jks wqds wq","roles":["fighter"],"mana":1},
  {"id":"jhin","key":"Jhin","name":"戏命师","title":"烬","aliases":["烬","戏命师","瘸子"],"pinyin":"jhin j xms qz","roles":["marksman"],"mana":1},
  {"id":"kaisa","key":"Kaisa","name":"虚空之女","title":"卡莎","aliases":["卡莎","虚空之女"],"pinyin":"kaisa ks xkzn","roles":["marksman","mage"],"mana":1},
  {"id":"karma","key":"Karma","name":"天启者","title":"卡尔玛","aliases":["卡尔玛","天启者","扇子妈"],"pinyin":"karma kem tqz szm","roles":["support","mage"],"mana":1},
  {"id":"karthus","key":"Karthus","name":"死亡颂唱者","title":"卡尔萨斯","aliases":["卡尔萨斯","死亡颂唱者","死歌"],"pinyin":"karthus kess swscz sg","roles":["mage"],"mana":1},
  {"id":"kayn","key":"Kayn","name":"影流之镰","title":"凯隐","aliases":["凯隐","影流之镰","红凯","蓝凯"],"pinyin":"kayn ky ylzl hk lk","roles":["fighter","assassin"],"mana":1},
  {"id":"kogmaw","key":"KogMaw","name":"深渊巨口","title":"克格莫","aliases":["克格莫","深渊巨口","大嘴"],"pinyin":"kogmaw kgm syjk dz","roles":["marksman","mage"],"mana":1},
  {"id":"leona","key":"Leona","name":"曙光女神","title":"蕾欧娜","aliases":["蕾欧娜","曙光女神","日女","曙光"],"pinyin":"leona lon sgns rn sg","roles":["tank","support"],"mana":1},
  {"id":"lillia","key":"Lillia","name":"含羞蓓蕾","title":"莉莉娅","aliases":["莉莉娅","含羞蓓蕾","小鹿"],"pinyin":"lillia lly hxbl xl","roles":["fighter","mage"],"mana":1},
  {"id":"lucian","key":"Lucian","name":"圣枪游侠","title":"卢锡安","aliases":["卢锡安","圣枪游侠","奥巴马"],"pinyin":"lucian lxa sqyx abm","roles":["marksman"],"mana":1},
  {"id":"lulu","key":"Lulu","name":"仙灵女巫","title":"璐璐","aliases":["璐璐","仙灵女巫","露露"],"pinyin":"lulu ll xlnw","roles":["support"],"mana":1},
  {"id":"masteryi","key":"MasterYi","name":"无极剑圣","title":"易","aliases":["易","无极剑圣","剑圣","易大师"],"pinyin":"masteryi y wjjs js yds","roles":["assassin","fighter"],"mana":1},
  {"id":"missfortune","key":"MissFortune","name":"赏金猎人","title":"厄运小姐","aliases":["厄运小姐","赏金猎人","女枪","好运姐","赏金"],"pinyin":"missfortune eyxj sjlr nq hyj sj","roles":["marksman","mage"],"mana":1},
  {"id":"mordekaiser","key":"Mordekaiser","name":"铁铠冥魂","title":"莫德凯撒","aliases":["莫德凯撒","铁铠冥魂","铁男"],"pinyin":"mordekaiser mdks tkmh tn","roles":["fighter","mage"],"mana":0},
  {"id":"morgana","key":"Morgana","name":"堕落天使","title":"莫甘娜","aliases":["莫甘娜","堕落天使"],"pinyin":"morgana mgn dlts","roles":["mage","support"],"mana":1},
  {"id":"nami","key":"Nami","name":"唤潮鲛姬","title":"娜美","aliases":["娜美","唤潮鲛姬","人鱼"],"pinyin":"nami nm hcjj ry","roles":["support"],"mana":1},
  {"id":"nautilus","key":"Nautilus","name":"深海泰坦","title":"诺提勒斯","aliases":["诺提勒斯","深海泰坦","泰坦"],"pinyin":"nautilus ntls shtt tt","roles":["tank","support"],"mana":1},
  {"id":"orianna","key":"Orianna","name":"发条魔灵","title":"奥莉安娜","aliases":["奥莉安娜","发条魔灵","发条"],"pinyin":"orianna alan ftml ft","roles":["mage","support"],"mana":1},
  {"id":"ornn","key":"Ornn","name":"山隐之焰","title":"奥恩","aliases":["奥恩","山隐之焰","羊头"],"pinyin":"ornn ae syzy yt","roles":["tank"],"mana":1},
  {"id":"riven","key":"Riven","name":"放逐之刃","title":"锐雯","aliases":["锐雯","放逐之刃","瑞文"],"pinyin":"riven rw fzzr","roles":["fighter","assassin"],"mana":0},
  {"id":"samira","key":"Samira","name":"沙漠玫瑰","title":"莎弥拉","aliases":["莎弥拉","沙漠玫瑰"],"pinyin":"samira sml smmg","roles":["marksman","assassin"],"mana":1},
  {"id":"seraphine","key":"Seraphine","name":"星籁歌姬","title":"萨勒芬妮","aliases":["萨勒芬妮","星籁歌姬","歌姬"],"pinyin":"seraphine slfn xlgj gj","roles":["support","mage"],"mana":1},
  {"id":"sett","key":"Sett","name":"腕豪","title":"瑟提","aliases":["瑟提","腕豪","劲夫"],"pinyin":"sett st wh jf","roles":["fighter","tank"],"mana":0},
  {"id":"shaco","key":"Shaco","name":"恶魔小丑","title":"萨科","aliases":["萨科","恶魔小丑","小丑"],"pinyin":"shaco sk emxc xc","roles":["assassin","mage"],"mana":1},
  {"id":"sion","key":"Sion","name":"亡灵战神","title":"塞恩","aliases":["塞恩","亡灵战神","老司机"],"pinyin":"sion se wlzs lsj","roles":["tank","fighter"],"mana":1},
  {"id":"sona","key":"Sona","name":"琴瑟仙女","title":"娑娜","aliases":["娑娜","琴瑟仙女","琴女"],"pinyin":"sona sn qsxn qn","roles":["support","mage"],"mana":1},
  {"id":"swain","key":"Swain","name":"诺克萨斯统领","title":"斯维因","aliases":["斯维因","诺克萨斯统领","乌鸦"],"pinyin":"swain swy nksstl wy","roles":["mage","tank"],"mana":1},
  {"id":"syndra","key":"Syndra","name":"暗黑元首","title":"辛德拉","aliases":["辛德拉","暗黑元首","球女"],"pinyin":"syndra xdl ahys qn","roles":["mage"],"mana":1},
  {"id":"tahmkench","key":"TahmKench","name":"河流之王","title":"塔姆","aliases":["塔姆","河流之王","蛤蟆"],"pinyin":"tahmkench tm hlzw hm","roles":["tank","support"],"mana":1},
  {"id":"teemo","key":"Teemo","name":"迅捷斥候","title":"提莫","aliases":["提莫","迅捷斥候","蘑菇"],"pinyin":"teemo tm xjch mg","roles":["marksman","mage"],"mana":1},
  {"id":"thresh","key":"Thresh","name":"魂锁典狱长","title":"锤石","aliases":["锤石","魂锁典狱长"],"pinyin":"thresh cs hsdyz","roles":["support","tank"],"mana":1},
  {"id":"tristana","key":"Tristana","name":"麦林炮手","title":"崔丝塔娜","aliases":["崔丝塔娜","麦林炮手","小炮"],"pinyin":"tristana cstn mlps xp","roles":["marksman"],"mana":1},
  {"id":"twitch","key":"Twitch","name":"瘟疫之源","title":"图奇","aliases":["图奇","瘟疫之源","老鼠"],"pinyin":"twitch tq wyzy ls","roles":["marksman","assassin"],"mana":1},
  {"id":"varus","key":"Varus","name":"惩戒之箭","title":"韦鲁斯","aliases":["韦鲁斯","惩戒之箭","维鲁斯"],"pinyin":"varus wls cjzj","roles":["marksman","mage"],"mana":1},
  {"id":"veigar","key":"Veigar","name":"邪恶小法师","title":"维迦","aliases":["维迦","邪恶小法师","小法","小法师"],"pinyin":"veigar wj xexfs xf xfs","roles":["mage"],"mana":1},
  {"id":"viego","key":"Viego","name":"破败之王","title":"佛耶戈","aliases":["佛耶戈","破败之王","破败王"],"pinyin":"viego fyg pbzw pbw","roles":["assassin","fighter"],"mana":0},
  {"id":"viktor","key":"Viktor","name":"机械先驱","title":"维克托","aliases":["维克托","机械先驱","三只手"],"pinyin":"viktor wkt jxxq szs","roles":["mage"],"mana":1},
  {"id":"vladimir","key":"Vladimir","name":"猩红收割者","title":"弗拉基米尔","aliases":["弗拉基米尔","猩红收割者","吸血鬼"],"pinyin":"vladimir fljme xhsgz wxg","roles":["mage"],"mana":0},
  {"id":"wukong","key":"MonkeyKing","name":"齐天大圣","title":"孙悟空","aliases":["孙悟空","齐天大圣","猴子","悟空"],"pinyin":"wukong monkeyking swk qtds hz wk","roles":["fighter","assassin"],"mana":1},
  {"id":"xerath","key":"Xerath","name":"远古巫灵","title":"泽拉斯","aliases":["泽拉斯","远古巫灵","法术炮台"],"pinyin":"xerath zls ygwl fspt","roles":["mage"],"mana":1},
  {"id":"yone","key":"Yone","name":"封魔剑魂","title":"永恩","aliases":["永恩","封魔剑魂"],"pinyin":"yone ye fmjh","roles":["assassin","fighter"],"mana":0},
  {"id":"zed","key":"Zed","name":"影流之主","title":"劫","aliases":["劫","影流之主","火影劫"],"pinyin":"zed j ylzz hyj","roles":["assassin"],"mana":0},
  {"id":"ziggs","key":"Ziggs","name":"爆破鬼才","title":"吉格斯","aliases":["吉格斯","爆破鬼才","炸弹人"],"pinyin":"ziggs jgs bpgc zdr","roles":["mage"],"mana":1},
];

const OFFICIAL_AUGMENT_ROWS: CompactOfficialAugment[] = [
  {"id":"accelerating_sorcery","name":"加速巫术","en":"AcceleratingSorcery","tier":"prismatic","cat":"haste","short":"使用技能时会为你提供可叠加的技能急速。.；这个效果会在每回合重置。","desc":"使用技能时会为你提供可叠加的技能急速。.；这个效果会在每回合重置。","score":85,"pinyin":"jsws accelerating sorcery","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/acceleratingsorcery_small.png"},
  {"id":"adapt","name":"物理转魔法","en":"ADAPt","tier":"silver","cat":"utility","short":"将额外攻击力转化为法术强度。获得高额比例法术强度。","desc":"将额外攻击力转化为法术强度。获得高额比例法术强度。","score":75,"pinyin":"wlzmf adapt","roles":["mage","fighter"],"icon":"assets/ux/cherry/augments/icons/adapt_small.png"},
  {"id":"aim_for_the_head","name":"瞄准脑袋","en":"AimForTheHead","tier":"gold","cat":"onhit","short":"你的暴击几率封顶值为高额比例。将高额比例之上的高额比例暴击几率的转…","desc":"你的暴击几率封顶值为高额比例。将高额比例之上的高额比例暴击几率的转化为暴击伤害。获得高额比例暴击几率和高额比例暴击伤害。","score":80,"pinyin":"mznd aim for the head","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/aim_for_the_head_small.png"},
  {"id":"all_for_you","name":"全心为你","en":"AllForYou","tier":"gold","cat":"survivability","short":"你的治疗和护盾在用在一个友军身上时会变强。","desc":"你的治疗和护盾在用在一个友军身上时会变强。","score":80,"pinyin":"qxwn all for you","roles":["support"],"icon":"assets/ux/cherry/augments/icons/allforyou_small.png"},
  {"id":"and_my_axe","name":"还有我的斧头！","en":"AndMyAxe","tier":"gold","cat":"haste","short":"自动施放：；周期性地朝相距最近的那个对手投掷一柄斧头，从而造成物理…","desc":"自动施放：；周期性地朝相距最近的那个对手投掷一柄斧头，从而造成物理伤害、减速、并且击碎护甲和魔抗。拾取这柄斧头会降低其冷却时间。","score":80,"pinyin":"hywdft and my axe","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/andmyaxe_small.png"},
  {"id":"apex_inventor","name":"尖端发明家","en":"ApexInventor","tier":"gold","cat":"haste","short":"获得高额装备急速(相当于高额比例装备冷却缩减)。装备急速可缩减所有…","desc":"获得高额装备急速(相当于高额比例装备冷却缩减)。装备急速可缩减所有装备技能的冷却时间。","score":80,"pinyin":"jdfmj apex inventor","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/apexinventor_small.png"},
  {"id":"augmented_power","name":"强化之能量","en":"AugmentedPower","tier":"silver","cat":"damage","short":"使你的强化符文和装备的伤害提升高额。","desc":"使你的强化符文和装备的伤害提升高额。","score":75,"pinyin":"qhznl augmented power","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/augmented_power_small.png"},
  {"id":"backto_basics","name":"回归基本功","en":"BacktoBasics","tier":"prismatic","cat":"haste","short":"获得提升过的技能伤害、治疗效果、护盾和技能急速，但你不能使用你的终…","desc":"获得提升过的技能伤害、治疗效果、护盾和技能急速，但你不能使用你的终极技能。","score":85,"pinyin":"hgjbg backto basics","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/backtobasics_small.png"},
  {"id":"bannerof_command","name":"号令之旗","en":"BannerofCommand","tier":"gold","cat":"utility","short":"获得召唤师技能号令之旗。号令之旗可短暂增强你的友军。","desc":"获得召唤师技能号令之旗。号令之旗可短暂增强你的友军。","score":80,"pinyin":"hlzq bannerof command","roles":["support"],"icon":"assets/ux/cherry/augments/icons/bannerofcommand_small.png"},
  {"id":"big_brain","name":"超强大脑","en":"BigBrain","tier":"gold","cat":"survivability","short":"在每个回合开始时，每拥有 高额法术强度就会获得 高额护盾值。","desc":"在每个回合开始时，每拥有 高额法术强度就会获得 高额护盾值。","score":80,"pinyin":"cqdn big brain","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/bigbrain_small.png"},
  {"id":"blade_waltz","name":"利刃华尔兹","en":"BladeWaltz","tier":"prismatic","cat":"damage","short":"获得召唤师技能利刃华尔兹。利刃华尔兹会让你进入不可被选取状态，在此…","desc":"获得召唤师技能利刃华尔兹。利刃华尔兹会让你进入不可被选取状态，在此期间对敌人进行反复突进并造成高额次伤害。","score":85,"pinyin":"lrhez blade waltz","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/bladewaltz_small.png"},
  {"id":"blood_brother","name":"血亲兄弟","en":"BloodBrother","tier":"gold","cat":"damage","short":"获得德莱厄斯的出血被动。攻击和伤害型技能会使目标出血，在高额秒里持…","desc":"获得德莱厄斯的出血被动。攻击和伤害型技能会使目标出血，在高额秒里持续造成共高额物理伤害，至多可叠加高额层。德莱文在出血达到高额层时会获得高额攻击力。","score":80,"pinyin":"xqxd blood brother","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/bloodbrother_small.png"},
  {"id":"blunt_force","name":"大力","en":"BluntForce","tier":"silver","cat":"utility","short":"获得高额比例攻击力。","desc":"获得高额比例攻击力。","score":75,"pinyin":"dl blunt force","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/bluntforce_small.png"},
  {"id":"bodyguard","name":"保镖","en":"Bodyguard","tier":"gold","cat":"survivability","short":"使用一次冲刺、闪烁或传送时可为你自己和你途经的任何友方英雄提供一个…","desc":"使用一次冲刺、闪烁或传送时可为你自己和你途经的任何友方英雄提供一个护盾。","score":80,"pinyin":"bb bodyguard","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/bodyguard_small.png"},
  {"id":"bravestofthe_brave","name":"勇中最勇","en":"BravestoftheBrave","tier":"silver","cat":"utility","short":"将未来的强化符文供应提升高额阶。如果强化符文已经是棱彩阶，则获得额…","desc":"将未来的强化符文供应提升高额阶。如果强化符文已经是棱彩阶，则获得额外的高额金币。","score":75,"pinyin":"yzzy bravestofthe brave","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/bravestofthebrave_small.png"},
  {"id":"bread_and_butter","name":"面包和黄油","en":"BreadAndButter","tier":"gold","cat":"haste","short":"你的高额获得高额技能急速。","desc":"你的高额获得高额技能急速。","score":80,"pinyin":"mbhhy bread and butter","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/breadandbutter_small.png"},
  {"id":"bread_and_cheese","name":"面包和奶酪","en":"BreadAndCheese","tier":"gold","cat":"haste","short":"你的高额获得高额技能急速。","desc":"你的高额获得高额技能急速。","score":80,"pinyin":"mbhnl bread and cheese","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/breadandcheese_small.png"},
  {"id":"bread_and_jam","name":"面包和果酱","en":"BreadAndJam","tier":"gold","cat":"haste","short":"你的高额获得高额技能急速。","desc":"你的高额获得高额技能急速。","score":80,"pinyin":"mbhgj bread and jam","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/breadandjam_small.png"},
  {"id":"bread_sandwich","name":"面包三明治","en":"BreadSandwich","tier":"prismatic","cat":"haste","short":"获得高额技能急速。施放一个技能持续会提供持续高额秒的高额比例移动速…","desc":"获得高额技能急速。施放一个技能持续会提供持续高额秒的高额比例移动速度。","score":85,"pinyin":"mbsmz bread sandwich","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/bread_sandwhich_small.png"},
  {"id":"buff_buddies","name":"霸符兄弟","en":"BuffBuddies","tier":"silver","cat":"haste","short":"你获得余烬之冠和洞悉之冠。为你自己提供技能急速和施法资源回复并使你…","desc":"你获得余烬之冠和洞悉之冠。为你自己提供技能急速和施法资源回复并使你的攻击对敌方英雄造成灼烧和减速。","score":75,"pinyin":"bfxd buff buddies","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/buffbuddies_small.png"},
  {"id":"cannon_fodder","name":"炮灰","en":"CannonFodder","tier":"silver","cat":"utility","short":"你会被一门大炮给发射进战斗中。","desc":"你会被一门大炮给发射进战斗中。","score":75,"pinyin":"ph cannon fodder","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/cannonfodder_small.png"},
  {"id":"cant_touch_this","name":"你摸不到","en":"CantTouchThis","tier":"prismatic","cat":"survivability","short":"施放你的终极技能会使你进入短时间的免疫伤害状态。","desc":"施放你的终极技能会使你进入短时间的免疫伤害状态。","score":85,"pinyin":"nmbd cant touch this","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/canttouchthis_small.png"},
  {"id":"castle","name":"王车易位","en":"Castle","tier":"silver","cat":"survivability","short":"获得召唤师技能王车易位。王车易位：与你的友军交换位置，并获得移动速…","desc":"获得召唤师技能王车易位。王车易位：与你的友军交换位置，并获得移动速度和一个护盾。","score":75,"pinyin":"wcyw castle","roles":["support"],"icon":"assets/ux/cherry/augments/icons/castle_small.png"},
  {"id":"celestial_body","name":"星界躯体","en":"CelestialBody","tier":"gold","cat":"survivability","short":"获得高额生命值，但你造成的伤害降低高额比例。","desc":"获得高额生命值，但你造成的伤害降低高额比例。","score":80,"pinyin":"xjqt celestial body","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/celestialbody_small.png"},
  {"id":"center_of_the_universe","name":"星原之准","en":"CenterOfTheUniverse","tier":"prismatic","cat":"damage","short":"多个卫星环绕于你，对途经的敌人们造成魔法伤害。","desc":"多个卫星环绕于你，对途经的敌人们造成魔法伤害。","score":85,"pinyin":"xyzz center of the universe","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/centeroftheuniverse_small.png"},
  {"id":"cerberus","name":"地狱三头犬","en":"Cerberus","tier":"prismatic","cat":"utility","short":"获得丛刃和强攻基石符文。","desc":"获得丛刃和强攻基石符文。","score":85,"pinyin":"dystq cerberus","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/cerberus_small.png"},
  {"id":"chauffeur","name":"专属司机","en":"Chauffeur","tier":"prismatic","cat":"onhit","short":"你附身于你的友军，并且无法自行移动。你的额外移动速度还会提供给你的…","desc":"你附身于你的友军，并且无法自行移动。你的额外移动速度还会提供给你的友军，并且你获得技能急速和攻击速度。","score":85,"pinyin":"zssj chauffeur","roles":["marksman","support"],"icon":"assets/ux/cherry/augments/icons/chauffeur_small.png"},
  {"id":"circleof_death","name":"死亡之环","en":"CircleofDeath","tier":"prismatic","cat":"survivability","short":"你造成的治疗效果和生命回复效果会对相距最近的那个敌方英雄造成一部分…","desc":"你造成的治疗效果和生命回复效果会对相距最近的那个敌方英雄造成一部分治疗数额的魔法伤害。","score":85,"pinyin":"swzh circleof death","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/circleofdeath_small.png"},
  {"id":"clothesline","name":"晾衣绳","en":"Clothesline","tier":"silver","cat":"damage","short":"有一条灵链连接着你的战队，不断地对它触碰到的敌人们造成魔法伤害。","desc":"有一条灵链连接着你的战队，不断地对它触碰到的敌人们造成魔法伤害。","score":75,"pinyin":"lys clothesline","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/clothesline_small.png"},
  {"id":"clown_college","name":"小丑学院","en":"ClownCollege","tier":"prismatic","cat":"damage","short":"获得召唤师技能欺诈魔术。欺诈魔术：你传送并变为隐形。你在隐形状态下…","desc":"获得召唤师技能欺诈魔术。欺诈魔术：你传送并变为隐形。你在隐形状态下的下一次攻击造成额外物理伤害。在你阵亡时，生成一个爆炸盒子来对附近的敌人们造成大量魔法伤害和恐惧。","score":85,"pinyin":"xcxy clown college","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/clowncollege_small.png"},
  {"id":"combo_master","name":"连招大师","en":"ComboMaster","tier":"gold","cat":"utility","short":"获得电刑和相位猛冲基石符文。","desc":"获得电刑和相位猛冲基石符文。","score":80,"pinyin":"lzds combo master","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/combomaster_small.png"},
  {"id":"contract_killer","name":"职业杀手","en":"ContractKiller","tier":"silver","cat":"damage","short":"每一回合，标记一个对方英雄。该英雄承受高额比例额外伤害并且在被击杀…","desc":"每一回合，标记一个对方英雄。该英雄承受高额比例额外伤害并且在被击杀时提供+高额金币。","score":75,"pinyin":"zyss contract killer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/contractkiller_small.png"},
  {"id":"courageofthe_colossus","name":"巨像的勇气","en":"CourageoftheColossus","tier":"prismatic","cat":"survivability","short":"定身或缚地一个敌方英雄后获得高额护盾值。","desc":"定身或缚地一个敌方英雄后获得高额护盾值。","score":85,"pinyin":"jxdyq courageofthe colossus","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/courageofthecolossus_small.png"},
  {"id":"critical_healing","name":"会心治疗","en":"CriticalHealing","tier":"gold","cat":"survivability","short":"你的治疗和护盾可以暴击，造成额外的高额。获得 高额比例暴击几率。","desc":"你的治疗和护盾可以暴击，造成额外的高额。获得 高额比例暴击几率。","score":80,"pinyin":"hxzl critical healing","roles":["marksman","support"],"icon":"assets/ux/cherry/augments/icons/criticalhealing_small.png"},
  {"id":"dark_blessing","name":"黑暗赐福","en":"DarkBlessing","tier":"gold","cat":"haste","short":"为一个友军提供治疗或护盾，会为你提供永久的诅咒能量。获得技能急速，…","desc":"为一个友军提供治疗或护盾，会为你提供永久的诅咒能量。获得技能急速，基于你的诅咒能量。","score":80,"pinyin":"hacf dark blessing","roles":["support"],"icon":"assets/ux/cherry/augments/icons/darkblessing_small.png"},
  {"id":"dashing","name":"全凭身法","en":"Dashing","tier":"prismatic","cat":"haste","short":"你的冲刺、跳跃、闪烁或传送类技能获得高额技能急速。","desc":"你的冲刺、跳跃、闪烁或传送类技能获得高额技能急速。","score":85,"pinyin":"qpsf dashing","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dashing_small.png"},
  {"id":"dawnbringers_resolve","name":"黎明使者的坚决","en":"DawnbringersResolve","tier":"gold","cat":"survivability","short":"在跌到高额比例生命值以下时，在高额秒内持续治疗高额。","desc":"在跌到高额比例生命值以下时，在高额秒内持续治疗高额。","score":80,"pinyin":"lmszdjj dawnbringers resolve","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dawnbringersresolve_small.png"},
  {"id":"deathtouch","name":"死亡触摸","en":"Deathtouch","tier":"gold","cat":"damage","short":"攻击敌方英雄时提供永久的诅咒能量并造成基于你诅咒能量的额外魔法伤害。","desc":"攻击敌方英雄时提供永久的诅咒能量并造成基于你诅咒能量的额外魔法伤害。","score":80,"pinyin":"swcm deathtouch","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/deathtouch_small.png"},
  {"id":"defensive_maneuvers","name":"防御计略","en":"DefensiveManeuvers","tier":"gold","cat":"survivability","short":"获得召唤师技能防御计略。防御计略会对你的战队施放屏障和治疗术。","desc":"获得召唤师技能防御计略。防御计略会对你的战队施放屏障和治疗术。","score":80,"pinyin":"fyjl defensive maneuvers","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/defensivemaneuvers_small.png"},
  {"id":"deft","name":"灵巧","en":"Deft","tier":"silver","cat":"onhit","short":"获得 高额比例攻击速度。","desc":"获得 高额比例攻击速度。","score":75,"pinyin":"lq deft","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/deft_small.png"},
  {"id":"dematerialize","name":"去质","en":"Dematerialize","tier":"silver","cat":"utility","short":"参与击杀后获得 高额适应之力，每回合每个英雄1次。在高额回合之后获…","desc":"参与击杀后获得 高额适应之力，每回合每个英雄1次。在高额回合之后获得这个强化符文，会获得 高额适应之力。","score":75,"pinyin":"qz dematerialize","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dematerialize_small.png"},
  {"id":"demons_dance","name":"魔鬼之舞","en":"DemonsDance","tier":"gold","cat":"utility","short":"获得迅捷步法和不灭之握基石符文。","desc":"获得迅捷步法和不灭之握基石符文。","score":80,"pinyin":"mgzw demons dance","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/demonsdance_small.png"},
  {"id":"desecrator","name":"亵渎者","en":"Desecrator","tier":"silver","cat":"survivability","short":"定身敌方英雄时为你提供永久的诅咒能量。获得护甲和魔抗，基于你的诅咒…","desc":"定身敌方英雄时为你提供永久的诅咒能量。获得护甲和魔抗，基于你的诅咒能量。","score":75,"pinyin":"xdz desecrator","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/desecrator_small.png"},
  {"id":"despoil","name":"剥夺","en":"Despoil","tier":"silver","cat":"utility","short":"冲刺或传送会为你提供诅咒能量，前提是有一个敌人在附近。获得受益于你…","desc":"冲刺或传送会为你提供诅咒能量，前提是有一个敌人在附近。获得受益于你的诅咒能量的移动速度。","score":75,"pinyin":"bd despoil","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/desecrator_small.png"},
  {"id":"die_another_day","name":"择日赴死","en":"DieAnotherDay","tier":"gold","cat":"utility","short":"获得召唤师技能择日赴死。择日赴死会生成一个持续4秒的地带，期间内其…","desc":"获得召唤师技能择日赴死。择日赴死会生成一个持续4秒的地带，期间内其中的单位都不会阵亡。","score":80,"pinyin":"zrfs die another day","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dieanotherday_small.png"},
  {"id":"dive_bomber","name":"俯冲轰炸","en":"DiveBomber","tier":"silver","cat":"damage","short":"你的队伍在每回合的第一次阵亡会爆炸，造成巨额真实伤害。","desc":"你的队伍在每回合的第一次阵亡会爆炸，造成巨额真实伤害。","score":75,"pinyin":"fchz dive bomber","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/divebomber_small.png"},
  {"id":"divine_intervention","name":"神圣干预","en":"DivineIntervention","tier":"gold","cat":"survivability","short":"战斗开始后的短时间内，召唤一颗护体星星。在它着陆时，你和附近的友军…","desc":"战斗开始后的短时间内，召唤一颗护体星星。在它着陆时，你和附近的友军们进入持续若干秒的免疫伤害状态。随后每高额秒自动施放这个效果。","score":80,"pinyin":"ssgy divine intervention","roles":["support"],"icon":"assets/ux/cherry/augments/icons/slowactingpainkillers_small.png"},
  {"id":"dont_blink","name":"唯快不破","en":"DontBlink","tier":"silver","cat":"damage","short":"你每比目标多10移动速度，则对其多造成高额比例额外伤害。","desc":"你每比目标多10移动速度，则对其多造成高额比例额外伤害。","score":75,"pinyin":"wkbp dont blink","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dontblink_small.png"},
  {"id":"dont_chase","name":"请勿追击","en":"DontChase","tier":"silver","cat":"damage","short":"你无视单位的碰撞体积并在身后留下一条剧毒踪迹，对其中的敌人造成魔法…","desc":"你无视单位的碰撞体积并在身后留下一条剧毒踪迹，对其中的敌人造成魔法伤害。","score":75,"pinyin":"qwzj dont chase","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/dontchase_small.png"},
  {"id":"doomsayer","name":"末日预言者","en":"Doomsayer","tier":"prismatic","cat":"utility","short":"用一个技能命中一个英雄，可为你提供永久的诅咒能量。获得适应之力，基…","desc":"用一个技能命中一个英雄，可为你提供永久的诅咒能量。获得适应之力，基于你的诅咒能量。","score":85,"pinyin":"mryyz doomsayer","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/doomsayer_small.png"},
  {"id":"draw_your_sword","name":"亮出你的剑","en":"DrawYourSword","tier":"prismatic","cat":"onhit","short":"你现在是近战。获得攻击力、生命值、攻击速度、生命偷取和移动速度 (…","desc":"你现在是近战。获得攻击力、生命值、攻击速度、生命偷取和移动速度 (基于你舍弃的攻击距离)。","score":85,"pinyin":"lcndj draw your sword","roles":["marksman","fighter"],"icon":"assets/ux/cherry/augments/icons/drawyoursword_small.png"},
  {"id":"dreadbringer","name":"恐惧使者","en":"Dreadbringer","tier":"prismatic","cat":"survivability","short":"获得一个光环，从其中每个的敌方英雄处持续收割永久的诅咒能量。获得最…","desc":"获得一个光环，从其中每个的敌方英雄处持续收割永久的诅咒能量。获得最大生命值，基于你的诅咒能量。","score":85,"pinyin":"kjsz dreadbringer","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/plaguebearer_small.png"},
  {"id":"dual_wield","name":"双刀流","en":"DualWield","tier":"prismatic","cat":"onhit","short":"在你攻击时，发射一个弩箭，它造成高额比例伤害并以高额比例效能施加你…","desc":"在你攻击时，发射一个弩箭，它造成高额比例伤害并以高额比例效能施加你的攻击特效。获得高额比例 总攻击速度。","score":85,"pinyin":"sdl dual wield","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/dualwield_small.png"},
  {"id":"earthwake","name":"大地苏醒","en":"Earthwake","tier":"prismatic","cat":"damage","short":"你的冲刺、闪烁或传送类技能会留下一条在1秒后爆炸的轨迹。","desc":"你的冲刺、闪烁或传送类技能会留下一条在1秒后爆炸的轨迹。","score":85,"pinyin":"ddsx earthwake","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/earthwake_small.png"},
  {"id":"energetic","name":"能量充沛","en":"Energetic","tier":"silver","cat":"survivability","short":"盈能的获取加快高额比例。触发盈能时会发射一个魔法飞弹，基于飞行距离…","desc":"盈能的获取加快高额比例。触发盈能时会发射一个魔法飞弹，基于飞行距离至多造成高额比例最大生命值的真实伤害。","score":75,"pinyin":"nlcp energetic","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/energetic_small.png"},
  {"id":"erosion","name":"侵蚀","en":"Erosion","tier":"silver","cat":"survivability","short":"对敌人造成伤害时会施加一层持续高额秒且可叠加的护甲和魔法抗性击碎效…","desc":"对敌人造成伤害时会施加一层持续高额秒且可叠加的护甲和魔法抗性击碎效果。","score":75,"pinyin":"qs erosion","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/erosion_small.png"},
  {"id":"esc_apade","name":"魔法转物理","en":"escAPADe","tier":"silver","cat":"utility","short":"将法术强度转化为额外攻击力。获得高额比例攻击力。","desc":"将法术强度转化为额外攻击力。获得高额比例攻击力。","score":75,"pinyin":"mfzwl esc apade","roles":["mage","fighter"],"icon":"assets/ux/cherry/augments/icons/escapade_small.png"},
  {"id":"ethereal_weapon","name":"虚幻武器","en":"EtherealWeapon","tier":"gold","cat":"onhit","short":"你的技能可施加攻击特效。","desc":"你的技能可施加攻击特效。","score":80,"pinyin":"xhwq ethereal weapon","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/etherealweapon_small.png"},
  {"id":"eureka","name":"尤里卡","en":"Eureka","tier":"prismatic","cat":"haste","short":"获得相当于高额比例法术强度的技能急速。","desc":"获得相当于高额比例法术强度的技能急速。","score":85,"pinyin":"ylk eureka","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/eureka_small.png"},
  {"id":"executioner","name":"裁决使","en":"Executioner","tier":"silver","cat":"survivability","short":"对生命值低于高额比例的敌人们多造成高额比例伤害。在参与击杀后重置你…","desc":"对生命值低于高额比例的敌人们多造成高额比例伤害。在参与击杀后重置你的基础技能。","score":75,"pinyin":"cjs executioner","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/executioner_small.png"},
  {"id":"extendo_arm","name":"弹簧飞爪","en":"ExtendoArm","tier":"gold","cat":"utility","short":"自动施放每12秒朝一个附近的敌方英雄发射一个布里茨的飞爪。","desc":"自动施放每12秒朝一个附近的敌方英雄发射一个布里茨的飞爪。","score":80,"pinyin":"dhfz extendo arm","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/extendoarm_small.png"},
  {"id":"fallen_aegis","name":"堕落圣盾","en":"FallenAegis","tier":"silver","cat":"damage","short":"带着一个持续高额秒的黑暗之盾开始战斗。黑暗之盾会格挡魔法伤害和定身…","desc":"带着一个持续高额秒的黑暗之盾开始战斗。黑暗之盾会格挡魔法伤害和定身效果。","score":75,"pinyin":"dlsd fallen aegis","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/fallenaegis_small.png"},
  {"id":"fan_the_hammer","name":"连拨击锤","en":"FanTheHammer","tier":"prismatic","cat":"onhit","short":"在你攻击时，发射高额个箭矢，每个造成物理伤害并施加你的攻击特效。","desc":"在你攻击时，发射高额个箭矢，每个造成物理伤害并施加你的攻击特效。","score":85,"pinyin":"lbjc fan the hammer","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/fanthehammer_small.png"},
  {"id":"feelthe_burn","name":"感受燃烧","en":"FeeltheBurn","tier":"prismatic","cat":"damage","short":"获得召唤师技能感受灼烧。感受灼烧会对所有附近的敌人们施放引燃和虚弱。","desc":"获得召唤师技能感受灼烧。感受灼烧会对所有附近的敌人们施放引燃和虚弱。","score":85,"pinyin":"gsrs feelthe burn","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/feeltheburn_small.png"},
  {"id":"fey_magic","name":"精怪魔法","en":"FeyMagic","tier":"prismatic","cat":"damage","short":"你的终极技能的伤害会对敌人造成持续若干秒的变形效果。","desc":"你的终极技能的伤害会对敌人造成持续若干秒的变形效果。","score":85,"pinyin":"jgmf fey magic","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/feymagic_small.png"},
  {"id":"fire_sale","name":"火爆甩卖","en":"FireSale","tier":"silver","cat":"utility","short":"立刻售出你的所有非任务装备，换取它们的高额比例直购价格。对那些打折…","desc":"立刻售出你的所有非任务装备，换取它们的高额比例直购价格。对那些打折购买的锻造器来说非常不错。","score":75,"pinyin":"hbsm fire sale","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/firesale_small.png"},
  {"id":"firebrand","name":"火上浇油","en":"Firebrand","tier":"gold","cat":"onhit","short":"你的攻击会施加一个可无限叠加的灼烧攻击特效，持续造成伤害。","desc":"你的攻击会施加一个可无限叠加的灼烧攻击特效，持续造成伤害。","score":80,"pinyin":"hsjy firebrand","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/firebrand_small.png"},
  {"id":"firefox","name":"火狐","en":"Firefox","tier":"silver","cat":"damage","short":"自动施放；获得移动速度并召唤3道烈焰环绕于你，瞄准距离内相距最近的…","desc":"自动施放；获得移动速度并召唤3道烈焰环绕于你，瞄准距离内相距最近的那个可见英雄并造成魔法伤害。","score":75,"pinyin":"hh firefox","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/firfox_small.png"},
  {"id":"first_aid_kit","name":"急救用具","en":"FirstAidKit","tier":"silver","cat":"survivability","short":"获得高额比例治疗和护盾强度。","desc":"获得高额比例治疗和护盾强度。","score":75,"pinyin":"jjyj first aid kit","roles":["support"],"icon":"assets/ux/cherry/augments/icons/firstaidkit_small.png"},
  {"id":"flashy","name":"闪现向前","en":"Flashy","tier":"gold","cat":"haste","short":"你的闪现有高额层充能，并且冷却时间为高额秒。","desc":"你的闪现有高额层充能，并且冷却时间为高额秒。","score":80,"pinyin":"sxxq flashy","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/flashy_small.png"},
  {"id":"from_beginning_to_end","name":"有始有终","en":"FromBeginningToEnd","tier":"gold","cat":"utility","short":"获得先攻和黑暗收割基石符文。","desc":"获得先攻和黑暗收割基石符文。","score":80,"pinyin":"ysyz from beginning to end","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/frombeginningtoend_small.png"},
  {"id":"frost_wraith","name":"冰霜 幽灵","en":"FrostWraith","tier":"silver","cat":"utility","short":"每高额秒，自动施放高额秒禁锢给附近的敌人们。","desc":"每高额秒，自动施放高额秒禁锢给附近的敌人们。","score":75,"pinyin":"bsyl frost wraith","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/frostwraith_small.png"},
  {"id":"fruits_of_your_labor","name":"你的劳动果实","en":"FruitsOfYourLabor","tier":"silver","cat":"utility","short":"能量花卉在你身上的效能提升高额比例，并且还会分享给你的友军。","desc":"能量花卉在你身上的效能提升高额比例，并且还会分享给你的友军。","score":75,"pinyin":"ndldgs fruits of your labor","roles":["support"],"icon":"assets/ux/cherry/augments/icons/fruitarian_small.png"},
  {"id":"gamba_anvil","name":"财运锻造器","en":"GambaAnvil","tier":"prismatic","cat":"utility","short":"获得高额金币并降低所有锻造器的价格。棱彩锻造器：-高额金币；传说锻…","desc":"获得高额金币并降低所有锻造器的价格。棱彩锻造器：-高额金币；传说锻造器：-高额金币；属性锻造器：-高额金币；从锻造器中获得的装备的售价降低500金币。","score":85,"pinyin":"cydzq gamba anvil","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/thiefsgloves_small.png"},
  {"id":"giant_slayer","name":"巨人杀手","en":"GiantSlayer","tier":"prismatic","cat":"damage","short":"体型变小，获得移动速度，并基于敌方英雄体型大于你的程度造成额外伤害。","desc":"体型变小，获得移动速度，并基于敌方英雄体型大于你的程度造成额外伤害。","score":85,"pinyin":"jrss giant slayer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/giantslayer_small.png"},
  {"id":"goliath","name":"歌利亚巨人","en":"Goliath","tier":"prismatic","cat":"survivability","short":"体型变大，获得高额比例生命值和高额比例适应之力。","desc":"体型变大，获得高额比例生命值和高额比例适应之力。","score":85,"pinyin":"glyjr goliath","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/goliath_small.png"},
  {"id":"goredrink","name":"渴血","en":"Goredrink","tier":"silver","cat":"survivability","short":"获得高额比例全能吸血。","desc":"获得高额比例全能吸血。","score":75,"pinyin":"kx goredrink","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/goredrink_small.png"},
  {"id":"grievous_venom","name":"烈性毒液","en":"GrievousVenom","tier":"silver","cat":"survivability","short":"对一名敌方英雄造成伤害时，会使其获得的任何护盾降低，并施加重伤，从…","desc":"对一名敌方英雄造成伤害时，会使其获得的任何护盾降低，并施加重伤，从而降低其受到的任何治疗效果。","score":75,"pinyin":"lxdy grievous venom","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/grevious_venmon_small.png"},
  {"id":"guilty_pleasure","name":"恶趣味","en":"GuiltyPleasure","tier":"silver","cat":"survivability","short":"定身或缚地敌方英雄时对你进行治疗。","desc":"定身或缚地敌方英雄时对你进行治疗。","score":75,"pinyin":"eqw guilty pleasure","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/guiltypleasure_small.png"},
  {"id":"hat_trick","name":"帽子戏法","en":"HatTrick","tier":"gold","cat":"survivability","short":"即刻获得高额顶帽子，并且帽子饮品的价格降低高额。在受到将使你的生命…","desc":"即刻获得高额顶帽子，并且帽子饮品的价格降低高额。在受到将使你的生命值跌入高额比例以下的伤害时，获得移动速度和护盾值，但失去一顶帽子。","score":80,"pinyin":"mzxf hat trick","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/hattrick_small.png"},
  {"id":"heavy_hitter","name":"重量级打击手","en":"HeavyHitter","tier":"silver","cat":"survivability","short":"你的攻击造成相当于你高额比例最大生命值的额外物理伤害。","desc":"你的攻击造成相当于你高额比例最大生命值的额外物理伤害。","score":75,"pinyin":"zljdjs heavy hitter","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/heavyhitter_small.png"},
  {"id":"hive_mind","name":"蜂巢思维","en":"HiveMind","tier":"prismatic","cat":"damage","short":"每回合开始时有高额只【小蜜蜂】。通过收集花朵来获得额外的【小蜜蜂】…","desc":"每回合开始时有高额只【小蜜蜂】。通过收集花朵来获得额外的【小蜜蜂】。伤害一个敌方英雄时，将派出一只【小蜜蜂】，它在抵达后的高额秒里持续造成高额魔法伤害，然后会折返。","score":85,"pinyin":"fcsw hive mind","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/hive_mind_small.png"},
  {"id":"hold_very_still","name":"纹丝不动","en":"HoldVeryStill","tier":"silver","cat":"damage","short":"获得游击队军备；原地不动会使你变为隐形，持续到你移动为止。离开这个…","desc":"获得游击队军备；原地不动会使你变为隐形，持续到你移动为止。离开这个隐形状态时，会使你的下一次攻击造成额外魔法伤害。","score":75,"pinyin":"wsbd hold very still","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/holdverystill_small.png"},
  {"id":"holy_fire","name":"圣火","en":"HolyFire","tier":"gold","cat":"survivability","short":"你的治疗或护盾会对一个附近的敌人施加一层无限叠加的灼烧，在若干秒内…","desc":"你的治疗或护盾会对一个附近的敌人施加一层无限叠加的灼烧，在若干秒内持续造成百分比最大生命值的魔法伤害。","score":80,"pinyin":"sh holy fire","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/holyfire_small.png"},
  {"id":"homeguard","name":"家园卫士","en":"Homeguard","tier":"silver","cat":"damage","short":"获得高额比例移动速度，在受到伤害后失效高额秒。","desc":"获得高额比例移动速度，在受到伤害后失效高额秒。","score":75,"pinyin":"jyws homeguard","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/homeguard_small.png"},
  {"id":"hybrid","name":"双管齐下","en":"Hybrid","tier":"gold","cat":"damage","short":"当你用一次攻击造成伤害时，你的下一个技能造成的伤害提升高额比例。当…","desc":"当你用一次攻击造成伤害时，你的下一个技能造成的伤害提升高额比例。当你用一个技能造成伤害时，你的下一次攻击造成的伤害提升高额比例。","score":80,"pinyin":"sgqx hybrid","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/hybrid_small.png"},
  {"id":"ice_cold","name":"冰寒","en":"IceCold","tier":"silver","cat":"utility","short":"你的减速效果可使移动速度降低额外的高额。","desc":"你的减速效果可使移动速度降低额外的高额。","score":75,"pinyin":"bh ice cold","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/icecold_small.png"},
  {"id":"impassable","name":"不动如山","en":"Impassable","tier":"gold","cat":"utility","short":"获得余震和冰川增幅基石符文。","desc":"获得余震和冰川增幅基石符文。","score":80,"pinyin":"bdrs impassable","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/impassable_small.png"},
  {"id":"infernal_conduit","name":"炼狱导管","en":"InfernalConduit","tier":"prismatic","cat":"haste","short":"你的技能会施加一层可无限叠加的灼烧，持续造成魔法伤害。你的灼烧效果…","desc":"你的技能会施加一层可无限叠加的灼烧，持续造成魔法伤害。你的灼烧效果会降低你各基础技能的冷却时间。","score":85,"pinyin":"lydg infernal conduit","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/infernalconduit_small.png"},
  {"id":"infernal_soul","name":"炼狱龙魂","en":"InfernalSoul","tier":"silver","cat":"damage","short":"你获得炼狱龙魂，使用技能或攻击命中敌人时造成额外伤害。","desc":"你获得炼狱龙魂，使用技能或攻击命中敌人时造成额外伤害。","score":75,"pinyin":"lylh infernal soul","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/infernalsoul_small.png"},
  {"id":"its_critical","name":"关键暴击","en":"ItsCritical","tier":"gold","cat":"onhit","short":"获得高额比例暴击几率。","desc":"获得高额比例暴击几率。","score":80,"pinyin":"gjbj its critical","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/itscritical_small.png"},
  {"id":"its_killing_time","name":"杀戮时间到了","en":"ItsKillingTime","tier":"gold","cat":"damage","short":"在施放你的终极技能后，将所有敌人打上死亡标记。对带标记的敌人造成伤…","desc":"在施放你的终极技能后，将所有敌人打上死亡标记。对带标记的敌人造成伤害时，会将一部分已造成伤害储存起来，然后在标记结束时将已储存的伤害引爆。","score":80,"pinyin":"slsjdl its killing time","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/itskillingtime_small.png"},
  {"id":"jeweled_gauntlet","name":"珠光护手","en":"JeweledGauntlet","tier":"prismatic","cat":"onhit","short":"你的技能可以造成暴击。获得高额比例暴击几率。","desc":"你的技能可以造成暴击。获得高额比例暴击几率。","score":85,"pinyin":"zghs jeweled gauntlet","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/jeweledgauntlet_small.png"},
  {"id":"juice_box","name":"果汁盒","en":"JuiceBox","tier":"silver","cat":"utility","short":"每回合，你的战队中的每个人都获得高额饮品。","desc":"每回合，你的战队中的每个人都获得高额饮品。","score":75,"pinyin":"gzh juice box","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/juicebox_small.png"},
  {"id":"keystone_conjurer","name":"基石法师","en":"KeystoneConjurer","tier":"gold","cat":"utility","short":"获得召唤：艾黎和奥术彗星基石符文。","desc":"获得召唤：艾黎和奥术彗星基石符文。","score":80,"pinyin":"jsfs keystone conjurer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/keystoneconjurer_small.png"},
  {"id":"laser_eyes","name":"镭射眼","en":"LaserEyes","tier":"prismatic","cat":"damage","short":"你正在面对的方向会出现一道镭射光束，可造成持续的魔法伤害。","desc":"你正在面对的方向会出现一道镭射光束，可造成持续的魔法伤害。","score":85,"pinyin":"lsy laser eyes","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/lasereyes_small.png"},
  {"id":"leg_day","name":"练腿日","en":"LegDay","tier":"silver","cat":"utility","short":"获得高额移动速度和高额比例减速抗性。","desc":"获得高额移动速度和高额比例减速抗性。","score":75,"pinyin":"ltr leg day","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/legday_small.png"},
  {"id":"light_warden","name":"光明守望者","en":"LightWarden","tier":"gold","cat":"survivability","short":"每几秒，朝你的友军自动施放一道防护之光，为你自身及其途经的友军提供…","desc":"每几秒，朝你的友军自动施放一道防护之光，为你自身及其途经的友军提供护盾，然后折返并重复该效果。","score":80,"pinyin":"gmswz light warden","roles":["support"],"icon":"assets/ux/cherry/augments/icons/lightwarden_small.png"},
  {"id":"lightem_up","name":"点亮他们！","en":"LightemUp","tier":"silver","cat":"onhit","short":"每第4次攻击造成额外魔法伤害攻击特效。","desc":"每第4次攻击造成额外魔法伤害攻击特效。","score":75,"pinyin":"dlsm lightem up","roles":["mage","marksman"],"icon":"assets/ux/cherry/augments/icons/lightemup_small.png"},
  {"id":"lightning_strikes","name":"闪电打击","en":"LightningStrikes","tier":"gold","cat":"onhit","short":"获得高额比例总攻击速度。在高额攻击次数/秒时，造成额外的魔法伤害 …","desc":"获得高额比例总攻击速度。在高额攻击次数/秒时，造成额外的魔法伤害 攻击特效。","score":80,"pinyin":"sddj lightning strikes","roles":["mage","marksman"],"icon":"assets/ux/cherry/augments/icons/lightningstrikes_small.png"},
  {"id":"mad_scientist","name":"科学狂人","en":"MadScientist","tier":"prismatic","cat":"haste","short":"每回合，你要么变大(适应之力和生命值)要么变小(技能急速和移动速度…","desc":"每回合，你要么变大(适应之力和生命值)要么变小(技能急速和移动速度)。","score":85,"pinyin":"kxkr mad scientist","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/madscientist_small.png"},
  {"id":"magic_missile","name":"魔法飞弹","en":"MagicMissile","tier":"gold","cat":"survivability","short":"用一个技能造成伤害时，会发射高额个魔法飞弹，每个造成百分比最大生命…","desc":"用一个技能造成伤害时，会发射高额个魔法飞弹，每个造成百分比最大生命值的真实伤害。","score":80,"pinyin":"mffd magic missile","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/magicmissile_small.png"},
  {"id":"magical_girl","name":"魔法少女","en":"MagicalGirl","tier":"prismatic","cat":"damage","short":"每回合会有一颗星星坠落，拾取它即可使你变身为一个强大的魔法少女。作…","desc":"每回合会有一颗星星坠落，拾取它即可使你变身为一个强大的魔法少女。作为一个魔法少女，星星会如雨般落在你和你敌人们的周围，造成魔法伤害。","score":85,"pinyin":"mfsn magical girl","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/magic_girl_small.png"},
  {"id":"marksmage","name":"神射法师","en":"Marksmage","tier":"gold","cat":"damage","short":"你的攻击造成相当于你高额比例法术强度的额外物理伤害。","desc":"你的攻击造成相当于你高额比例法术强度的额外物理伤害。","score":80,"pinyin":"ssfs marksmage","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/marksmage_small.png"},
  {"id":"masterof_duality","name":"物法皆修","en":"MasterofDuality","tier":"prismatic","cat":"utility","short":"你的每次攻击为你提供法术强度攻击特效，并且你的每次技能为你提供攻击…","desc":"你的每次攻击为你提供法术强度攻击特效，并且你的每次技能为你提供攻击力，持续到战斗结束。","score":85,"pinyin":"wfjx masterof duality","roles":["mage","marksman","fighter"],"icon":"assets/ux/cherry/augments/icons/masterofduality_small.png"},
  {"id":"mindto_matter","name":"由心及物","en":"MindtoMatter","tier":"silver","cat":"survivability","short":"使你的最大生命值提升，数额相当于你一半的法力值。","desc":"使你的最大生命值提升，数额相当于你一半的法力值。","score":75,"pinyin":"yxjw mindto matter","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/mindtomatter_small.png"},
  {"id":"minionmancer","name":"仆从大师","en":"Minionmancer","tier":"gold","cat":"survivability","short":"你的召唤物获得高额比例体型提升、生命值和伤害。","desc":"你的召唤物获得高额比例体型提升、生命值和伤害。","score":80,"pinyin":"pcds minionmancer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/minionmancer_small.png"},
  {"id":"mirror_image","name":"镜花水月","en":"MirrorImage","tier":"silver","cat":"survivability","short":"当你跌下高额比例生命值时，暂时隐形并生成你自己的4个复制体。","desc":"当你跌下高额比例生命值时，暂时隐形并生成你自己的4个复制体。","score":75,"pinyin":"jhsy mirror image","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/mirrorimage_small.png"},
  {"id":"mountain_soul","name":"山脉龙魂","en":"MountainSoul","tier":"silver","cat":"survivability","short":"你获得山脉龙魂，在脱离战斗之后获得一个持续一小段时间的护盾。","desc":"你获得山脉龙魂，在脱离战斗之后获得一个持续一小段时间的护盾。","score":75,"pinyin":"smlh mountain soul","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/mountainsoul_small.png"},
  {"id":"mystic_punch","name":"秘术冲拳","en":"MysticPunch","tier":"prismatic","cat":"onhit","short":"攻击特效使你的各个技能的冷却时间缩减高额秒。","desc":"攻击特效使你的各个技能的冷却时间缩减高额秒。","score":85,"pinyin":"mscq mystic punch","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/mysticpunch_small.png"},
  {"id":"nesting_doll","name":"套娃","en":"NestingDoll","tier":"prismatic","cat":"survivability","short":"获得高额额外复活次数，并且在你阵亡之后开始复活你自己。在你复活时，…","desc":"获得高额额外复活次数，并且在你阵亡之后开始复活你自己。在你复活时，击退你周围的敌人们，并且变得更小并且具有降低过的最大生命值。","score":85,"pinyin":"tw nesting doll","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/nesting_doll_small.png"},
  {"id":"now_you_see_me","name":"位移魔术","en":"NowYouSeeMe","tier":"silver","cat":"utility","short":"获得召唤师技能位移魔术。位移魔术可将你传送回你最后一个移动技能的初…","desc":"获得召唤师技能位移魔术。位移魔术可将你传送回你最后一个移动技能的初始位置。","score":75,"pinyin":"wyms now you see me","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/nowyouseeme_small.png"},
  {"id":"numb_to_pain","name":"疼痛钝感","en":"NumbToPain","tier":"silver","cat":"damage","short":"你所受的高额比例伤害会转而在高额秒里持续发生(远程英雄为高额比例)。","desc":"你所受的高额比例伤害会转而在高额秒里持续发生(远程英雄为高额比例)。","score":75,"pinyin":"ttdg numb to pain","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/numbtopain_small.png"},
  {"id":"oathsworn","name":"誓约者","en":"Oathsworn","tier":"gold","cat":"utility","short":"将闪人替换为命运的召唤。命运的召唤会将你的友军变为不可被选取状态，…","desc":"将闪人替换为命运的召唤。命运的召唤会将你的友军变为不可被选取状态，持续至多4秒。你的友军可以自行脱身，从而击退敌人们。","score":80,"pinyin":"syz oathsworn","roles":["support"],"icon":"assets/ux/cherry/augments/icons/oathsworn_small.png"},
  {"id":"ocean_soul","name":"海洋龙魂","en":"OceanSoul","tier":"silver","cat":"damage","short":"获得【海洋龙魂】，在对敌方英雄造成伤害后提供高额的生命和法力回复。","desc":"获得【海洋龙魂】，在对敌方英雄造成伤害后提供高额的生命和法力回复。","score":75,"pinyin":"hylh ocean soul","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/oceansoul_small.png"},
  {"id":"ok_boomerang","name":"回力OK镖","en":"OkBoomerang","tier":"gold","cat":"utility","short":"每高额秒朝着一个附近的敌人自动施放投掷一个回力镖。","desc":"每高额秒朝着一个附近的敌人自动施放投掷一个回力镖。","score":80,"pinyin":"hlokb ok boomerang","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/okboomerang_small.png"},
  {"id":"omni_soul","name":"全能龙魂","en":"OmniSoul","tier":"prismatic","cat":"utility","short":"获得高额个随机龙魂。","desc":"获得高额个随机龙魂。","score":85,"pinyin":"qnlh omni soul","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/omnisoul_small.png"},
  {"id":"orbital_laser","name":"轨道镭射","en":"OrbitalLaser","tier":"prismatic","cat":"survivability","short":"将召唤师技能【闪人】替换为轨道镭射。在一阵延迟后，召唤一道轨道镭射…","desc":"将召唤师技能【闪人】替换为轨道镭射。在一阵延迟后，召唤一道轨道镭射光束落下，在高额秒里持续造成高额比例最大生命值的真实伤害外加高额魔法伤害。","score":85,"pinyin":"gdls orbital laser","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/orbitallaser_small.png"},
  {"id":"outlaws_grit","name":"狂徒豪气","en":"OutlawsGrit","tier":"gold","cat":"survivability","short":"在使用一次冲刺、闪烁或传送之后，你获得护甲和魔法抗性。","desc":"在使用一次冲刺、闪烁或传送之后，你获得护甲和魔法抗性。","score":80,"pinyin":"kthq outlaws grit","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/outlawsgrit_small.png"},
  {"id":"overflow","name":"溢流","en":"Overflow","tier":"gold","cat":"survivability","short":"你的法力消耗翻倍。你的技能的治疗效果、护盾效果和伤害获得提升，提升…","desc":"你的法力消耗翻倍。你的技能的治疗效果、护盾效果和伤害获得提升，提升幅度基于你的最大法力值。","score":80,"pinyin":"yl overflow","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/overflow_small.png"},
  {"id":"pandoras_box","name":"潘朵拉的盒子","en":"PandorasBox","tier":"prismatic","cat":"utility","short":"将你的所有强化符文变为随机的棱彩阶强化符文。","desc":"将你的所有强化符文变为随机的棱彩阶强化符文。","score":85,"pinyin":"pdldhz pandoras box","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/pandoras_box_small.png"},
  {"id":"panic_room","name":"避难所","en":"PanicRoom","tier":"silver","cat":"survivability","short":"每场战斗仅触发一次，当你即将阵亡时，转而化为一个精魂，将你自身设置…","desc":"每场战斗仅触发一次，当你即将阵亡时，转而化为一个精魂，将你自身设置为高额比例生命值，并传送到竞技场内的一个随机地点。","score":75,"pinyin":"bns panic room","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/panic_room_small.png"},
  {"id":"parasitic_mutation","name":"寄生突变","en":"ParasiticMutation","tier":"silver","cat":"haste","short":"每回合，这个会突变为你对手们的强化符文之一。仅会突变为你能够刷新到…","desc":"每回合，这个会突变为你对手们的强化符文之一。仅会突变为你能够刷新到的强化符文。","score":75,"pinyin":"jstb parasitic mutation","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/parasiticmutation_small.png"},
  {"id":"parasitic_relationship","name":"寄生关系","en":"ParasiticRelationship","tier":"gold","cat":"utility","short":"寄生关系官方强化符文","desc":"寄生关系官方强化符文","score":80,"pinyin":"jsgx parasitic relationship","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/parasiticrelationship_small.png"},
  {"id":"perseverance","name":"坚韧","en":"Perseverance","tier":"gold","cat":"survivability","short":"获得巨幅提升的生命回复，这个数额会在低生命值时进一步提升。","desc":"获得巨幅提升的生命回复，这个数额会在低生命值时进一步提升。","score":80,"pinyin":"jr perseverance","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/perseverance_small.png"},
  {"id":"phenomenal_evil","name":"超凡邪恶","en":"PhenomenalEvil","tier":"gold","cat":"utility","short":"在你用一个技能命中敌人时永久提供高额法术强度。如果在高额回合之后拿…","desc":"在你用一个技能命中敌人时永久提供高额法术强度。如果在高额回合之后拿取，则获得高额法术强度。","score":80,"pinyin":"cfxe phenomenal evil","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/phenomenalevil_small.png"},
  {"id":"prismatic_egg","name":"棱彩蛋","en":"PrismaticEgg","tier":"prismatic","cat":"utility","short":"参与击杀时获得高额层，每回合每个英雄仅触发一次此效果。在高额层之后…","desc":"参与击杀时获得高额层，每回合每个英雄仅触发一次此效果。在高额层之后，这会孵化成一个棱彩装备锻造器、棱彩阶强化符文、以及一个棱彩阶属性锻造器。","score":85,"pinyin":"lcd prismatic egg","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_prismaticegg_small.png"},
  {"id":"quantum_computing","name":"量子计算","en":"QuantumComputing","tier":"prismatic","cat":"survivability","short":"周期性地在你周围自动施放一次巨型斩击，造成物理伤害。被外沿命中的敌…","desc":"周期性地在你周围自动施放一次巨型斩击，造成物理伤害。被外沿命中的敌人会被减速、受到额外伤害、并治疗你。","score":85,"pinyin":"lzjs quantum computing","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quantumcomputing_small.png"},
  {"id":"quest_angelof_retribution","name":"任务：惩戒天使","en":"Quest_AngelofRetribution","tier":"gold","cat":"survivability","short":"需求：给友军治疗或预防高额伤害。奖励：获得高额比例攻击速度，并且你…","desc":"需求：给友军治疗或预防高额伤害。奖励：获得高额比例攻击速度，并且你的攻击造成相当于高额比例治疗/护盾强度的额外魔法伤害。","score":80,"pinyin":"rwcjts quest angelof retribution","roles":["mage","marksman","support"],"icon":"assets/ux/cherry/augments/icons/quest_angelofretribution_small.png"},
  {"id":"quest_mad_hatter","name":"任务：疯狂帽子人","en":"Quest_MadHatter","tier":"gold","cat":"survivability","short":"需求：在战斗结束时戴着高额顶帽子。奖励：从每顶帽子获得适应之力、护…","desc":"需求：在战斗结束时戴着高额顶帽子。奖励：从每顶帽子获得适应之力、护甲、魔法抗性、韧性，以及移动速度。","score":80,"pinyin":"rwfkmzr quest mad hatter","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/mad_hatter_small.png"},
  {"id":"quest_rite_of_the_forge_god","name":"任务：熔铸之神的仪式","en":"Quest_RiteOfTheForgeGod","tier":"prismatic","cat":"quest","short":"需求：购买高额个装备锻造器。奖励：你的所有装备升级为杰作装备，提高…","desc":"需求：购买高额个装备锻造器。奖励：你的所有装备升级为杰作装备，提高其高额比例属性。","score":85,"pinyin":"rwrzzsdys quest rite of the forge god","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_rite_of_the_forge_god_small.png"},
  {"id":"quest_steel_your_heart","name":"任务：钢化你心","en":"Quest_SteelYourHeart","tier":"gold","cat":"quest","short":"需求：持有【心之钢】且层数在高额层或以上。奖励：将你的心之钢层数乘…","desc":"需求：持有【心之钢】且层数在高额层或以上。奖励：将你的心之钢层数乘以高额。使你的生命回复提升高额比例x你的【心之钢】层数。","score":80,"pinyin":"rwghnx quest steel your heart","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_steelyourheart_small.png"},
  {"id":"quest_three_sacred_treasures","name":"任务：三圣宝","en":"Quest_ThreeSacredTreasures","tier":"gold","cat":"quest","short":"需求：持有【无尽之刃】、【困惑】和【海克斯科技枪刃】。奖励：芸阿娜…","desc":"需求：持有【无尽之刃】、【困惑】和【海克斯科技枪刃】。奖励：芸阿娜的攻击被替换为造成混合伤害的激光。","score":80,"pinyin":"rwssb quest three sacred treasures","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/threesacredtreasures_small.png"},
  {"id":"quest_urfs_champion","name":"任务：海牛阿福的勇士","en":"Quest_UrfsChampion","tier":"gold","cat":"quest","short":"需求：参与击杀高额次。奖励：金铲铲","desc":"需求：参与击杀高额次。奖励：金铲铲","score":80,"pinyin":"rwhnafdys quest urfs champion","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_urfschampion_small.png"},
  {"id":"quest_wooglets_witchcap","name":"任务：沃格勒特的巫师帽","en":"Quest_WoogletsWitchcap","tier":"prismatic","cat":"quest","short":"立刻：获得无用大棒。需求：持有灭世者的死亡之帽和中娅沙漏。奖励:获…","desc":"立刻：获得无用大棒。需求：持有灭世者的死亡之帽和中娅沙漏。奖励:获得沃格勒特的巫师帽。","score":85,"pinyin":"rwwgltdwsm quest wooglets witchcap","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_woogletswitchcap_small.png"},
  {"id":"rabble_rousing","name":"古式佳酿","en":"RabbleRousing","tier":"gold","cat":"survivability","short":"使用一个技能时会回复高额生命值。","desc":"使用一个技能时会回复高额生命值。","score":80,"pinyin":"gsjn rabble rousing","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/rabblerousing_small.png"},
  {"id":"raid_boss","name":"副本BOSS","en":"RaidBoss","tier":"prismatic","cat":"survivability","short":"你每个回合开始时被封印。在被封印的状态下，你拥有巨额伤害减免并持续…","desc":"你每个回合开始时被封印。在被封印的状态下，你拥有巨额伤害减免并持续积攒体型和力量。当你解除封印时，击退敌人们并获得护盾。","score":85,"pinyin":"fbboss raid boss","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/raidboss_small.png"},
  {"id":"recursion","name":"循环往复","en":"Recursion","tier":"gold","cat":"haste","short":"获得高额技能急速。","desc":"获得高额技能急速。","score":80,"pinyin":"xhwf recursion","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/recursion_small.png"},
  {"id":"repulsor","name":"退敌力场","en":"Repulsor","tier":"silver","cat":"survivability","short":"在你跌下高额比例或高额比例生命值时，附近的敌人们会被击退。","desc":"在你跌下高额比例或高额比例生命值时，附近的敌人们会被击退。","score":75,"pinyin":"tdlc repulsor","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/repulsor_small.png"},
  {"id":"restart","name":"重启","en":"Restart","tier":"gold","cat":"haste","short":"你的非终极技能每高额秒自动刷新一次。","desc":"你的非终极技能每高额秒自动刷新一次。","score":80,"pinyin":"zq restart","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/restart_small.png"},
  {"id":"restless_restoration","name":"无休回复","en":"RestlessRestoration","tier":"gold","cat":"survivability","short":"你在移动时持续获得治疗。","desc":"你在移动时持续获得治疗。","score":80,"pinyin":"wxhf restless restoration","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/restlessrestoration_small.png"},
  {"id":"righteous_fury","name":"正义之怒","en":"RighteousFury","tier":"prismatic","cat":"survivability","short":"治疗或护盾会提高你高额比例技能伤害，回合内可无限叠加层数。","desc":"治疗或护盾会提高你高额比例技能伤害，回合内可无限叠加层数。","score":85,"pinyin":"zyzn righteous fury","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/righteous_fury_small.png"},
  {"id":"scopiest_weapons","name":"最万用的瞄准镜","en":"ScopiestWeapons","tier":"prismatic","cat":"onhit","short":"获得高额攻击距离。","desc":"获得高额攻击距离。","score":85,"pinyin":"zwydmzj scopiest weapons","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/scopiestweapons_small.png"},
  {"id":"searing_dawn","name":"炽烈黎明","en":"SearingDawn","tier":"gold","cat":"damage","short":"你的技能会标记敌人，使其在被你的友军的下一个攻击或技能命中时会受到…","desc":"你的技能会标记敌人，使其在被你的友军的下一个攻击或技能命中时会受到额外魔法伤害。","score":80,"pinyin":"cllm searing dawn","roles":["mage","support"],"icon":"assets/ux/cherry/augments/icons/searingdawn_small.png"},
  {"id":"self_destruct","name":"自我毁灭","en":"SelfDestruct","tier":"silver","cat":"damage","short":"每高额秒自动施放，在你的身上黏附一个炸弹，在爆炸时，对附近的敌人们…","desc":"每高额秒自动施放，在你的身上黏附一个炸弹，在爆炸时，对附近的敌人们造成巨额真实伤害和击飞效果。","score":75,"pinyin":"zwhm self destruct","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/selfdestruct_small.png"},
  {"id":"serve_beyond_death","name":"超越死亡的效劳","en":"ServeBeyondDeath","tier":"silver","cat":"survivability","short":"在你每回合第一次即将阵亡时，转而回满生命值并持续衰减。在你的生命值…","desc":"在你每回合第一次即将阵亡时，转而回满生命值并持续衰减。在你的生命值正在衰减的状态下，参与击杀一名敌方英雄后，会使衰减停止。","score":75,"pinyin":"cyswdxl serve beyond death","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/servebeyonddeath_small.png"},
  {"id":"shadow_runner","name":"暗影疾奔","en":"ShadowRunner","tier":"silver","cat":"utility","short":"在使用一个冲刺、跳跃、闪烁或传送类技能或离开潜行状态之后，获得持续…","desc":"在使用一个冲刺、跳跃、闪烁或传送类技能或离开潜行状态之后，获得持续高额秒的高额移动速度。","score":75,"pinyin":"ayjb shadow runner","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/shadowrunner_small.png"},
  {"id":"shrink_ray","name":"缩小射线","en":"ShrinkRay","tier":"gold","cat":"onhit","short":"你的攻击会将目标的伤害与体型削减高额比例攻击特效。","desc":"你的攻击会将目标的伤害与体型削减高额比例攻击特效。","score":80,"pinyin":"sxsx shrink ray","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/shrinkray_small.png"},
  {"id":"silver_spoon","name":"银汤匙","en":"SilverSpoon","tier":"silver","cat":"damage","short":"你每有1个白银阶强化符文，就会获得伤害提升。","desc":"你每有1个白银阶强化符文，就会获得伤害提升。","score":75,"pinyin":"yts silver spoon","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/silver_spoon_small.png"},
  {"id":"skilled_sniper","name":"老练狙神","en":"SkilledSniper","tier":"gold","cat":"haste","short":"用一个非终极技能命中一个远处的敌人时，将这个技能的冷却时间巨幅缩短。","desc":"用一个非终极技能命中一个远处的敌人时，将这个技能的冷却时间巨幅缩短。","score":80,"pinyin":"lljs skilled sniper","roles":["mage","assassin"],"icon":"assets/ux/cherry/augments/icons/skilledsniper_small.png"},
  {"id":"slap_around","name":"扇巴掌","en":"SlapAround","tier":"silver","cat":"utility","short":"每当你定身或缚地一个敌人时，获得持续到回合结束的高额适应之力。","desc":"每当你定身或缚地一个敌人时，获得持续到回合结束的高额适应之力。","score":75,"pinyin":"sbz slap around","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/slaparound_small.png"},
  {"id":"slime_time","name":"史莱姆时间","en":"SlimeTime","tier":"silver","cat":"survivability","short":"每几秒，自动施放来自你身体的一团粘液，对附近的敌人们造成魔法伤害。…","desc":"每几秒，自动施放来自你身体的一团粘液，对附近的敌人们造成魔法伤害。 ；如果你命中了一个英雄，则会分泌出一个液团，走到液团上会治疗你。","score":75,"pinyin":"slmsj slime time","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/slimetime_small.png"},
  {"id":"slow_cooker","name":"慢炖","en":"SlowCooker","tier":"prismatic","cat":"survivability","short":"每一秒，对附近的敌方英雄们施加一层可无限叠加的灼烧，这个效果受益于…","desc":"每一秒，对附近的敌方英雄们施加一层可无限叠加的灼烧，这个效果受益于你的最大生命值。","score":85,"pinyin":"md slow cooker","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/slowcooker_small.png"},
  {"id":"sonic_boom","name":"天音爆","en":"SonicBoom","tier":"silver","cat":"survivability","short":"在为你的友军提供增益效果、治疗效果或护盾效果时，会对其附近的敌人们…","desc":"在为你的友军提供增益效果、治疗效果或护盾效果时，会对其附近的敌人们造成伤害和减速。","score":75,"pinyin":"tyb sonic boom","roles":["support"],"icon":"assets/ux/cherry/augments/icons/sonicboom_small.png"},
  {"id":"soul_siphon","name":"灵魂虹吸","en":"SoulSiphon","tier":"gold","cat":"survivability","short":"暴击造成伤害的高额比例会等额治疗你自身。获得 高额比例暴击几率。","desc":"暴击造成伤害的高额比例会等额治疗你自身。获得 高额比例暴击几率。","score":80,"pinyin":"lhhw soul siphon","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/soulsiphon_small.png"},
  {"id":"spellwake","name":"法术苏醒","en":"Spellwake","tier":"prismatic","cat":"damage","short":"用技能命中敌人时会从你的位置生成一道通向命中敌人位置的震波，来造成…","desc":"用技能命中敌人时会从你的位置生成一道通向命中敌人位置的震波，来造成魔法伤害。","score":85,"pinyin":"fssx spellwake","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/spellwake_small.png"},
  {"id":"spin_to_win","name":"旋转至胜","en":"SpinToWin","tier":"silver","cat":"haste","short":"你的旋转类技能获得高额技能急速并且多造成高额比例伤害！","desc":"你的旋转类技能获得高额技能急速并且多造成高额比例伤害！","score":75,"pinyin":"xzzs spin to win","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/spintowin_small.png"},
  {"id":"spirit_link","name":"灵魂连接","en":"SpiritLink","tier":"prismatic","cat":"utility","short":"灵魂连接官方强化符文","desc":"灵魂连接官方强化符文","score":85,"pinyin":"lhlj spirit link","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/spiritlink_small.png"},
  {"id":"stackosaurus_rex","name":"叠角龙","en":"StackosaurusRex","tier":"silver","cat":"utility","short":"在你获得一个技能的永久层数时，多获得高额比例！","desc":"在你获得一个技能的永久层数时，多获得高额比例！","score":75,"pinyin":"djl stackosaurus rex","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/stackosaurusrex_small.png"},
  {"id":"stats","name":"属性！","en":"Stats","tier":"silver","cat":"utility","short":"获得高额个【属性锻造器】！","desc":"获得高额个【属性锻造器】！","score":75,"pinyin":"sx stats","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/stats_small.png"},
  {"id":"stats_on_stats","name":"属性叠属性！","en":"StatsOnStats","tier":"gold","cat":"utility","short":"获得高额个【属性锻造器】！","desc":"获得高额个【属性锻造器】！","score":80,"pinyin":"sxdsx stats on stats","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/statsonstats_small.png"},
  {"id":"stats_on_stats_on_stats","name":"属性叠属性叠属性！","en":"StatsOnStatsOnStats","tier":"prismatic","cat":"utility","short":"获得高额个【属性锻造器】！","desc":"获得高额个【属性锻造器】！","score":85,"pinyin":"sxdsxdsx stats on stats on stats","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/statsonstatsonstats_small.png"},
  {"id":"summoner_revolution","name":"召唤师革新","en":"SummonerRevolution","tier":"gold","cat":"utility","short":"你的召唤师技能获得高额层额外的充能。闪现每回合都会重置。","desc":"你的召唤师技能获得高额层额外的充能。闪现每回合都会重置。","score":80,"pinyin":"zhsgx summoner revolution","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/summonerrevolution_small.png"},
  {"id":"summoners_roulette","name":"召唤师峡谷的轮盘","en":"SummonersRoulette","tier":"prismatic","cat":"haste","short":"将你的召唤师技能用随机召唤师技能替换。当你施放了一个召唤师技能后，…","desc":"将你的召唤师技能用随机召唤师技能替换。当你施放了一个召唤师技能后，将其替换为另一个随机召唤师技能并拥有高额秒冷却时间。","score":85,"pinyin":"zhsxgdlp summoners roulette","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/summonersroulette_small.png"},
  {"id":"symbiotic_mutation","name":"共生突变","en":"SymbioticMutation","tier":"gold","cat":"haste","short":"每回合，这个会转变为你友军的强化符文之一。 ；仅会突变为你能够刷新…","desc":"每回合，这个会转变为你友军的强化符文之一。 ；仅会突变为你能够刷新到的强化符文。","score":80,"pinyin":"gstb symbiotic mutation","roles":["support"],"icon":"assets/ux/cherry/augments/icons/symbioticmutation_small.png"},
  {"id":"symphonyof_war","name":"战争交响乐","en":"SymphonyofWar","tier":"prismatic","cat":"utility","short":"获得致命节奏和征服者基石符文。","desc":"获得致命节奏和征服者基石符文。","score":85,"pinyin":"zzjxl symphonyof war","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/symphonyofwar_small.png"},
  {"id":"tank_engine","name":"坦克引擎","en":"TankEngine","tier":"gold","cat":"survivability","short":"在参与击杀时，获得体型提升和百分比额外生命值。","desc":"在参与击杀时，获得体型提升和百分比额外生命值。","score":80,"pinyin":"tkyq tank engine","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/tank_engine_small.png"},
  {"id":"tank_it_or_leave_it","name":"会心防守","en":"TankItOrLeaveIt","tier":"silver","cat":"onhit","short":"你可以使用你的暴击几率(最大高额比例几率)来进行会心防御，使你有一…","desc":"你可以使用你的暴击几率(最大高额比例几率)来进行会心防御，使你有一定几率来使所受伤害降低。获得高额比例暴击几率。","score":75,"pinyin":"hxfs tank it or leave it","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/tankitorleaveit_small.png"},
  {"id":"tap_dancer","name":"踢踏舞","en":"TapDancer","tier":"prismatic","cat":"onhit","short":"你的攻击会为你提供高额移动速度 攻击特效。获得等同于你移动速度高额…","desc":"你的攻击会为你提供高额移动速度 攻击特效。获得等同于你移动速度高额比例的攻击速度。","score":85,"pinyin":"ttw tap dancer","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/tapdancer_small.png"},
  {"id":"the_brutalizer","name":"残暴之力","en":"TheBrutalizer","tier":"silver","cat":"haste","short":"获得高额攻击力、高额技能急速和高额穿甲。","desc":"获得高额攻击力、高额技能急速和高额穿甲。","score":75,"pinyin":"cbzl the brutalizer","roles":["fighter","assassin"],"icon":"assets/ux/cherry/augments/icons/thebrutalizer_small.png"},
  {"id":"threadthe_needle","name":"穿针引线","en":"ThreadtheNeedle","tier":"gold","cat":"survivability","short":"获得高额比例护甲穿透和法术穿透。","desc":"获得高额比例护甲穿透和法术穿透。","score":80,"pinyin":"czyx threadthe needle","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/threadtheneedle_small.png"},
  {"id":"tormentor","name":"折磨之叉","en":"Tormentor","tier":"silver","cat":"damage","short":"定身或缚地敌方英雄时提供一层灼烧，这个效果会持续造成伤害并可无限叠…","desc":"定身或缚地敌方英雄时提供一层灼烧，这个效果会持续造成伤害并可无限叠加。","score":75,"pinyin":"zmzc tormentor","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/tormentor_small.png"},
  {"id":"trailblazer","name":"引路者","en":"Trailblazer","tier":"silver","cat":"damage","short":"冲刺或闪烁会对一名附近的敌方英雄时施加一层灼烧，这个效果会持续造成…","desc":"冲刺或闪烁会对一名附近的敌方英雄时施加一层灼烧，这个效果会持续造成伤害并可无限叠加。","score":75,"pinyin":"ylz trailblazer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/trailblazer_small.png"},
  {"id":"transmute_chaos","name":"质变：混沌","en":"TransmuteChaos","tier":"prismatic","cat":"utility","short":"获得高额个随机强化符文。","desc":"获得高额个随机强化符文。","score":85,"pinyin":"zbhd transmute chaos","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/transmutechaos_small.png"},
  {"id":"transmute_gold","name":"质变：黄金阶","en":"TransmuteGold","tier":"silver","cat":"utility","short":"获得1个随机黄金阶强化符文。","desc":"获得1个随机黄金阶强化符文。","score":75,"pinyin":"zbhjj transmute gold","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/transmutegold_small.png"},
  {"id":"transmute_prismatic","name":"质变：棱彩阶","en":"TransmutePrismatic","tier":"gold","cat":"utility","short":"获得1个随机棱彩阶强化符文。","desc":"获得1个随机棱彩阶强化符文。","score":80,"pinyin":"zblcj transmute prismatic","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/transmuteprismatic_small.png"},
  {"id":"trickster_demon","name":"诡术恶魔","en":"TricksterDemon","tier":"gold","cat":"damage","short":"当你离开潜行状态时会引发爆炸，造成高额魔法伤害，你的复制体和陷阱将…","desc":"当你离开潜行状态时会引发爆炸，造成高额魔法伤害，你的复制体和陷阱将在阵亡时造成相同效果。","score":80,"pinyin":"gsem trickster demon","roles":["mage","assassin"],"icon":"assets/ux/cherry/augments/icons/tricksterdemon_small.png"},
  {"id":"trueshot_prodigy","name":"精准奇才","en":"TrueshotProdigy","tier":"prismatic","cat":"damage","short":"在你从远处对一名敌人造成伤害时，对其发射一道精准弹幕。","desc":"在你从远处对一名敌人造成伤害时，对其发射一道精准弹幕。","score":85,"pinyin":"jzqc trueshot prodigy","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/trueshotprodigy_small.png"},
  {"id":"twice_thrice","name":"接二连三","en":"TwiceThrice","tier":"gold","cat":"onhit","short":"每高额次攻击，你的攻击特效效果会触发第二次。","desc":"每高额次攻击，你的攻击特效效果会触发第二次。","score":80,"pinyin":"jels twice thrice","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/twicethrice_small.png"},
  {"id":"typhoon","name":"台风","en":"Typhoon","tier":"silver","cat":"onhit","short":"你的攻击会对一个额外目标发射一根弩箭，这个弩箭会造成削减过的伤害并…","desc":"你的攻击会对一个额外目标发射一根弩箭，这个弩箭会造成削减过的伤害并施加攻击特效。","score":75,"pinyin":"tf typhoon","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/typhoon_small.png"},
  {"id":"ultimate_revolution","name":"终极刷新","en":"UltimateRevolution","tier":"prismatic","cat":"haste","short":"每回合一次，在你施放终极技能后将其刷新。","desc":"每回合一次，在你施放终极技能后将其刷新。","score":85,"pinyin":"zjsx ultimate revolution","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/ultimaterevolution_small.png"},
  {"id":"ultimate_roulette","name":"终极转盘","en":"UltimateRoulette","tier":"prismatic","cat":"utility","short":"将闪人替换成一个随机英雄的终极技能。在施放这个终极技能后，会将它随…","desc":"将闪人替换成一个随机英雄的终极技能。在施放这个终极技能后，会将它随机替换为另一个终极技能。","score":85,"pinyin":"zjzp ultimate roulette","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/ultimaterevolution_small.png"},
  {"id":"ultimate_unstoppable","name":"终极不可阻挡","en":"UltimateUnstoppable","tier":"silver","cat":"haste","short":"在你使用你的终极技能后，你获得持续高额秒的控制免疫。 (高额秒冷却…","desc":"在你使用你的终极技能后，你获得持续高额秒的控制免疫。 (高额秒冷却时间)。","score":75,"pinyin":"zjbkzd ultimate unstoppable","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/ultimateunstoppable_small.png"},
  {"id":"undying_guard","name":"不灭守护","en":"UndyingGuard","tier":"gold","cat":"survivability","short":"在通过【不落之志】复活时，亚恒对附近的敌人造成基于目标当前生命值的…","desc":"在通过【不落之志】复活时，亚恒对附近的敌人造成基于目标当前生命值的伤害，并击退所有目标，同时自身不会受到来自生成圆环之外的敌人所造成的伤害并且获得短暂的爆发性移动速度。","score":80,"pinyin":"bmsh undying guard","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dawnbringersresolve_small.png"},
  {"id":"unshackled","name":"解脱者","en":"Unshackled","tier":"gold","cat":"haste","short":"你现在可以对你的友军施放其人之道，窃取其终极技能。参与击杀时，减少…","desc":"你现在可以对你的友军施放其人之道，窃取其终极技能。参与击杀时，减少高额比例其人之道对每个英雄的窃取锁定时间和冷却时间。获得高额终极技能急速。","score":80,"pinyin":"jtz unshackled","roles":["support","assassin"],"icon":"assets/ux/cherry/augments/icons/unshackled_small.png"},
  {"id":"vanish","name":"遁入暗影","en":"Vanish","tier":"gold","cat":"utility","short":"获得召唤师技能遁入暗影。遁入暗影会使你进入潜行状态。","desc":"获得召唤师技能遁入暗影。遁入暗影会使你进入潜行状态。","score":80,"pinyin":"dray vanish","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/vanish_small.png"},
  {"id":"vengeance","name":"复仇","en":"Vengeance","tier":"gold","cat":"utility","short":"复仇官方强化符文","desc":"复仇官方强化符文","score":80,"pinyin":"fc vengeance","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/vengeance_small.png"},
  {"id":"vulnerability","name":"易损","en":"Vulnerability","tier":"gold","cat":"onhit","short":"你的装备效果和持续伤害效果可以暴击。获得 高额比例暴击几率。","desc":"你的装备效果和持续伤害效果可以暴击。获得 高额比例暴击几率。","score":80,"pinyin":"ys vulnerability","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/vulnerability_small.png"},
  {"id":"warmup_routine","name":"热身动作","en":"WarmupRoutine","tier":"silver","cat":"damage","short":"获得召唤师技能热身动作。引导你的内在之舞，每秒使你的伤害提升2%，…","desc":"获得召唤师技能热身动作。引导你的内在之舞，每秒使你的伤害提升2%，至多至高额比例。","score":75,"pinyin":"rsdz warmup routine","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/warmuproutine_small.png"},
  {"id":"well_be_right_back","name":"我们马上就回来","en":"WellBeRightBack","tier":"gold","cat":"survivability","short":"获得召唤师技能时间停止。时间停止：所有附近的英雄都被置入凝滞状态。…","desc":"获得召唤师技能时间停止。时间停止：所有附近的英雄都被置入凝滞状态。你离开凝滞状态的时间加快，并且在此效果期间，基于你的已损失生命值为你提供治疗。","score":80,"pinyin":"wmmsjhl well be right back","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/wellberightback_small.png"},
  {"id":"willing_sacrifice","name":"自愿牺牲","en":"WillingSacrifice","tier":"gold","cat":"survivability","short":"当一名友方英雄跌到高额比例生命值以下时，将你的一些生命值换成护盾值…","desc":"当一名友方英雄跌到高额比例生命值以下时，将你的一些生命值换成护盾值来提供给你的友军。","score":80,"pinyin":"zyxs willing sacrifice","roles":["support"],"icon":"assets/ux/cherry/augments/icons/willingsacrifice_small.png"},
  {"id":"wisdomof_ages","name":"时光之智慧","en":"WisdomofAges","tier":"prismatic","cat":"utility","short":"立刻提升1级，并且每隔1回合额外提升1级。你的等级上限已被移除。如…","desc":"立刻提升1级，并且每隔1回合额外提升1级。你的等级上限已被移除。如果在高额回合后选取，获得高额额外等级。","score":85,"pinyin":"sgzzh wisdomof ages","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/wisdomofages_small.png"},
  {"id":"witchful_thinking","name":"巫师式思考","en":"WitchfulThinking","tier":"silver","cat":"utility","short":"获得高额法术强度。","desc":"获得高额法术强度。","score":75,"pinyin":"wsssk witchful thinking","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/witchfulthinking_small.png"},
  {"id":"with_haste","name":"急急小子","en":"WithHaste","tier":"gold","cat":"haste","short":"获得移动速度，相当于你的高额比例技能急速。","desc":"获得移动速度，相当于你的高额比例技能急速。","score":80,"pinyin":"jjxz with haste","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/withhaste_small.png"},
];

const OFFICIAL_ITEM_ROWS: ItemInfo[] = [
  {"id":"1001","name":"鞋子","shortTag":"鞋子","cost":300,"category":"过渡合成组件","desc":"鞋子（售价 300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1004","name":"仙女护符","shortTag":"仙女护符","cost":200,"category":"过渡合成组件","desc":"仙女护符（售价 200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1006","name":"治疗宝珠","shortTag":"治疗宝珠","cost":300,"category":"团队增益辅助","desc":"治疗宝珠（售价 300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1011","name":"巨人腰带","shortTag":"巨人腰带","cost":900,"category":"过渡合成组件","desc":"巨人腰带（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1018","name":"灵巧披风","shortTag":"灵巧披风","cost":600,"category":"过渡合成组件","desc":"灵巧披风（售价 600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1026","name":"爆裂魔杖","shortTag":"爆裂魔杖","cost":850,"category":"过渡合成组件","desc":"爆裂魔杖（售价 850 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1027","name":"蓝水晶","shortTag":"蓝水晶","cost":300,"category":"过渡合成组件","desc":"蓝水晶（售价 300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1028","name":"红水晶","shortTag":"红水晶","cost":400,"category":"过渡合成组件","desc":"红水晶（售价 400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1029","name":"布甲","shortTag":"布甲","cost":300,"category":"过渡合成组件","desc":"布甲（售价 300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1031","name":"锁子甲","shortTag":"锁子甲","cost":800,"category":"过渡合成组件","desc":"锁子甲（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1033","name":"抗魔斗篷","shortTag":"抗魔斗篷","cost":400,"category":"过渡合成组件","desc":"抗魔斗篷（售价 400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1036","name":"长剑","shortTag":"长剑","cost":350,"category":"过渡合成组件","desc":"长剑（售价 350 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1037","name":"十字镐","shortTag":"十字镐","cost":875,"category":"过渡合成组件","desc":"十字镐（售价 875 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1038","name":"暴风之剑","shortTag":"暴风之剑","cost":1300,"category":"过渡合成组件","desc":"暴风之剑（售价 1300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1042","name":"短剑","shortTag":"短剑","cost":250,"category":"过渡合成组件","desc":"短剑（售价 250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1043","name":"反曲之弓","shortTag":"反曲之弓","cost":700,"category":"过渡合成组件","desc":"反曲之弓（售价 700 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1052","name":"增幅典籍","shortTag":"增幅典籍","cost":400,"category":"过渡合成组件","desc":"增幅典籍（售价 400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1053","name":"吸血鬼节杖","shortTag":"吸血鬼节","cost":900,"category":"过渡合成组件","desc":"吸血鬼节杖（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1054","name":"多兰之盾","shortTag":"多兰之盾","cost":450,"category":"过渡合成组件","desc":"多兰之盾（售价 450 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1055","name":"多兰之刃","shortTag":"多兰之刃","cost":450,"category":"过渡合成组件","desc":"多兰之刃（售价 450 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1056","name":"多兰之戒","shortTag":"多兰之戒","cost":400,"category":"过渡合成组件","desc":"多兰之戒（售价 400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1057","name":"负极斗篷","shortTag":"负极斗篷","cost":850,"category":"过渡合成组件","desc":"负极斗篷（售价 850 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1058","name":"无用大棒","shortTag":"无用大棒","cost":1200,"category":"过渡合成组件","desc":"无用大棒（售价 1200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1086","name":"多兰之弓","shortTag":"多兰之弓","cost":400,"category":"过渡合成组件","desc":"多兰之弓（售价 400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"1120","name":"多兰之盔","shortTag":"多兰之盔","cost":450,"category":"过渡合成组件","desc":"多兰之盔（售价 450 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"123430","name":"毁坏仪式","shortTag":"毁坏仪式","cost":3000,"category":"大乱斗成装","desc":"毁坏仪式（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"124011","name":"花晓之剑","shortTag":"花晓之剑","cost":2350,"category":"大乱斗成装","desc":"花晓之剑（售价 2350 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"126697","name":"狂妄","shortTag":"狂妄","cost":2950,"category":"大乱斗成装","desc":"狂妄（售价 2950 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2003","name":"生命药水","shortTag":"生命药水","cost":50,"category":"消耗补给","desc":"生命药水（售价 50 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2019","name":"钢铁印章","shortTag":"钢铁印章","cost":1100,"category":"过渡合成组件","desc":"钢铁印章（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2020","name":"残暴之力","shortTag":"残暴之力","cost":1337,"category":"过渡合成组件","desc":"残暴之力（售价 1337 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2021","name":"掘道钻头","shortTag":"掘道钻头","cost":1150,"category":"过渡合成组件","desc":"掘道钻头（售价 1150 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2022","name":"荧尘","shortTag":"荧尘","cost":250,"category":"过渡合成组件","desc":"荧尘（售价 250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2031","name":"复用型药水","shortTag":"复用型药","cost":150,"category":"消耗补给","desc":"复用型药水（售价 150 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2051","name":"守护者号角","shortTag":"守护者号","cost":950,"category":"大乱斗出门神话件","desc":"守护者号角（售价 950 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2065","name":"舒瑞娅的战歌","shortTag":"舒瑞娅","cost":2200,"category":"大乱斗成装","desc":"舒瑞娅的战歌（售价 2200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2138","name":"钢铁合剂","shortTag":"钢铁合剂","cost":500,"category":"消耗补给","desc":"钢铁合剂（售价 500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2139","name":"巫术合剂","shortTag":"巫术合剂","cost":500,"category":"消耗补给","desc":"巫术合剂（售价 500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2140","name":"愤怒合剂","shortTag":"愤怒合剂","cost":500,"category":"消耗补给","desc":"愤怒合剂（售价 500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2141","name":"帽子饮品","shortTag":"帽子饮品","cost":300,"category":"过渡合成组件","desc":"帽子饮品（售价 300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"228002","name":"沃格勒特的巫师帽","shortTag":"沃格勒特","cost":6000,"category":"大乱斗成装","desc":"沃格勒特的巫师帽（售价 6000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2420","name":"探索者的护臂","shortTag":"探索者","cost":1600,"category":"过渡合成组件","desc":"探索者的护臂（售价 1600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2421","name":"碎裂的护臂","shortTag":"碎裂的护","cost":1600,"category":"过渡合成组件","desc":"碎裂的护臂（售价 1600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2501","name":"霸王血铠","shortTag":"血铠","cost":3300,"category":"大乱斗成装","desc":"霸王血铠（售价 3300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2502","name":"无终恨意","shortTag":"无终恨意","cost":2800,"category":"大乱斗成装","desc":"无终恨意（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2503","name":"黯炎火炬","shortTag":"黑火炬","cost":2800,"category":"大乱斗成装","desc":"黯炎火炬（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2504","name":"败魔","shortTag":"败魔","cost":2900,"category":"大乱斗成装","desc":"败魔（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2508","name":"命定灰烬","shortTag":"命定灰烬","cost":900,"category":"过渡合成组件","desc":"命定灰烬（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2510","name":"黄昏与黎明","shortTag":"黄昏与黎","cost":3100,"category":"大乱斗成装","desc":"黄昏与黎明（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2512","name":"猎魔人弩箭","shortTag":"猎魔人弩","cost":2650,"category":"大乱斗成装","desc":"猎魔人弩箭（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2517","name":"无穷饥渴","shortTag":"无穷饥渴","cost":3100,"category":"大乱斗成装","desc":"无穷饥渴（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2522","name":"实现器","shortTag":"实现器","cost":2800,"category":"大乱斗成装","desc":"实现器（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2523","name":"海克斯镜片 C44","shortTag":"海克斯镜","cost":2800,"category":"大乱斗成装","desc":"海克斯镜片 C44（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2524","name":"班德尔音管","shortTag":"班德尔音","cost":2300,"category":"大乱斗成装","desc":"班德尔音管（售价 2300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2525","name":"原生质护带","shortTag":"原生质护","cost":2600,"category":"大乱斗成装","desc":"原生质护带（售价 2600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"2526","name":"耳语头环","shortTag":"耳语头环","cost":2250,"category":"大乱斗成装","desc":"耳语头环（售价 2250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3003","name":"大天使之杖","shortTag":"大天使","cost":2900,"category":"大乱斗成装","desc":"大天使之杖（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3004","name":"魔宗","shortTag":"魔切","cost":2900,"category":"大乱斗成装","desc":"魔宗（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3006","name":"狂战士胫甲","shortTag":"攻速鞋","cost":1100,"category":"移速鞋靴","desc":"狂战士胫甲（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3008","name":"暴食胫甲","shortTag":"暴食胫甲","cost":1100,"category":"移速鞋靴","desc":"暴食胫甲（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3009","name":"轻灵之靴","shortTag":"三速鞋","cost":1000,"category":"移速鞋靴","desc":"轻灵之靴（售价 1000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3020","name":"法师之靴","shortTag":"法穿鞋","cost":1100,"category":"移速鞋靴","desc":"法师之靴（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3024","name":"冰川圆盾","shortTag":"冰川圆盾","cost":900,"category":"过渡合成组件","desc":"冰川圆盾（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3031","name":"无尽之刃","shortTag":"无尽","cost":3500,"category":"大乱斗成装","desc":"无尽之刃（售价 3500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3032","name":"育恩塔尔荒野箭","shortTag":"育恩塔尔","cost":3000,"category":"大乱斗成装","desc":"育恩塔尔荒野箭（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3033","name":"凡性的提醒","shortTag":"重伤穿甲","cost":3000,"category":"大乱斗成装","desc":"凡性的提醒（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3035","name":"最后的轻语","shortTag":"最后的轻","cost":1450,"category":"过渡合成组件","desc":"最后的轻语（售价 1450 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3036","name":"多米尼克领主的致意","shortTag":"大穿甲","cost":3300,"category":"大乱斗成装","desc":"多米尼克领主的致意（售价 3300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3039","name":"阿塔玛的清算","shortTag":"阿塔玛","cost":2900,"category":"大乱斗成装","desc":"阿塔玛的清算（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3044","name":"净蚀","shortTag":"净蚀","cost":1100,"category":"过渡合成组件","desc":"净蚀（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3046","name":"幻影之舞","shortTag":"绿叉","cost":2650,"category":"大乱斗成装","desc":"幻影之舞（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3047","name":"铁板靴","shortTag":"布甲鞋","cost":1200,"category":"过渡合成组件","desc":"铁板靴（售价 1200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3050","name":"基克的聚合","shortTag":"基克的聚","cost":2200,"category":"大乱斗成装","desc":"基克的聚合（售价 2200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3051","name":"缚炉之斧","shortTag":"缚炉之斧","cost":1200,"category":"过渡合成组件","desc":"缚炉之斧（售价 1200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3053","name":"斯特拉克的挑战护手","shortTag":"血手","cost":3200,"category":"大乱斗成装","desc":"斯特拉克的挑战护手（售价 3200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3057","name":"耀光","shortTag":"耀光","cost":900,"category":"过渡合成组件","desc":"耀光（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3065","name":"振奋盔甲","shortTag":"绿甲","cost":2700,"category":"大乱斗成装","desc":"振奋盔甲（售价 2700 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3066","name":"带翼的月板甲","shortTag":"带翼的月","cost":800,"category":"过渡合成组件","desc":"带翼的月板甲（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3067","name":"燃烧宝石","shortTag":"燃烧宝石","cost":800,"category":"过渡合成组件","desc":"燃烧宝石（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3068","name":"日炎圣盾","shortTag":"日炎","cost":2800,"category":"大乱斗成装","desc":"日炎圣盾（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3070","name":"女神之泪","shortTag":"女神之泪","cost":400,"category":"过渡合成组件","desc":"女神之泪（售价 400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3071","name":"黑色切割者","shortTag":"黑切","cost":3000,"category":"大乱斗成装","desc":"黑色切割者（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3072","name":"饮血剑","shortTag":"饮血","cost":3400,"category":"大乱斗成装","desc":"饮血剑（售价 3400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3073","name":"海克斯注力刚壁","shortTag":"海克斯注","cost":3000,"category":"大乱斗成装","desc":"海克斯注力刚壁（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3074","name":"贪欲九头蛇","shortTag":"贪欲","cost":3300,"category":"大乱斗成装","desc":"贪欲九头蛇（售价 3300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3075","name":"荆棘之甲","shortTag":"反甲","cost":2450,"category":"大乱斗成装","desc":"荆棘之甲（售价 2450 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3076","name":"棘刺背心","shortTag":"棘刺背心","cost":800,"category":"过渡合成组件","desc":"棘刺背心（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3077","name":"提亚马特","shortTag":"提亚马特","cost":1200,"category":"过渡合成组件","desc":"提亚马特（售价 1200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3078","name":"三相之力","shortTag":"三相","cost":3333,"category":"大乱斗成装","desc":"三相之力（售价 3333 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3082","name":"守望者铠甲","shortTag":"守望者铠","cost":1000,"category":"过渡合成组件","desc":"守望者铠甲（售价 1000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3083","name":"狂徒铠甲","shortTag":"狂徒","cost":3100,"category":"大乱斗成装","desc":"狂徒铠甲（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3084","name":"心之钢","shortTag":"心之钢","cost":3000,"category":"大乱斗成装","desc":"心之钢（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3085","name":"卢安娜的飓风","shortTag":"飓风","cost":2650,"category":"大乱斗成装","desc":"卢安娜的飓风（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3086","name":"狂热","shortTag":"狂热","cost":1200,"category":"过渡合成组件","desc":"狂热（售价 1200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3087","name":"斯塔缇克电刃","shortTag":"电刀","cost":3000,"category":"大乱斗成装","desc":"斯塔缇克电刃（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3089","name":"灭世者的死亡之帽","shortTag":"大帽","cost":3500,"category":"大乱斗成装","desc":"灭世者的死亡之帽（售价 3500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3091","name":"智慧末刃","shortTag":"智慧末刃","cost":2800,"category":"大乱斗成装","desc":"智慧末刃（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3094","name":"疾射火炮","shortTag":"火炮","cost":2650,"category":"大乱斗成装","desc":"疾射火炮（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3095","name":"岚切","shortTag":"岚切","cost":3200,"category":"大乱斗成装","desc":"岚切（售价 3200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3100","name":"巫妖之祸","shortTag":"巫妖","cost":2900,"category":"大乱斗成装","desc":"巫妖之祸（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3102","name":"女妖面纱","shortTag":"女妖面纱","cost":3000,"category":"大乱斗成装","desc":"女妖面纱（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3107","name":"救赎","shortTag":"救赎","cost":2300,"category":"大乱斗成装","desc":"救赎（售价 2300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3108","name":"恶魔法典","shortTag":"恶魔法典","cost":850,"category":"过渡合成组件","desc":"恶魔法典（售价 850 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3109","name":"骑士之誓","shortTag":"骑士之誓","cost":2300,"category":"大乱斗成装","desc":"骑士之誓（售价 2300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3110","name":"冰霜之心","shortTag":"冰心","cost":2500,"category":"大乱斗成装","desc":"冰霜之心（售价 2500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3111","name":"水银之靴","shortTag":"水银鞋","cost":1250,"category":"移速鞋靴","desc":"水银之靴（售价 1250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3112","name":"守护者法球","shortTag":"守护者法","cost":950,"category":"大乱斗出门神话件","desc":"守护者法球（售价 950 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3113","name":"以太精魂","shortTag":"以太精魂","cost":900,"category":"过渡合成组件","desc":"以太精魂（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3114","name":"禁忌雕像","shortTag":"禁忌雕像","cost":600,"category":"过渡合成组件","desc":"禁忌雕像（售价 600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3115","name":"纳什之牙","shortTag":"纳什","cost":2900,"category":"大乱斗成装","desc":"纳什之牙（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3116","name":"瑞莱的冰晶节杖","shortTag":"冰杖","cost":2600,"category":"大乱斗成装","desc":"瑞莱的冰晶节杖（售价 2600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3118","name":"残疫","shortTag":"残疫","cost":2700,"category":"大乱斗成装","desc":"残疫（售价 2700 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3119","name":"凛冬之临","shortTag":"末日寒冬","cost":2400,"category":"大乱斗成装","desc":"凛冬之临（售价 2400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3123","name":"死刑宣告","shortTag":"死刑宣告","cost":800,"category":"过渡合成组件","desc":"死刑宣告（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3124","name":"鬼索的狂暴之刃","shortTag":"羊刀","cost":3000,"category":"大乱斗成装","desc":"鬼索的狂暴之刃（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3133","name":"考尔菲德的战锤","shortTag":"考尔菲德","cost":1050,"category":"过渡合成组件","desc":"考尔菲德的战锤（售价 1050 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3134","name":"锯齿短匕","shortTag":"锯齿短匕","cost":1000,"category":"过渡合成组件","desc":"锯齿短匕（售价 1000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3135","name":"虚空之杖","shortTag":"法穿棒","cost":3000,"category":"大乱斗成装","desc":"虚空之杖（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3137","name":"蜕生","shortTag":"蜕生","cost":3000,"category":"大乱斗成装","desc":"蜕生（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3139","name":"水银弯刀","shortTag":"水银弯刀","cost":3200,"category":"大乱斗成装","desc":"水银弯刀（售价 3200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3140","name":"水银饰带","shortTag":"水银饰带","cost":1300,"category":"过渡合成组件","desc":"水银饰带（售价 1300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3142","name":"幽梦之灵","shortTag":"幽梦","cost":2800,"category":"大乱斗成装","desc":"幽梦之灵（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3143","name":"兰顿之兆","shortTag":"兰顿","cost":2700,"category":"大乱斗成装","desc":"兰顿之兆（售价 2700 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3144","name":"斥候弹弓","shortTag":"斥候弹弓","cost":600,"category":"过渡合成组件","desc":"斥候弹弓（售价 600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3145","name":"海克斯科技发电机","shortTag":"海克斯科","cost":1100,"category":"过渡合成组件","desc":"海克斯科技发电机（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3146","name":"海克斯科技枪刃","shortTag":"海克斯科","cost":3000,"category":"大乱斗成装","desc":"海克斯科技枪刃（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3147","name":"幽魂面具","shortTag":"幽魂面具","cost":1300,"category":"过渡合成组件","desc":"幽魂面具（售价 1300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3152","name":"海克斯科技火箭腰带","shortTag":"推推棒","cost":2650,"category":"大乱斗成装","desc":"海克斯科技火箭腰带（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3153","name":"破败王者之刃","shortTag":"破败","cost":3200,"category":"大乱斗成装","desc":"破败王者之刃（售价 3200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3155","name":"海克斯饮魔刀","shortTag":"海克斯饮","cost":1300,"category":"过渡合成组件","desc":"海克斯饮魔刀（售价 1300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3156","name":"玛莫提乌斯之噬","shortTag":"饮魔刀","cost":3100,"category":"大乱斗成装","desc":"玛莫提乌斯之噬（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3157","name":"中娅沙漏","shortTag":"金身","cost":3250,"category":"大乱斗成装","desc":"中娅沙漏（售价 3250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3158","name":"明朗之靴","shortTag":"cd鞋","cost":900,"category":"移速鞋靴","desc":"明朗之靴（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3161","name":"朔极之矛","shortTag":"朔极","cost":3100,"category":"大乱斗成装","desc":"朔极之矛（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3165","name":"莫雷洛秘典","shortTag":"鬼书","cost":2850,"category":"大乱斗成装","desc":"莫雷洛秘典（售价 2850 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3177","name":"守护者之刃","shortTag":"守护者","cost":950,"category":"大乱斗出门神话件","desc":"守护者之刃（售价 950 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3179","name":"黯影阔剑","shortTag":"黯影阔剑","cost":2800,"category":"大乱斗成装","desc":"黯影阔剑（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3181","name":"破舰者","shortTag":"破舰者","cost":3000,"category":"大乱斗成装","desc":"破舰者（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3184","name":"守护者战锤","shortTag":"守护者战","cost":950,"category":"大乱斗出门神话件","desc":"守护者战锤（售价 950 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3190","name":"钢铁烈阳之匣","shortTag":"钢铁烈阳","cost":2200,"category":"大乱斗成装","desc":"钢铁烈阳之匣（售价 2200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3211","name":"幽魂斗篷","shortTag":"幽魂斗篷","cost":1250,"category":"过渡合成组件","desc":"幽魂斗篷（售价 1250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3222","name":"米凯尔的祝福","shortTag":"米凯尔","cost":2300,"category":"大乱斗成装","desc":"米凯尔的祝福（售价 2300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3302","name":"界弓","shortTag":"界弓","cost":3000,"category":"大乱斗成装","desc":"界弓（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3330","name":"草间人","shortTag":"草间人","cost":0,"category":"过渡合成组件","desc":"草间人（售价 0 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3363","name":"远见改造","shortTag":"远见改造","cost":0,"category":"过渡合成组件","desc":"远见改造（售价 0 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3504","name":"炽热香炉","shortTag":"香炉","cost":2200,"category":"大乱斗成装","desc":"炽热香炉（售价 2200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3508","name":"夺萃之镰","shortTag":"夺萃","cost":3050,"category":"大乱斗成装","desc":"夺萃之镰（售价 3050 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3599","name":"卡莉丝塔的黑色长矛","shortTag":"卡莉丝塔","cost":0,"category":"过渡合成组件","desc":"卡莉丝塔的黑色长矛（售价 0 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3600","name":"卡莉丝塔的黑色长矛","shortTag":"卡莉丝塔","cost":0,"category":"过渡合成组件","desc":"卡莉丝塔的黑色长矛（售价 0 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3742","name":"亡者的板甲","shortTag":"亡者的板","cost":2900,"category":"大乱斗成装","desc":"亡者的板甲（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3748","name":"巨型九头蛇","shortTag":"巨九","cost":3300,"category":"大乱斗成装","desc":"巨型九头蛇（售价 3300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3801","name":"晶体护腕","shortTag":"晶体护腕","cost":800,"category":"过渡合成组件","desc":"晶体护腕（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3802","name":"遗失的章节","shortTag":"遗失的章","cost":1200,"category":"过渡合成组件","desc":"遗失的章节（售价 1200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3803","name":"万世催化石","shortTag":"万世催化","cost":1300,"category":"过渡合成组件","desc":"万世催化石（售价 1300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3814","name":"夜之锋刃","shortTag":"夜之锋刃","cost":3000,"category":"大乱斗成装","desc":"夜之锋刃（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"3916","name":"湮灭宝珠","shortTag":"湮灭宝珠","cost":800,"category":"过渡合成组件","desc":"湮灭宝珠（售价 800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4003","name":"救生索","shortTag":"救生索","cost":1600,"category":"过渡合成组件","desc":"救生索（售价 1600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4004","name":"幽魂弯刀","shortTag":"幽魂弯刀","cost":2800,"category":"大乱斗成装","desc":"幽魂弯刀（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4005","name":"帝国指令","shortTag":"帝国指令","cost":2400,"category":"大乱斗成装","desc":"帝国指令（售价 2400 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4401","name":"自然之力","shortTag":"自然之力","cost":2800,"category":"大乱斗成装","desc":"自然之力（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4628","name":"视界专注","shortTag":"视界","cost":2700,"category":"大乱斗成装","desc":"视界专注（售价 2700 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4629","name":"星界驱驰","shortTag":"星界","cost":3000,"category":"大乱斗成装","desc":"星界驱驰（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4630","name":"枯萎珠宝","shortTag":"枯萎珠宝","cost":1100,"category":"过渡合成组件","desc":"枯萎珠宝（售价 1100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4632","name":"翠绿屏障","shortTag":"翠绿屏障","cost":1600,"category":"过渡合成组件","desc":"翠绿屏障（售价 1600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4633","name":"裂隙制造者","shortTag":"裂隙制造","cost":3100,"category":"大乱斗成装","desc":"裂隙制造者（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4642","name":"班德尔玻璃镜","shortTag":"班德尔玻","cost":900,"category":"过渡合成组件","desc":"班德尔玻璃镜（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4645","name":"影焰","shortTag":"影焰","cost":3200,"category":"大乱斗成装","desc":"影焰（售价 3200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"4646","name":"风暴狂涌","shortTag":"风暴狂涌","cost":2800,"category":"大乱斗成装","desc":"风暴狂涌（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6032","name":"属性加成","shortTag":"属性加成","cost":750,"category":"过渡合成组件","desc":"属性加成（售价 750 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6333","name":"死亡之舞","shortTag":"死舞","cost":3300,"category":"大乱斗成装","desc":"死亡之舞（售价 3300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6609","name":"炼金朋克链锯剑","shortTag":"炼金朋克","cost":3000,"category":"大乱斗成装","desc":"炼金朋克链锯剑（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6610","name":"焚天","shortTag":"焚天","cost":3100,"category":"大乱斗成装","desc":"焚天（售价 3100 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6616","name":"流水法杖","shortTag":"流水法杖","cost":2250,"category":"大乱斗成装","desc":"流水法杖（售价 2250 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6617","name":"月石再生器","shortTag":"月石","cost":2200,"category":"大乱斗成装","desc":"月石再生器（售价 2200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6620","name":"海力亚的回响","shortTag":"海力亚","cost":2200,"category":"大乱斗成装","desc":"海力亚的回响（售价 2200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6621","name":"黎明核心","shortTag":"黎明核心","cost":2500,"category":"大乱斗成装","desc":"黎明核心（售价 2500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6631","name":"挺进破坏者","shortTag":"挺进","cost":3300,"category":"大乱斗成装","desc":"挺进破坏者（售价 3300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6653","name":"兰德里的折磨","shortTag":"面具","cost":3000,"category":"大乱斗成装","desc":"兰德里的折磨（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6655","name":"卢登的回声","shortTag":"卢登的回","cost":2750,"category":"大乱斗成装","desc":"卢登的回声（售价 2750 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6657","name":"时光之杖","shortTag":"时光","cost":2600,"category":"大乱斗成装","desc":"时光之杖（售价 2600 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6660","name":"斑比的熔渣","shortTag":"斑比的熔","cost":900,"category":"过渡合成组件","desc":"斑比的熔渣（售价 900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6662","name":"冰脉护手","shortTag":"冰脉护手","cost":2900,"category":"大乱斗成装","desc":"冰脉护手（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6664","name":"璀璨回响","shortTag":"璀璨回响","cost":2800,"category":"大乱斗成装","desc":"璀璨回响（售价 2800 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6665","name":"千变者贾修","shortTag":"千变者贾","cost":3200,"category":"大乱斗成装","desc":"千变者贾修（售价 3200 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6670","name":"正午箭袋","shortTag":"正午箭袋","cost":1300,"category":"过渡合成组件","desc":"正午箭袋（售价 1300 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6672","name":"海妖杀手","shortTag":"海妖","cost":3000,"category":"大乱斗成装","desc":"海妖杀手（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6673","name":"不朽盾弓","shortTag":"不朽盾弓","cost":3000,"category":"大乱斗成装","desc":"不朽盾弓（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6675","name":"纳沃利烁刃","shortTag":"纳沃利烁","cost":2650,"category":"大乱斗成装","desc":"纳沃利烁刃（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6676","name":"收集者","shortTag":"收集者","cost":3000,"category":"大乱斗成装","desc":"收集者（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6690","name":"剑翎","shortTag":"剑翎","cost":775,"category":"过渡合成组件","desc":"剑翎（售价 775 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6692","name":"星蚀","shortTag":"星蚀","cost":2900,"category":"大乱斗成装","desc":"星蚀（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6694","name":"赛瑞尔达的怨恨","shortTag":"赛瑞尔达","cost":3000,"category":"大乱斗成装","desc":"赛瑞尔达的怨恨（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6695","name":"巨蛇之牙","shortTag":"巨蛇之牙","cost":2500,"category":"大乱斗成装","desc":"巨蛇之牙（售价 2500 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6696","name":"公理圆弧","shortTag":"公理圆弧","cost":2750,"category":"大乱斗成装","desc":"公理圆弧（售价 2750 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6698","name":"亵渎九头蛇","shortTag":"亵渎九头","cost":2850,"category":"大乱斗成装","desc":"亵渎九头蛇（售价 2850 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"6699","name":"电震涡流剑","shortTag":"电震涡流","cost":3000,"category":"大乱斗成装","desc":"电震涡流剑（售价 3000 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"8010","name":"放血者的诅咒","shortTag":"放血者","cost":2900,"category":"大乱斗成装","desc":"放血者的诅咒（售价 2900 金币），嚎哭深渊官方商店可购买装备。"},
  {"id":"8020","name":"深渊面具","shortTag":"深渊","cost":2650,"category":"大乱斗成装","desc":"深渊面具（售价 2650 金币），嚎哭深渊官方商店可购买装备。"},
];

const ROLE_DEFAULT_AUGMENTS: Record<RoleType, Champion['recommendedAugments']> = {
  mage: {
    prismatic: [
      { augmentId: 'jeweled_gauntlet', priority: 'S+', reason: '技能暴击大幅拔高团战爆发上限' },
      { augmentId: 'eureka', priority: 'S+', reason: '法强转化为巨额技能急速实现高频丢技能' },
      { augmentId: 'spellwake', priority: 'S', reason: '远程技能命中附加贯穿桥面的地面爆炸震波' },
    ],
    gold: [
      { augmentId: 'magic_missile', priority: 'S+', reason: '远程技能附带最大生命值百分比真伤飞弹' },
      { augmentId: 'phenomenal_evil', priority: 'S', reason: '5v5 高频蹭人永久叠加高额法术强度' },
    ],
    silver: [
      { augmentId: 'erosion', priority: 'S', reason: '技能命中叠加双抗削减，放大全队输出' },
    ],
  },
  marksman: {
    prismatic: [
      { augmentId: 'dual_wield', priority: 'S+', reason: '突破攻速上限并附带次级特效普攻' },
      { augmentId: 'scopiest_weapons', priority: 'S+', reason: '永久增加普攻射程，团战安全输出空间质变' },
      { augmentId: 'giant_slayer', priority: 'S', reason: '针对大乱斗高血量心之钢前排增伤显著' },
    ],
    gold: [
      { augmentId: 'its_critical', priority: 'S', reason: '快速补齐暴击率阈值提前迎来三件套强势期' },
      { augmentId: 'vampirism', priority: 'S', reason: '提供高额全能吸血强化持续走A站撸续航' },
    ],
    silver: [
      { augmentId: 'typhoon', priority: 'S+', reason: '普攻额外分裂弩箭并施加攻击特效' },
      { augmentId: 'deft', priority: 'S', reason: '直接提供 60% 高额攻击速度加成' },
    ],
  },
  tank: {
    prismatic: [
      { augmentId: 'courageofthe_colossus', priority: 'S+', reason: '定身硬控敌军即刷巨额最大生命护盾' },
      { augmentId: 'goliath', priority: 'S+', reason: '巨幅提升最大生命值与体型，前排顶线神牌' },
      { augmentId: 'slow_cooker', priority: 'S', reason: '贴身按自身最大生命值无限叠加范围灼烧' },
    ],
    gold: [
      { augmentId: 'apex_inventor', priority: 'S+', reason: '大幅缩短心之钢与无终恨意装备触发冷却' },
      { augmentId: 'impassable', priority: 'S', reason: '同时获得余震双抗与冰川增幅减速领域' },
    ],
    silver: [
      { augmentId: 'adamant', priority: 'S', reason: '控制命中持续叠加护甲与魔抗' },
    ],
  },
  fighter: {
    prismatic: [
      { augmentId: 'mystic_punch', priority: 'S+', reason: '普攻与攻击特效直接缩减基础技能冷却' },
      { augmentId: 'cant_touch_this', priority: 'S+', reason: '施放大招进场享受短暂无敌规避第一波集火' },
    ],
    gold: [
      { augmentId: 'apex_inventor', priority: 'S+', reason: '高频触发焚天、三相与血手等核心装备被动' },
      { augmentId: 'ethereal_weapon', priority: 'S', reason: '技能直接附带攻击特效强化近战连招爆发' },
    ],
    silver: [
      { augmentId: 'blunt_force', priority: 'S', reason: '百分比放大总攻击力面板' },
    ],
  },
  assassin: {
    prismatic: [
      { augmentId: 'blade_waltz', priority: 'S+', reason: '不可选取多段突进规避控制瞬秒后排脆皮' },
      { augmentId: 'cant_touch_this', priority: 'S+', reason: '开大切入后排获得无敌窗口全身而退' },
    ],
    gold: [
      { augmentId: 'its_killing_time', priority: 'S+', reason: '大招挂全体印记结算二段高额真实伤害' },
      { augmentId: 'vampirism', priority: 'S', reason: '高爆发伤害直接转化为高额回血锁血收割' },
    ],
    silver: [
      { augmentId: 'blunt_force', priority: 'S', reason: '直接放大物理与双修刺客斩杀线' },
    ],
  },
  support: {
    prismatic: [
      { augmentId: 'eureka', priority: 'S+', reason: '法强转化为高额技能急速实现无缝护盾治疗控制' },
      { augmentId: 'courageofthe_colossus', priority: 'S', reason: '硬辅或带控软辅反手定身生成厚盾保命' },
    ],
    gold: [
      { augmentId: 'apex_inventor', priority: 'S+', reason: '大幅加快救赎、月石与鸟盾等团队装备冷却' },
      { augmentId: 'celestial_body', priority: 'A', reason: '大幅增加基础血量防止被刺客率先秒杀' },
    ],
    silver: [
      { augmentId: 'first_aid_kit', priority: 'S+', reason: '直接获得 25% 治疗与护盾强度加成' },
      { augmentId: 'buff_buddies', priority: 'S', reason: '常驻红蓝双 Buff 支撑全程消耗与回蓝续航' },
    ],
  },
};

const ROLE_DEFAULT_ANVILS: Record<RoleType, AnvilStatRec[]> = {
  mage: [
    { statKey: 'ap', label: '法术强度', tier: 'T1', reason: '直接放大核心技能基础伤害系数' },
    { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '缩短窄桥团战技能真空期' },
    { statKey: 'penetration', label: '法术穿透', tier: 'T2', reason: '应对中后期前排自然魔抗与防装' },
  ],
  marksman: [
    { statKey: 'attack_speed', label: '攻击速度', tier: 'T1', reason: '提升持续走A输出与特效触发频率' },
    { statKey: 'crit', label: '暴击几率/爆伤', tier: 'T1', reason: '放大中后期普攻团战收割爆发' },
    { statKey: 'penetration', label: '护甲穿透', tier: 'T2', reason: '加快清理敌方高护甲前排速度' },
  ],
  tank: [
    { statKey: 'health', label: '最大生命值', tier: 'T1', reason: '联动心之钢、日炎与护盾最大生命收益' },
    { statKey: 'resist', label: '护甲/魔抗双抗', tier: 'T1', reason: '高血量基础上补双抗有效生命翻倍' },
    { statKey: 'haste', label: '技能急速', tier: 'T2', reason: '一场团战打出多轮控制保护后排' },
  ],
  fighter: [
    { statKey: 'ad', label: '攻击力', tier: 'T1', reason: '提高持续近战缠斗与技能连招伤害' },
    { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '缩短突进与回血护盾技能冷却' },
    { statKey: 'omnivamp', label: '全能吸血', tier: 'T2', reason: '强化冲阵换血存活能力' },
  ],
  assassin: [
    { statKey: 'penetration', label: '护甲/法术穿透', tier: 'T1', reason: '最大化秒杀后排脆皮一套斩杀线' },
    { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '缩短位移切入与大招冷却周期' },
    { statKey: 'movespeed', label: '移动速度', tier: 'T2', reason: '提升侧翼拉扯与追击残血机动性' },
  ],
  support: [
    { statKey: 'haste', label: '技能急速', tier: 'T1', reason: '高频覆盖护盾、治疗与反手控制' },
    { statKey: 'heal_shield', label: '治疗与护盾强度', tier: 'T1', reason: '全面抬高团队持续作战血线' },
    { statKey: 'movespeed', label: '移动速度', tier: 'T2', reason: '方便走位跟进队友并躲避远程消耗' },
  ],
};

function buildOfficialProv(): DataProvenance {
  return {
    gamePatch: APP_CONFIG.LOCAL_PATCH_VERSION,
    generatedAt: APP_CONFIG.LOCAL_UPDATED_AT_CST,
    verifiedAt: APP_CONFIG.LOCAL_UPDATED_AT_CST,
    freshness: 'current',
    sources: [
      {
        type: 'official_data',
        label: `Riot Data Dragon ${APP_CONFIG.DDRAGON_VERSION} & CommunityDragon 官方同步`,
      },
    ],
  };
}

function buildRoleDefaultBuild(row: CompactOfficialChampion, prov: DataProvenance): Champion['builds'][number] {
  const primary = row.roles[0] || 'fighter';
  const isApAssassin = primary === 'assassin' && row.roles.includes('mage');

  if (primary === 'mage' || isApAssassin) {
    const core = row.mana ? ['6655', '4645', '3089', '3135'] : ['2503', '4645', '3089', '3135'];
    return {
      id: `build_${row.id}_official`,
      name: `${row.title}海斗标准法核出装`,
      styleTag: isApAssassin ? '法系爆发切入' : '消耗爆发法核',
      bootsId: '3020',
      coreItemIds: core,
      situationalItemIds: ['3157', '3165', '3116'],
      summary: `围绕高法强与法术穿透构建的 ${row.title} 海克斯大乱斗通用主力出装，敌方突脸多可提前补中娅沙漏。`,
      allySynergy: ['搭配前排控制或先手开团队友衔接爆发'],
      counterEnemyComps: ['squishy', 'immobile'],
      avoidEnemyComps: ['assassins'],
      provenance: prov,
    };
  }

  if (primary === 'marksman') {
    return {
      id: `build_${row.id}_official`,
      name: `${row.title}海斗主力射手出装`,
      styleTag: '持续暴击输出',
      bootsId: '3006',
      coreItemIds: ['6672', '3031', '3036', '3085'],
      situationalItemIds: ['3153', '3072', '3033'],
      summary: `兼顾前中期攻速清线与后期打坦暴击的 ${row.title} 通用射手出装，敌方肉多可补破败，消耗强可补饮血剑。`,
      allySynergy: ['有软辅套盾或前排保排时输出环境最佳'],
      counterEnemyComps: ['tanks', 'fighters'],
      avoidEnemyComps: ['assassins'],
      provenance: prov,
    };
  }

  if (primary === 'tank') {
    return {
      id: `build_${row.id}_official`,
      name: `${row.title}海斗前排重坦出装`,
      styleTag: '团控承伤前排',
      bootsId: '3047',
      coreItemIds: ['3084', '3068', '2502', '3065'],
      situationalItemIds: ['3075', '3083', '3111'],
      summary: `心之钢叠血配合日炎与无终恨意持续吸取周围生命值，在窄桥高频 5v5 团战中越打越肉。`,
      allySynergy: ['吸收敌方第一波火力并为后排双C创造安全输出空间'],
      counterEnemyComps: ['assassins', 'squishy', 'fighters'],
      avoidEnemyComps: ['tanks'],
      provenance: prov,
    };
  }

  if (primary === 'support') {
    const isTankSupp = row.roles.includes('tank');
    return isTankSupp
      ? {
          id: `build_${row.id}_official`,
          name: `${row.title}海斗开团保排防装`,
          styleTag: '硬控保排前排',
          bootsId: '3111',
          coreItemIds: ['3084', '2502', '3107', '3075'],
          situationalItemIds: ['3065', '3083'],
          summary: `兼顾先手开团坦度与团队救赎抬血的硬辅通用出装。`,
          allySynergy: ['配合己方高爆发C位集火被控目标'],
          counterEnemyComps: ['assassins', 'squishy'],
          avoidEnemyComps: ['tanks'],
          provenance: prov,
        }
      : {
          id: `build_${row.id}_official`,
          name: `${row.title}海斗增益续航软辅装`,
          styleTag: '团队奶盾增益',
          bootsId: '3158',
          coreItemIds: ['6617', '3107', '3504', '3003'],
          situationalItemIds: ['3165', '3083'],
          summary: `高技能急速配合月石与救赎群体抬血，为全队提供不间断护盾、攻速与续航增益。`,
          allySynergy: ['搭配射手或重装战士持续抱团推进'],
          counterEnemyComps: ['fighters', 'tanks'],
          avoidEnemyComps: ['assassins'],
          provenance: prov,
        };
  }

  if (primary === 'assassin') {
    return {
      id: `build_${row.id}_official`,
      name: `${row.title}海斗穿甲收割出装`,
      styleTag: '穿甲秒杀收割',
      bootsId: '3158',
      coreItemIds: ['3142', '6698', '6676', '6694'],
      situationalItemIds: ['6333', '3153'],
      summary: `高穿甲与移速机动性拉满，利用雪球或草丛视野盲区切入秒杀敌方后排脆皮C位。`,
      allySynergy: ['等己方前排开团吸收控制后再第二时间切入收割'],
      counterEnemyComps: ['squishy', 'immobile'],
      avoidEnemyComps: ['tanks', 'fighters'],
      provenance: prov,
    };
  }

  // fighter 默认重装战士出装
  return {
    id: `build_${row.id}_official`,
    name: `${row.title}海斗冲阵战士出装`,
    styleTag: '能抗能打战士',
    bootsId: '3111',
    coreItemIds: ['6610', '3078', '6333', '2501'],
    situationalItemIds: ['3153', '3748', '3065'],
    summary: `焚天首次普攻暴击回血配合死亡之舞延迟流血防秒，在混乱团战中具备极强持续作战与收割能力。`,
    allySynergy: ['搭配加速或冲阵队友一起突进压缩敌方后排阵型'],
    counterEnemyComps: ['fighters', 'squishy'],
    avoidEnemyComps: ['immobile'],
    provenance: prov,
  };
}

export function getOfficialExtraChampions(excludeIds: Set<string>, excludeDdragonKeys?: Set<string>): Champion[] {
  const prov = buildOfficialProv();
  const list: Champion[] = [];

  for (const row of OFFICIAL_CHAMPION_ROWS) {
    if (excludeIds.has(row.id)) continue;
    if (excludeDdragonKeys && excludeDdragonKeys.has(row.key.toLowerCase())) continue;

    const primary = row.roles[0] || 'fighter';
    list.push({
      id: row.id,
      ddragonKey: row.key,
      name: row.name,
      title: row.title,
      aliases: row.aliases,
      pinyin: row.pinyin,
      roles: row.roles,
      tier: 'T2',
      winRate: 50.5,
      pickRate: 5.0,
      funIndex: 4,
      difficulty: '中等',
      aramBuff: { damageDealt: '0%', damageTaken: '0%' },
      oneLiner: `${row.title}（${row.name}）v${APP_CONFIG.LOCAL_PATCH_VERSION} 官方海斗实战配置与出装基线`,
      recommendedAugments: ROLE_DEFAULT_AUGMENTS[primary] || ROLE_DEFAULT_AUGMENTS.fighter,
      builds: [buildRoleDefaultBuild(row, prov)],
      anvilPriorities: ROLE_DEFAULT_ANVILS[primary] || ROLE_DEFAULT_ANVILS.fighter,
      comboIds: [],
      tips: [
        `优先围绕【${row.title}】的核心定位选择契合强化符文，可在实时对局页录入本局已拿海克斯获取动态变阵建议。`,
      ],
      pitfalls: [
        '留意敌方阵容控制链与主要伤害类型，顺风补穿透扩大优势，逆风提前补保命防装。',
      ],
      provenance: prov,
    });
  }
  return list;
}

export function getOfficialExtraAugments(excludeIds: Set<string>, excludeEnNames?: Set<string>): Augment[] {
  const list: Augment[] = [];
  const tierLabelMap: Record<AugmentTier, string> = {
    prismatic: '棱彩阶',
    gold: '黄金阶',
    silver: '白银阶',
  };

  for (const row of OFFICIAL_AUGMENT_ROWS) {
    if (excludeIds.has(row.id)) continue;
    const cleanEn = row.en.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (excludeEnNames && excludeEnNames.has(cleanEn)) continue;

    list.push({
      id: row.id,
      name: row.name,
      enName: row.en,
      tier: row.tier,
      category: row.cat,
      shortDesc: row.short,
      description: row.desc,
      baseScore: row.score,
      tags: ['官网实装', tierLabelMap[row.tier]],
      aliases: [row.name],
      pinyin: row.pinyin,
      tips: '结合当前英雄核心输出机制与敌我阵容灵活选用。',
      bestRoles: row.roles,
      bestChampionIds: [],
      synergyAugmentIds: [],
      ...(row.icon ? { iconUrl: `${CDRAGON_ASSET_BASE}${row.icon}` } : {}),
    });
  }
  return list;
}

export function getOfficialExtraItems(excludeIds?: Set<string>): Record<string, ItemInfo> {
  const map: Record<string, ItemInfo> = {};
  for (const it of OFFICIAL_ITEM_ROWS) {
    if (excludeIds && excludeIds.has(it.id)) continue;
    map[it.id] = it;
  }
  return map;
}
