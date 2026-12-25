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
  TierRank,
} from '../types/index';

/**
 * 由 scripts/sync_pipeline/build_offline_catalog.mjs 基于 Riot Data Dragon (16.24.1)、
 * CommunityDragon、MayhemMeta 真实胜率与 Meraki Analytics 官方大乱斗暗改自动生成的全量离线图鉴基线。
 * 当 SEED_CHAMPIONS / SEED_AUGMENTS / SEED_ITEMS 中已有手工精修条目时，自动以精修条目优先，
 * 并由 applyOfficialLiveStats 实时覆盖最新的第三方真实胜率、梯队与大乱斗暗改数值。
 */

type CompactAugTuple = [string, number, number]; // [augmentId, winRate, games]
type CompactBuildTuple = [string, string[], string[], number, number]; // [bootsId, coreItemIds, situationalItemIds, winRate, games]

interface CompactOfficialChampion {
  id: string;
  key: string;
  name: string;
  title: string;
  aliases: string[];
  pinyin: string;
  roles: RoleType[];
  mana: 0 | 1;
  tier: TierRank;
  wr: number | null;
  pr: number | null;
  src?: string;
  buff: [string, string] | [string, string, string];
  augs?: {
    p: CompactAugTuple[];
    g: CompactAugTuple[];
    s: CompactAugTuple[];
  };
  blds?: CompactBuildTuple[];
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
  {"id":"aatrox","key":"Aatrox","name":"暗裔剑魔","title":"亚托克斯","aliases":["亚托克斯","暗裔剑魔","剑魔"],"pinyin":"aatrox ytks ayjm jm","roles":["fighter"],"mana":0,"tier":"T2","wr":46.51,"pr":2.62,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["clown_college",56.83,322],["blade_waltz",51.24,121],["transmute_chaos",51.17,213]],"g":[["from_beginning_to_end",52.22,203],["outlaws_grit",51.18,254],["celestial_body",49.32,219]],"s":[["slap_around",52.31,497],["slime_time",50.87,173],["ocean_soul",49.52,105]]},"blds":[["3111",["6692","6610","6333"],["126697","3084","2517"],43.74,551],["3111",["126697","6610","6333"],["6692","3084","2517"],47.01,268]]},
  {"id":"ahri","key":"Ahri","name":"九尾妖狐","title":"阿狸","aliases":["阿狸","九尾妖狐","狐狸"],"pinyin":"ahri al jwyh hl","roles":["mage","assassin"],"mana":1,"tier":"T1","wr":52.64,"pr":8.38,"src":"MayhemMeta","buff":["0%","0%","治疗 -10% · 技能急速 +1"],"augs":{"p":[["backto_basics",57.33,232],["eureka",57.2,3778],["giant_slayer",56.35,1063]],"g":[["big_brain",56.18,1554],["marksmage",54.73,994],["phenomenal_evil",54.26,3017]],"s":[["erosion",57.03,633],["stats",56.94,209],["spin_to_win",55.42,1613]]},"blds":[["3020",["6655","4646","4645"],["3118","3157","2503"],52.48,1631],["3020",["6655","4645","4646"],["3118","3157","2503"],51.13,1193]]},
  {"id":"akali","key":"Akali","name":"离群之刺","title":"阿卡丽","aliases":["阿卡丽","离群之刺"],"pinyin":"akali akl lqzc","roles":["assassin"],"mana":0,"tier":"T2","wr":45.92,"pr":4.32,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["giant_slayer",50.88,397],["omni_soul",50.52,194],["clown_college",48.27,953]],"g":[["from_beginning_to_end",48.71,739],["stats_on_stats",47.94,267],["phenomenal_evil",47.64,1188]],"s":[["transmute_gold",52.47,486],["firefox",51.24,402],["infernal_soul",48.64,294]]},"blds":[["3020",["3146","3157","4645"],["4646","3084"],44.37,1030],["3020",["3146","4645","3089"],["4646","3157","3084"],47.31,577]]},
  {"id":"akshan","key":"Akshan","name":"影哨","title":"阿克尚","aliases":["阿克尚","影哨"],"pinyin":"akshan aks ys","roles":["marksman","assassin"],"mana":1,"tier":"T2","wr":46.76,"pr":5.76,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["omni_soul",52.67,150],["transmute_chaos",52.42,475],["stats_on_stats_on_stats",51.91,131]],"g":[["stats_on_stats",50.48,311],["soul_siphon",48.99,3166],["transmute_prismatic",48.38,1571]],"s":[["blunt_force",50.21,2155],["firefox",49.11,112],["esc_apade",48.79,947]]},"blds":[["3006",["6676","3031","3036"],["6672","3115","3153"],49.52,2585],["3006",["3115","4645","3089"],["6676","6672","3031"],34.58,885]]},
  {"id":"alistar","key":"Alistar","name":"牛头酋长","title":"阿利斯塔","aliases":["阿利斯塔","牛头酋长","牛头","老牛"],"pinyin":"alistar alst ntqz nt ln","roles":["tank","support"],"mana":1,"tier":"T1","wr":53.37,"pr":6.56,"src":"MayhemMeta","buff":["-5%","+5%","治疗 -20% · 技能急速 +1"],"augs":{"p":[["circleof_death",60.64,343],["stats_on_stats_on_stats",56.2,121],["mad_scientist",55.88,825]],"g":[["tank_engine",57.81,3494],["celestial_body",56.13,2038],["stats_on_stats",55.02,249]],"s":[["slime_time",58.73,1008],["homeguard",56.49,239],["heavy_hitter",56.14,1904]]},"blds":[["3111",["3084","2502"],["6655","3143","4646"],55.28,1250],["3111",["3084","2502","3075"],["6655","3143","4646"],54.68,1057]]},
  {"id":"ambessa","key":"Ambessa","name":"铁血狼母","title":"安蓓萨","aliases":["安蓓萨","铁血狼母","狼母"],"pinyin":"ambessa abs txlm lm","roles":["fighter","assassin"],"mana":0,"tier":"T1","wr":53.09,"pr":2.76,"src":"MayhemMeta","buff":["0%","+5%","技能急速 +1"],"augs":{"p":[["backto_basics",62.26,665],["earthwake",61.02,803],["mad_scientist",58.08,365]],"g":[["with_haste",58.87,248],["flashy",58.33,180],["dawnbringers_resolve",56.43,241]],"s":[["shadow_runner",59.77,696],["goredrink",54,713],["blunt_force",53.82,1152]]},"blds":[["3111",["6692","3161","6333"],["126697","2517","6610"],50.06,815],["3111",["126697","6692","6333"],["2517","6610"],55.27,389]]},
  {"id":"amumu","key":"Amumu","name":"殇之木乃伊","title":"阿木木","aliases":["阿木木","殇之木乃伊","木木"],"pinyin":"amumu amm szmny mm","roles":["tank","support"],"mana":1,"tier":"T2","wr":49.54,"pr":5.45,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["infernal_conduit",53.59,1433],["stats_on_stats_on_stats",52.78,108],["transmute_chaos",51.69,414]],"g":[["marksmage",52.87,157],["transmute_prismatic",50.89,1118],["phenomenal_evil",50.82,1039]],"s":[["ocean_soul",57.4,277],["slime_time",54.42,724],["mountain_soul",53.77,106]]},"blds":[["3111",["3068","8020"],["3084","3118","6664"],52.28,549],["3111",["3068","3084"],["3118","6664"],44.84,533]]},
  {"id":"anivia","key":"Anivia","name":"冰晶凤凰","title":"艾尼维亚","aliases":["艾尼维亚","冰晶凤凰","冰鸟","凤凰"],"pinyin":"anivia anwy bjfh bn fh","roles":["mage"],"mana":1,"tier":"T3","wr":45.64,"pr":4.53,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["giant_slayer",51.85,378],["fey_magic",50.41,2049],["transmute_chaos",48.43,382]],"g":[["big_brain",47.93,847],["phenomenal_evil",47.5,1777],["from_beginning_to_end",46.79,530]],"s":[["mindto_matter",48.29,1431],["infernal_soul",47.99,298],["homeguard",47.28,681]]},"blds":[["3020",["6657","6653"],["3118","3157"],47.56,1743],["3020",["6657","3089"],["3118","3157","6653"],44.39,766]]},
  {"id":"annie","key":"Annie","name":"黑暗之女","title":"安妮","aliases":["安妮","黑暗之女","火女"],"pinyin":"annie an hazn hn","roles":["mage","support"],"mana":1,"tier":"T1","wr":51.92,"pr":4.46,"src":"MayhemMeta","buff":["-5%","+5%","护盾 -10% · 技能急速 +1"],"augs":{"p":[["eureka",57.82,1809],["giant_slayer",57.08,452],["omni_soul",55.76,217]],"g":[["with_haste",57.02,577],["big_brain",55.11,900],["searing_dawn",55.04,238]],"s":[["mindto_matter",57.11,394],["erosion",56.27,590],["ocean_soul",53.85,208]]},"blds":[["3020",["3118","4646","4645"],["6655","3157","3089"],50,948],["3020",["3118","6653","4645"],["6655","3157","4646"],52.38,546]]},
  {"id":"aphelios","key":"Aphelios","name":"残月之肃","title":"厄斐琉斯","aliases":["厄斐琉斯","残月之肃","月男","残月"],"pinyin":"aphelios efls cyzs yn cy","roles":["marksman"],"mana":1,"tier":"T1","wr":52.15,"pr":4.38,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["draw_your_sword",64.76,542],["clown_college",62.43,181],["mad_scientist",59.17,387]],"g":[["stats_on_stats",54.26,317],["soul_siphon",53.59,3853],["from_beginning_to_end",52.22,406]],"s":[["esc_apade",58.32,727],["homeguard",57.97,414],["transmute_gold",55.19,366]]},"blds":[["3006",["6676","3085","3031"],["3032","2523","3036"],51.85,1514],["3006",["6676","3031","3036"],["3032","2523"],54.43,1490]]},
  {"id":"ashe","key":"Ashe","name":"寒冰射手","title":"艾希","aliases":["艾希","寒冰射手","寒冰"],"pinyin":"ashe ax hbss hb","roles":["marksman","support"],"mana":1,"tier":"T3","wr":45.5,"pr":12.75,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["scopiest_weapons",51.76,2834],["dual_wield",50.91,3294],["symphonyof_war",50.75,1543]],"g":[["soul_siphon",52.12,3565],["firebrand",48.71,2907],["shrink_ray",48.68,1434]],"s":[["mountain_soul",51.92,156],["deft",50.71,3244],["blunt_force",50.51,2055]]},"blds":[["3006",["3118","4005","4628"],["3032","3153","3031"],41.13,2981],["3006",["3032","3085","3031"],["3118","3153","4005"],50.9,2737]]},
  {"id":"aurelionsol","key":"AurelionSol","name":"铸星龙王","title":"奥瑞利安·索尔","aliases":["奥瑞利安·索尔","铸星龙王","龙王","索尔"],"pinyin":"aurelionsol arlase zxlw lw se","roles":["mage"],"mana":1,"tier":"T1","wr":52.33,"pr":8.76,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",56.64,602],["infernal_conduit",53.98,5421],["giant_slayer",53.81,959]],"g":[["apex_inventor",58.11,222],["from_beginning_to_end",55.39,1901],["recursion",53.35,2654]],"s":[["stackosaurus_rex",58.01,3084],["erosion",57.03,1885],["homeguard",55.18,560]]},"blds":[["3020",["2503","3116","6653"],["6657"],55.16,2919],["3020",["2503","6653","3116"],["6657"],53.66,1886]]},
  {"id":"aurora","key":"Aurora","name":"双界灵兔","title":"阿萝拉","aliases":["阿萝拉","双界灵兔","兔子"],"pinyin":"aurora all sjlt tz","roles":["mage","assassin"],"mana":1,"tier":"T1","wr":51.48,"pr":5.22,"src":"MayhemMeta","buff":["0%","0%","技能急速 +10"],"augs":{"p":[["stats_on_stats_on_stats",58.42,101],["omni_soul",56.28,199],["giant_slayer",55.8,1310]],"g":[["stats_on_stats",56.85,241],["ethereal_weapon",56.19,1317],["with_haste",55.61,633]],"s":[["ocean_soul",57,200],["shadow_runner",55.82,1358],["dont_blink",54.05,494]]},"blds":[["3020",["6655","4646","4645"],["3118","2503","3157"],50.09,1721],["3020",["6655","4645","4646"],["3118","2503","3157"],51.26,954]]},
  {"id":"azir","key":"Azir","name":"沙漠皇帝","title":"阿兹尔","aliases":["阿兹尔","沙漠皇帝","沙皇","黄鸡"],"pinyin":"azir aze smhd sh hj","roles":["mage","marksman"],"mana":1,"tier":"T2","wr":49.57,"pr":2.77,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +20"],"augs":{"p":[["backto_basics",53.53,269],["giant_slayer",53.07,228],["jeweled_gauntlet",52.47,1113]],"g":[["big_brain",54.8,354],["marksmage",54,1837],["magic_missile",51.71,849]],"s":[["leg_day",54.55,121],["adapt",54.31,626],["lightem_up",52.36,529]]},"blds":[["3020",["3115","4645","3089"],["6655","3157","2503"],56.32,641],["3020",["3115","6653","4645"],["6655","3157","2503"],48.8,623]]},
  {"id":"bard","key":"Bard","name":"星界游神","title":"巴德","aliases":["巴德","星界游神"],"pinyin":"bard bd xjys","roles":["support","mage"],"mana":1,"tier":"T2","wr":50.47,"pr":5.37,"src":"MayhemMeta","buff":["+15%","-15%","治疗 +20% · 技能急速 +1"],"augs":{"p":[["backto_basics",55.66,1236],["omni_soul",55.03,298],["mad_scientist",53.85,663]],"g":[["ok_boomerang",56.82,176],["all_for_you",56,275],["critical_healing",54.85,443]],"s":[["dont_blink",54.76,431],["adapt",53.75,1241],["homeguard",53.49,688]]},"blds":[["3020",["6655","3100","3094"],["3087","3115","124011"],50.13,758],["3020",["6655","3100","3115"],["3087","124011"],55.81,525]]},
  {"id":"belveth","key":"Belveth","name":"虚空女皇","title":"卑尔维斯","aliases":["卑尔维斯","虚空女皇"],"pinyin":"belveth bews xknh","roles":["fighter"],"mana":1,"tier":"T0","wr":57.61,"pr":4.12,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["clown_college",63.45,249],["dual_wield",61.55,1927],["giant_slayer",58.47,472]],"g":[["celestial_body",60.61,132],["flashy",60.45,134],["transmute_prismatic",60.37,921]],"s":[["tank_it_or_leave_it",62.9,504],["typhoon",61.31,959],["esc_apade",60.7,369]]},"blds":[["3111",["6672","3153","3091"],["3084","3146","3078"],61.03,1337],["3111",["6672","3153","6333"],["3084","3146","3078"],59.32,472]]},
  {"id":"blitzcrank","key":"Blitzcrank","name":"蒸汽机器人","title":"布里茨","aliases":["布里茨","蒸汽机器人","机器人"],"pinyin":"blitzcrank blc zqjqr jqr","roles":["tank","support"],"mana":1,"tier":"T2","wr":45.83,"pr":9.63,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",51,251],["stats_on_stats_on_stats",49.08,163],["giant_slayer",48.33,658]],"g":[["dawnbringers_resolve",47.79,1245],["celestial_body",47.37,1596],["tank_engine",46.88,2903]],"s":[["slime_time",51.24,964],["dont_blink",48.51,336],["heavy_hitter",47.76,1562]]},"blds":[["3020",["3118","4646","4645"],["3084","6655"],44.67,1811],["3020",["3084","3083"],["3118","6655","4646"],46.13,1600]]},
  {"id":"brand","key":"Brand","name":"复仇焰魂","title":"布兰德","aliases":["布兰德","复仇焰魂"],"pinyin":"brand bld fcyh","roles":["mage","support"],"mana":1,"tier":"T2","wr":48.81,"pr":11.5,"src":"MayhemMeta","buff":["-5%","+10%","技能急速 -10"],"augs":{"p":[["clown_college",53.75,253],["infernal_conduit",52.83,8185],["omni_soul",51.46,480]],"g":[["ok_boomerang",53.06,245],["big_brain",52.77,1660],["phenomenal_evil",52.39,5121]],"s":[["stats",57.54,252],["mountain_soul",53.47,101],["erosion",53.44,3849]]},"blds":[["3020",["2503","6653","3116"],["3118","3157","3089"],50.62,3333],["3020",["2503","6653","4645"],["3118","3157","3089"],49.49,2837]]},
  {"id":"braum","key":"Braum","name":"弗雷尔卓德之心","title":"布隆","aliases":["布隆","弗雷尔卓德之心"],"pinyin":"braum bl flezdzx","roles":["tank","support"],"mana":1,"tier":"T2","wr":47.47,"pr":3.35,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["transmute_chaos",53.02,315],["omni_soul",50.94,212],["clown_college",50.86,116]],"g":[["stats_on_stats",61.59,138],["impassable",51.77,564],["apex_inventor",49.25,266]],"s":[["slime_time",53.66,669],["ocean_soul",50.84,297],["mindto_matter",50.6,496]]},"blds":[["3111",["3084","2502"],["3143","6665"],45.51,523],["3111",["3084","3083"],["3143","6665"],49.02,510]]},
  {"id":"briar","key":"Briar","name":"狂厄蔷薇","title":"贝蕾亚","aliases":["贝蕾亚","狂厄蔷薇","吸血鬼妹妹"],"pinyin":"briar bly keqw xxgmm","roles":["fighter","assassin"],"mana":0,"tier":"T2","wr":49.95,"pr":3.28,"src":"MayhemMeta","buff":["+5%","-5%","治疗 +15% · 技能急速 +1"],"augs":{"p":[["mystic_punch",55.24,1097],["mad_scientist",54.98,311],["dashing",54.81,551]],"g":[["apex_inventor",56.13,155],["tank_engine",55.3,698],["dawnbringers_resolve",52.41,435]],"s":[["typhoon",56.05,223],["esc_apade",55.64,390],["blunt_force",53.82,968]]},"blds":[["3111",["6610","6692","6333"],["3084","6676","3748"],50.94,477],["3111",["126697","6676","3031"],["3084","6610","3748"],54.74,190]]},
  {"id":"caitlyn","key":"Caitlyn","name":"皮城女警","title":"凯特琳","aliases":["凯特琳","皮城女警","女警"],"pinyin":"caitlyn ktl pcnj nj","roles":["marksman"],"mana":1,"tier":"T2","wr":49.75,"pr":12.01,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["draw_your_sword",65.13,1262],["mad_scientist",55.14,876],["omni_soul",53.37,401]],"g":[["from_beginning_to_end",51.32,1824],["stats_on_stats",50.23,643],["soul_siphon",50.01,6993]],"s":[["stats",58.64,220],["blunt_force",53.86,6300],["homeguard",52.44,1863]]},"blds":[["3006",["6676","3031","3036"],["3032","2523","126697"],50.22,3224],["3006",["6676","3031","3094"],["3032","2523","126697"],48.29,1636]]},
  {"id":"camille","key":"Camille","name":"青钢影","title":"卡蜜尔","aliases":["卡蜜尔","青钢影"],"pinyin":"camille kme qgy","roles":["fighter","assassin"],"mana":1,"tier":"T2","wr":48.86,"pr":1.54,"src":"MayhemMeta","buff":["+5%","-5%","治疗 +20% · 护盾 +10% · 技能急速 +10"],"augs":{"p":[["goliath",55.13,517],["giant_slayer",54.55,132],["mad_scientist",54.01,237]],"g":[["dawnbringers_resolve",56.06,198],["tank_engine",51.92,208],["flashy",51.77,141]],"s":[["shadow_runner",51.05,190],["blunt_force",50.52,582],["heavy_hitter",50.45,222]]},"blds":[["3111",["3078","3074","6333"],["3084","6610"],53.78,489],["3111",["3078","6610","6333"],["3074","3084"],43.9,246]]},
  {"id":"cassiopeia","key":"Cassiopeia","name":"魔蛇之拥","title":"卡西奥佩娅","aliases":["卡西奥佩娅","魔蛇之拥","蛇女"],"pinyin":"cassiopeia kxapy mszy sn","roles":["mage"],"mana":1,"tier":"T2","wr":47.23,"pr":2.4,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",57.25,131],["giant_slayer",54.87,554],["eureka",50.67,673]],"g":[["dawnbringers_resolve",52.5,120],["big_brain",51.01,494],["magic_missile",49.9,1457]],"s":[["firefox",57.94,126],["homeguard",53.59,237],["ocean_soul",52.94,119]]},"blds":[["3020",["6657","6653"],["3116","2503"],48.52,1117],["3020",["6657","3116"],["2503","6653"],42.52,548]]},
  {"id":"chogath","key":"Chogath","name":"虚空恐惧","title":"科加斯","aliases":["科加斯","虚空恐惧","大虫子","虫子"],"pinyin":"chogath kjs xkkj dcz cz","roles":["tank","mage"],"mana":1,"tier":"T2","wr":47.18,"pr":8.46,"src":"MayhemMeta","buff":["0%","+10%","技能急速 +1"],"augs":{"p":[["omni_soul",52.48,383],["giant_slayer",51.26,199],["clown_college",49.78,669]],"g":[["tank_engine",51.02,5859],["overflow",50.41,123],["dawnbringers_resolve",49.68,2172]],"s":[["stats",54.81,135],["slime_time",52.44,1085],["stackosaurus_rex",51.91,1780]]},"blds":[["3111",["3084","3083","2502"],["6655","3143"],50.66,2213],["3111",["3084","3083","3075"],["6655","3143"],45.55,2182]]},
  {"id":"corki","key":"Corki","name":"英勇投弹手","title":"库奇","aliases":["库奇","英勇投弹手","飞机"],"pinyin":"corki kq yytds fj","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":51.09,"pr":6.08,"src":"MayhemMeta","buff":["0%","-10%","技能急速 -20"],"augs":{"p":[["draw_your_sword",61.17,1509],["mad_scientist",57.26,503],["jeweled_gauntlet",55.66,2781]],"g":[["from_beginning_to_end",53.97,956],["soul_siphon",52.9,2987],["vulnerability",52.72,2430]],"s":[["firefox",58.93,112],["dont_blink",56.12,196],["esc_apade",55.38,1423]]},"blds":[["3006",["3078","3042","6676"],["3508","3031"],48.73,2007],["3006",["3078","3042","3031"],["3508","6676"],51.25,1282]]},
  {"id":"darius","key":"Darius","name":"诺克萨斯之手","title":"德莱厄斯","aliases":["德莱厄斯","诺克萨斯之手","诺手","小学生之手"],"pinyin":"darius dles nksszs ns xxszs","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":49.61,"pr":5.14,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",54.63,820],["backto_basics",54.33,208],["omni_soul",52.28,285]],"g":[["its_killing_time",55.73,131],["dawnbringers_resolve",52.98,1091],["transmute_prismatic",52.31,1210]],"s":[["slime_time",54.16,397],["infernal_soul",53.61,166],["slap_around",53.57,112]]},"blds":[["3111",["3078","3053","6333"],["6631","3084","6610"],50.63,480],["3111",["3078","3742","6333"],["6631","3084","6610"],44.85,437]]},
  {"id":"diana","key":"Diana","name":"皎月女神","title":"黛安娜","aliases":["黛安娜","皎月女神","皎月"],"pinyin":"diana dan jyns jy","roles":["fighter","assassin"],"mana":1,"tier":"T2","wr":47.54,"pr":3.56,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",59.13,115],["mad_scientist",53.54,381],["omni_soul",52.83,106]],"g":[["ethereal_weapon",56.22,740],["tank_engine",51.95,591],["celestial_body",50.71,280]],"s":[["slime_time",55.45,220],["heavy_hitter",53.81,433],["firefox",52.59,232]]},"blds":[["3020",["4646","3157","4645"],["3084","2510","6655"],44.3,623],["3020",["3084","2510","4633"],["4646","3157","6655"],55.1,412]]},
  {"id":"draven","key":"Draven","name":"荣耀行刑官","title":"德莱文","aliases":["德莱文","荣耀行刑官","文森特"],"pinyin":"draven dlw ryxxg wst","roles":["marksman"],"mana":1,"tier":"T1","wr":52.81,"pr":5.92,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["draw_your_sword",63.41,943],["mad_scientist",60.84,521],["omni_soul",58.48,171]],"g":[["stats_on_stats",59.87,299],["bread_and_jam",59.38,128],["from_beginning_to_end",55.93,869]],"s":[["spin_to_win",60.44,2482],["tank_it_or_leave_it",57.82,1176],["blunt_force",56.11,3256]]},"blds":[["3006",["6676","3031","3036"],["126697","3072"],53.51,2325],["3006",["126697","6676","3031"],["3072","3036"],53.68,1656]]},
  {"id":"drmundo","key":"DrMundo","name":"祖安狂人","title":"蒙多医生","aliases":["蒙多医生","祖安狂人","蒙多"],"pinyin":"drmundo mdys zakr md","roles":["tank","fighter"],"mana":0,"tier":"T1","wr":52.94,"pr":7.98,"src":"MayhemMeta","buff":["-10%","+5%","治疗 -10% · 技能急速 +1"],"augs":{"p":[["circleof_death",66.56,3935],["goliath",58.7,5296],["stats_on_stats_on_stats",56.37,204]],"g":[["tank_engine",57.36,7427],["bread_and_cheese",56.58,281],["celestial_body",54.21,3433]],"s":[["slime_time",56.71,1580],["erosion",56.27,343],["heavy_hitter",55.27,5584]]},"blds":[["3111",["3084","3083","3065"],["3748","3143"],56.78,4091],["3111",["3084","3083","3075"],["3748","3143"],49.39,1468]]},
  {"id":"ekko","key":"Ekko","name":"时间刺客","title":"艾克","aliases":["艾克","时间刺客"],"pinyin":"ekko ak sjck","roles":["assassin","mage"],"mana":1,"tier":"T1","wr":53.3,"pr":6.41,"src":"MayhemMeta","buff":["+10%","0%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["mad_scientist",56.93,743],["stats_on_stats_on_stats",56.92,130],["omni_soul",56.12,196]],"g":[["ethereal_weapon",59.95,3156],["overflow",55.06,158],["with_haste",54.82,529]],"s":[["stats",60.71,112],["homeguard",55.56,423],["goredrink",55.38,1051]]},"blds":[["3020",["2510","4645","3089"],["6655","3157","4646"],58.72,1112],["3020",["4645","2510","3089"],["6655","3157","4646"],57.37,760]]},
  {"id":"elise","key":"Elise","name":"蜘蛛女皇","title":"伊莉丝","aliases":["伊莉丝","蜘蛛女皇","蜘蛛"],"pinyin":"elise yls zznh zz","roles":["assassin","mage"],"mana":1,"tier":"T2","wr":49.73,"pr":2.06,"src":"MayhemMeta","buff":["+5%","-10%","技能急速 +1 · 韧性 +10%"],"augs":{"p":[["giant_slayer",56.99,186],["cant_touch_this",54.55,385],["omni_soul",54.21,107]],"g":[["stats_on_stats",62.75,102],["ethereal_weapon",56.38,282],["from_beginning_to_end",52,425]],"s":[["ocean_soul",60.36,111],["firefox",52.21,272],["dive_bomber",51.61,155]]},"blds":[["3020",["6655","4646","4645"],["2503","3157","3100"],50.26,577],["3020",["6655","4645","4646"],["2503","3157","3100"],54.39,342]]},
  {"id":"evelynn","key":"Evelynn","name":"痛苦之拥","title":"伊芙琳","aliases":["伊芙琳","痛苦之拥","寡妇"],"pinyin":"evelynn yfl tkzy gf","roles":["assassin","mage"],"mana":1,"tier":"T2","wr":50.48,"pr":2.11,"src":"MayhemMeta","buff":["+10%","-10%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["giant_slayer",55.94,572],["mad_scientist",54.58,251],["jeweled_gauntlet",52.27,1033]],"g":[["stats_on_stats",61.6,125],["phenomenal_evil",54.36,791],["big_brain",53.72,363]],"s":[["dont_blink",56.64,226],["shadow_runner",55.6,232],["homeguard",55.29,510]]},"blds":[["3020",["6655","4646","4645"],["3100","3118"],45.09,530],["3020",["4646","3100","4645"],["6655","3118"],50,344]]},
  {"id":"ezreal","key":"Ezreal","name":"探险家","title":"伊泽瑞尔","aliases":["伊泽瑞尔","探险家"],"pinyin":"ezreal yzre txj","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":45.96,"pr":12.07,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["draw_your_sword",58.91,2256],["omni_soul",52.97,455],["eureka",50.7,1361]],"g":[["ok_boomerang",52.76,199],["from_beginning_to_end",49.02,1022],["big_brain",47.93,217]],"s":[["homeguard",49.11,1346],["mindto_matter",48.74,1030],["goredrink",47,1900]]},"blds":[["3111",["3078","3042","3161"],["3100","3146","3508"],46.63,5428],["3111",["3078","3042","6694"],["3100","3146","3508"],47.94,1385]]},
  {"id":"fiddlesticks","key":"Fiddlesticks","name":"远古恐惧","title":"费德提克","aliases":["费德提克","远古恐惧","稻草人","末日"],"pinyin":"fiddlesticks fdtk ygkj dcr mr","roles":["mage","support"],"mana":1,"tier":"T2","wr":46.5,"pr":5.38,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["omni_soul",53.57,168],["blade_waltz",52.46,183],["clown_college",52.36,741]],"g":[["overflow",49.29,495],["from_beginning_to_end",49.21,884],["magic_missile",48.61,1263]],"s":[["erosion",53.19,720],["slime_time",51.21,248],["mindto_matter",50.88,228]]},"blds":[["3020",["3118","3157","6653"],["2503","4645"],44.43,1454],["3020",["3118","3157","4645"],["6653","2503"],48.33,809]]},
  {"id":"fiora","key":"Fiora","name":"无双剑姬","title":"菲奥娜","aliases":["菲奥娜","无双剑姬","剑姬"],"pinyin":"fiora fan wsjj jj","roles":["fighter","assassin"],"mana":1,"tier":"T0","wr":55.39,"pr":2.27,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["mystic_punch",64.21,1101],["mad_scientist",63.76,298],["pandoras_box",62.61,115]],"g":[["transmute_prismatic",56.93,613]],"s":[["dont_blink",63.72,113],["esc_apade",59.62,421],["typhoon",58.73,126]]},"blds":[["3111",["3074","3078","6333"],["3084"],55.73,716],["3111",["3078","3074","6333"],["3084"],57.74,646]]},
  {"id":"fizz","key":"Fizz","name":"潮汐海灵","title":"菲兹","aliases":["菲兹","潮汐海灵","小鱼人","鱼人"],"pinyin":"fizz fz cxhl xyr yr","roles":["assassin","fighter"],"mana":1,"tier":"T2","wr":50.59,"pr":6.25,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1 · 韧性 +10%"],"augs":{"p":[["backto_basics",55.39,816],["eureka",55.04,2580],["clown_college",54.88,1281]],"g":[["phenomenal_evil",52.63,1670],["from_beginning_to_end",52.59,1120]],"s":[["ocean_soul",54.55,176],["goredrink",54.1,976],["mindto_matter",53.61,166]]},"blds":[["3020",["3100","4646","4645"],["6655","3157","3084"],52.06,922],["3020",["3100","3157","4645"],["6655","3084","4646"],53.34,853]]},
  {"id":"galio","key":"Galio","name":"正义巨像","title":"加里奥","aliases":["加里奥","正义巨像"],"pinyin":"galio jla zyjx","roles":["tank","mage"],"mana":1,"tier":"T1","wr":53.58,"pr":6.38,"src":"MayhemMeta","buff":["-10%","+5%","技能急速 +1"],"augs":{"p":[["backto_basics",57.77,888],["eureka",57.51,659],["omni_soul",56.38,298]],"g":[["with_haste",57.82,211],["searing_dawn",56.47,232],["tank_engine",56.39,3887]],"s":[["stats",57.28,103],["heavy_hitter",56.28,2374],["mindto_matter",55.81,688]]},"blds":[["3111",["3084","6664","3075"],["3143"],51.62,1019],["3111",["3084","2502"],["3143","6664"],49.06,744]]},
  {"id":"gangplank","key":"Gangplank","name":"海洋之灾","title":"普朗克","aliases":["普朗克","海洋之灾","船长"],"pinyin":"gangplank plk hyzz cz","roles":["fighter"],"mana":1,"tier":"T2","wr":50.75,"pr":8.53,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",60.82,2213],["clown_college",56.17,2270],["mad_scientist",53.35,1314]],"g":[["vulnerability",54.97,5210],["soul_siphon",54.07,4041],["from_beginning_to_end",51.92,1845]],"s":[["esc_apade",54.17,1977],["blunt_force",53.28,4347],["stats",52.42,248]]},"blds":[["3111",["3508","6676","3031"],["126697","3118"],52.37,3800],["3111",["3508","3031","6676"],["126697","3118"],51.52,1582]]},
  {"id":"garen","key":"Garen","name":"德玛西亚之力","title":"盖伦","aliases":["盖伦","德玛西亚之力","大宝剑","德玛"],"pinyin":"garen gl dmxyzl dbj dm","roles":["fighter","tank"],"mana":0,"tier":"T3","wr":44.32,"pr":4.99,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["backto_basics",55.52,290],["omni_soul",50.52,194],["clown_college",50.29,1052]],"g":[["stats_on_stats",51.68,238],["apex_inventor",48.02,177],["bread_and_butter",47.59,311]],"s":[["dive_bomber",49.8,245],["blunt_force",48.95,1379],["goredrink",47.62,630]]},"blds":[["3006",["6631","3046","3031"],["3084","3071"],45.86,1897],["3006",["3046","6631","3031"],["3084","3071"],44.88,644]]},
  {"id":"gnar","key":"Gnar","name":"迷失之牙","title":"纳尔","aliases":["纳尔","迷失之牙"],"pinyin":"gnar ne mszy","roles":["fighter","tank"],"mana":0,"tier":"T2","wr":46.08,"pr":3.39,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",53.33,105],["omni_soul",51,200],["goliath",50.55,1533]],"g":[["dawnbringers_resolve",51.3,729],["stats_on_stats",50.56,180],["recursion",49.17,301]],"s":[["ocean_soul",50.88,171],["slap_around",50.5,101],["erosion",50.18,279]]},"blds":[["3111",["3078","3071","3053"],["3084","3143","3153"],47.44,527],["3111",["3084","3078","3071"],["3143","3153"],47.13,314]]},
  {"id":"gragas","key":"Gragas","name":"酒桶","title":"古拉加斯","aliases":["古拉加斯","酒桶"],"pinyin":"gragas gljs jt","roles":["fighter","mage"],"mana":1,"tier":"T2","wr":48.84,"pr":4.9,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["omni_soul",56.91,181],["giant_slayer",53.44,247],["mad_scientist",52.82,691]],"g":[["its_killing_time",52.65,452],["dawnbringers_resolve",50.52,289]],"s":[["stats",57.6,125],["firefox",55.75,452],["infernal_soul",52.39,376]]},"blds":[["3020",["6655","4646","4645"],["6657","3084","3100"],49.85,977],["3020",["6655","4645","3089"],["6657","3084","4646"],48.69,534]]},
  {"id":"graves","key":"Graves","name":"法外狂徒","title":"格雷福斯","aliases":["格雷福斯","法外狂徒","男枪"],"pinyin":"graves glfs fwkt nq","roles":["marksman"],"mana":1,"tier":"T2","wr":51.37,"pr":6.66,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["draw_your_sword",65.01,3632],["backto_basics",54.6,337],["mad_scientist",53.96,758]],"g":[["soul_siphon",52.43,5173],["flashy",52.29,371]],"s":[["goredrink",54.3,2107],["blunt_force",53.91,3762],["esc_apade",53.02,1588]]},"blds":[["3111",["126697","6676","3031"],["3036","3072"],52.25,3248],["3111",["6676","3031","3036"],["126697","3072"],51.92,2808]]},
  {"id":"gwen","key":"Gwen","name":"灵罗娃娃","title":"格温","aliases":["格温","灵罗娃娃","剪刀妹"],"pinyin":"gwen gw llww jdm","roles":["fighter"],"mana":1,"tier":"T0","wr":56.11,"pr":2.74,"src":"MayhemMeta","buff":["+2%","0%","技能急速 +1"],"augs":{"p":[["giant_slayer",66.36,214],["backto_basics",61.16,327],["dual_wield",60.17,575]],"g":[["ethereal_weapon",60.88,1112],["from_beginning_to_end",60.22,186],["phenomenal_evil",58.71,603]],"s":[["slime_time",60.94,128],["shadow_runner",60.92,568],["erosion",60.66,211]]},"blds":[["3111",["4633","3115","2510"],["3084","3157"],56.83,1135],["3111",["4633","2510","3115"],["3084","3157"],54.13,545]]},
  {"id":"hecarim","key":"Hecarim","name":"战争之影","title":"赫卡里姆","aliases":["赫卡里姆","战争之影","人马"],"pinyin":"hecarim hklm zzzy rm","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":47.87,"pr":4.11,"src":"MayhemMeta","buff":["+5%","-10%","治疗 +20% · 技能急速 +10"],"augs":{"p":[["mystic_punch",60.06,1650],["mad_scientist",56.65,639],["backto_basics",54.8,834]],"g":[["from_beginning_to_end",51.72,174],["overflow",51.69,296],["ethereal_weapon",49.7,2495]],"s":[["mindto_matter",54.59,229],["slime_time",53.9,141],["blunt_force",51.26,835]]},"blds":[["3111",["3042","3161","6333"],["3084","2517","6692"],54.76,1218],["3111",["3042","3161","2517"],["3084","6692"],58.85,486]]},
  {"id":"heimerdinger","key":"Heimerdinger","name":"大发明家","title":"黑默丁格","aliases":["黑默丁格","大发明家","大头"],"pinyin":"heimerdinger hmdg dfmj dt","roles":["mage","support"],"mana":1,"tier":"T2","wr":49.88,"pr":5.66,"src":"MayhemMeta","buff":["-10%","+10%","技能急速 +1"],"augs":{"p":[["transmute_chaos",53.22,575],["mad_scientist",53.01,896],["eureka",51.88,2475]],"g":[["phenomenal_evil",54.01,2318],["minionmancer",52.52,4947],["bread_and_cheese",50.52,477]],"s":[["homeguard",52.95,1086],["ocean_soul",52.35,426],["stats",52.35,149]]},"blds":[["3020",["2503","6653","3116"],["3157","3118","228002"],51.22,1560],["3020",["2503","3157","6653"],["3118","228002"],47.75,865]]},
  {"id":"hwei","key":"Hwei","name":"异画师","title":"彗","aliases":["彗","异画师","画家","毛笔人"],"pinyin":"hwei h yhs hj mbr","roles":["mage","support"],"mana":1,"tier":"T2","wr":49.93,"pr":6,"src":"MayhemMeta","buff":["-5%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",55.54,677],["backto_basics",53.75,560],["eureka",53.09,2637]],"g":[["ok_boomerang",55.19,183],["with_haste",53.15,888],["phenomenal_evil",50.87,2695]],"s":[["homeguard",54.46,1526],["mindto_matter",53.97,604],["erosion",52.45,1548]]},"blds":[["3020",["2503","6653","4645"],["6655","3157"],49.91,1641],["3020",["2503","3089","6653"],["6655","3157"],50.22,928]]},
  {"id":"illaoi","key":"Illaoi","name":"海兽祭司","title":"俄洛伊","aliases":["俄洛伊","海兽祭司","触手妈"],"pinyin":"illaoi ely hsjs csm","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":49.18,"pr":4.02,"src":"MayhemMeta","buff":["-5%","+5%","治疗 -20% · 技能急速 +1"],"augs":{"p":[["goliath",51.96,1815],["clown_college",50.96,208],["symphonyof_war",50.28,360]],"g":[["stats_on_stats",62.1,124],["firebrand",54.27,164],["bread_and_jam",51.18,549]],"s":[["heavy_hitter",52.31,1841],["slime_time",51.64,488],["esc_apade",51.51,431]]},"blds":[["3111",["3084","6610","3065"],["6662","3143"],44.33,573],["3111",["6610","6662","3065"],["3084","3143"],53.18,566]]},
  {"id":"irelia","key":"Irelia","name":"刀锋舞者","title":"艾瑞莉娅","aliases":["艾瑞莉娅","刀锋舞者","刀妹"],"pinyin":"irelia arly dfwz dm","roles":["fighter","assassin"],"mana":1,"tier":"T2","wr":48.55,"pr":2.7,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +20"],"augs":{"p":[["clown_college",53.85,234],["mystic_punch",52.84,827],["scopiest_weapons",52.27,176]],"g":[["celestial_body",53.1,113],["stats_on_stats",53.01,166],["transmute_prismatic",50.54,734]],"s":[["heavy_hitter",54.61,434],["goredrink",51.27,667],["blunt_force",50.46,658]]},"blds":[["3111",["3153","6333","3091"],["3084","3146","3074"],50.1,477],["3111",["3153","3091","6333"],["3084","3146","3074"],50.23,436]]},
  {"id":"ivern","key":"Ivern","name":"翠神","title":"艾翁","aliases":["艾翁","翠神"],"pinyin":"ivern aw cs","roles":["support","mage"],"mana":1,"tier":"T1","wr":52.88,"pr":3.26,"src":"MayhemMeta","buff":["-5%","0%","护盾 -10% · 技能急速 +1"],"augs":{"p":[["backto_basics",63.27,226],["mad_scientist",54.97,151],["transmute_chaos",52.31,195]],"g":[["all_for_you",54.59,1949],["bread_and_cheese",53.99,878],["critical_healing",53.85,1402]],"s":[["leg_day",55.99,284],["mindto_matter",55,260],["first_aid_kit",53.91,1892]]},"blds":[["3111",["6617","3504"],["3118","3107","124011"],59.28,830],["3111",["6617","3107"],["3118","124011"],58.13,363]]},
  {"id":"janna","key":"Janna","name":"风暴之怒","title":"迦娜","aliases":["迦娜","风暴之怒","风女"],"pinyin":"janna jn fbzn fn","roles":["support","mage"],"mana":1,"tier":"T1","wr":53.56,"pr":4.84,"src":"MayhemMeta","buff":["-5%","+5%","治疗 -10% · 技能急速 +1"],"augs":{"p":[["backto_basics",55.76,269],["transmute_chaos",52.65,283],["mad_scientist",51.59,252]],"g":[["stats_on_stats",57.43,148],["big_brain",55.56,153],["all_for_you",54.94,2237]],"s":[["witchful_thinking",56.08,576],["mindto_matter",55.26,304],["homeguard",54.65,688]]},"blds":[["3009",["6617","3504"],["6655","3107","4005"],56.42,1012],["3009",["6617","3107"],["6655","4005"],55.67,600]]},
  {"id":"jarvaniv","key":"JarvanIV","name":"德玛西亚皇子","title":"嘉文四世","aliases":["嘉文四世","德玛西亚皇子","皇子","嘉文"],"pinyin":"jarvaniv jwss dmxyhz hz jw","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":46.09,"pr":4.45,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["clown_college",53.93,1144],["symphonyof_war",53.39,251],["pandoras_box",52.54,236]],"g":[["celestial_body",51.08,415],["from_beginning_to_end",48.74,595],["tank_engine",47.8,1002]],"s":[["slime_time",53.38,281],["esc_apade",51.54,745],["heavy_hitter",50.7,931]]},"blds":[["3111",["126697","6676","6696"],["6610","3084","6692"],46.68,844],["3111",["126697","6696","6676"],["6610","3084","6692"],43.65,449]]},
  {"id":"jax","key":"Jax","name":"武器大师","title":"贾克斯","aliases":["贾克斯","武器大师","武器"],"pinyin":"jax jks wqds wq","roles":["fighter"],"mana":1,"tier":"T2","wr":50.84,"pr":4.37,"src":"MayhemMeta","buff":["+5%","-3%","技能急速 +1"],"augs":{"p":[["mystic_punch",57.71,1452],["giant_slayer",55.56,207],["dual_wield",55.14,769]],"g":[["apex_inventor",54.25,153],["dawnbringers_resolve",53.24,432],["ethereal_weapon",53.16,854]],"s":[["typhoon",54.62,379],["esc_apade",53.75,333],["heavy_hitter",53.28,792]]},"blds":[["3111",["3078","6610","6333"],["2510","3084","3146"],52.99,1187],["3111",["3078","3153","6333"],["2510","3084","3146"],53.17,331]]},
  {"id":"jayce","key":"Jayce","name":"未来守护者","title":"杰斯","aliases":["杰斯","未来守护者"],"pinyin":"jayce js wlshz","roles":["fighter","marksman"],"mana":1,"tier":"T2","wr":46.76,"pr":6.18,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["dual_wield",50.99,253],["mad_scientist",49.61,1296],["cant_touch_this",49.37,1199]],"g":[["with_haste",47.56,862],["from_beginning_to_end",47.03,1871],["stats_on_stats",46.61,560]],"s":[["ocean_soul",51.65,242],["stats",51.65,182],["leg_day",49.07,538]]},"blds":[["3047",["126697","3042","6676"],["3142"],45.95,3682],["3047",["126697","3042","6694"],["6676","3142"],44.57,1299]]},
  {"id":"jhin","key":"Jhin","name":"戏命师","title":"烬","aliases":["烬","戏命师","瘸子"],"pinyin":"jhin j xms qz","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":49.24,"pr":11.73,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["draw_your_sword",52.36,1272],["mad_scientist",51.92,1406],["omni_soul",51.85,596]],"g":[["ok_boomerang",52.56,312],["stats_on_stats",50.76,727],["from_beginning_to_end",50.17,2350]],"s":[["transmute_gold",51.11,1168],["stats",50.78,256],["lightem_up",50.39,1022]]},"blds":[["3009",["6676","3031","3094"],["126697","3095","3036"],49.68,4104],["3009",["6676","3031","3036"],["126697","3095"],49.78,4036]]},
  {"id":"jinx","key":"Jinx","name":"暴走萝莉","title":"金克丝","aliases":["金克丝","暴走萝莉"],"pinyin":"jinx jks bzll","roles":["marksman"],"mana":1,"tier":"T2","wr":50.71,"pr":10.64,"src":"MayhemMeta","buff":["-10%","+5%","技能急速 +1"],"augs":{"p":[["mad_scientist",57.33,928],["giant_slayer",55.43,1537],["dual_wield",53.8,5448]],"g":[["stats_on_stats",52.88,539],["soul_siphon",52.43,6879],["its_killing_time",51.48,305]],"s":[["blunt_force",53.97,4927],["homeguard",53.89,1746],["esc_apade",52.56,1522]]},"blds":[["3006",["3032","3085","3031"],["6676","2523"],52.59,6018],["3006",["3032","3031","3085"],["6676","2523"],52.16,2086]]},
  {"id":"kaisa","key":"Kaisa","name":"虚空之女","title":"卡莎","aliases":["卡莎","虚空之女"],"pinyin":"kaisa ks xkzn","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":46.58,"pr":11.05,"src":"MayhemMeta","buff":["0%","-10%","技能急速 +1"],"augs":{"p":[["omni_soul",54.5,578],["backto_basics",50.8,2488],["giant_slayer",49.28,1662]],"g":[["ok_boomerang",53.57,196],["ethereal_weapon",51.11,4809],["from_beginning_to_end",48.73,1451]],"s":[["dont_blink",52.63,304],["ice_cold",51.4,107],["goredrink",49.07,970]]},"blds":[["3006",["6655","4628","4645"],["6672","3087","3042"],47.13,1256],["3006",["6655","4628","3089"],["6672","3087","3042"],47.38,992]]},
  {"id":"kalista","key":"Kalista","name":"复仇之矛","title":"卡莉丝塔","aliases":["卡莉丝塔","复仇之矛","滑板鞋"],"pinyin":"kalista klst fczm hbx","roles":["marksman"],"mana":1,"tier":"T2","wr":50.97,"pr":3.76,"src":"MayhemMeta","buff":["+10%","-10%","技能急速 +1"],"augs":{"p":[["dual_wield",54.67,2246],["giant_slayer",54.46,997],["clown_college",53.45,116]],"g":[["flashy",55.46,238],["outlaws_grit",54.44,1868],["threadthe_needle",53.47,346]],"s":[["shadow_runner",55.82,1288],["tank_it_or_leave_it",53.68,367],["dont_blink",52.31,260]]},"blds":[["3006",["3087","3124","3302"],["3153","3085","6676"],54.99,1053],["3006",["3087","3153","3085"],["3124","6676"],54.32,659]]},
  {"id":"karma","key":"Karma","name":"天启者","title":"卡尔玛","aliases":["卡尔玛","天启者","扇子妈"],"pinyin":"karma kem tqz szm","roles":["mage","support"],"mana":1,"tier":"T2","wr":48.36,"pr":6.43,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["transmute_chaos",54.74,380],["eureka",53.35,2240],["omni_soul",50.64,235]],"g":[["dawnbringers_resolve",58.65,133],["ok_boomerang",53.8,158],["critical_healing",51.78,1323]],"s":[["slime_time",55.94,143],["first_aid_kit",50.73,1516],["sonic_boom",50,1218]]},"blds":[["3020",["3118","6655","4645"],["6617"],45.85,783],["3020",["3118","6655","4646"],["6617"],50.79,443]]},
  {"id":"karthus","key":"Karthus","name":"死亡颂唱者","title":"卡尔萨斯","aliases":["卡尔萨斯","死亡颂唱者","死歌"],"pinyin":"karthus kess swscz sg","roles":["mage"],"mana":1,"tier":"T2","wr":47.97,"pr":9.29,"src":"MayhemMeta","buff":["-7%","+5%","技能急速 +1"],"augs":{"p":[["clown_college",54.27,632],["eureka",50.94,5773],["stats_on_stats_on_stats",50.45,224]],"g":[["from_beginning_to_end",50.5,2279],["big_brain",50.45,890],["phenomenal_evil",50.44,4096]],"s":[["erosion",52.81,998],["firefox",51.6,407],["infernal_soul",50.47,955]]},"blds":[["3020",["3118","6653","4645"],["2503","4646"],48.36,2068],["3020",["3118","4645","3089"],["2503","6653","4646"],45.15,1588]]},
  {"id":"kassadin","key":"Kassadin","name":"虚空行者","title":"卡萨丁","aliases":["卡萨丁","虚空行者"],"pinyin":"kassadin ksd xkxz","roles":["assassin","mage"],"mana":1,"tier":"T1","wr":53.24,"pr":3.77,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["transmute_chaos",56.71,231],["fey_magic",56.3,1103],["jeweled_gauntlet",54.44,1464]],"g":[["stats_on_stats",58.92,185],["phenomenal_evil",55.69,1036],["ethereal_weapon",54.46,516]],"s":[["mindto_matter",59.68,1585],["leg_day",56.11,221],["ocean_soul",55.98,184]]},"blds":[["3020",["6657","3118"],["3157","3100"],55.04,1973],["3020",["6657","3100"],["3118","3157"],53,634]]},
  {"id":"katarina","key":"Katarina","name":"不祥之刃","title":"卡特琳娜","aliases":["卡特琳娜","不祥之刃"],"pinyin":"katarina ktln bxzr","roles":["assassin","mage"],"mana":0,"tier":"T2","wr":48.88,"pr":6.94,"src":"MayhemMeta","buff":["0%","0%","技能急速 +10 · 韧性 +20%"],"augs":{"p":[["clown_college",58.44,859],["omni_soul",55.56,135],["transmute_chaos",53.46,434]],"g":[["ethereal_weapon",54.95,3421],["stats_on_stats",53.01,432],["transmute_prismatic",49.77,1999]],"s":[["stats",54.74,137],["spin_to_win",51.82,3840],["esc_apade",51.31,725]]},"blds":[["3020",["6672","3153","3302"],["3146","3084","3748"],50.43,1394],["3020",["6672","3748","3153"],["3146","3084"],51.95,691]]},
  {"id":"kayle","key":"Kayle","name":"正义天使","title":"凯尔","aliases":["凯尔","正义天使","天使"],"pinyin":"kayle ke zyts ts","roles":["marksman","mage"],"mana":1,"tier":"T0","wr":57.81,"pr":7.54,"src":"MayhemMeta","buff":["-5%","+10%","技能急速 +1"],"augs":{"p":[["mad_scientist",61.95,481],["transmute_chaos",61.38,378],["masterof_duality",61.1,3586]],"g":[["ethereal_weapon",67.38,1453],["marksmage",61.76,6546],["stats_on_stats",60.42,379]],"s":[["ocean_soul",61.76,102],["ultimate_unstoppable",60.95,169],["witchful_thinking",60.53,902]]},"blds":[["3006",["3115","2510","3089"],["3153","3124","3146"],63.93,1547],["3006",["3153","3124","3091"],["3115","2510","3146"],56.97,1527]]},
  {"id":"kayn","key":"Kayn","name":"影流之镰","title":"凯隐","aliases":["凯隐","影流之镰","红凯","蓝凯"],"pinyin":"kayn ky ylzl hk lk","roles":["fighter","assassin"],"mana":1,"tier":"T2","wr":50.66,"pr":4.37,"src":"MayhemMeta","buff":["0%","0%","治疗 -20% · 技能急速 +1 · 韧性 +20%"],"augs":{"p":[["giant_slayer",58.41,428],["backto_basics",55,260],["omni_soul",54.87,195]],"g":[["outlaws_grit",55.68,1038],["divine_intervention",55.33,150],["apex_inventor",53.18,173]],"s":[["shadow_runner",54.45,922],["leg_day",53.74,562],["erosion",53.71,229]]},"blds":[["3111",["6692","3071","6333"],["126697","6676","6610"],56.9,478],["3111",["126697","6676","6699"],["6692","6610","3084"],48.45,386]]},
  {"id":"kennen","key":"Kennen","name":"狂暴之心","title":"凯南","aliases":["凯南","狂暴之心","电耗子"],"pinyin":"kennen kn kbzx dhz","roles":["mage"],"mana":0,"tier":"T3","wr":44.62,"pr":3.2,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["eureka",50,710],["transmute_chaos",49.06,159],["giant_slayer",48.52,406]],"g":[["big_brain",48.28,522],["from_beginning_to_end",46.97,528]],"s":[["dont_blink",50.42,236],["firefox",50.17,293],["deft",49.36,233]]},"blds":[["3020",["3152","3157","4646"],["3118","4645"],45.01,491],["3020",["3152","3157","4645"],["4646","3118"],39.65,459]]},
  {"id":"khazix","key":"Khazix","name":"虚空掠夺者","title":"卡兹克","aliases":["卡兹克","虚空掠夺者","螳螂"],"pinyin":"khazix kzk xkldz tl","roles":["assassin"],"mana":1,"tier":"T2","wr":48.15,"pr":4.77,"src":"MayhemMeta","buff":["+10%","-10%","治疗 +20% · 技能急速 +1 · 韧性 +20%"],"augs":{"p":[["backto_basics",54.25,800],["clown_college",54.06,2181],["mad_scientist",52.27,750]],"g":[["stats_on_stats",52.31,497],["overflow",50.49,309],["transmute_prismatic",50.26,1888]],"s":[["homeguard",51.43,453],["blunt_force",50.99,2730],["erosion",50.94,106]]},"blds":[["3009",["126697","3042","6676"],["3142"],49.49,1570],["3009",["126697","6676","6699"],["3042","3142"],45.95,1384]]},
  {"id":"kindred","key":"Kindred","name":"永猎双子","title":"千珏","aliases":["千珏","永猎双子"],"pinyin":"kindred qj ylsz","roles":["marksman"],"mana":1,"tier":"T2","wr":48.62,"pr":4.37,"src":"MayhemMeta","buff":["+10%","-10%","技能急速 +1"],"augs":{"p":[["backto_basics",53.5,200],["clown_college",53.16,301],["dual_wield",52.6,2099]],"g":[["outlaws_grit",52.68,467],["soul_siphon",50.5,2820],["vulnerability",49.68,1109]],"s":[["tank_it_or_leave_it",53.49,602],["homeguard",53.2,250],["erosion",50.45,224]]},"blds":[["3006",["3032","6676","3031"],["3153","6672"],49.55,1122],["3006",["6676","3153","3085"],["3032","3031","6672"],47.44,626]]},
  {"id":"kled","key":"Kled","name":"暴怒骑士","title":"克烈","aliases":["克烈","暴怒骑士"],"pinyin":"kled kl bnqs","roles":["fighter"],"mana":0,"tier":"T1","wr":53.25,"pr":1.5,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["clown_college",62.22,180],["scopiest_weapons",60.43,230],["dual_wield",59.38,192]],"g":[["tank_engine",59.15,710],["ethereal_weapon",57.41,162],["transmute_prismatic",56.84,431]],"s":[["deft",61.68,214],["heavy_hitter",56.93,750],["shadow_runner",53.91,128]]},"blds":[["3111",["3084","3748","2501"],["6610","6631"],58.22,730],["3111",["3748","3084","2501"],["6610","6631"],55.96,411]]},
  {"id":"kogmaw","key":"KogMaw","name":"深渊巨口","title":"克格莫","aliases":["克格莫","深渊巨口","大嘴"],"pinyin":"kogmaw kgm syjk dz","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":49.31,"pr":7.45,"src":"MayhemMeta","buff":["-8%","+10%","技能急速 +1"],"augs":{"p":[["backto_basics",53.5,572],["dual_wield",53.49,2769],["omni_soul",52.65,321]],"g":[["big_brain",55.81,396],["from_beginning_to_end",53.38,740],["bread_and_jam",52.67,993]],"s":[["mindto_matter",54.12,388],["stats",53.93,178],["firefox",52.53,198]]},"blds":[["3006",["3153","3124","3085"],["3118","6672"],51.46,2258],["3006",["3153","3085","3124"],["3118","6672"],52.51,897]]},
  {"id":"ksante","key":"KSante","name":"纳祖芒荣耀","title":"奎桑提","aliases":["奎桑提","纳祖芒荣耀","黑哥"],"pinyin":"ksante kst nzmry hg","roles":["tank","fighter"],"mana":1,"tier":"T3","wr":43.56,"pr":1.62,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["mystic_punch",46.67,150],["goliath",46.09,640],["dashing",44.83,348]],"g":[["dawnbringers_resolve",50.14,347],["recursion",47.18,142],["bread_and_cheese",45.19,104]],"s":[["heavy_hitter",45.64,642],["slime_time",44.83,174],["shadow_runner",41.24,177]]},"blds":[["3111",["3084","6662","6665"],["3143"],39.69,572],["3111",["3084","6662","2502"],["3143","6665"],46.62,148]]},
  {"id":"leblanc","key":"Leblanc","name":"诡术妖姬","title":"乐芙兰","aliases":["乐芙兰","诡术妖姬","妖姬"],"pinyin":"leblanc lfl gsyj yj","roles":["assassin","mage"],"mana":1,"tier":"T3","wr":44.01,"pr":4.23,"src":"MayhemMeta","buff":["+10%","-10%","技能急速 +20"],"augs":{"p":[["transmute_chaos",48.84,344],["cant_touch_this",47.33,729],["earthwake",46.65,403]],"g":[["stats_on_stats",48.72,273],["transmute_prismatic",47.54,1220],["from_beginning_to_end",46.61,1107]],"s":[["homeguard",50.94,532],["infernal_soul",47.22,521],["firefox",45.97,422]]},"blds":[["3020",["6655","4646","4645"],["3118","3157"],43.88,1479],["3020",["6655","4645","4646"],["3118","3157"],44.4,831]]},
  {"id":"leesin","key":"LeeSin","name":"盲僧","title":"李青","aliases":["李青","盲僧","瞎子"],"pinyin":"leesin lq ms xz","roles":["fighter","assassin"],"mana":0,"tier":"T3","wr":44.5,"pr":5.82,"src":"MayhemMeta","buff":["+5%","-5%","治疗 +10% · 护盾 +20% · 技能急速 +1"],"augs":{"p":[["mad_scientist",51.46,859],["backto_basics",48.49,596],["transmute_chaos",47.3,537]],"g":[["dawnbringers_resolve",49.01,557],["divine_intervention",47.96,196],["outlaws_grit",46.78,962]],"s":[["slime_time",53.42,219],["firefox",49.08,163],["shadow_runner",46.48,1024]]},"blds":[["3111",["126697","6692","6333"],["6676","3074","6610"],46.33,708],["3111",["6692","6610","6333"],["126697","6676","3074"],45.26,643]]},
  {"id":"leona","key":"Leona","name":"曙光女神","title":"蕾欧娜","aliases":["蕾欧娜","曙光女神","日女","曙光"],"pinyin":"leona lon sgns rn sg","roles":["tank","support"],"mana":1,"tier":"T2","wr":51.11,"pr":6.84,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",56.17,162],["transmute_chaos",54.28,608],["mad_scientist",53.48,776]],"g":[["stats_on_stats",54.4,250],["with_haste",54.24,118]],"s":[["slime_time",55.01,1227],["leg_day",52.93,888],["heavy_hitter",52.9,3828]]},"blds":[["3111",["3084","2502","3075"],["3143","6665"],51.93,1579],["3111",["3084","3083","3075"],["3143","6665"],45.87,933]]},
  {"id":"lillia","key":"Lillia","name":"含羞蓓蕾","title":"莉莉娅","aliases":["莉莉娅","含羞蓓蕾","小鹿"],"pinyin":"lillia lly hxbl xl","roles":["fighter","mage"],"mana":1,"tier":"T1","wr":54.2,"pr":7,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["backto_basics",59.44,1065],["mad_scientist",58.25,1073],["infernal_conduit",58.03,4663]],"g":[["phenomenal_evil",61.35,3314],["overflow",55.71,359],["transmute_prismatic",55.19,2013]],"s":[["infernal_soul",59.66,290],["mindto_matter",56.84,234],["adapt",55.47,1134]]},"blds":[["3020",["2503","6653","3116"],["6657","3157","228002"],55.93,2301],["3020",["2503","6653","4633"],["6657","3157","228002"],57.36,1175]]},
  {"id":"lissandra","key":"Lissandra","name":"冰霜女巫","title":"丽桑卓","aliases":["丽桑卓","冰霜女巫","冰女"],"pinyin":"lissandra lsz bsnw bn","roles":["mage"],"mana":1,"tier":"T2","wr":48.81,"pr":4.48,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["omni_soul",52.98,151],["transmute_chaos",52.96,304],["clown_college",52.04,442]],"g":[["phenomenal_evil",51.96,1353],["big_brain",51.74,860],["from_beginning_to_end",51.4,609]],"s":[["ocean_soul",54.49,156],["firefox",53.83,392],["witchful_thinking",50.87,1321]]},"blds":[["3020",["3118","3157","4645"],["6655","6657","2503"],46.31,758],["3020",["6655","3157","4645"],["3118","6657","2503"],48.06,464]]},
  {"id":"locke","key":"Locke","name":"灰烬驱魔人","title":"洛克","aliases":["洛克","灰烬驱魔人"],"pinyin":"locke lk hjqmr","roles":["assassin","mage"],"mana":1,"tier":"T2","wr":46.82,"pr":5.14,"src":"MayhemMeta","buff":["0%","0%"],"augs":{"p":[["clown_college",50.59,1451],["earthwake",50.14,365],["goliath",49.3,716]],"g":[["ethereal_weapon",52.73,770],["big_brain",51.86,858],["phenomenal_evil",50.58,1461]],"s":[["homeguard",51.32,228],["firefox",50.86,464],["shadow_runner",49.38,1535]]},"blds":[["3020",["3100","4645","3089"],["4646","3157","6655"],46.29,1268],["3020",["4646","3100","4645"],["3157","6655"],45.6,965]]},
  {"id":"lucian","key":"Lucian","name":"圣枪游侠","title":"卢锡安","aliases":["卢锡安","圣枪游侠","奥巴马"],"pinyin":"lucian lxa sqyx abm","roles":["marksman","assassin"],"mana":1,"tier":"T2","wr":48.62,"pr":9.34,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +10 · 韧性 +20%"],"augs":{"p":[["draw_your_sword",54.68,1110],["jeweled_gauntlet",54.5,3308],["stats_on_stats_on_stats",54.12,194]],"g":[["vulnerability",55.14,3805],["outlaws_grit",53.07,537],["transmute_prismatic",51.45,1926]],"s":[["homeguard",51.48,676],["blunt_force",51.09,3594],["infernal_soul",50.79,441]]},"blds":[["3006",["3508","6675","3031"],["6676","3036","6655"],46.65,2553],["3006",["3508","3031","6675"],["6676","3036","6655"],47.54,1382]]},
  {"id":"lulu","key":"Lulu","name":"仙灵女巫","title":"璐璐","aliases":["璐璐","仙灵女巫","露露"],"pinyin":"lulu ll xlnw","roles":["support","mage"],"mana":1,"tier":"T2","wr":47.74,"pr":4.49,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["cant_touch_this",53.45,116],["mad_scientist",49.57,234],["ultimate_revolution",49.12,513]],"g":[["apex_inventor",51.36,220],["overflow",51.31,571],["all_for_you",51.06,2397]],"s":[["ocean_soul",56.36,236],["mountain_soul",53.77,106],["mindto_matter",52.86,367]]},"blds":[["3020",["6617","3504"],["3107","124011","2065"],53.97,956],["3020",["6617","3107"],["124011","2065"],53.91,358]]},
  {"id":"lux","key":"Lux","name":"光辉女郎","title":"拉克丝","aliases":["拉克丝","光辉女郎"],"pinyin":"lux lks ghnl","roles":["mage","support"],"mana":1,"tier":"T2","wr":48.29,"pr":9.74,"src":"MayhemMeta","buff":["-10%","+10%","护盾 -10% · 技能急速 +1"],"augs":{"p":[["backto_basics",54.21,107],["stats_on_stats_on_stats",54.03,211],["giant_slayer",52.17,761]],"g":[["with_haste",50.18,1132],["big_brain",49.93,1436],["phenomenal_evil",49.34,3695]],"s":[["mountain_soul",55.65,124],["dont_blink",54.07,172],["sonic_boom",51.52,328]]},"blds":[["3020",["6655","4646","4645"],["3118","3157"],49.98,2081],["3020",["6655","4645","4646"],["3118","3157"],48.26,1349]]},
  {"id":"malphite","key":"Malphite","name":"熔岩巨兽","title":"墨菲特","aliases":["墨菲特","熔岩巨兽"],"pinyin":"malphite mft ryjs","roles":["tank","mage"],"mana":1,"tier":"T2","wr":47.11,"pr":9.42,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",54.69,256],["mad_scientist",51.53,1112],["transmute_chaos",51.2,623]],"g":[["tank_engine",50.15,2385],["dawnbringers_resolve",48.48,1155]],"s":[["mountain_soul",52.88,208],["slime_time",52.75,692],["heavy_hitter",50.83,1322]]},"blds":[["3020",["3118","4646","4645"],["3084","6655","3157"],44.96,2369],["3020",["3118","4645","4646"],["3084","6655","3157"],42.49,1179]]},
  {"id":"malzahar","key":"Malzahar","name":"虚空先知","title":"玛尔扎哈","aliases":["玛尔扎哈","虚空先知","蚂蚱","马尔扎哈"],"pinyin":"malzahar mezh xkxz mz","roles":["mage"],"mana":1,"tier":"T2","wr":50.02,"pr":7.88,"src":"MayhemMeta","buff":["-10%","+10%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",56.8,206],["omni_soul",55.9,483],["mad_scientist",54.31,1020]],"g":[["with_haste",52.53,1049],["phenomenal_evil",52.38,3669],["from_beginning_to_end",52.33,860]],"s":[["homeguard",55.21,1460],["erosion",54.59,3129],["stats",53.06,147]]},"blds":[["3020",["2503","6653","3116"],["3118","228002"],53.3,2469],["3020",["2503","6653","4645"],["3118","228002"],51.11,1802]]},
  {"id":"maokai","key":"Maokai","name":"扭曲树精","title":"茂凯","aliases":["茂凯","扭曲树精","大树"],"pinyin":"maokai mk nqsj ds","roles":["tank","support"],"mana":1,"tier":"T2","wr":49.95,"pr":7.14,"src":"MayhemMeta","buff":["-15%","+10%","技能急速 +1"],"augs":{"p":[["omni_soul",58.3,271],["backto_basics",53.24,524],["courageofthe_colossus",52.85,2776]],"g":[["tank_engine",52.61,3786],["stats_on_stats",52.44,307],["impassable",51.31,955]],"s":[["slime_time",53.21,1276],["heavy_hitter",52.15,2349],["slap_around",51.78,1435]]},"blds":[["3111",["3084","3065"],["2503","6653","3118"],49.75,1779],["3111",["3084","2502"],["2503","6653","3118"],51.73,1071]]},
  {"id":"masteryi","key":"MasterYi","name":"无极剑圣","title":"易","aliases":["易","无极剑圣","剑圣","易大师"],"pinyin":"masteryi y wjjs js yds","roles":["fighter","assassin"],"mana":1,"tier":"T0","wr":56.35,"pr":7.49,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["dual_wield",63.73,2454],["stats_on_stats_on_stats",61.9,105],["clown_college",61.65,1356]],"g":[["transmute_prismatic",58.23,1355],["outlaws_grit",58.06,310],["dawnbringers_resolve",57.61,368]],"s":[["dive_bomber",63.33,180],["stats",61.32,106],["tank_it_or_leave_it",61.13,1639]]},"blds":[["3006",["6676","3153","3031"],["6672","126697"],57.38,2243],["3006",["6676","3031","3153"],["6672","126697"],57.54,1566]]},
  {"id":"mel","key":"Mel","name":"流光镜影","title":"梅尔","aliases":["梅尔","流光镜影"],"pinyin":"mel me lgjy","roles":["mage","support"],"mana":1,"tier":"T2","wr":49.78,"pr":8.18,"src":"MayhemMeta","buff":["0%","0%","技能急速 -10"],"augs":{"p":[["giant_slayer",54.21,856],["eureka",53.77,4227],["backto_basics",52.42,662]],"g":[["ok_boomerang",55.39,204],["big_brain",54.07,1402],["from_beginning_to_end",53.49,1447]],"s":[["erosion",53.54,1328],["lightem_up",53.39,118],["homeguard",52.08,2256]]},"blds":[["3020",["6655","4645","3089"],["2503","3157"],51.45,2177],["3020",["6655","3089","4645"],["2503","3157"],49.9,1040]]},
  {"id":"milio","key":"Milio","name":"明烛","title":"米利欧","aliases":["米利欧","明烛","火男仔"],"pinyin":"milio mlo mz hnz","roles":["support","mage"],"mana":1,"tier":"T2","wr":51.13,"pr":5.42,"src":"MayhemMeta","buff":["0%","0%","治疗 -5% · 护盾 -10% · 技能急速 -10"],"augs":{"p":[["transmute_chaos",53.99,426],["courageofthe_colossus",52.94,102],["backto_basics",51.82,961]],"g":[["overflow",56.42,654],["bread_and_cheese",55.27,512],["ethereal_weapon",54.07,172]],"s":[["first_aid_kit",53.24,2778],["firefox",52.43,288],["mountain_soul",52.43,103]]},"blds":[["3020",["6655","4646","4645"],["6617","3107","6620"],44.82,1071],["3020",["6617","3504"],["6655","3107","6620"],57.81,986]]},
  {"id":"missfortune","key":"MissFortune","name":"赏金猎人","title":"厄运小姐","aliases":["厄运小姐","赏金猎人","女枪","好运姐","赏金"],"pinyin":"missfortune eyxj sjlr nq hyj sj","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":49.45,"pr":11.95,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["draw_your_sword",56.09,772],["backto_basics",53.42,803],["giant_slayer",52.55,2489]],"g":[["soul_siphon",52.12,4160],["skilled_sniper",51.29,4619]],"s":[["ocean_soul",55.8,319],["esc_apade",53.51,1269],["blunt_force",53.13,3070]]},"blds":[["3006",["6676","3031","3036"],["2503","126697","6653"],48.55,2999],["3006",["2503","6653","4645"],["6676","3031","126697"],51.16,2369]]},
  {"id":"mordekaiser","key":"Mordekaiser","name":"铁铠冥魂","title":"莫德凯撒","aliases":["莫德凯撒","铁铠冥魂","铁男"],"pinyin":"mordekaiser mdks tkmh tn","roles":["fighter","mage"],"mana":0,"tier":"T2","wr":48.2,"pr":5.6,"src":"MayhemMeta","buff":["-5%","+2%","技能急速 +1"],"augs":{"p":[["omni_soul",52.73,256],["backto_basics",51.28,392],["mad_scientist",50.66,685]],"g":[["divine_intervention",52,150],["dawnbringers_resolve",51.91,994],["transmute_prismatic",50.68,1022]],"s":[["mountain_soul",58.33,120],["slap_around",56.22,185],["leg_day",51.46,616]]},"blds":[["3111",["4633","3116","3065"],["3084","6653","3143"],49.4,2160],["3111",["4633","3116","6653"],["3084","3143"],50.14,734]]},
  {"id":"morgana","key":"Morgana","name":"堕落天使","title":"莫甘娜","aliases":["莫甘娜","堕落天使"],"pinyin":"morgana mgn dlts","roles":["support","mage"],"mana":1,"tier":"T2","wr":51.19,"pr":10.71,"src":"MayhemMeta","buff":["-5%","+10%","技能急速 +1"],"augs":{"p":[["backto_basics",59.02,1508],["mad_scientist",54.71,1009],["omni_soul",53.07,407]],"g":[["celestial_body",54.35,138],["with_haste",53,1619],["phenomenal_evil",52.9,4045]],"s":[["erosion",55.29,2619],["ocean_soul",54.58,742],["homeguard",53.69,2386]]},"blds":[["3020",["2503","3157","6653"],["6655"],49.67,3044],["3020",["2503","6653","3116"],["3157","6655"],57.05,1767]]},
  {"id":"naafiri","key":"Naafiri","name":"百裂冥犬","title":"纳亚菲利","aliases":["纳亚菲利","百裂冥犬","狗群"],"pinyin":"naafiri nyfl blmq gq","roles":["assassin","fighter"],"mana":1,"tier":"T3","wr":45.51,"pr":3.02,"src":"MayhemMeta","buff":["+10%","0%","技能急速 +10"],"augs":{"p":[["transmute_chaos",47.62,252],["cant_touch_this",47.09,499],["clown_college",47.04,1014]],"g":[["outlaws_grit",52.53,316],["stats_on_stats",48.5,167],["tank_engine",48.28,116]],"s":[["firefox",50.93,108],["erosion",50.32,157],["blunt_force",49.61,1679]]},"blds":[["3111",["126697","6676","6699"],["6692"],46.5,1428],["3111",["126697","6676","6692"],["6699"],40.36,332]]},
  {"id":"nami","key":"Nami","name":"唤潮鲛姬","title":"娜美","aliases":["娜美","唤潮鲛姬","人鱼"],"pinyin":"nami nm hcjj ry","roles":["support","mage"],"mana":1,"tier":"T2","wr":50.72,"pr":6.17,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["omni_soul",57.64,144],["backto_basics",52.58,310],["eureka",52.15,1231]],"g":[["from_beginning_to_end",57.06,170],["with_haste",55.46,696],["bread_and_cheese",55,280]],"s":[["infernal_soul",54.58,240],["leg_day",53.75,614],["homeguard",52.97,1044]]},"blds":[["3111",["6617","3504"],["3118","4005","3107"],51.13,1545],["3111",["6617","3107","3504"],["3118","4005"],54.41,522]]},
  {"id":"nasus","key":"Nasus","name":"沙漠死神","title":"内瑟斯","aliases":["内瑟斯","沙漠死神","狗头"],"pinyin":"nasus nss smss gt","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":50.8,"pr":4.73,"src":"MayhemMeta","buff":["-10%","+5%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",57.89,114],["scopiest_weapons",55.15,941],["omni_soul",54.25,212]],"g":[["bread_and_butter",53.08,925],["dawnbringers_resolve",51.75,601]],"s":[["slime_time",54.74,422],["stackosaurus_rex",53.8,816],["leg_day",53.58,866]]},"blds":[["3111",["2503","6653","3116"],["3078","6662","3084"],46.02,465],["3111",["3078","3065","3075"],["2503","6662","3084"],52.69,465]]},
  {"id":"nautilus","key":"Nautilus","name":"深海泰坦","title":"诺提勒斯","aliases":["诺提勒斯","深海泰坦","泰坦"],"pinyin":"nautilus ntls shtt tt","roles":["tank","support"],"mana":1,"tier":"T2","wr":49.78,"pr":7.96,"src":"MayhemMeta","buff":["-5%","+10%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",59.46,185],["giant_slayer",54.69,128],["omni_soul",53.37,356]],"g":[["tank_engine",51.92,5516],["apex_inventor",50.29,684],["celestial_body",50.28,3081]],"s":[["slime_time",52.6,1249],["firefox",52.52,139],["heavy_hitter",51.37,3148]]},"blds":[["3111",["3084","2502"],["3143","6665"],48.06,1910],["3111",["3084","2502","3075"],["3143","6665"],50,1034]]},
  {"id":"neeko","key":"Neeko","name":"万花通灵","title":"妮蔻","aliases":["妮蔻","万花通灵"],"pinyin":"neeko nk whtl","roles":["mage","support"],"mana":1,"tier":"T3","wr":45.69,"pr":5.28,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",51.52,165],["giant_slayer",48.69,306],["clown_college",47.87,917]],"g":[["ethereal_weapon",48.3,265],["big_brain",47.54,732]],"s":[["leg_day",47.98,644],["firefox",47.37,437],["slap_around",47.16,757]]},"blds":[["3020",["6655","4646","4645"],["3118","3157","3152"],51.06,1034],["3020",["6655","3157","4646"],["3118","3152"],46.67,705]]},
  {"id":"nidalee","key":"Nidalee","name":"狂野女猎手","title":"奈德丽","aliases":["奈德丽","狂野女猎手","豹女"],"pinyin":"nidalee ndl kynls bn","roles":["assassin","mage"],"mana":1,"tier":"T2","wr":46.62,"pr":7.53,"src":"MayhemMeta","buff":["+10%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",49.37,1025],["eureka",49.28,2587],["giant_slayer",48.87,710]],"g":[["ok_boomerang",48.33,360],["overflow",47.71,677],["with_haste",47.34,583]],"s":[["erosion",50.59,253],["mountain_soul",49.63,135],["stats",49.15,293]]},"blds":[["3020",["6655","4646","4645"],["2503","3089"],45.78,2486],["3020",["6655","4646","3089"],["2503"],49.41,1698]]},
  {"id":"nilah","key":"Nilah","name":"不羁之悦","title":"尼菈","aliases":["尼菈","不羁之悦","水弥拉"],"pinyin":"nilah nl bjzy sml","roles":["fighter","assassin"],"mana":1,"tier":"T0","wr":55.81,"pr":1.91,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",74.15,147],["jeweled_gauntlet",62.94,429],["mad_scientist",62.01,179]],"g":[["critical_healing",62.36,271],["outlaws_grit",58.42,101],["soul_siphon",57.28,1395]],"s":[["ultimate_unstoppable",64.35,115],["tank_it_or_leave_it",62.64,530],["deft",60.78,510]]},"blds":[["3006",["6676","3031","3036"],["3032","3074","126697"],60.65,826],["3006",["6676","3031","6673"],["3032","3074","126697"],57.99,738]]},
  {"id":"nocturne","key":"Nocturne","name":"永恒梦魇","title":"魔腾","aliases":["魔腾","永恒梦魇","梦魇"],"pinyin":"nocturne mt yhmy my","roles":["fighter","assassin"],"mana":1,"tier":"T2","wr":51.09,"pr":2.56,"src":"MayhemMeta","buff":["+10%","-10%","治疗 +20% · 技能急速 +1"],"augs":{"p":[["mad_scientist",64.25,221],["pandoras_box",58.97,117],["clown_college",57.38,725]],"g":[["tank_engine",57.07,205],["from_beginning_to_end",56.25,320],["transmute_prismatic",52.91,567]],"s":[["heavy_hitter",55.79,233],["spin_to_win",54.26,282],["transmute_gold",54.15,253]]},"blds":[["3111",["126697","6696","6676"],["6631","3073"],52.43,412],["3111",["126697","6676","6696"],["6631","3073"],49.39,407]]},
  {"id":"nunu","key":"Nunu","name":"雪原双子","title":"努努和威朗普","aliases":["努努和威朗普","雪原双子","努努","雪人"],"pinyin":"nunu nnhwlp xysz nn xr","roles":["tank","mage"],"mana":1,"tier":"T2","wr":46,"pr":5.03,"src":"MayhemMeta","buff":["+10%","-10%","治疗 +10% · 护盾 +20% · 技能急速 +1 · 韧性 +20%"],"augs":{"p":[["omni_soul",56.9,174],["circleof_death",51.88,665],["transmute_chaos",50.49,408]],"g":[["tank_engine",50.89,1126],["celestial_body",50.32,475],["impassable",50.18,279]],"s":[["slime_time",56.02,357],["firefox",51.62,401],["heavy_hitter",49.81,259]]},"blds":[["3020",["6655","4646","4645"],["3084","3152","3157"],43.79,1763],["3020",["4646","4645","3089"],["6655","3084","3152"],47.38,1013]]},
  {"id":"olaf","key":"Olaf","name":"狂战士","title":"奥拉夫","aliases":["奥拉夫","狂战士","狂战"],"pinyin":"olaf alf kzs kz","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":50.39,"pr":2.51,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",59.19,272],["dual_wield",57.23,318],["giant_slayer",55.44,285]],"g":[["stats_on_stats",57.48,127],["dawnbringers_resolve",54.49,334],["transmute_prismatic",53.55,465]],"s":[["transmute_gold",53.67,177],["typhoon",52.75,182],["leg_day",52.66,433]]},"blds":[["3111",["6631","3073","6333"],["3074","3084"],49.49,586],["3111",["3073","6631","6333"],["3074","3084"],49.54,325]]},
  {"id":"orianna","key":"Orianna","name":"发条魔灵","title":"奥莉安娜","aliases":["奥莉安娜","发条魔灵","发条"],"pinyin":"orianna alan ftml ft","roles":["mage","support"],"mana":1,"tier":"T2","wr":49.25,"pr":5.57,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",54.47,839],["backto_basics",54.05,111],["giant_slayer",54.03,620]],"g":[["apex_inventor",52.27,176],["ethereal_weapon",51.48,608],["big_brain",51.33,1165]],"s":[["homeguard",52.88,1165],["ocean_soul",52.46,345],["sonic_boom",52.15,163]]},"blds":[["3020",["6655","4646","4645"],["3118","2503","3157"],49.95,1045],["3020",["6655","4645","3089"],["3118","2503","3157"],52.12,873]]},
  {"id":"ornn","key":"Ornn","name":"山隐之焰","title":"奥恩","aliases":["奥恩","山隐之焰","羊头"],"pinyin":"ornn ae syzy yt","roles":["tank"],"mana":1,"tier":"T2","wr":49.27,"pr":4.52,"src":"MayhemMeta","buff":["-10%","+5%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",51.78,197],["goliath",51.38,3114],["mad_scientist",50.69,872]],"g":[["stats_on_stats",51.67,240],["tank_engine",51.51,3712],["dawnbringers_resolve",50,1416]],"s":[["erosion",54.43,327],["stats",52.83,106],["heavy_hitter",50.36,2651]]},"blds":[["3111",["3084","3083","3075"],["3143","6665"],47.8,1406],["3111",["3084","3083","2502"],["3143","6665"],52.8,786]]},
  {"id":"pantheon","key":"Pantheon","name":"不屈之枪","title":"潘森","aliases":["潘森","不屈之枪","斯巴达"],"pinyin":"pantheon ps bqzq sbd","roles":["fighter","assassin"],"mana":1,"tier":"T1","wr":52.25,"pr":5.6,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["clown_college",58,1531],["backto_basics",57.41,2031],["mad_scientist",56.9,812]],"g":[["stats_on_stats",56.33,332],["from_beginning_to_end",56.19,856],["dawnbringers_resolve",53.86,492]],"s":[["ocean_soul",57.8,218],["slap_around",55.45,303],["slime_time",55.29,331]]},"blds":[["3111",["6692","6610","6333"],["126697","3084","6676"],55.82,1134],["3111",["126697","6676","6692"],["6610","3084"],49.26,607]]},
  {"id":"poppy","key":"Poppy","name":"圣锤之毅","title":"波比","aliases":["波比","圣锤之毅"],"pinyin":"poppy bb sczy","roles":["tank","fighter"],"mana":1,"tier":"T1","wr":53.28,"pr":3.71,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",56.46,542],["omni_soul",56,250],["goliath",55.5,1935]],"g":[["outlaws_grit",55.94,143],["dawnbringers_resolve",55.63,942]],"s":[["firefox",56.9,116],["mountain_soul",56,150],["slime_time",55.31,669]]},"blds":[["3111",["3084","2502"],["3143","6665"],52.13,727],["3111",["3084","2502","3075"],["3143","6665"],55.92,431]]},
  {"id":"pyke","key":"Pyke","name":"血港鬼影","title":"派克","aliases":["派克","血港鬼影"],"pinyin":"pyke pk xggy","roles":["support","assassin"],"mana":1,"tier":"T2","wr":47.32,"pr":7.22,"src":"MayhemMeta","buff":["+10%","-10%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["clown_college",51.46,2470],["mad_scientist",51.46,1129],["earthwake",48.72,1289]],"g":[["bread_and_butter",48.7,1312],["with_haste",48.38,1941],["apex_inventor",48.32,238]],"s":[["shadow_runner",49.87,3511],["leg_day",48.88,1782],["goredrink",48.73,275]]},"blds":[["3009",["126697","3142","6696"],["6676","6698"],47.42,1881],["3009",["126697","6696","3814"],["3142","6676","6698"],45.57,1694]]},
  {"id":"qiyana","key":"Qiyana","name":"元素女皇","title":"奇亚娜","aliases":["奇亚娜","元素女皇","超模姐"],"pinyin":"qiyana qyn ysnh cmj","roles":["assassin"],"mana":1,"tier":"T2","wr":46.85,"pr":3.13,"src":"MayhemMeta","buff":["+15%","-10%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["backto_basics",56.35,197],["mad_scientist",52.84,335],["clown_college",52.45,1041]],"g":[["overflow",52.78,108],["outlaws_grit",49.26,542],["stats_on_stats",48.83,213]],"s":[["homeguard",54.61,141],["firefox",52.34,107],["dive_bomber",51.15,174]]},"blds":[["3047",["126697","6696","6699"],["6676","3042","6698"],47.04,727],["3047",["126697","6699","6696"],["6676","3042","6698"],47.79,588]]},
  {"id":"quinn","key":"Quinn","name":"德玛西亚之翼","title":"奎因","aliases":["奎因","德玛西亚之翼","鸟人"],"pinyin":"quinn ky dmxyzy nr","roles":["marksman","assassin"],"mana":1,"tier":"T2","wr":48.66,"pr":2.93,"src":"MayhemMeta","buff":["+10%","-10%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["mad_scientist",56.94,216],["draw_your_sword",56.2,347],["clown_college",55.41,370]],"g":[["from_beginning_to_end",54.52,376],["flashy",53.64,151],["stats_on_stats",52,150]],"s":[["homeguard",53.13,367],["lightem_up",52.47,385],["esc_apade",51.63,523]]},"blds":[["3006",["6676","3031","3036"],["3032","126697","3153"],49.79,1428],["3006",["6676","3031","3153"],["3032","126697"],46.57,481]]},
  {"id":"rakan","key":"Rakan","name":"幻翎","title":"洛","aliases":["洛","幻翎"],"pinyin":"rakan l hl","roles":["support"],"mana":1,"tier":"T2","wr":47.62,"pr":2.71,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +10"],"augs":{"p":[["earthwake",51.87,268],["circleof_death",51.78,197],["dashing",51.13,706]],"g":[["tank_engine",50.14,1091],["its_killing_time",50,154],["outlaws_grit",49.9,483]],"s":[["shadow_runner",52.55,470],["transmute_gold",51.28,195],["heavy_hitter",50.54,554]]},"blds":[["3111",["3084","2502"],["3190","6655","3118"],46.23,597],["3111",["3084","3083"],["3190","6655","3118"],47.32,336]]},
  {"id":"rammus","key":"Rammus","name":"披甲龙龟","title":"拉莫斯","aliases":["拉莫斯","披甲龙龟","龙龟"],"pinyin":"rammus lms pjlg lg","roles":["tank"],"mana":1,"tier":"T2","wr":47.74,"pr":3.31,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",52.11,142],["goliath",50.1,1573],["mad_scientist",50.09,537]],"g":[["bread_and_cheese",50.67,225],["tank_engine",48.41,1857],["divine_intervention",48.41,157]],"s":[["slime_time",51.32,569],["erosion",50.96,312],["ocean_soul",49.32,219]]},"blds":[["3111",["3084","3075","3083"],["3143","6665"],47.5,560],["3111",["3084","3075","6665"],["3143"],48.96,433]]},
  {"id":"reksai","key":"RekSai","name":"虚空遁地兽","title":"雷克塞","aliases":["雷克塞","虚空遁地兽","挖掘机"],"pinyin":"reksai lks xkdds wjj","roles":["fighter","tank"],"mana":0,"tier":"T2","wr":50.33,"pr":1.23,"src":"MayhemMeta","buff":["+5%","-10%","技能急速 +1"],"augs":{"p":[["circleof_death",66.23,154],["goliath",56.57,449],["symphonyof_war",52.14,117]],"g":[["tank_engine",59.11,582],["celestial_body",55.84,274]],"s":[["heavy_hitter",56.62,491],["goredrink",54.66,161],["blunt_force",53.19,329]]},"blds":[["3111",["3084","2502","3065"],["3748","6610","126697"],57.14,168],["3111",["3084","3748","2502"],["6610","126697","6655"],52.11,142]]},
  {"id":"rell","key":"Rell","name":"镕铁少女","title":"芮尔","aliases":["芮尔","镕铁少女","铁女"],"pinyin":"rell re rtsn tn","roles":["tank","support"],"mana":1,"tier":"T0","wr":54.52,"pr":4.69,"src":"MayhemMeta","buff":["-5%","0%","护盾 -10% · 技能急速 +1"],"augs":{"p":[["backto_basics",62.35,162],["omni_soul",59.41,170],["mad_scientist",57.21,631]],"g":[["tank_engine",57.58,3562],["bread_and_jam",57.56,450]],"s":[["shadow_runner",57.79,263],["homeguard",57.64,144],["heavy_hitter",56.27,2337]]},"blds":[["3111",["3084","3075","2504"],["3143","6665"],54.11,645],["3111",["3084","2502","2504"],["3143","6665"],53.29,623]]},
  {"id":"renata","key":"Renata","name":"炼金男爵","title":"烈娜塔 · 戈拉斯克","aliases":["烈娜塔 · 戈拉斯克","炼金男爵","烈娜塔"],"pinyin":"renata lntglsk ljnj lnt","roles":["support","mage"],"mana":1,"tier":"T1","wr":51.81,"pr":4.09,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["transmute_chaos",55.12,283],["mad_scientist",54.9,255],["eureka",51.82,907]],"g":[["stats_on_stats",58.49,159],["ok_boomerang",56.62,136],["with_haste",56.36,566]],"s":[["adapt",55.7,377],["homeguard",54.55,616],["leg_day",53.56,562]]},"blds":[["3020",["6617","3504"],["3118","4005","2065"],58.98,373],["3020",["4005","3118"],["6617","2065"],49.53,317]]},
  {"id":"renekton","key":"Renekton","name":"荒漠屠夫","title":"雷克顿","aliases":["雷克顿","荒漠屠夫","鳄鱼"],"pinyin":"renekton lkd hmtf ey","roles":["fighter","tank"],"mana":0,"tier":"T2","wr":46.81,"pr":2.53,"src":"MayhemMeta","buff":["0%","0%","治疗 +10% · 技能急速 +1"],"augs":{"p":[["scopiest_weapons",55.34,103],["mad_scientist",51.05,286],["blade_waltz",51.03,194]],"g":[["with_haste",54.55,121],["outlaws_grit",52.46,244],["celestial_body",50.47,214]],"s":[["dive_bomber",54.93,142],["slime_time",51.79,168],["heavy_hitter",49.73,563]]},"blds":[["3111",["6610","6333","3065"],["6692","3084","126697"],48.77,568],["3111",["6610","6692","6333"],["3084","126697","3074"],47.64,233]]},
  {"id":"rengar","key":"Rengar","name":"傲之追猎者","title":"雷恩加尔","aliases":["雷恩加尔","傲之追猎者","狮子狗"],"pinyin":"rengar leje azzlz szg","roles":["assassin","fighter"],"mana":0,"tier":"T1","wr":54.17,"pr":5.55,"src":"MayhemMeta","buff":["+5%","-8%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["clown_college",60.77,2330],["mad_scientist",57.57,806],["backto_basics",57.07,559]],"g":[["stats_on_stats",57.01,335],["dawnbringers_resolve",56.56,221],["soul_siphon",56.1,2761]],"s":[["esc_apade",59.85,1345],["blunt_force",59.12,2928],["transmute_gold",56.83,454]]},"blds":[["3111",["126697","6676","3031"],["6698"],55.28,2245],["3111",["126697","6676","6699"],["6698","3031"],53.64,1292]]},
  {"id":"riven","key":"Riven","name":"放逐之刃","title":"锐雯","aliases":["锐雯","放逐之刃","瑞文"],"pinyin":"riven rw fzzr","roles":["fighter","assassin"],"mana":0,"tier":"T2","wr":47.98,"pr":2.26,"src":"MayhemMeta","buff":["+5%","-8%","技能急速 +1"],"augs":{"p":[["mad_scientist",55.92,211],["courageofthe_colossus",55.1,314],["clown_college",53.99,326]],"g":[["stats_on_stats",53,100],["outlaws_grit",52.27,1037],["dawnbringers_resolve",50.25,199]],"s":[["blunt_force",56.33,790],["shadow_runner",52.56,645],["slap_around",51.07,233]]},"blds":[["3111",["6692","6610","6333"],["126697","3074","2517"],51.86,565],["3111",["126697","6692","6333"],["6610","3074","2517"],45.96,198]]},
  {"id":"rumble","key":"Rumble","name":"机械公敌","title":"兰博","aliases":["兰博","机械公敌"],"pinyin":"rumble lb jxgd","roles":["fighter","mage"],"mana":0,"tier":"T2","wr":50.07,"pr":4.44,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",55.81,568],["backto_basics",53.03,132],["eureka",52.81,1299]],"g":[["from_beginning_to_end",56.06,644],["dawnbringers_resolve",52.63,247],["phenomenal_evil",52.53,1580]],"s":[["slime_time",53.69,244],["infernal_soul",52.25,356],["goredrink",51.73,1413]]},"blds":[["3020",["6653","3118","4645"],["3157","4646"],49.38,1049],["3020",["6653","4645","3089"],["3118","3157","4646"],54.44,586]]},
  {"id":"ryze","key":"Ryze","name":"符文法师","title":"瑞兹","aliases":["瑞兹","符文法师","光头"],"pinyin":"ryze rz fwfs gt","roles":["mage"],"mana":1,"tier":"T0","wr":55.78,"pr":6.18,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["backto_basics",62.99,3885],["mad_scientist",58.72,831],["giant_slayer",55.23,411]],"g":[["overflow",61.99,6236],["with_haste",57.02,1054],["phenomenal_evil",56.77,2533]],"s":[["mindto_matter",62.23,4663],["ocean_soul",59.59,391],["firefox",59.09,176]]},"blds":[["3020",["6657","2522"],["228002","3089"],58.6,1843],["3020",["2522","6657"],["228002","3089"],57.58,1306]]},
  {"id":"samira","key":"Samira","name":"沙漠玫瑰","title":"莎弥拉","aliases":["莎弥拉","沙漠玫瑰"],"pinyin":"samira sml smmg","roles":["marksman","assassin"],"mana":1,"tier":"T2","wr":48.29,"pr":6.09,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["draw_your_sword",66.21,2545],["clown_college",56.43,840],["mad_scientist",51.72,493]],"g":[["stats_on_stats",53.83,405],["soul_siphon",50.63,5513],["outlaws_grit",49.48,477]],"s":[["shadow_runner",52.24,559],["tank_it_or_leave_it",51.34,1790],["transmute_gold",50.99,506]]},"blds":[["3111",["6676","3031","3036"],["126697","3072"],51.06,3241],["3111",["6676","3031","6673"],["126697","3036","3072"],51.3,1928]]},
  {"id":"sejuani","key":"Sejuani","name":"北地之怒","title":"瑟庄妮","aliases":["瑟庄妮","北地之怒","猪妹"],"pinyin":"sejuani szn bdzn zm","roles":["tank"],"mana":1,"tier":"T2","wr":48.11,"pr":3,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",52.57,409],["omni_soul",51.79,168],["goliath",51.65,1421]],"g":[["stats_on_stats",60,125],["bread_and_butter",53.82,340],["tank_engine",50.17,2007]],"s":[["slime_time",52.9,569],["heavy_hitter",51.01,1386],["ocean_soul",49.17,242]]},"blds":[["3111",["3084","3083","3075"],["3143","6665"],50.16,614],["3111",["3084","2502"],["3143","6665"],46.77,541]]},
  {"id":"senna","key":"Senna","name":"涤魂圣枪","title":"赛娜","aliases":["赛娜","涤魂圣枪"],"pinyin":"senna sn dhsq","roles":["support","marksman"],"mana":1,"tier":"T2","wr":48.03,"pr":10.42,"src":"MayhemMeta","buff":["-8%","+5%","技能急速 +1"],"augs":{"p":[["mad_scientist",51.67,780],["dual_wield",51.28,3873],["backto_basics",50.36,703]],"g":[["marksmage",53.48,359],["all_for_you",53.46,636],["stats_on_stats",53.39,442]],"s":[["stackosaurus_rex",58.2,2457],["firefox",52.75,182],["erosion",50.56,716]]},"blds":[["3006",["3087","3071","3031"],["6676","3153","6672"],53.29,1747],["3006",["3087","3071","3094"],["6676","3031","3153"],51.79,1176]]},
  {"id":"seraphine","key":"Seraphine","name":"星籁歌姬","title":"萨勒芬妮","aliases":["萨勒芬妮","星籁歌姬","歌姬"],"pinyin":"seraphine slfn xlgj gj","roles":["support","mage"],"mana":1,"tier":"T2","wr":50.5,"pr":8.39,"src":"MayhemMeta","buff":["0%","+20%","治疗 -20% · 护盾 -20% · 技能急速 -20"],"augs":{"p":[["backto_basics",55.91,313],["stats_on_stats_on_stats",55.29,170],["eureka",54.55,3782]],"g":[["phenomenal_evil",52.31,2858],["recursion",51.99,2995],["with_haste",51.67,1045]],"s":[["erosion",51.9,1052],["homeguard",51.86,1909],["infernal_soul",51.69,650]]},"blds":[["3020",["6655","6653","4645"],["3118","2503","6617"],47.29,554],["3020",["6655","4645","3089"],["3118","2503","6617"],49.54,543]]},
  {"id":"sett","key":"Sett","name":"腕豪","title":"瑟提","aliases":["瑟提","腕豪","劲夫"],"pinyin":"sett st wh jf","roles":["fighter","tank"],"mana":0,"tier":"T0","wr":54.32,"pr":8.3,"src":"MayhemMeta","buff":["0%","+10%","技能急速 +1"],"augs":{"p":[["backto_basics",64.14,502],["goliath",61.45,4428],["mad_scientist",61.42,1817]],"g":[["celestial_body",58.5,2735],["tank_engine",58.08,5546],["dawnbringers_resolve",55.37,1880]],"s":[["slime_time",60.71,878],["heavy_hitter",57.45,5098],["blunt_force",57.06,3635]]},"blds":[["3111",["3084","2501","3083"],["3748","6631"],56.98,4500],["3111",["3084","3083","2501"],["3748","6631"],55.89,1841]]},
  {"id":"shaco","key":"Shaco","name":"恶魔小丑","title":"萨科","aliases":["萨科","恶魔小丑","小丑"],"pinyin":"shaco sk emxc xc","roles":["assassin"],"mana":1,"tier":"T2","wr":47.38,"pr":11.09,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",52.66,1278],["eureka",52.22,2118],["scopiest_weapons",51.91,1098]],"g":[["phenomenal_evil",50.49,1638],["big_brain",50,424],["from_beginning_to_end",49.14,2627]],"s":[["witchful_thinking",50.44,1816],["erosion",50,556],["shadow_runner",49.67,5112]]},"blds":[["3006",["126697","6676","3031"],["2503","6655"],45.63,2770],["3006",["6676","6699","3031"],["126697","2503","6655"],44.46,1705]]},
  {"id":"shen","key":"Shen","name":"暮光之眼","title":"慎","aliases":["慎","暮光之眼","腰子"],"pinyin":"shen s mgzy yz","roles":["tank"],"mana":0,"tier":"T2","wr":51.19,"pr":4.8,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["goliath",54.73,2165],["backto_basics",54.47,470],["stats_on_stats_on_stats",54.35,138]],"g":[["tank_engine",56.44,3083],["stats_on_stats",52.54,177],["celestial_body",52.5,1619]],"s":[["slime_time",56.39,837],["heavy_hitter",53.86,2926],["stats",52.88,104]]},"blds":[["3111",["3084","2502","3075"],["3748","3143"],50.16,612],["3111",["3084","3748","2502"],["3143","3075"],52.62,572]]},
  {"id":"shyvana","key":"Shyvana","name":"龙血武姬","title":"希瓦娜","aliases":["希瓦娜","龙血武姬","龙女"],"pinyin":"shyvana xwn lxwj ln","roles":["fighter","tank"],"mana":0,"tier":"T1","wr":54.12,"pr":4.34,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["clown_college",59.51,205],["dual_wield",59.44,323],["symphonyof_war",58.59,425]],"g":[["ethereal_weapon",59.97,582],["shrink_ray",57.32,164],["dawnbringers_resolve",57.11,464]],"s":[["esc_apade",61.85,270],["slime_time",57.82,422],["firefox",56.64,143]]},"blds":[["3111",["2510","6653","4633"],["3084","3078"],54.68,1112],["3111",["3084","2510","4633"],["3078","6653"],56.97,1083]]},
  {"id":"singed","key":"Singed","name":"炼金术士","title":"辛吉德","aliases":["辛吉德","炼金术士","炼金"],"pinyin":"singed xjd ljss lj","roles":["tank","mage"],"mana":1,"tier":"T2","wr":50.07,"pr":6.39,"src":"MayhemMeta","buff":["0%","+8%","技能急速 +1"],"augs":{"p":[["mad_scientist",54.36,1306],["blade_waltz",53.47,202],["eureka",53.44,262]],"g":[["big_brain",52.9,431],["phenomenal_evil",51.98,1941],["bread_and_cheese",51.46,478]],"s":[["slap_around",55.66,318],["slime_time",55.32,667],["erosion",54.51,1330]]},"blds":[["3009",["6657","3116","6653"],["3084"],50.57,2806],["3009",["6657","6653","3116"],["3084"],51.57,2009]]},
  {"id":"sion","key":"Sion","name":"亡灵战神","title":"赛恩","aliases":["赛恩","亡灵战神","老司机"],"pinyin":"sion se wlzs lsj","roles":["tank","fighter"],"mana":1,"tier":"T2","wr":50.22,"pr":6.25,"src":"MayhemMeta","buff":["-10%","+10%","技能急速 -10"],"augs":{"p":[["goliath",56.09,3942],["omni_soul",55.58,430],["mad_scientist",52.51,1455]],"g":[["impassable",52.95,474],["tank_engine",52.6,4192],["dawnbringers_resolve",52.24,1631]],"s":[["firefox",56.21,169],["slime_time",55.25,876],["ocean_soul",54.35,379]]},"blds":[["3111",["3084","2502","3075"],["3748","3142","3143"],52.74,840],["3111",["3084","2502","6664"],["3748","3142","3143"],52.84,687]]},
  {"id":"sivir","key":"Sivir","name":"战争女神","title":"希维尔","aliases":["希维尔","战争女神","轮子妈"],"pinyin":"sivir xwe zzns lzm","roles":["marksman"],"mana":1,"tier":"T2","wr":50.59,"pr":6.72,"src":"MayhemMeta","buff":["-7%","+5%","技能急速 +1"],"augs":{"p":[["mad_scientist",54.51,455],["dual_wield",53.75,3029],["stats_on_stats_on_stats",53.24,139]],"g":[["stats_on_stats",54.93,304],["soul_siphon",53.12,4315],["its_killing_time",51.52,132]],"s":[["esc_apade",56.8,1051],["ocean_soul",56.59,129],["blunt_force",53.72,2740]]},"blds":[["3006",["3032","6675","3031"],["6676","3087","3153"],54.12,3291],["3006",["3032","3031","6675"],["6676","3087","3153"],53.39,1592]]},
  {"id":"skarner","key":"Skarner","name":"上古领主","title":"斯卡纳","aliases":["斯卡纳","上古领主","蝎子"],"pinyin":"skarner skn sglz xz","roles":["tank","fighter"],"mana":1,"tier":"T2","wr":47.68,"pr":2.42,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",53.23,248],["omni_soul",52.03,148],["goliath",50.51,1285]],"g":[["tank_engine",51.01,1486],["dawnbringers_resolve",48.97,633]],"s":[["slime_time",52.33,386],["blunt_force",50.21,241],["heavy_hitter",50.16,1240]]},"blds":[["3111",["3084","2502"],["3143","3748"],51.82,606],["3111",["3084","2502","3075"],["3143","3748"],44.7,264]]},
  {"id":"smolder","key":"Smolder","name":"炽炎雏龙","title":"斯莫德","aliases":["斯莫德","炽炎雏龙","小火龙"],"pinyin":"smolder smd cycl xhl","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":51.01,"pr":10.99,"src":"MayhemMeta","buff":["0%","+2%","技能急速 -10"],"augs":{"p":[["jeweled_gauntlet",59.64,4941],["mad_scientist",58.24,1056],["omni_soul",58.1,463]],"g":[["vulnerability",53.86,6398],["transmute_prismatic",53.27,2495],["with_haste",52.15,1024]],"s":[["homeguard",55.91,1524],["stackosaurus_rex",55.9,3254],["esc_apade",54.42,2286]]},"blds":[["3006",["3508","3161","3031"],["3078","3042","6676"],53.9,2629],["3006",["3508","3042","3161"],["3078","3031","6676"],48.83,2298]]},
  {"id":"sona","key":"Sona","name":"琴瑟仙女","title":"娑娜","aliases":["娑娜","琴瑟仙女","琴女"],"pinyin":"sona sn qsxn qn","roles":["support","mage"],"mana":1,"tier":"T0","wr":54.27,"pr":6.08,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",61.22,655],["mad_scientist",58.02,343],["omni_soul",54.44,169]],"g":[["transmute_prismatic",55.81,1265],["bread_and_jam",55.53,1320],["stats_on_stats",54.87,226]],"s":[["dont_blink",58.45,142],["homeguard",57.71,960],["stats",56.46,147]]},"blds":[["3009",["6617","3504"],["6655","3107"],58.59,1485],["3009",["6617","6616"],["6655","3107"],62.77,701]]},
  {"id":"soraka","key":"Soraka","name":"众星之子","title":"索拉卡","aliases":["索拉卡","众星之子"],"pinyin":"soraka slk zxzz","roles":["support","mage"],"mana":1,"tier":"T2","wr":49.88,"pr":5.86,"src":"MayhemMeta","buff":["0%","0%","技能急速 +10"],"augs":{"p":[["circleof_death",51.13,2128],["omni_soul",50,146],["ultimate_revolution",49.52,842]],"g":[["critical_healing",51.82,2503],["celestial_body",50.38,1584],["all_for_you",50.12,3474]],"s":[["ocean_soul",51.81,830],["first_aid_kit",50.77,4394],["homeguard",50.09,1140]]},"blds":[["3009",["6617","3083"],["3107","6657","3084"],48.69,2861],["3009",["6617","3107"],["6657","3084"],48.71,581]]},
  {"id":"swain","key":"Swain","name":"诺克萨斯统领","title":"斯维因","aliases":["斯维因","诺克萨斯统领","乌鸦"],"pinyin":"swain swy nksstl wy","roles":["mage","support"],"mana":1,"tier":"T2","wr":49.23,"pr":9.01,"src":"MayhemMeta","buff":["-5%","+15%","治疗 -20% · 技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",59.26,135],["mad_scientist",54.45,966],["giant_slayer",54.07,270]],"g":[["from_beginning_to_end",53.5,314],["recursion",52.17,2097],["ok_boomerang",52.07,121]],"s":[["stackosaurus_rex",53.62,912],["firefox",52.31,216],["heavy_hitter",51.24,845]]},"blds":[["3111",["6657","3116","3065"],["3084","3118","4633"],48.76,2531],["3111",["6657","3116","4633"],["3084","3118","6653"],48.2,1247]]},
  {"id":"sylas","key":"Sylas","name":"解脱者","title":"塞拉斯","aliases":["塞拉斯","解脱者"],"pinyin":"sylas sls jtz","roles":["mage","assassin"],"mana":1,"tier":"T2","wr":49.63,"pr":6.4,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",59.12,1042],["omni_soul",51.87,214],["dashing",50.97,2017]],"g":[["marksmage",55.81,3668],["impassable",53.49,129],["celestial_body",53.23,402]],"s":[["slime_time",57.24,456],["mindto_matter",54.05,666],["heavy_hitter",53.03,726]]},"blds":[["3111",["6657","3157","4633"],["3084","3152"],48.57,1297],["3111",["6657","4633","3065"],["3084","3152","3157"],53.2,1017]]},
  {"id":"syndra","key":"Syndra","name":"暗黑元首","title":"辛德拉","aliases":["辛德拉","暗黑元首","球女"],"pinyin":"syndra xdl ahys qn","roles":["mage"],"mana":1,"tier":"T2","wr":51,"pr":6.66,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +5"],"augs":{"p":[["backto_basics",58.61,389],["eureka",55.05,4058],["giant_slayer",54.07,1082]],"g":[["ok_boomerang",56.91,123],["with_haste",56.1,1114],["big_brain",55.75,1347]],"s":[["homeguard",54.43,1931],["stats",53.54,198],["firefox",53,617]]},"blds":[["3020",["6655","4646","4645"],["2503","3157","3118"],49.05,1682],["3020",["6655","4645","4646"],["2503","3157","3118"],47.62,1010]]},
  {"id":"tahmkench","key":"TahmKench","name":"河流之王","title":"塔姆","aliases":["塔姆","河流之王","蛤蟆"],"pinyin":"tahmkench tm hlzw hm","roles":["tank","support"],"mana":1,"tier":"T1","wr":52.07,"pr":9.22,"src":"MayhemMeta","buff":["0%","+5%","技能急速 +1"],"augs":{"p":[["backto_basics",58.33,1879],["goliath",58.12,6518],["blade_waltz",55.44,570]],"g":[["ethereal_weapon",60,3010],["tank_engine",59.71,7014],["bread_and_butter",53.52,1532]],"s":[["adapt",55.47,1206],["slime_time",54.9,1643],["ocean_soul",53.81,721]]},"blds":[["3111",["3084","2502","3065"],["3143","2510","3083"],49.74,2272],["3111",["3084","3083","3065"],["3143","2510"],53.31,1827]]},
  {"id":"taliyah","key":"Taliyah","name":"岩雀","title":"塔莉垭","aliases":["塔莉垭","岩雀"],"pinyin":"taliyah tly yq","roles":["mage","support"],"mana":1,"tier":"T2","wr":50.12,"pr":3.3,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["stats_on_stats_on_stats",61.74,115],["backto_basics",54.33,2089],["giant_slayer",53.56,506]],"g":[["big_brain",54.34,565],["phenomenal_evil",51.81,1409],["with_haste",51.79,448]],"s":[["homeguard",54.64,840],["erosion",50.57,704],["slap_around",50.52,192]]},"blds":[["3020",["6655","4645","4646"],["2503","3157","3089"],51.8,417],["3020",["6655","4645","3089"],["2503","3157"],53.08,390]]},
  {"id":"talon","key":"Talon","name":"刀锋之影","title":"泰隆","aliases":["泰隆","刀锋之影","男刀"],"pinyin":"talon tl dfzy nd","roles":["assassin"],"mana":1,"tier":"T2","wr":50.93,"pr":4.54,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["mad_scientist",59.77,527],["clown_college",56.74,2425],["transmute_chaos",55.09,432]],"g":[["from_beginning_to_end",54.81,1257],["transmute_prismatic",53.77,1672],["stats_on_stats",51.34,337]],"s":[["blunt_force",54.57,3216],["shadow_runner",52.73,1062],["stats",52.68,112]]},"blds":[["3009",["126697","6676","6696"],["3142"],50.05,1842],["3009",["126697","6696","6676"],["3142"],53.4,1148]]},
  {"id":"taric","key":"Taric","name":"瓦洛兰之盾","title":"塔里克","aliases":["塔里克","瓦洛兰之盾","宝石"],"pinyin":"taric tlk wllzd bs","roles":["support","tank"],"mana":1,"tier":"T1","wr":53.44,"pr":2.78,"src":"MayhemMeta","buff":["0%","+10%","技能急速 +1"],"augs":{"p":[["backto_basics",53.9,141],["goliath",53.36,819],["circleof_death",52.8,803]],"g":[["apex_inventor",57.59,158],["tank_engine",56.45,1217],["recursion",55.46,339]],"s":[["slime_time",58.73,424],["leg_day",57.72,272],["first_aid_kit",54.3,884]]},"blds":[["3111",["3084","3065"],["3143"],52.11,1253],["3111",["3084","2502"],["3143"],55.73,524]]},
  {"id":"teemo","key":"Teemo","name":"迅捷斥候","title":"提莫","aliases":["提莫","迅捷斥候","蘑菇"],"pinyin":"teemo tm xjch mg","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":51.26,"pr":10.11,"src":"MayhemMeta","buff":["-5%","+10%","技能急速 -15"],"augs":{"p":[["eureka",55.68,4447],["omni_soul",55.36,466],["stats_on_stats_on_stats",55.07,207]],"g":[["ethereal_weapon",57.87,3655],["with_haste",52.62,1258],["big_brain",52.58,698]],"s":[["erosion",54.92,1790],["goredrink",53.38,562],["transmute_gold",53.06,1046]]},"blds":[["3020",["3118","6653","4645"],["3087","2503","3115"],52.88,2608],["3020",["3118","6653","2503"],["3087","3115"],52.28,1626]]},
  {"id":"thresh","key":"Thresh","name":"魂锁典狱长","title":"锤石","aliases":["锤石","魂锁典狱长"],"pinyin":"thresh cs hsdyz","roles":["support","tank"],"mana":1,"tier":"T2","wr":50.03,"pr":9.12,"src":"MayhemMeta","buff":["0%","+5%","技能急速 +1"],"augs":{"p":[["omni_soul",54.39,524],["mad_scientist",51.96,1376],["backto_basics",51.95,1001]],"g":[["tank_engine",53.61,5551],["bread_and_jam",53.45,174]],"s":[["mountain_soul",54.26,376],["slime_time",54.1,1451],["firefox",53.71,175]]},"blds":[["3111",["3084","3083"],["3143","6665"],51.56,1575],["3111",["3084","3083","3075"],["3143","6665"],50.79,1398]]},
  {"id":"tristana","key":"Tristana","name":"麦林炮手","title":"崔丝塔娜","aliases":["崔丝塔娜","麦林炮手","小炮"],"pinyin":"tristana cstn mlps xp","roles":["marksman","assassin"],"mana":1,"tier":"T2","wr":49.1,"pr":8.19,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["draw_your_sword",58.57,869],["dual_wield",54.81,4092],["mad_scientist",53.7,527]],"g":[["soul_siphon",50.81,5076],["stats_on_stats",50.27,368],["transmute_prismatic",49.55,1677]],"s":[["esc_apade",52.72,1341],["blunt_force",52.3,3765],["deft",50.73,4309]]},"blds":[["3006",["3032","6675","3031"],["6676","6672","3153"],49.61,3040],["3006",["3032","3031","3036"],["6676","6672","3153"],53.41,1876]]},
  {"id":"trundle","key":"Trundle","name":"巨魔之王","title":"特朗德尔","aliases":["特朗德尔","巨魔之王","巨魔"],"pinyin":"trundle tlde jmzw jm","roles":["fighter","tank"],"mana":1,"tier":"T1","wr":52.67,"pr":3.87,"src":"MayhemMeta","buff":["0%","+5%","技能急速 +1"],"augs":{"p":[["giant_slayer",58.97,195],["clown_college",57.29,295],["scopiest_weapons",56.66,713]],"g":[["dawnbringers_resolve",58.14,387],["stats_on_stats",55.49,173]],"s":[["heavy_hitter",57.79,1033],["blunt_force",55.46,723],["deft",54.66,794]]},"blds":[["3111",["3084","3153","3065"],["3078","3074","4005"],52.82,390],["3111",["3084","3065","3153"],["3078","3074","4005"],50,274]]},
  {"id":"tryndamere","key":"Tryndamere","name":"蛮族之王","title":"泰达米尔","aliases":["泰达米尔","蛮族之王","蛮王"],"pinyin":"tryndamere tdme mzzw mw","roles":["fighter","assassin"],"mana":0,"tier":"T1","wr":53.64,"pr":3.76,"src":"MayhemMeta","buff":["+10%","-10%","治疗 +20% · 技能急速 +1"],"augs":{"p":[["dual_wield",61.62,990],["scopiest_weapons",60.94,1083],["clown_college",56.92,636]],"g":[["vulnerability",56.53,957],["stats_on_stats",55.94,143],["dawnbringers_resolve",55.47,128]],"s":[["esc_apade",55.66,442],["dive_bomber",55.31,179],["tank_it_or_leave_it",55.25,838]]},"blds":[["3006",["3153","3046","3031"],["3084","3074"],56.41,819],["3006",["3153","3031","3046"],["3084","3074"],58.46,751]]},
  {"id":"twistedfate","key":"TwistedFate","name":"卡牌大师","title":"崔斯特","aliases":["崔斯特","卡牌大师","卡牌"],"pinyin":"twistedfate cst kpds kp","roles":["mage","marksman"],"mana":1,"tier":"T1","wr":52.34,"pr":8.33,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",58.39,966],["omni_soul",58.1,420],["stats_on_stats_on_stats",58.05,236]],"g":[["big_brain",58.05,770],["with_haste",55.3,783],["phenomenal_evil",54.29,2461]],"s":[["homeguard",56.11,2137],["ocean_soul",54.67,364],["infernal_soul",53.91,716]]},"blds":[["3020",["6655","3100","4645"],["6672","3087","2503"],54.87,1283],["3020",["6655","3100","3094"],["6672","3087","2503"],51.53,918]]},
  {"id":"twitch","key":"Twitch","name":"瘟疫之源","title":"图奇","aliases":["图奇","瘟疫之源","老鼠"],"pinyin":"twitch tq wyzy ls","roles":["marksman","assassin"],"mana":1,"tier":"T2","wr":49.84,"pr":9.77,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["draw_your_sword",62.04,382],["stats_on_stats_on_stats",57.14,224],["clown_college",55.05,723]],"g":[["soul_siphon",51.89,4727],["from_beginning_to_end",51.39,971]],"s":[["stats",56.89,167],["firefox",55.2,125],["esc_apade",54.08,1311]]},"blds":[["3006",["3032","3085","3031"],["3153","6676","3115"],53.65,3133],["3006",["3153","3085","3031"],["3032","6676","3115"],56.11,998]]},
  {"id":"udyr","key":"Udyr","name":"兽灵行者","title":"乌迪尔","aliases":["乌迪尔","兽灵行者"],"pinyin":"udyr wde slxz","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":48.82,"pr":4.08,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",54.14,133],["transmute_chaos",54.1,268],["dual_wield",52.44,164]],"g":[["from_beginning_to_end",55.94,463],["overflow",55.04,367],["phenomenal_evil",53.94,901]],"s":[["slime_time",56.12,196],["erosion",54.74,707],["mindto_matter",53.37,178]]},"blds":[["3020",["3118","6653","4645"],["3084","2503","126697"],49.91,1108],["3020",["3118","6653","3116"],["3084","2503","126697"],49.88,419]]},
  {"id":"urgot","key":"Urgot","name":"无畏战车","title":"厄加特","aliases":["厄加特","无畏战车","螃蟹"],"pinyin":"urgot ejt wwzc px","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":46.77,"pr":2.8,"src":"MayhemMeta","buff":["0%","+5%","技能急速 +1"],"augs":{"p":[["draw_your_sword",57.25,931],["blade_waltz",51.41,249],["pandoras_box",49.29,140]],"g":[["celestial_body",49.5,703],["dawnbringers_resolve",48.86,657],["shrink_ray",48.51,404]],"s":[["heavy_hitter",53.9,1575],["erosion",50.51,491],["typhoon",50.39,635]]},"blds":[["3111",["3084","3748","3071"],["3074"],48.82,676],["3111",["3084","3748","2501"],["3071","3074"],52.33,344]]},
  {"id":"varus","key":"Varus","name":"惩戒之箭","title":"韦鲁斯","aliases":["韦鲁斯","惩戒之箭","维鲁斯"],"pinyin":"varus wls cjzj","roles":["marksman","mage"],"mana":1,"tier":"T2","wr":48.72,"pr":9.39,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["draw_your_sword",61.5,1322],["mad_scientist",54.47,1151],["dual_wield",53.47,2824]],"g":[["transmute_prismatic",51.03,2181],["from_beginning_to_end",50.42,1682],["shrink_ray",50.06,843]],"s":[["homeguard",51.49,1676],["blunt_force",49.83,3789],["deft",49.58,2862]]},"blds":[["3006",["126697","3042","6676"],["3087","3153"],45.92,2914],["3006",["3087","3124","3302"],["126697","6676","3153"],56.91,1151]]},
  {"id":"vayne","key":"Vayne","name":"暗夜猎手","title":"薇恩","aliases":["薇恩","暗夜猎手"],"pinyin":"vayne we ayls","roles":["marksman","assassin"],"mana":1,"tier":"T1","wr":51.79,"pr":8.67,"src":"MayhemMeta","buff":["0%","-5%","技能急速 +1"],"augs":{"p":[["dual_wield",59.17,4918],["mad_scientist",57.42,458],["giant_slayer",53.96,1920]],"g":[["stats_on_stats",55.28,398],["transmute_prismatic",52.81,2049],["outlaws_grit",52.73,1024]],"s":[["shadow_runner",55.81,2661],["homeguard",54.26,610],["transmute_gold",53.37,564]]},"blds":[["3006",["3153","3124","3302"],["6672","3031","3508"],55.16,3724],["3006",["3153","3124","6672"],["3031","3508"],54.05,1199]]},
  {"id":"veigar","key":"Veigar","name":"邪恶小法师","title":"维迦","aliases":["维迦","邪恶小法师","小法","小法师"],"pinyin":"veigar wj xexfs xf xfs","roles":["mage"],"mana":1,"tier":"T2","wr":49.32,"pr":8.73,"src":"MayhemMeta","buff":["-7%","+10%","技能急速 +1"],"augs":{"p":[["mad_scientist",57.32,1059],["backto_basics",55.65,460],["giant_slayer",53.18,707]],"g":[["big_brain",55.55,3082],["ok_boomerang",53.55,211],["with_haste",52.23,1277]],"s":[["ocean_soul",53.92,586],["homeguard",53.56,1770],["stackosaurus_rex",52.42,2827]]},"blds":[["3020",["6655","4645","3089"],["6657","3157","3135"],50.23,1507],["3020",["6657","3089"],["6655","3157","3135"],52.12,1347]]},
  {"id":"velkoz","key":"Velkoz","name":"虚空之眼","title":"维克兹","aliases":["维克兹","虚空之眼","大眼"],"pinyin":"velkoz wkz xkzy dy","roles":["mage","support"],"mana":1,"tier":"T2","wr":50.59,"pr":7.78,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["backto_basics",55.21,259],["mad_scientist",52.94,1088],["giant_slayer",52.42,971]],"g":[["with_haste",53.95,999],["ok_boomerang",52.94,238],["skilled_sniper",52.12,3592]],"s":[["homeguard",54.43,2282],["transmute_gold",52.21,1132],["erosion",52.2,703]]},"blds":[["3020",["6655","4645","3089"],["2503","3118","3157"],51.59,1636],["3020",["6655","4646","4645"],["2503","3118","3157"],51.29,852]]},
  {"id":"vex","key":"Vex","name":"愁云使者","title":"薇古丝","aliases":["薇古丝","愁云使者","熬夜波比"],"pinyin":"vex wgs cysz aybb","roles":["mage"],"mana":1,"tier":"T2","wr":50.69,"pr":3.5,"src":"MayhemMeta","buff":["-5%","0%","技能急速 +1"],"augs":{"p":[["backto_basics",57.02,349],["clown_college",54.13,242],["giant_slayer",54.08,368]],"g":[["apex_inventor",57.58,132],["flashy",54.31,116],["big_brain",53.15,715]],"s":[["ocean_soul",58.82,204],["slap_around",58.69,213],["homeguard",53.11,610]]},"blds":[["3020",["6655","4646","4645"],["3157","2503","3118"],53.59,1198],["3020",["6655","4645","4646"],["3157","2503","3118"],51.65,637]]},
  {"id":"vi","key":"Vi","name":"皮城执法官","title":"蔚","aliases":["蔚","皮城执法官","拳姐"],"pinyin":"vi w pczfg qj","roles":["fighter","assassin"],"mana":1,"tier":"T2","wr":49.35,"pr":4.25,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["mad_scientist",57.97,433],["backto_basics",54.95,293],["goliath",52.88,1006]],"g":[["ethereal_weapon",54.33,554],["from_beginning_to_end",52.89,467],["tank_engine",52.01,498]],"s":[["slime_time",55.9,161],["deft",52.73,311],["blunt_force",52.29,1681]]},"blds":[["3111",["126697","6676","3031"],["6610","3084","6692"],48.08,1720],["3111",["6610","6692","6333"],["126697","6676","3084"],53.05,509]]},
  {"id":"viego","key":"Viego","name":"破败之王","title":"佛耶戈","aliases":["佛耶戈","破败之王","破败王"],"pinyin":"viego fyg pbzw pbw","roles":["fighter","assassin"],"mana":0,"tier":"T1","wr":54.17,"pr":4.43,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["jeweled_gauntlet",61.4,1290],["giant_slayer",59.18,343],["clown_college",58.31,1281]],"g":[["ethereal_weapon",60.47,716],["firebrand",58.51,188],["outlaws_grit",57.39,230]],"s":[["esc_apade",56.64,602],["leg_day",56.6,341],["tank_it_or_leave_it",56.42,1191]]},"blds":[["3111",["6676","3031","3036"],["6672","126697","3153"],60.5,1048],["3111",["6676","6673","3031"],["6672","126697","3153"],53.5,785]]},
  {"id":"viktor","key":"Viktor","name":"奥术先驱","title":"维克托","aliases":["维克托","奥术先驱","三只手"],"pinyin":"viktor wkt asxq szs","roles":["mage"],"mana":1,"tier":"T1","wr":52.38,"pr":6.18,"src":"MayhemMeta","buff":["-5%","+5%","技能急速 +1"],"augs":{"p":[["giant_slayer",55.56,792],["transmute_chaos",54.8,604],["backto_basics",53.97,441]],"g":[["stats_on_stats",57.3,274],["phenomenal_evil",55.69,2690],["marksmage",54.98,1486]],"s":[["mindto_matter",55.72,594],["stats",55.47,128],["homeguard",55.03,1641]]},"blds":[["3020",["6655","4645","3089"],["2503","3157","6657"],51.81,608],["3020",["2503","6653","4645"],["6655","3157","6657"],50.17,602]]},
  {"id":"vladimir","key":"Vladimir","name":"猩红收割者","title":"弗拉基米尔","aliases":["弗拉基米尔","猩红收割者","吸血鬼"],"pinyin":"vladimir fljme xhsgz xxg","roles":["mage","fighter"],"mana":0,"tier":"T2","wr":50.3,"pr":5.42,"src":"MayhemMeta","buff":["0%","+5%","治疗 -10% · 技能急速 +1"],"augs":{"p":[["backto_basics",60.3,1068],["stats_on_stats_on_stats",58.25,103],["giant_slayer",56.07,535]],"g":[["phenomenal_evil",54.26,1867],["from_beginning_to_end",54.08,503],["celestial_body",52.04,1076]],"s":[["homeguard",53.57,336],["erosion",53.46,318],["ice_cold",52.98,151]]},"blds":[["3020",["4633","4629","3089"],["3084","4646","3152"],50.48,1349],["3020",["4633","4629","3065"],["3084","4646","3152"],47.07,871]]},
  {"id":"volibear","key":"Volibear","name":"不灭狂雷","title":"沃利贝尔","aliases":["沃利贝尔","不灭狂雷","狗熊"],"pinyin":"volibear wlbe bmkl gx","roles":["fighter","tank"],"mana":1,"tier":"T1","wr":52,"pr":6.85,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mystic_punch",64.64,1725],["clown_college",59.25,692],["mad_scientist",58.26,654]],"g":[["ethereal_weapon",58,2205],["big_brain",54.55,429]],"s":[["slime_time",56.16,438],["ocean_soul",55.66,221],["adapt",54.37,1407]]},"blds":[["3111",["3087","3146","2510"],["3084","4646"],56.84,1235],["3111",["3087","3146","4645"],["3084","2510","4646"],49.96,1145]]},
  {"id":"warwick","key":"Warwick","name":"祖安怒兽","title":"沃里克","aliases":["沃里克","祖安怒兽","狼人"],"pinyin":"warwick wlk zans lr","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":49.98,"pr":3.59,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["clown_college",57.08,438],["mad_scientist",55.89,399],["blade_waltz",53.33,315]],"g":[["stats_on_stats",53.62,138],["dawnbringers_resolve",51.56,514]],"s":[["slime_time",58.68,167],["leg_day",55.83,652],["heavy_hitter",53.42,863]]},"blds":[["3111",["6631","3153","3065"],["3084","3074","6610"],47.7,369],["3111",["3084","3153","3065"],["6631","3074","6610"],59.06,298]]},
  {"id":"wukong","key":"MonkeyKing","name":"齐天大圣","title":"孙悟空","aliases":["孙悟空","齐天大圣","猴子","悟空"],"pinyin":"wukong monkeyking swk qtds hz wk","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":49.04,"pr":3.58,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",55.47,375],["goliath",52.42,952],["backto_basics",51.5,167]],"g":[["dawnbringers_resolve",55.34,365],["ethereal_weapon",53.52,611],["from_beginning_to_end",52.56,234]],"s":[["heavy_hitter",51.52,759],["esc_apade",51.15,436],["slime_time",50.72,209]]},"blds":[["3111",["6610","3078","6333"],["3084","126697","3074"],50.64,859],["3111",["3078","6610","6333"],["3084","126697","3074"],46.94,490]]},
  {"id":"xayah","key":"Xayah","name":"逆羽","title":"霞","aliases":["霞","逆羽"],"pinyin":"xayah x ny","roles":["marksman"],"mana":1,"tier":"T2","wr":49.88,"pr":6.2,"src":"MayhemMeta","buff":["+5%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",58.31,439],["clown_college",56.89,283],["draw_your_sword",55.06,356]],"g":[["from_beginning_to_end",52.26,398],["vulnerability",52.02,1313],["stats_on_stats",51.69,267]],"s":[["ocean_soul",55.77,104],["homeguard",53.86,505],["blunt_force",53.42,2445]]},"blds":[["3006",["3032","6675","3031"],["6676","3153"],50.24,3328],["3006",["3032","3031","6675"],["6676","3153"],49.42,1738]]},
  {"id":"xerath","key":"Xerath","name":"远古巫灵","title":"泽拉斯","aliases":["泽拉斯","远古巫灵","法术炮台"],"pinyin":"xerath zls ygwl fspt","roles":["mage","support"],"mana":1,"tier":"T2","wr":49.51,"pr":8.01,"src":"MayhemMeta","buff":["-7%","+5%","技能急速 +1"],"augs":{"p":[["omni_soul",54.72,636],["giant_slayer",51.71,1112],["jeweled_gauntlet",50.65,5653]],"g":[["from_beginning_to_end",51.9,1609],["ok_boomerang",51.67,180],["phenomenal_evil",50.38,3148]],"s":[["mountain_soul",56.82,132],["homeguard",51.6,2475],["infernal_soul",49.96,1169]]},"blds":[["3020",["6655","4645","3089"],["2503","3118"],49.95,2044],["3020",["6655","3089","4645"],["2503","3118"],49.7,986]]},
  {"id":"xinzhao","key":"XinZhao","name":"德邦总管","title":"赵信","aliases":["赵信","德邦总管","菊花信"],"pinyin":"xinzhao zx dbzg jhx","roles":["fighter","tank"],"mana":1,"tier":"T0","wr":56.13,"pr":5.33,"src":"MayhemMeta","buff":["-5%","0%","技能急速 +1"],"augs":{"p":[["masterof_duality",63.07,1481],["dual_wield",61.85,1321],["clown_college",60.49,534]],"g":[["ethereal_weapon",62.27,1871],["phenomenal_evil",61.95,699],["from_beginning_to_end",60.31,131]],"s":[["witchful_thinking",61.34,432],["adapt",61.25,640],["ultimate_unstoppable",59.17,169]]},"blds":[["3111",["3087","2510","4633"],["6610","3084","6692"],59.44,1531],["3111",["3087","2510","6333"],["6610","3084","6692"],60.96,830]]},
  {"id":"yasuo","key":"Yasuo","name":"疾风剑豪","title":"亚索","aliases":["亚索","疾风剑豪"],"pinyin":"yasuo ys jfjh","roles":["fighter","assassin"],"mana":0,"tier":"T1","wr":52.39,"pr":5.8,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["mystic_punch",56.68,2133],["clown_college",55.48,1004],["giant_slayer",54.62,606]],"g":[["stats_on_stats",56.19,331],["transmute_prismatic",54.5,1543],["soul_siphon",54.45,5084]],"s":[["esc_apade",54.93,883],["blunt_force",52.92,1920],["shadow_runner",52.88,1008]]},"blds":[["3006",["3153","6673","3031"],["3032","3046"],55.97,1440],["3006",["3153","3031","6673"],["3032","3046"],52.61,804]]},
  {"id":"yone","key":"Yone","name":"封魔剑魂","title":"永恩","aliases":["永恩","封魔剑魂"],"pinyin":"yone ye fmjh","roles":["fighter","assassin"],"mana":0,"tier":"T2","wr":50.26,"pr":6.08,"src":"MayhemMeta","buff":["+5%","-3%","技能急速 +1"],"augs":{"p":[["backto_basics",58.77,211],["mystic_punch",56.88,2180],["giant_slayer",54.39,478]],"g":[["outlaws_grit",53.79,448],["stats_on_stats",53.21,374],["soul_siphon",52.79,5234]],"s":[["erosion",53.41,440],["tank_it_or_leave_it",52.57,2646],["firefox",52.54,118]]},"blds":[["3006",["3153","6673","3031"],["3032"],52.4,3225],["3006",["3153","3031","6673"],["3032"],51.55,904]]},
  {"id":"yorick","key":"Yorick","name":"牧魂人","title":"约里克","aliases":["约里克","牧魂人","掘墓"],"pinyin":"yorick ylk mhr jm","roles":["fighter","tank"],"mana":1,"tier":"T2","wr":46.4,"pr":1.82,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["omni_soul",53.38,148],["giant_slayer",53.27,107],["backto_basics",50.89,112]],"g":[["celestial_body",51.28,234],["apex_inventor",50.85,118],["tank_engine",49.7,664]],"s":[["ocean_soul",53.02,149],["slime_time",50.98,204],["heavy_hitter",50.58,690]]},"blds":[["3111",["3084","6662","3065"],["6610","3078","3042"],48.97,290],["3111",["3084","6610","3065"],["3078","3042","6653"],54.63,108]]},
  {"id":"yunara","key":"Yunara","name":"不破之誓","title":"芸阿娜","aliases":["芸阿娜","不破之誓"],"pinyin":"yunara yan bpzs","roles":["marksman"],"mana":1,"tier":"T1","wr":52.24,"pr":7.8,"src":"MayhemMeta","buff":["-100%","0%","技能急速 +1"],"augs":{"p":[["mad_scientist",60.63,475],["masterof_duality",56.07,1803],["dual_wield",55.78,3917]],"g":[["from_beginning_to_end",58.39,298],["soul_siphon",56.39,5999],["transmute_prismatic",53.9,1935]],"s":[["esc_apade",56.47,981],["blunt_force",55.94,2914],["ultimate_unstoppable",55.16,455]]},"blds":[["3006",["3032","3085","3031"],["6672","3153"],56.74,5358],["3006",["3032","3031","3085"],["6672","3153"],54.57,854]]},
  {"id":"yuumi","key":"Yuumi","name":"魔法猫咪","title":"悠米","aliases":["悠米","魔法猫咪","猫咪"],"pinyin":"yuumi ym mfmm mm","roles":["support","mage"],"mana":1,"tier":"T1","wr":54.13,"pr":5.45,"src":"MayhemMeta","buff":["0%","0%","技能急速 +1"],"augs":{"p":[["fey_magic",56.02,1230],["circleof_death",55.91,1363],["eureka",54.24,872]],"g":[["bread_and_cheese",55.61,1595],["recursion",54.35,1654],["transmute_prismatic",53.33,1322]],"s":[["sonic_boom",56.38,2682],["erosion",54.95,222],["first_aid_kit",54.86,3407]]},"blds":[["3006",["6617","3504"],["6655","3222","3107"],58.58,1031],["3006",["6617","3222","3107"],["6655"],56.06,553]]},
  {"id":"zaahen","key":"Zaahen","name":"不落魔锋","title":"亚恒","aliases":["亚恒","不落魔锋"],"pinyin":"zaahen yh blmf","roles":["fighter"],"mana":1,"tier":"T0","wr":56.46,"pr":3.61,"src":"MayhemMeta","buff":["0%","0%"],"augs":{"p":[["backto_basics",61.4,171],["mad_scientist",61.06,416],["clown_college",60.39,361]],"g":[["impassable",60.36,111],["transmute_prismatic",60.07,864],["tank_engine",59.14,788]],"s":[["slime_time",65.74,251],["slap_around",60.47,258],["heavy_hitter",59.9,798]]},"blds":[["3111",["6610","6333","3065"],["3078","3084","3074"],55.74,976],["3111",["6610","6333","2517"],["3078","3084","3074"],57.28,707]]},
  {"id":"zac","key":"Zac","name":"生化魔人","title":"扎克","aliases":["扎克","生化魔人","史莱姆"],"pinyin":"zac zk shmr slm","roles":["tank","fighter"],"mana":0,"tier":"T2","wr":47.12,"pr":3.96,"src":"MayhemMeta","buff":["0%","-4%","治疗 +10% · 技能急速 +1"],"augs":{"p":[["circleof_death",58.74,1597],["mystic_punch",50.88,114],["omni_soul",50.81,124]],"g":[["apex_inventor",51.09,368],["tank_engine",50.6,2597],["outlaws_grit",49.14,116]],"s":[["ocean_soul",51.67,240],["slime_time",51.28,1014],["slap_around",49.72,531]]},"blds":[["3111",["3084","3065","2502"],["3143","6665"],50.64,1647],["3111",["3084","3065","3075"],["3143","6665"],42.47,963]]},
  {"id":"zed","key":"Zed","name":"影流之主","title":"劫","aliases":["劫","影流之主","火影劫"],"pinyin":"zed j ylzz hyj","roles":["assassin"],"mana":0,"tier":"T2","wr":50.5,"pr":7.19,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1 · 韧性 +20%"],"augs":{"p":[["giant_slayer",57.93,656],["omni_soul",56.64,256],["clown_college",56.04,2725]],"g":[["from_beginning_to_end",53.44,2311],["flashy",53.33,465],["ethereal_weapon",52.96,1065]],"s":[["goredrink",54.19,1469],["leg_day",52.97,606],["blunt_force",52.67,4367]]},"blds":[["3111",["126697","6696","6699"],["6676"],50.26,1701],["3111",["126697","6699","6696"],["6676"],54.33,1684]]},
  {"id":"zeri","key":"Zeri","name":"祖安花火","title":"泽丽","aliases":["泽丽","祖安花火","电妹"],"pinyin":"zeri zl zahh dm","roles":["marksman"],"mana":1,"tier":"T2","wr":48.78,"pr":3.82,"src":"MayhemMeta","buff":["+10%","-5%","技能急速 +1"],"augs":{"p":[["tap_dancer",52.88,1509],["omni_soul",51.97,127],["giant_slayer",51.28,1328]],"g":[["soul_siphon",52.32,2397],["vulnerability",50.73,956],["stats_on_stats",50,160]],"s":[["dont_blink",53.63,716],["shadow_runner",52.05,219],["blunt_force",51.39,1294]]},"blds":[["3006",["3032","3085","3031"],["3087","3095"],52.33,2964],["3006",["3032","3031","3085"],["3087","3095"],48.79,537]]},
  {"id":"ziggs","key":"Ziggs","name":"爆破鬼才","title":"吉格斯","aliases":["吉格斯","爆破鬼才","炸弹人"],"pinyin":"ziggs jgs bpgc zdr","roles":["mage"],"mana":1,"tier":"T2","wr":49.57,"pr":7.02,"src":"MayhemMeta","buff":["-13%","+20%","技能急速 -20"],"augs":{"p":[["eureka",53.3,3876],["giant_slayer",51.7,884],["omni_soul",51.51,431]],"g":[["ok_boomerang",52.85,263],["from_beginning_to_end",52.82,1331],["with_haste",51.21,787]],"s":[["homeguard",54.05,1924],["firefox",50.97,412],["ocean_soul",49.91,541]]},"blds":[["3020",["6655","4645","3089"],["2503","3118"],51.36,1213],["3020",["6655","6653","4645"],["2503","3118","3089"],50.06,799]]},
  {"id":"zilean","key":"Zilean","name":"时光守护者","title":"基兰","aliases":["基兰","时光守护者","时光老头"],"pinyin":"zilean jl sgshz sglt","roles":["support","mage"],"mana":1,"tier":"T2","wr":50.29,"pr":6.27,"src":"MayhemMeta","buff":["+5%","-5%","技能急速 +1"],"augs":{"p":[["eureka",54.66,4301],["courageofthe_colossus",53.61,263],["mad_scientist",50.76,993]],"g":[["ok_boomerang",53.85,221],["with_haste",53.23,1672],["big_brain",51.93,699]],"s":[["mountain_soul",55.75,113],["ocean_soul",54.53,563],["mindto_matter",52.75,982]]},"blds":[["3020",["6655","4646","4645"],["3118","2503"],47.06,1175],["3020",["6655","4645","4646"],["3118","2503"],46.53,793]]},
  {"id":"zoe","key":"Zoe","name":"暮光星灵","title":"佐伊","aliases":["佐伊","暮光星灵"],"pinyin":"zoe zy mgxl","roles":["mage"],"mana":1,"tier":"T2","wr":47.34,"pr":5.07,"src":"MayhemMeta","buff":["+10%","-5%","技能急速 +1"],"augs":{"p":[["omni_soul",54.4,318],["giant_slayer",51.38,724],["stats_on_stats_on_stats",50,168]],"g":[["big_brain",50.78,705],["marksmage",50.3,1153],["from_beginning_to_end",49.4,1160]],"s":[["homeguard",49.53,1484],["firefox",48.28,787],["shadow_runner",48.24,512]]},"blds":[["3020",["6655","4646","4645"],["3157","228002"],48.58,1900],["3020",["6655","4645","4646"],["3157","228002"],44.68,1184]]},
  {"id":"zyra","key":"Zyra","name":"荆棘之兴","title":"婕拉","aliases":["婕拉","荆棘之兴"],"pinyin":"zyra jl jjzx","roles":["mage","support"],"mana":1,"tier":"T2","wr":50.07,"pr":6.64,"src":"MayhemMeta","buff":["-10%","+5%","技能急速 -10"],"augs":{"p":[["mad_scientist",53.95,784],["eureka",52.94,2973],["giant_slayer",51.61,682]],"g":[["impassable",52.86,227],["phenomenal_evil",52.29,2425],["stats_on_stats",52.22,293]],"s":[["ocean_soul",54.95,495],["erosion",54.38,2087],["homeguard",53.82,1362]]},"blds":[["3020",["2503","6653","3116"],["3118","3157"],52.36,2605],["3020",["2503","3116","6653"],["3118","3157"],48.56,1215]]},
];

const OFFICIAL_AUGMENT_ROWS: CompactOfficialAugment[] = [
  {"id":"accelerating_sorcery","name":"加速巫术","en":"AcceleratingSorcery","tier":"prismatic","cat":"haste","short":"使用技能时会为你提供可叠加的技能急速。这个效果会在每回合重置。","desc":"使用技能时会为你提供可叠加的技能急速。这个效果会在每回合重置。","score":85,"pinyin":"jsws accelerating sorcery","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/acceleratingsorcery_small.png"},
  {"id":"adapt","name":"物理转魔法","en":"ADAPt","tier":"silver","cat":"utility","short":"将额外攻击力转化为法术强度。获得10%法术强度。","desc":"将额外攻击力转化为法术强度。获得10%法术强度。","score":75,"pinyin":"wlzmf adapt","roles":["mage","fighter"],"icon":"assets/ux/cherry/augments/icons/adapt_small.png"},
  {"id":"aim_for_the_head","name":"瞄准脑袋","en":"AimForTheHead","tier":"gold","cat":"onhit","short":"你的暴击几率封顶值为50%。将50%之上的60%暴击几率的转化为暴…","desc":"你的暴击几率封顶值为50%。将50%之上的60%暴击几率的转化为暴击伤害。获得25%暴击几率和25%暴击伤害。","score":80,"pinyin":"mznd aim for the head","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/aim_for_the_head_small.png"},
  {"id":"all_for_you","name":"全心为你","en":"AllForYou","tier":"gold","cat":"survivability","short":"你的治疗和护盾在用在一个友军身上时会变强。","desc":"你的治疗和护盾在用在一个友军身上时会变强。","score":80,"pinyin":"qxwn all for you","roles":["support"],"icon":"assets/ux/cherry/augments/icons/allforyou_small.png"},
  {"id":"and_my_axe","name":"还有我的斧头！","en":"AndMyAxe","tier":"gold","cat":"haste","short":"自动施放：；周期性地朝相距最近的那个对手投掷一柄斧头，从而造成物理…","desc":"自动施放：；周期性地朝相距最近的那个对手投掷一柄斧头，从而造成物理伤害、减速、并且击碎护甲和魔抗。拾取这柄斧头会降低其冷却时间。","score":80,"pinyin":"hywdft and my axe","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/andmyaxe_small.png"},
  {"id":"apex_inventor","name":"尖端发明家","en":"ApexInventor","tier":"gold","cat":"haste","short":"获得300装备急速(相当于75%装备冷却缩减)。装备急速可缩减所有…","desc":"获得300装备急速(相当于75%装备冷却缩减)。装备急速可缩减所有装备技能的冷却时间。","score":80,"pinyin":"jdfmj apex inventor","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/apexinventor_small.png"},
  {"id":"augmented_power","name":"强化之能量","en":"AugmentedPower","tier":"silver","cat":"damage","short":"使你的强化符文和装备的伤害大幅提升。","desc":"使你的强化符文和装备的伤害大幅提升。","score":75,"pinyin":"qhznl augmented power","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/augmented_power_small.png"},
  {"id":"backto_basics","name":"回归基本功","en":"BacktoBasics","tier":"prismatic","cat":"haste","short":"获得提升过的技能伤害、治疗效果、护盾和技能急速，但你不能使用你的终…","desc":"获得提升过的技能伤害、治疗效果、护盾和技能急速，但你不能使用你的终极技能。","score":85,"pinyin":"hgjbg backto basics","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/backtobasics_small.png"},
  {"id":"bannerof_command","name":"号令之旗","en":"BannerofCommand","tier":"gold","cat":"utility","short":"获得召唤师技能号令之旗。号令之旗可短暂增强你的友军。","desc":"获得召唤师技能号令之旗。号令之旗可短暂增强你的友军。","score":80,"pinyin":"hlzq bannerof command","roles":["support"],"icon":"assets/ux/cherry/augments/icons/bannerofcommand_small.png"},
  {"id":"big_brain","name":"超强大脑","en":"BigBrain","tier":"gold","cat":"survivability","short":"在每个回合开始时，每拥有 1法术强度就会获得 4护盾值。","desc":"在每个回合开始时，每拥有 1法术强度就会获得 4护盾值。","score":80,"pinyin":"cqdn big brain","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/bigbrain_small.png"},
  {"id":"blade_waltz","name":"利刃华尔兹","en":"BladeWaltz","tier":"prismatic","cat":"damage","short":"获得召唤师技能利刃华尔兹。利刃华尔兹会让你进入不可被选取状态，在此…","desc":"获得召唤师技能利刃华尔兹。利刃华尔兹会让你进入不可被选取状态，在此期间对敌人进行反复突进并造成10次伤害。","score":85,"pinyin":"lrhez blade waltz","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/bladewaltz_small.png"},
  {"id":"blood_brother","name":"血亲兄弟","en":"BloodBrother","tier":"gold","cat":"damage","short":"获得德莱厄斯的出血被动。攻击和伤害型技能会使目标出血，在5秒里持续…","desc":"获得德莱厄斯的出血被动。攻击和伤害型技能会使目标出血，在5秒里持续造成共高额物理伤害，至多可叠加5层。德莱文在出血达到5层时会获得高额攻击力。","score":80,"pinyin":"xqxd blood brother","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/bloodbrother_small.png"},
  {"id":"blunt_force","name":"大力","en":"BluntForce","tier":"silver","cat":"utility","short":"获得10%攻击力。","desc":"获得10%攻击力。","score":75,"pinyin":"dl blunt force","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/bluntforce_small.png"},
  {"id":"bodyguard","name":"保镖","en":"Bodyguard","tier":"gold","cat":"survivability","short":"使用一次冲刺、闪烁或传送时可为你自己和你途经的任何友方英雄提供一个…","desc":"使用一次冲刺、闪烁或传送时可为你自己和你途经的任何友方英雄提供一个护盾。","score":80,"pinyin":"bb bodyguard","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/bodyguard_small.png"},
  {"id":"bravestofthe_brave","name":"勇中最勇","en":"BravestoftheBrave","tier":"silver","cat":"utility","short":"将未来的强化符文供应提升1阶。如果强化符文已经是棱彩阶，则获得额外…","desc":"将未来的强化符文供应提升1阶。如果强化符文已经是棱彩阶，则获得额外的750金币。","score":75,"pinyin":"yzzy bravestofthe brave","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/bravestofthebrave_small.png"},
  {"id":"bread_and_butter","name":"面包和黄油","en":"BreadAndButter","tier":"gold","cat":"haste","short":"你的Q技能获得200技能急速。","desc":"你的Q技能获得200技能急速。","score":80,"pinyin":"mbhhy bread and butter","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/breadandbutter_small.png"},
  {"id":"bread_and_cheese","name":"面包和奶酪","en":"BreadAndCheese","tier":"gold","cat":"haste","short":"你的E技能获得200技能急速。","desc":"你的E技能获得200技能急速。","score":80,"pinyin":"mbhnl bread and cheese","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/breadandcheese_small.png"},
  {"id":"bread_and_jam","name":"面包和果酱","en":"BreadAndJam","tier":"gold","cat":"haste","short":"你的W技能获得200技能急速。","desc":"你的W技能获得200技能急速。","score":80,"pinyin":"mbhgj bread and jam","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/breadandjam_small.png"},
  {"id":"bread_sandwich","name":"面包三明治","en":"BreadSandwich","tier":"prismatic","cat":"haste","short":"获得400技能急速。施放一个技能持续会提供持续2秒的40%移动速度。","desc":"获得400技能急速。施放一个技能持续会提供持续2秒的40%移动速度。","score":85,"pinyin":"mbsmz bread sandwich","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/bread_sandwhich_small.png"},
  {"id":"buff_buddies","name":"霸符兄弟","en":"BuffBuddies","tier":"silver","cat":"haste","short":"你获得余烬之冠和洞悉之冠。为你自己提供技能急速和施法资源回复并使你…","desc":"你获得余烬之冠和洞悉之冠。为你自己提供技能急速和施法资源回复并使你的攻击对敌方英雄造成灼烧和减速。","score":75,"pinyin":"bfxd buff buddies","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/buffbuddies_small.png"},
  {"id":"cannon_fodder","name":"炮灰","en":"CannonFodder","tier":"silver","cat":"utility","short":"你会被一门大炮给发射进战斗中。","desc":"你会被一门大炮给发射进战斗中。","score":75,"pinyin":"ph cannon fodder","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/cannonfodder_small.png"},
  {"id":"cant_touch_this","name":"你摸不到","en":"CantTouchThis","tier":"prismatic","cat":"survivability","short":"施放你的终极技能会使你进入短时间的免疫伤害状态。","desc":"施放你的终极技能会使你进入短时间的免疫伤害状态。","score":85,"pinyin":"nmbd cant touch this","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/canttouchthis_small.png"},
  {"id":"castle","name":"王车易位","en":"Castle","tier":"silver","cat":"survivability","short":"获得召唤师技能王车易位。王车易位：与你的友军交换位置，并获得移动速…","desc":"获得召唤师技能王车易位。王车易位：与你的友军交换位置，并获得移动速度和一个护盾。","score":75,"pinyin":"wcyw castle","roles":["support"],"icon":"assets/ux/cherry/augments/icons/castle_small.png"},
  {"id":"celestial_body","name":"星界躯体","en":"CelestialBody","tier":"gold","cat":"survivability","short":"获得2000生命值，但你造成的伤害降低5%。","desc":"获得2000生命值，但你造成的伤害降低5%。","score":80,"pinyin":"xjqt celestial body","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/celestialbody_small.png"},
  {"id":"center_of_the_universe","name":"星原之准","en":"CenterOfTheUniverse","tier":"prismatic","cat":"damage","short":"多个卫星环绕于你，对途经的敌人们造成魔法伤害。","desc":"多个卫星环绕于你，对途经的敌人们造成魔法伤害。","score":85,"pinyin":"xyzz center of the universe","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/centeroftheuniverse_small.png"},
  {"id":"cerberus","name":"地狱三头犬","en":"Cerberus","tier":"prismatic","cat":"utility","short":"获得丛刃和强攻基石符文。","desc":"获得丛刃和强攻基石符文。","score":85,"pinyin":"dystq cerberus","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/cerberus_small.png"},
  {"id":"chauffeur","name":"专属司机","en":"Chauffeur","tier":"prismatic","cat":"onhit","short":"你附身于你的友军，并且无法自行移动。你的额外移动速度还会提供给你的…","desc":"你附身于你的友军，并且无法自行移动。你的额外移动速度还会提供给你的友军，并且你获得技能急速和攻击速度。","score":85,"pinyin":"zssj chauffeur","roles":["marksman","support"],"icon":"assets/ux/cherry/augments/icons/chauffeur_small.png"},
  {"id":"circleof_death","name":"死亡之环","en":"CircleofDeath","tier":"prismatic","cat":"survivability","short":"你造成的治疗效果和生命回复效果会对相距最近的那个敌方英雄造成一部分…","desc":"你造成的治疗效果和生命回复效果会对相距最近的那个敌方英雄造成一部分治疗数额的魔法伤害。","score":85,"pinyin":"swzh circleof death","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/circleofdeath_small.png"},
  {"id":"clothesline","name":"晾衣绳","en":"Clothesline","tier":"silver","cat":"damage","short":"有一条灵链连接着你的战队，不断地对它触碰到的敌人们造成魔法伤害。","desc":"有一条灵链连接着你的战队，不断地对它触碰到的敌人们造成魔法伤害。","score":75,"pinyin":"lys clothesline","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/clothesline_small.png"},
  {"id":"clown_college","name":"小丑学院","en":"ClownCollege","tier":"prismatic","cat":"damage","short":"获得召唤师技能欺诈魔术。欺诈魔术：你传送并变为隐形。你在隐形状态下…","desc":"获得召唤师技能欺诈魔术。欺诈魔术：你传送并变为隐形。你在隐形状态下的下一次攻击造成额外物理伤害。在你阵亡时，生成一个爆炸盒子来对附近的敌人们造成大量魔法伤害和恐惧。","score":85,"pinyin":"xcxy clown college","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/clowncollege_small.png"},
  {"id":"combo_master","name":"连招大师","en":"ComboMaster","tier":"gold","cat":"utility","short":"获得电刑和相位猛冲基石符文。","desc":"获得电刑和相位猛冲基石符文。","score":80,"pinyin":"lzds combo master","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/combomaster_small.png"},
  {"id":"contract_killer","name":"职业杀手","en":"ContractKiller","tier":"silver","cat":"damage","short":"每一回合，标记一个对方英雄。该英雄承受15%额外伤害并且在被击杀时…","desc":"每一回合，标记一个对方英雄。该英雄承受15%额外伤害并且在被击杀时提供+150金币。","score":75,"pinyin":"zyss contract killer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/contractkiller_small.png"},
  {"id":"courageofthe_colossus","name":"巨像的勇气","en":"CourageoftheColossus","tier":"prismatic","cat":"survivability","short":"定身或缚地一个敌方英雄后获得高额护盾值。","desc":"定身或缚地一个敌方英雄后获得高额护盾值。","score":85,"pinyin":"jxdyq courageofthe colossus","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/courageofthecolossus_small.png"},
  {"id":"critical_healing","name":"会心治疗","en":"CriticalHealing","tier":"gold","cat":"survivability","short":"你的治疗和护盾可以暴击，造成额外的高额。获得 25%暴击几率。","desc":"你的治疗和护盾可以暴击，造成额外的高额。获得 25%暴击几率。","score":80,"pinyin":"hxzl critical healing","roles":["marksman","support"],"icon":"assets/ux/cherry/augments/icons/criticalhealing_small.png"},
  {"id":"dark_blessing","name":"黑暗赐福","en":"DarkBlessing","tier":"gold","cat":"haste","short":"为一个友军提供治疗或护盾，会为你提供永久的诅咒能量。获得技能急速，…","desc":"为一个友军提供治疗或护盾，会为你提供永久的诅咒能量。获得技能急速，基于你的诅咒能量。","score":80,"pinyin":"hacf dark blessing","roles":["support"],"icon":"assets/ux/cherry/augments/icons/darkblessing_small.png"},
  {"id":"dashing","name":"全凭身法","en":"Dashing","tier":"prismatic","cat":"haste","short":"你的冲刺、跳跃、闪烁或传送类技能获得450技能急速。","desc":"你的冲刺、跳跃、闪烁或传送类技能获得450技能急速。","score":85,"pinyin":"qpsf dashing","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dashing_small.png"},
  {"id":"dawnbringers_resolve","name":"黎明使者的坚决","en":"DawnbringersResolve","tier":"gold","cat":"survivability","short":"在跌到60%生命值以下时，在3秒内持续大量生命值。","desc":"在跌到60%生命值以下时，在3秒内持续大量生命值。","score":80,"pinyin":"lmszdjj dawnbringers resolve","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dawnbringersresolve_small.png"},
  {"id":"deathtouch","name":"死亡触摸","en":"Deathtouch","tier":"gold","cat":"damage","short":"攻击敌方英雄时提供永久的诅咒能量并造成基于你诅咒能量的额外魔法伤害。","desc":"攻击敌方英雄时提供永久的诅咒能量并造成基于你诅咒能量的额外魔法伤害。","score":80,"pinyin":"swcm deathtouch","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/deathtouch_small.png"},
  {"id":"defensive_maneuvers","name":"防御计略","en":"DefensiveManeuvers","tier":"gold","cat":"survivability","short":"获得召唤师技能防御计略。防御计略会对你的战队施放屏障和治疗术。","desc":"获得召唤师技能防御计略。防御计略会对你的战队施放屏障和治疗术。","score":80,"pinyin":"fyjl defensive maneuvers","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/defensivemaneuvers_small.png"},
  {"id":"deft","name":"灵巧","en":"Deft","tier":"silver","cat":"onhit","short":"获得 60%攻击速度。","desc":"获得 60%攻击速度。","score":75,"pinyin":"lq deft","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/deft_small.png"},
  {"id":"dematerialize","name":"去质","en":"Dematerialize","tier":"silver","cat":"utility","short":"参与击杀后获得 10适应之力，每回合每个英雄1次。在4回合之后获得…","desc":"参与击杀后获得 10适应之力，每回合每个英雄1次。在4回合之后获得这个强化符文，会获得 30适应之力。","score":75,"pinyin":"qz dematerialize","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dematerialize_small.png"},
  {"id":"demons_dance","name":"魔鬼之舞","en":"DemonsDance","tier":"gold","cat":"utility","short":"获得迅捷步法和不灭之握基石符文。","desc":"获得迅捷步法和不灭之握基石符文。","score":80,"pinyin":"mgzw demons dance","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/demonsdance_small.png"},
  {"id":"desecrator","name":"亵渎者","en":"Desecrator","tier":"silver","cat":"survivability","short":"定身敌方英雄时为你提供永久的诅咒能量。获得护甲和魔抗，基于你的诅咒…","desc":"定身敌方英雄时为你提供永久的诅咒能量。获得护甲和魔抗，基于你的诅咒能量。","score":75,"pinyin":"xdz desecrator","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/desecrator_small.png"},
  {"id":"despoil","name":"剥夺","en":"Despoil","tier":"silver","cat":"utility","short":"冲刺或传送会为你提供诅咒能量，前提是有一个敌人在附近。获得受益于你…","desc":"冲刺或传送会为你提供诅咒能量，前提是有一个敌人在附近。获得受益于你的诅咒能量的移动速度。","score":75,"pinyin":"bd despoil","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/desecrator_small.png"},
  {"id":"die_another_day","name":"择日赴死","en":"DieAnotherDay","tier":"gold","cat":"utility","short":"获得召唤师技能择日赴死。择日赴死会生成一个持续4秒的地带，期间内其…","desc":"获得召唤师技能择日赴死。择日赴死会生成一个持续4秒的地带，期间内其中的单位都不会阵亡。","score":80,"pinyin":"zrfs die another day","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dieanotherday_small.png"},
  {"id":"dive_bomber","name":"俯冲轰炸","en":"DiveBomber","tier":"silver","cat":"damage","short":"你的队伍在每回合的第一次阵亡会爆炸，造成巨额真实伤害。","desc":"你的队伍在每回合的第一次阵亡会爆炸，造成巨额真实伤害。","score":75,"pinyin":"fchz dive bomber","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/divebomber_small.png"},
  {"id":"divine_intervention","name":"神圣干预","en":"DivineIntervention","tier":"gold","cat":"survivability","short":"战斗开始后的短时间内，召唤一颗护体星星。在它着陆时，你和附近的友军…","desc":"战斗开始后的短时间内，召唤一颗护体星星。在它着陆时，你和附近的友军们进入持续若干秒的免疫伤害状态。随后每15秒自动施放这个效果。","score":80,"pinyin":"ssgy divine intervention","roles":["support"],"icon":"assets/ux/cherry/augments/icons/slowactingpainkillers_small.png"},
  {"id":"dont_blink","name":"唯快不破","en":"DontBlink","tier":"silver","cat":"damage","short":"你每比目标多10移动速度，则对其多造成1%额外伤害。","desc":"你每比目标多10移动速度，则对其多造成1%额外伤害。","score":75,"pinyin":"wkbp dont blink","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dontblink_small.png"},
  {"id":"dont_chase","name":"请勿追击","en":"DontChase","tier":"silver","cat":"damage","short":"你无视单位的碰撞体积并在身后留下一条剧毒踪迹，对其中的敌人造成魔法…","desc":"你无视单位的碰撞体积并在身后留下一条剧毒踪迹，对其中的敌人造成魔法伤害。","score":75,"pinyin":"qwzj dont chase","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/dontchase_small.png"},
  {"id":"doomsayer","name":"末日预言者","en":"Doomsayer","tier":"prismatic","cat":"utility","short":"用一个技能命中一个英雄，可为你提供永久的诅咒能量。获得适应之力，基…","desc":"用一个技能命中一个英雄，可为你提供永久的诅咒能量。获得适应之力，基于你的诅咒能量。","score":85,"pinyin":"mryyz doomsayer","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/doomsayer_small.png"},
  {"id":"draw_your_sword","name":"亮出你的剑","en":"DrawYourSword","tier":"prismatic","cat":"onhit","short":"你现在是近战。获得攻击力、生命值、攻击速度、生命偷取和移动速度 (…","desc":"你现在是近战。获得攻击力、生命值、攻击速度、生命偷取和移动速度 (基于你舍弃的攻击距离)。","score":85,"pinyin":"lcndj draw your sword","roles":["marksman","fighter"],"icon":"assets/ux/cherry/augments/icons/drawyoursword_small.png"},
  {"id":"dreadbringer","name":"恐惧使者","en":"Dreadbringer","tier":"prismatic","cat":"survivability","short":"获得一个光环，从其中每个的敌方英雄处持续收割永久的诅咒能量。获得最…","desc":"获得一个光环，从其中每个的敌方英雄处持续收割永久的诅咒能量。获得最大生命值，基于你的诅咒能量。","score":85,"pinyin":"kjsz dreadbringer","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/plaguebearer_small.png"},
  {"id":"dual_wield","name":"双刀流","en":"DualWield","tier":"prismatic","cat":"onhit","short":"在你攻击时，发射一个弩箭，它造成50%伤害并以40%效能施加你的攻…","desc":"在你攻击时，发射一个弩箭，它造成50%伤害并以40%效能施加你的攻击特效。获得30% 总攻击速度。","score":85,"pinyin":"sdl dual wield","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/dualwield_small.png"},
  {"id":"earthwake","name":"大地苏醒","en":"Earthwake","tier":"prismatic","cat":"damage","short":"你的冲刺、闪烁或传送类技能会留下一条在1秒后爆炸的轨迹。","desc":"你的冲刺、闪烁或传送类技能会留下一条在1秒后爆炸的轨迹。","score":85,"pinyin":"ddsx earthwake","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/earthwake_small.png"},
  {"id":"energetic","name":"能量充沛","en":"Energetic","tier":"silver","cat":"survivability","short":"盈能的获取加快200%。触发盈能时会发射一个魔法飞弹，基于飞行距离…","desc":"盈能的获取加快200%。触发盈能时会发射一个魔法飞弹，基于飞行距离至多造成0.3%最大生命值的真实伤害。","score":75,"pinyin":"nlcp energetic","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/energetic_small.png"},
  {"id":"erosion","name":"侵蚀","en":"Erosion","tier":"silver","cat":"survivability","short":"对敌人造成伤害时会施加一层持续4秒且可叠加的护甲和魔法抗性击碎效果。","desc":"对敌人造成伤害时会施加一层持续4秒且可叠加的护甲和魔法抗性击碎效果。","score":75,"pinyin":"qs erosion","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/erosion_small.png"},
  {"id":"esc_apade","name":"魔法转物理","en":"escAPADe","tier":"silver","cat":"utility","short":"将法术强度转化为额外攻击力。获得10%攻击力。","desc":"将法术强度转化为额外攻击力。获得10%攻击力。","score":75,"pinyin":"mfzwl esc apade","roles":["mage","fighter"],"icon":"assets/ux/cherry/augments/icons/escapade_small.png"},
  {"id":"ethereal_weapon","name":"虚幻武器","en":"EtherealWeapon","tier":"gold","cat":"onhit","short":"你的技能可施加攻击特效。","desc":"你的技能可施加攻击特效。","score":80,"pinyin":"xhwq ethereal weapon","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/etherealweapon_small.png"},
  {"id":"eureka","name":"尤里卡","en":"Eureka","tier":"prismatic","cat":"haste","short":"获得相当于45%法术强度的技能急速。","desc":"获得相当于45%法术强度的技能急速。","score":85,"pinyin":"ylk eureka","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/eureka_small.png"},
  {"id":"executioner","name":"裁决使","en":"Executioner","tier":"silver","cat":"survivability","short":"对生命值低于40%的敌人们多造成10%伤害。在参与击杀后重置你的基…","desc":"对生命值低于40%的敌人们多造成10%伤害。在参与击杀后重置你的基础技能。","score":75,"pinyin":"cjs executioner","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/executioner_small.png"},
  {"id":"extendo_arm","name":"弹簧飞爪","en":"ExtendoArm","tier":"gold","cat":"utility","short":"自动施放每12秒朝一个附近的敌方英雄发射一个布里茨的飞爪。","desc":"自动施放每12秒朝一个附近的敌方英雄发射一个布里茨的飞爪。","score":80,"pinyin":"dhfz extendo arm","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/extendoarm_small.png"},
  {"id":"fallen_aegis","name":"堕落圣盾","en":"FallenAegis","tier":"silver","cat":"damage","short":"带着一个持续8秒的黑暗之盾开始战斗。黑暗之盾会格挡魔法伤害和定身效…","desc":"带着一个持续8秒的黑暗之盾开始战斗。黑暗之盾会格挡魔法伤害和定身效果。","score":75,"pinyin":"dlsd fallen aegis","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/fallenaegis_small.png"},
  {"id":"fan_the_hammer","name":"连拨击锤","en":"FanTheHammer","tier":"prismatic","cat":"onhit","short":"在你攻击时，发射5个箭矢，每个造成物理伤害并施加你的攻击特效。","desc":"在你攻击时，发射5个箭矢，每个造成物理伤害并施加你的攻击特效。","score":85,"pinyin":"lbjc fan the hammer","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/fanthehammer_small.png"},
  {"id":"feelthe_burn","name":"感受燃烧","en":"FeeltheBurn","tier":"prismatic","cat":"damage","short":"获得召唤师技能感受灼烧。感受灼烧会对所有附近的敌人们施放引燃和虚弱。","desc":"获得召唤师技能感受灼烧。感受灼烧会对所有附近的敌人们施放引燃和虚弱。","score":85,"pinyin":"gsrs feelthe burn","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/feeltheburn_small.png"},
  {"id":"fey_magic","name":"精怪魔法","en":"FeyMagic","tier":"prismatic","cat":"damage","short":"你的终极技能的伤害会对敌人造成持续若干秒的变形效果。","desc":"你的终极技能的伤害会对敌人造成持续若干秒的变形效果。","score":85,"pinyin":"jgmf fey magic","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/feymagic_small.png"},
  {"id":"fire_sale","name":"火爆甩卖","en":"FireSale","tier":"silver","cat":"utility","short":"立刻售出你的所有非任务装备，换取它们的100%直购价格。对那些打折…","desc":"立刻售出你的所有非任务装备，换取它们的100%直购价格。对那些打折购买的锻造器来说非常不错。","score":75,"pinyin":"hbsm fire sale","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/firesale_small.png"},
  {"id":"firebrand","name":"火上浇油","en":"Firebrand","tier":"gold","cat":"onhit","short":"你的攻击会施加一个可无限叠加的灼烧攻击特效，持续造成伤害。","desc":"你的攻击会施加一个可无限叠加的灼烧攻击特效，持续造成伤害。","score":80,"pinyin":"hsjy firebrand","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/firebrand_small.png"},
  {"id":"firefox","name":"火狐","en":"Firefox","tier":"silver","cat":"damage","short":"自动施放；获得移动速度并召唤3道烈焰环绕于你，瞄准距离内相距最近的…","desc":"自动施放；获得移动速度并召唤3道烈焰环绕于你，瞄准距离内相距最近的那个可见英雄并造成魔法伤害。","score":75,"pinyin":"hh firefox","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/firfox_small.png"},
  {"id":"first_aid_kit","name":"急救用具","en":"FirstAidKit","tier":"silver","cat":"survivability","short":"获得20%治疗和护盾强度。","desc":"获得20%治疗和护盾强度。","score":75,"pinyin":"jjyj first aid kit","roles":["support"],"icon":"assets/ux/cherry/augments/icons/firstaidkit_small.png"},
  {"id":"flashy","name":"闪现向前","en":"Flashy","tier":"gold","cat":"haste","short":"你的闪现有6层充能，并且冷却时间为2秒。","desc":"你的闪现有6层充能，并且冷却时间为2秒。","score":80,"pinyin":"sxxq flashy","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/flashy_small.png"},
  {"id":"from_beginning_to_end","name":"有始有终","en":"FromBeginningToEnd","tier":"gold","cat":"utility","short":"获得先攻和黑暗收割基石符文。","desc":"获得先攻和黑暗收割基石符文。","score":80,"pinyin":"ysyz from beginning to end","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/frombeginningtoend_small.png"},
  {"id":"frost_wraith","name":"冰霜 幽灵","en":"FrostWraith","tier":"silver","cat":"utility","short":"每6.5秒，自动施放1.25秒禁锢给附近的敌人们。","desc":"每6.5秒，自动施放1.25秒禁锢给附近的敌人们。","score":75,"pinyin":"bsyl frost wraith","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/frostwraith_small.png"},
  {"id":"fruits_of_your_labor","name":"你的劳动果实","en":"FruitsOfYourLabor","tier":"silver","cat":"utility","short":"能量花卉在你身上的效能提升20%，并且还会分享给你的友军。","desc":"能量花卉在你身上的效能提升20%，并且还会分享给你的友军。","score":75,"pinyin":"ndldgs fruits of your labor","roles":["support"],"icon":"assets/ux/cherry/augments/icons/fruitarian_small.png"},
  {"id":"gamba_anvil","name":"财运锻造器","en":"GambaAnvil","tier":"prismatic","cat":"utility","short":"获得1000金币并降低所有锻造器的价格。棱彩锻造器：-2000金币…","desc":"获得1000金币并降低所有锻造器的价格。棱彩锻造器：-2000金币；传说锻造器：-750金币；属性锻造器：-300金币；从锻造器中获得的装备的售价降低500金币。","score":85,"pinyin":"cydzq gamba anvil","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/thiefsgloves_small.png"},
  {"id":"giant_slayer","name":"巨人杀手","en":"GiantSlayer","tier":"prismatic","cat":"damage","short":"体型变小，获得移动速度，并基于敌方英雄体型大于你的程度造成额外伤害。","desc":"体型变小，获得移动速度，并基于敌方英雄体型大于你的程度造成额外伤害。","score":85,"pinyin":"jrss giant slayer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/giantslayer_small.png"},
  {"id":"goliath","name":"歌利亚巨人","en":"Goliath","tier":"prismatic","cat":"survivability","short":"体型变大，获得50%生命值和30%适应之力。","desc":"体型变大，获得50%生命值和30%适应之力。","score":85,"pinyin":"glyjr goliath","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/goliath_small.png"},
  {"id":"goredrink","name":"渴血","en":"Goredrink","tier":"silver","cat":"survivability","short":"获得15%全能吸血。","desc":"获得15%全能吸血。","score":75,"pinyin":"kx goredrink","roles":["fighter"],"icon":"assets/ux/cherry/augments/icons/goredrink_small.png"},
  {"id":"grievous_venom","name":"烈性毒液","en":"GrievousVenom","tier":"silver","cat":"survivability","short":"对一名敌方英雄造成伤害时，会使其获得的任何护盾降低，并施加重伤，从…","desc":"对一名敌方英雄造成伤害时，会使其获得的任何护盾降低，并施加重伤，从而降低其受到的任何治疗效果。","score":75,"pinyin":"lxdy grievous venom","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/grevious_venmon_small.png"},
  {"id":"guilty_pleasure","name":"恶趣味","en":"GuiltyPleasure","tier":"silver","cat":"survivability","short":"定身或缚地敌方英雄时对你进行治疗。","desc":"定身或缚地敌方英雄时对你进行治疗。","score":75,"pinyin":"eqw guilty pleasure","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/guiltypleasure_small.png"},
  {"id":"hat_trick","name":"帽子戏法","en":"HatTrick","tier":"gold","cat":"survivability","short":"即刻获得3顶帽子，并且帽子饮品的价格降低350。在受到将使你的生命…","desc":"即刻获得3顶帽子，并且帽子饮品的价格降低350。在受到将使你的生命值跌入30%以下的伤害时，获得移动速度和护盾值，但失去一顶帽子。","score":80,"pinyin":"mzxf hat trick","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/hattrick_small.png"},
  {"id":"heavy_hitter","name":"重量级打击手","en":"HeavyHitter","tier":"silver","cat":"survivability","short":"你的攻击造成相当于你3.5%最大生命值的额外物理伤害。","desc":"你的攻击造成相当于你3.5%最大生命值的额外物理伤害。","score":75,"pinyin":"zljdjs heavy hitter","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/heavyhitter_small.png"},
  {"id":"hive_mind","name":"蜂巢思维","en":"HiveMind","tier":"prismatic","cat":"damage","short":"每回合开始时有9只【小蜜蜂】。通过收集花朵来获得额外的【小蜜蜂】。…","desc":"每回合开始时有9只【小蜜蜂】。通过收集花朵来获得额外的【小蜜蜂】。伤害一个敌方英雄时，将派出一只【小蜜蜂】，它在抵达后的2秒里持续造成高额魔法伤害，然后会折返。","score":85,"pinyin":"fcsw hive mind","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/hive_mind_small.png"},
  {"id":"hold_very_still","name":"纹丝不动","en":"HoldVeryStill","tier":"silver","cat":"damage","short":"获得游击队军备；原地不动会使你变为隐形，持续到你移动为止。离开这个…","desc":"获得游击队军备；原地不动会使你变为隐形，持续到你移动为止。离开这个隐形状态时，会使你的下一次攻击造成额外魔法伤害。","score":75,"pinyin":"wsbd hold very still","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/holdverystill_small.png"},
  {"id":"holy_fire","name":"圣火","en":"HolyFire","tier":"gold","cat":"survivability","short":"你的治疗或护盾会对一个附近的敌人施加一层无限叠加的灼烧，在若干秒内…","desc":"你的治疗或护盾会对一个附近的敌人施加一层无限叠加的灼烧，在若干秒内持续造成百分比最大生命值的魔法伤害。","score":80,"pinyin":"sh holy fire","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/holyfire_small.png"},
  {"id":"homeguard","name":"家园卫士","en":"Homeguard","tier":"silver","cat":"damage","short":"获得高额比例移动速度，在受到伤害后失效数秒。","desc":"获得高额比例移动速度，在受到伤害后失效数秒。","score":75,"pinyin":"jyws homeguard","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/homeguard_small.png"},
  {"id":"hybrid","name":"双管齐下","en":"Hybrid","tier":"gold","cat":"damage","short":"当你用一次攻击造成伤害时，你的下一个技能造成的伤害提升30%。当你…","desc":"当你用一次攻击造成伤害时，你的下一个技能造成的伤害提升30%。当你用一个技能造成伤害时，你的下一次攻击造成的伤害提升30%。","score":80,"pinyin":"sgqx hybrid","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/hybrid_small.png"},
  {"id":"ice_cold","name":"冰寒","en":"IceCold","tier":"silver","cat":"utility","short":"你的减速效果可使移动速度降低额外的75。","desc":"你的减速效果可使移动速度降低额外的75。","score":75,"pinyin":"bh ice cold","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/icecold_small.png"},
  {"id":"impassable","name":"不动如山","en":"Impassable","tier":"gold","cat":"utility","short":"获得余震和冰川增幅基石符文。","desc":"获得余震和冰川增幅基石符文。","score":80,"pinyin":"bdrs impassable","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/impassable_small.png"},
  {"id":"infernal_conduit","name":"炼狱导管","en":"InfernalConduit","tier":"prismatic","cat":"haste","short":"你的技能会施加一层可无限叠加的灼烧，持续造成魔法伤害。你的灼烧效果…","desc":"你的技能会施加一层可无限叠加的灼烧，持续造成魔法伤害。你的灼烧效果会降低你各基础技能的冷却时间。","score":85,"pinyin":"lydg infernal conduit","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/infernalconduit_small.png"},
  {"id":"infernal_soul","name":"炼狱龙魂","en":"InfernalSoul","tier":"silver","cat":"damage","short":"你获得炼狱龙魂，使用技能或攻击命中敌人时造成额外伤害。","desc":"你获得炼狱龙魂，使用技能或攻击命中敌人时造成额外伤害。","score":75,"pinyin":"lylh infernal soul","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/infernalsoul_small.png"},
  {"id":"its_critical","name":"关键暴击","en":"ItsCritical","tier":"gold","cat":"onhit","short":"获得75%暴击几率。","desc":"获得75%暴击几率。","score":80,"pinyin":"gjbj its critical","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/itscritical_small.png"},
  {"id":"its_killing_time","name":"杀戮时间到了","en":"ItsKillingTime","tier":"gold","cat":"damage","short":"在施放你的终极技能后，将所有敌人打上死亡标记。对带标记的敌人造成伤…","desc":"在施放你的终极技能后，将所有敌人打上死亡标记。对带标记的敌人造成伤害时，会将一部分已造成伤害储存起来，然后在标记结束时将已储存的伤害引爆。","score":80,"pinyin":"slsjdl its killing time","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/itskillingtime_small.png"},
  {"id":"jeweled_gauntlet","name":"珠光护手","en":"JeweledGauntlet","tier":"prismatic","cat":"onhit","short":"你的技能可以造成暴击。获得高额比例暴击几率。","desc":"你的技能可以造成暴击。获得高额比例暴击几率。","score":85,"pinyin":"zghs jeweled gauntlet","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/jeweledgauntlet_small.png"},
  {"id":"juice_box","name":"果汁盒","en":"JuiceBox","tier":"silver","cat":"utility","short":"每回合，你的战队中的每个人都获得1饮品。","desc":"每回合，你的战队中的每个人都获得1饮品。","score":75,"pinyin":"gzh juice box","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/juicebox_small.png"},
  {"id":"keystone_conjurer","name":"基石法师","en":"KeystoneConjurer","tier":"gold","cat":"utility","short":"获得召唤：艾黎和奥术彗星基石符文。","desc":"获得召唤：艾黎和奥术彗星基石符文。","score":80,"pinyin":"jsfs keystone conjurer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/keystoneconjurer_small.png"},
  {"id":"laser_eyes","name":"镭射眼","en":"LaserEyes","tier":"prismatic","cat":"damage","short":"你正在面对的方向会出现一道镭射光束，可造成持续的魔法伤害。","desc":"你正在面对的方向会出现一道镭射光束，可造成持续的魔法伤害。","score":85,"pinyin":"lsy laser eyes","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/lasereyes_small.png"},
  {"id":"leg_day","name":"练腿日","en":"LegDay","tier":"silver","cat":"utility","short":"获得40移动速度和35%减速抗性。","desc":"获得40移动速度和35%减速抗性。","score":75,"pinyin":"ltr leg day","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/legday_small.png"},
  {"id":"light_warden","name":"光明守望者","en":"LightWarden","tier":"gold","cat":"survivability","short":"每几秒，朝你的友军自动施放一道防护之光，为你自身及其途经的友军提供…","desc":"每几秒，朝你的友军自动施放一道防护之光，为你自身及其途经的友军提供护盾，然后折返并重复该效果。","score":80,"pinyin":"gmswz light warden","roles":["support"],"icon":"assets/ux/cherry/augments/icons/lightwarden_small.png"},
  {"id":"lightem_up","name":"点亮他们！","en":"LightemUp","tier":"silver","cat":"onhit","short":"每第4次攻击造成额外魔法伤害攻击特效。","desc":"每第4次攻击造成额外魔法伤害攻击特效。","score":75,"pinyin":"dltm lightem up","roles":["mage","marksman"],"icon":"assets/ux/cherry/augments/icons/lightemup_small.png"},
  {"id":"lightning_strikes","name":"闪电打击","en":"LightningStrikes","tier":"gold","cat":"onhit","short":"获得30%总攻击速度。在3.5攻击次数/秒时，造成额外的魔法伤害 …","desc":"获得30%总攻击速度。在3.5攻击次数/秒时，造成额外的魔法伤害 攻击特效。","score":80,"pinyin":"sddj lightning strikes","roles":["mage","marksman"],"icon":"assets/ux/cherry/augments/icons/lightningstrikes_small.png"},
  {"id":"mad_scientist","name":"科学狂人","en":"MadScientist","tier":"prismatic","cat":"haste","short":"每回合，你要么变大(适应之力和生命值)要么变小(技能急速和移动速度…","desc":"每回合，你要么变大(适应之力和生命值)要么变小(技能急速和移动速度)。","score":85,"pinyin":"kxkr mad scientist","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/madscientist_small.png"},
  {"id":"magic_missile","name":"魔法飞弹","en":"MagicMissile","tier":"gold","cat":"survivability","short":"用一个技能造成伤害时，会发射3个魔法飞弹，每个造成百分比最大生命值…","desc":"用一个技能造成伤害时，会发射3个魔法飞弹，每个造成百分比最大生命值的真实伤害。","score":80,"pinyin":"mffd magic missile","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/magicmissile_small.png"},
  {"id":"magical_girl","name":"魔法少女","en":"MagicalGirl","tier":"prismatic","cat":"damage","short":"每回合会有一颗星星坠落，拾取它即可使你变身为一个强大的魔法少女。作…","desc":"每回合会有一颗星星坠落，拾取它即可使你变身为一个强大的魔法少女。作为一个魔法少女，星星会如雨般落在你和你敌人们的周围，造成魔法伤害。","score":85,"pinyin":"mfsn magical girl","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/magic_girl_small.png"},
  {"id":"marksmage","name":"神射法师","en":"Marksmage","tier":"gold","cat":"damage","short":"你的攻击造成相当于你115%法术强度的额外物理伤害。","desc":"你的攻击造成相当于你115%法术强度的额外物理伤害。","score":80,"pinyin":"ssfs marksmage","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/marksmage_small.png"},
  {"id":"masterof_duality","name":"物法皆修","en":"MasterofDuality","tier":"prismatic","cat":"utility","short":"你的每次攻击为你提供法术强度攻击特效，并且你的每次技能为你提供攻击…","desc":"你的每次攻击为你提供法术强度攻击特效，并且你的每次技能为你提供攻击力，持续到战斗结束。","score":85,"pinyin":"wfjx masterof duality","roles":["mage","marksman","fighter"],"icon":"assets/ux/cherry/augments/icons/masterofduality_small.png"},
  {"id":"mindto_matter","name":"由心及物","en":"MindtoMatter","tier":"silver","cat":"survivability","short":"使你的最大生命值提升，数额相当于你一半的法力值。","desc":"使你的最大生命值提升，数额相当于你一半的法力值。","score":75,"pinyin":"yxjw mindto matter","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/mindtomatter_small.png"},
  {"id":"minionmancer","name":"仆从大师","en":"Minionmancer","tier":"gold","cat":"survivability","short":"你的召唤物获得70%体型提升、生命值和伤害。","desc":"你的召唤物获得70%体型提升、生命值和伤害。","score":80,"pinyin":"pcds minionmancer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/minionmancer_small.png"},
  {"id":"mirror_image","name":"镜花水月","en":"MirrorImage","tier":"silver","cat":"survivability","short":"当你跌下30%生命值时，暂时隐形并生成你自己的4个复制体。","desc":"当你跌下30%生命值时，暂时隐形并生成你自己的4个复制体。","score":75,"pinyin":"jhsy mirror image","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/mirrorimage_small.png"},
  {"id":"mountain_soul","name":"山脉龙魂","en":"MountainSoul","tier":"silver","cat":"survivability","short":"你获得山脉龙魂，在脱离战斗之后获得一个持续一小段时间的护盾。","desc":"你获得山脉龙魂，在脱离战斗之后获得一个持续一小段时间的护盾。","score":75,"pinyin":"smlh mountain soul","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/mountainsoul_small.png"},
  {"id":"mystic_punch","name":"秘术冲拳","en":"MysticPunch","tier":"prismatic","cat":"onhit","short":"攻击特效使你的各个技能的冷却时间缩减1.25秒。","desc":"攻击特效使你的各个技能的冷却时间缩减1.25秒。","score":85,"pinyin":"mscq mystic punch","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/mysticpunch_small.png"},
  {"id":"nesting_doll","name":"套娃","en":"NestingDoll","tier":"prismatic","cat":"survivability","short":"获得2额外复活次数，并且在你阵亡之后开始复活你自己。在你复活时，击…","desc":"获得2额外复活次数，并且在你阵亡之后开始复活你自己。在你复活时，击退你周围的敌人们，并且变得更小并且具有降低过的最大生命值。","score":85,"pinyin":"tw nesting doll","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/nesting_doll_small.png"},
  {"id":"now_you_see_me","name":"位移魔术","en":"NowYouSeeMe","tier":"silver","cat":"utility","short":"获得召唤师技能位移魔术。位移魔术可将你传送回你最后一个移动技能的初…","desc":"获得召唤师技能位移魔术。位移魔术可将你传送回你最后一个移动技能的初始位置。","score":75,"pinyin":"wyms now you see me","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/nowyouseeme_small.png"},
  {"id":"numb_to_pain","name":"疼痛钝感","en":"NumbToPain","tier":"silver","cat":"damage","short":"你所受的25%伤害会转而在6秒里持续发生(远程英雄为10%)。","desc":"你所受的25%伤害会转而在6秒里持续发生(远程英雄为10%)。","score":75,"pinyin":"ttdg numb to pain","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/numbtopain_small.png"},
  {"id":"oathsworn","name":"誓约者","en":"Oathsworn","tier":"gold","cat":"utility","short":"将闪人替换为命运的召唤。命运的召唤会将你的友军变为不可被选取状态，…","desc":"将闪人替换为命运的召唤。命运的召唤会将你的友军变为不可被选取状态，持续至多4秒。你的友军可以自行脱身，从而击退敌人们。","score":80,"pinyin":"syz oathsworn","roles":["support"],"icon":"assets/ux/cherry/augments/icons/oathsworn_small.png"},
  {"id":"ocean_soul","name":"海洋龙魂","en":"OceanSoul","tier":"silver","cat":"damage","short":"获得【海洋龙魂】，在对敌方英雄造成伤害后提供高额的生命和法力回复。","desc":"获得【海洋龙魂】，在对敌方英雄造成伤害后提供高额的生命和法力回复。","score":75,"pinyin":"hylh ocean soul","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/oceansoul_small.png"},
  {"id":"ok_boomerang","name":"回力OK镖","en":"OkBoomerang","tier":"gold","cat":"utility","short":"每7秒朝着一个附近的敌人自动施放投掷一个回力镖。","desc":"每7秒朝着一个附近的敌人自动施放投掷一个回力镖。","score":80,"pinyin":"hlokb ok boomerang","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/okboomerang_small.png"},
  {"id":"omni_soul","name":"全能龙魂","en":"OmniSoul","tier":"prismatic","cat":"utility","short":"获得4个随机龙魂。","desc":"获得4个随机龙魂。","score":85,"pinyin":"qnlh omni soul","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/omnisoul_small.png"},
  {"id":"orbital_laser","name":"轨道镭射","en":"OrbitalLaser","tier":"prismatic","cat":"survivability","short":"将召唤师技能【闪人】替换为轨道镭射。在一阵延迟后，召唤一道轨道镭射…","desc":"将召唤师技能【闪人】替换为轨道镭射。在一阵延迟后，召唤一道轨道镭射光束落下，在3秒里持续造成40%最大生命值的真实伤害外加数魔法伤害。","score":85,"pinyin":"gdls orbital laser","roles":["mage","tank"],"icon":"assets/ux/cherry/augments/icons/orbitallaser_small.png"},
  {"id":"outlaws_grit","name":"狂徒豪气","en":"OutlawsGrit","tier":"gold","cat":"survivability","short":"在使用一次冲刺、闪烁或传送之后，你获得护甲和魔法抗性。","desc":"在使用一次冲刺、闪烁或传送之后，你获得护甲和魔法抗性。","score":80,"pinyin":"kthq outlaws grit","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/outlawsgrit_small.png"},
  {"id":"overflow","name":"溢流","en":"Overflow","tier":"gold","cat":"survivability","short":"你的法力消耗翻倍。你的技能的治疗效果、护盾效果和伤害获得提升，提升…","desc":"你的法力消耗翻倍。你的技能的治疗效果、护盾效果和伤害获得提升，提升幅度基于你的最大法力值。","score":80,"pinyin":"yl overflow","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/overflow_small.png"},
  {"id":"pandoras_box","name":"潘朵拉的盒子","en":"PandorasBox","tier":"prismatic","cat":"utility","short":"将你的所有强化符文变为随机的棱彩阶强化符文。","desc":"将你的所有强化符文变为随机的棱彩阶强化符文。","score":85,"pinyin":"pdldhz pandoras box","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/pandoras_box_small.png"},
  {"id":"panic_room","name":"避难所","en":"PanicRoom","tier":"silver","cat":"survivability","short":"每场战斗仅触发一次，当你即将阵亡时，转而化为一个精魂，将你自身设置…","desc":"每场战斗仅触发一次，当你即将阵亡时，转而化为一个精魂，将你自身设置为15%生命值，并传送到竞技场内的一个随机地点。","score":75,"pinyin":"bns panic room","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/panic_room_small.png"},
  {"id":"parasitic_mutation","name":"寄生突变","en":"ParasiticMutation","tier":"silver","cat":"haste","short":"每回合，这个会突变为你对手们的强化符文之一。仅会突变为你能够刷新到…","desc":"每回合，这个会突变为你对手们的强化符文之一。仅会突变为你能够刷新到的强化符文。","score":75,"pinyin":"jstb parasitic mutation","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/parasiticmutation_small.png"},
  {"id":"parasitic_relationship","name":"寄生关系","en":"ParasiticRelationship","tier":"gold","cat":"utility","short":"寄生关系官方强化符文","desc":"寄生关系官方强化符文","score":80,"pinyin":"jsgx parasitic relationship","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/parasiticrelationship_small.png"},
  {"id":"perseverance","name":"坚韧","en":"Perseverance","tier":"gold","cat":"survivability","short":"获得巨幅提升的生命回复，这个数额会在低生命值时进一步提升。","desc":"获得巨幅提升的生命回复，这个数额会在低生命值时进一步提升。","score":80,"pinyin":"jr perseverance","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/perseverance_small.png"},
  {"id":"phenomenal_evil","name":"超凡邪恶","en":"PhenomenalEvil","tier":"gold","cat":"utility","short":"在你用一个技能命中敌人时永久提供2法术强度。如果在4回合之后拿取，…","desc":"在你用一个技能命中敌人时永久提供2法术强度。如果在4回合之后拿取，则获得40法术强度。","score":80,"pinyin":"cfxe phenomenal evil","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/phenomenalevil_small.png"},
  {"id":"prismatic_egg","name":"棱彩蛋","en":"PrismaticEgg","tier":"prismatic","cat":"utility","short":"参与击杀时获得1层，每回合每个英雄仅触发一次此效果。在5层之后，这…","desc":"参与击杀时获得1层，每回合每个英雄仅触发一次此效果。在5层之后，这会孵化成一个棱彩装备锻造器、棱彩阶强化符文、以及一个棱彩阶属性锻造器。","score":85,"pinyin":"lcd prismatic egg","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_prismaticegg_small.png"},
  {"id":"quantum_computing","name":"量子计算","en":"QuantumComputing","tier":"prismatic","cat":"survivability","short":"周期性地在你周围自动施放一次巨型斩击，造成物理伤害。被外沿命中的敌…","desc":"周期性地在你周围自动施放一次巨型斩击，造成物理伤害。被外沿命中的敌人会被减速、受到额外伤害、并治疗你。","score":85,"pinyin":"lzjs quantum computing","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quantumcomputing_small.png"},
  {"id":"quest_angelof_retribution","name":"任务：惩戒天使","en":"Quest_AngelofRetribution","tier":"gold","cat":"survivability","short":"需求：给友军治疗或预防2500伤害。奖励：获得100%攻击速度，并…","desc":"需求：给友军治疗或预防2500伤害。奖励：获得100%攻击速度，并且你的攻击造成相当于450%治疗/护盾强度的额外魔法伤害。","score":80,"pinyin":"rwcjts quest angelof retribution","roles":["mage","marksman","support"],"icon":"assets/ux/cherry/augments/icons/quest_angelofretribution_small.png"},
  {"id":"quest_mad_hatter","name":"任务：疯狂帽子人","en":"Quest_MadHatter","tier":"gold","cat":"survivability","short":"需求：在战斗结束时戴着10顶帽子。奖励：从每顶帽子获得适应之力、护…","desc":"需求：在战斗结束时戴着10顶帽子。奖励：从每顶帽子获得适应之力、护甲、魔法抗性、韧性，以及移动速度。","score":80,"pinyin":"rwfkmzr quest mad hatter","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/mad_hatter_small.png"},
  {"id":"quest_rite_of_the_forge_god","name":"任务：熔铸之神的仪式","en":"Quest_RiteOfTheForgeGod","tier":"prismatic","cat":"quest","short":"需求：购买2个装备锻造器。奖励：你的所有装备升级为杰作装备，提高其…","desc":"需求：购买2个装备锻造器。奖励：你的所有装备升级为杰作装备，提高其60%属性。","score":85,"pinyin":"rwrzzsdys quest rite of the forge god","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_rite_of_the_forge_god_small.png"},
  {"id":"quest_steel_your_heart","name":"任务：钢化你心","en":"Quest_SteelYourHeart","tier":"gold","cat":"quest","short":"需求：持有【心之钢】且层数在400层或以上。奖励：将你的心之钢层数…","desc":"需求：持有【心之钢】且层数在400层或以上。奖励：将你的心之钢层数乘以3。使你的生命回复提升12.5%x你的【心之钢】层数。","score":80,"pinyin":"rwghnx quest steel your heart","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_steelyourheart_small.png"},
  {"id":"quest_three_sacred_treasures","name":"任务：三圣宝","en":"Quest_ThreeSacredTreasures","tier":"gold","cat":"quest","short":"需求：持有【无尽之刃】、【困惑】和【海克斯科技枪刃】。奖励：芸阿娜…","desc":"需求：持有【无尽之刃】、【困惑】和【海克斯科技枪刃】。奖励：芸阿娜的攻击被替换为造成混合伤害的激光。","score":80,"pinyin":"rwssb quest three sacred treasures","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/threesacredtreasures_small.png"},
  {"id":"quest_urfs_champion","name":"任务：海牛阿福的勇士","en":"Quest_UrfsChampion","tier":"gold","cat":"quest","short":"需求：参与击杀10次。奖励：金铲铲","desc":"需求：参与击杀10次。奖励：金铲铲","score":80,"pinyin":"rwhnafdys quest urfs champion","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_urfschampion_small.png"},
  {"id":"quest_wooglets_witchcap","name":"任务：沃格勒特的巫师帽","en":"Quest_WoogletsWitchcap","tier":"prismatic","cat":"quest","short":"立刻：获得无用大棒。需求：持有灭世者的死亡之帽和中娅沙漏。奖励:获…","desc":"立刻：获得无用大棒。需求：持有灭世者的死亡之帽和中娅沙漏。奖励:获得沃格勒特的巫师帽。","score":85,"pinyin":"rwwgltdwsm quest wooglets witchcap","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/quest_woogletswitchcap_small.png"},
  {"id":"rabble_rousing","name":"古式佳酿","en":"RabbleRousing","tier":"gold","cat":"survivability","short":"使用一个技能时会回复高额生命值。","desc":"使用一个技能时会回复高额生命值。","score":80,"pinyin":"gsjn rabble rousing","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/rabblerousing_small.png"},
  {"id":"raid_boss","name":"副本BOSS","en":"RaidBoss","tier":"prismatic","cat":"survivability","short":"你每个回合开始时被封印。在被封印的状态下，你拥有巨额伤害减免并持续…","desc":"你每个回合开始时被封印。在被封印的状态下，你拥有巨额伤害减免并持续积攒体型和力量。当你解除封印时，击退敌人们并获得护盾。","score":85,"pinyin":"fbboss raid boss","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/raidboss_small.png"},
  {"id":"recursion","name":"循环往复","en":"Recursion","tier":"gold","cat":"haste","short":"获得60技能急速。","desc":"获得60技能急速。","score":80,"pinyin":"xhwf recursion","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/recursion_small.png"},
  {"id":"repulsor","name":"退敌力场","en":"Repulsor","tier":"silver","cat":"survivability","short":"在你跌下60%或30%生命值时，附近的敌人们会被击退。","desc":"在你跌下60%或30%生命值时，附近的敌人们会被击退。","score":75,"pinyin":"tdlc repulsor","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/repulsor_small.png"},
  {"id":"restart","name":"重启","en":"Restart","tier":"gold","cat":"haste","short":"你的非终极技能每8秒自动刷新一次。","desc":"你的非终极技能每8秒自动刷新一次。","score":80,"pinyin":"zq restart","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/restart_small.png"},
  {"id":"restless_restoration","name":"无休回复","en":"RestlessRestoration","tier":"gold","cat":"survivability","short":"你在移动时持续获得治疗。","desc":"你在移动时持续获得治疗。","score":80,"pinyin":"wxhf restless restoration","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/restlessrestoration_small.png"},
  {"id":"righteous_fury","name":"正义之怒","en":"RighteousFury","tier":"prismatic","cat":"survivability","short":"治疗或护盾会提高你4%技能伤害，回合内可无限叠加层数。","desc":"治疗或护盾会提高你4%技能伤害，回合内可无限叠加层数。","score":85,"pinyin":"zyzn righteous fury","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/righteous_fury_small.png"},
  {"id":"scopiest_weapons","name":"最万用的瞄准镜","en":"ScopiestWeapons","tier":"prismatic","cat":"onhit","short":"获得高额攻击距离。","desc":"获得高额攻击距离。","score":85,"pinyin":"zwydmzj scopiest weapons","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/scopiestweapons_small.png"},
  {"id":"searing_dawn","name":"炽烈黎明","en":"SearingDawn","tier":"gold","cat":"damage","short":"你的技能会标记敌人，使其在被你的友军的下一个攻击或技能命中时会受到…","desc":"你的技能会标记敌人，使其在被你的友军的下一个攻击或技能命中时会受到额外魔法伤害。","score":80,"pinyin":"cllm searing dawn","roles":["mage","support"],"icon":"assets/ux/cherry/augments/icons/searingdawn_small.png"},
  {"id":"self_destruct","name":"自我毁灭","en":"SelfDestruct","tier":"silver","cat":"damage","short":"每13秒自动施放，在你的身上黏附一个炸弹，在爆炸时，对附近的敌人们…","desc":"每13秒自动施放，在你的身上黏附一个炸弹，在爆炸时，对附近的敌人们造成巨额真实伤害和击飞效果。","score":75,"pinyin":"zwhm self destruct","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/selfdestruct_small.png"},
  {"id":"serve_beyond_death","name":"超越死亡的效劳","en":"ServeBeyondDeath","tier":"silver","cat":"survivability","short":"在你每回合第一次即将阵亡时，转而回满生命值并持续衰减。在你的生命值…","desc":"在你每回合第一次即将阵亡时，转而回满生命值并持续衰减。在你的生命值正在衰减的状态下，参与击杀一名敌方英雄后，会使衰减停止。","score":75,"pinyin":"cyswdxl serve beyond death","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/servebeyonddeath_small.png"},
  {"id":"shadow_runner","name":"暗影疾奔","en":"ShadowRunner","tier":"silver","cat":"utility","short":"在使用一个冲刺、跳跃、闪烁或传送类技能或离开潜行状态之后，获得持续…","desc":"在使用一个冲刺、跳跃、闪烁或传送类技能或离开潜行状态之后，获得持续数秒的高额移动速度。","score":75,"pinyin":"ayjb shadow runner","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/shadowrunner_small.png"},
  {"id":"shrink_ray","name":"缩小射线","en":"ShrinkRay","tier":"gold","cat":"onhit","short":"你的攻击会将目标的伤害与体型削减20%攻击特效。","desc":"你的攻击会将目标的伤害与体型削减20%攻击特效。","score":80,"pinyin":"sxsx shrink ray","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/shrinkray_small.png"},
  {"id":"silver_spoon","name":"银汤匙","en":"SilverSpoon","tier":"silver","cat":"damage","short":"你每有1个白银阶强化符文，就会获得伤害提升。","desc":"你每有1个白银阶强化符文，就会获得伤害提升。","score":75,"pinyin":"yts silver spoon","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/silver_spoon_small.png"},
  {"id":"skilled_sniper","name":"老练狙神","en":"SkilledSniper","tier":"gold","cat":"haste","short":"用一个非终极技能命中一个远处的敌人时，将这个技能的冷却时间巨幅缩短。","desc":"用一个非终极技能命中一个远处的敌人时，将这个技能的冷却时间巨幅缩短。","score":80,"pinyin":"lljs skilled sniper","roles":["mage","assassin"],"icon":"assets/ux/cherry/augments/icons/skilledsniper_small.png"},
  {"id":"slap_around","name":"扇巴掌","en":"SlapAround","tier":"silver","cat":"utility","short":"每当你定身或缚地一个敌人时，获得持续到回合结束的15适应之力。","desc":"每当你定身或缚地一个敌人时，获得持续到回合结束的15适应之力。","score":75,"pinyin":"sbz slap around","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/slaparound_small.png"},
  {"id":"slime_time","name":"史莱姆时间","en":"SlimeTime","tier":"silver","cat":"survivability","short":"每几秒，自动施放来自你身体的一团粘液，对附近的敌人们造成魔法伤害。…","desc":"每几秒，自动施放来自你身体的一团粘液，对附近的敌人们造成魔法伤害。 ；如果你命中了一个英雄，则会分泌出一个液团，走到液团上会治疗你。","score":75,"pinyin":"slmsj slime time","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/slimetime_small.png"},
  {"id":"slow_cooker","name":"慢炖","en":"SlowCooker","tier":"prismatic","cat":"survivability","short":"每一秒，对附近的敌方英雄们施加一层可无限叠加的灼烧，这个效果受益于…","desc":"每一秒，对附近的敌方英雄们施加一层可无限叠加的灼烧，这个效果受益于你的最大生命值。","score":85,"pinyin":"md slow cooker","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/slowcooker_small.png"},
  {"id":"sonic_boom","name":"天音爆","en":"SonicBoom","tier":"silver","cat":"survivability","short":"在为你的友军提供增益效果、治疗效果或护盾效果时，会对其附近的敌人们…","desc":"在为你的友军提供增益效果、治疗效果或护盾效果时，会对其附近的敌人们造成伤害和减速。","score":75,"pinyin":"tyb sonic boom","roles":["support"],"icon":"assets/ux/cherry/augments/icons/sonicboom_small.png"},
  {"id":"soul_siphon","name":"灵魂虹吸","en":"SoulSiphon","tier":"gold","cat":"survivability","short":"暴击造成伤害的20%会等额治疗你自身。获得 25%暴击几率。","desc":"暴击造成伤害的20%会等额治疗你自身。获得 25%暴击几率。","score":80,"pinyin":"lhhx soul siphon","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/soulsiphon_small.png"},
  {"id":"spellwake","name":"法术苏醒","en":"Spellwake","tier":"prismatic","cat":"damage","short":"用技能命中敌人时会从你的位置生成一道通向命中敌人位置的震波，来造成…","desc":"用技能命中敌人时会从你的位置生成一道通向命中敌人位置的震波，来造成魔法伤害。","score":85,"pinyin":"fssx spellwake","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/spellwake_small.png"},
  {"id":"spin_to_win","name":"旋转至胜","en":"SpinToWin","tier":"silver","cat":"haste","short":"你的旋转类技能获得25技能急速并且多造成35%伤害！","desc":"你的旋转类技能获得25技能急速并且多造成35%伤害！","score":75,"pinyin":"xzzs spin to win","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/spintowin_small.png"},
  {"id":"spirit_link","name":"灵魂连接","en":"SpiritLink","tier":"prismatic","cat":"utility","short":"灵魂连接官方强化符文","desc":"灵魂连接官方强化符文","score":85,"pinyin":"lhlj spirit link","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/spiritlink_small.png"},
  {"id":"stackosaurus_rex","name":"叠角龙","en":"StackosaurusRex","tier":"silver","cat":"utility","short":"在你获得一个技能的永久层数时，多获得75%！","desc":"在你获得一个技能的永久层数时，多获得75%！","score":75,"pinyin":"djl stackosaurus rex","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/stackosaurusrex_small.png"},
  {"id":"stats","name":"属性！","en":"Stats","tier":"silver","cat":"utility","short":"获得2个【属性锻造器】！","desc":"获得2个【属性锻造器】！","score":75,"pinyin":"sx stats","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/stats_small.png"},
  {"id":"stats_on_stats","name":"属性叠属性！","en":"StatsOnStats","tier":"gold","cat":"utility","short":"获得4个【属性锻造器】！","desc":"获得4个【属性锻造器】！","score":80,"pinyin":"sxdsx stats on stats","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/statsonstats_small.png"},
  {"id":"stats_on_stats_on_stats","name":"属性叠属性叠属性！","en":"StatsOnStatsOnStats","tier":"prismatic","cat":"utility","short":"获得6个【属性锻造器】！","desc":"获得6个【属性锻造器】！","score":85,"pinyin":"sxdsxdsx stats on stats on stats","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/statsonstatsonstats_small.png"},
  {"id":"summoner_revolution","name":"召唤师革新","en":"SummonerRevolution","tier":"gold","cat":"utility","short":"你的召唤师技能获得2层额外的充能。闪现每回合都会重置。","desc":"你的召唤师技能获得2层额外的充能。闪现每回合都会重置。","score":80,"pinyin":"zhsgx summoner revolution","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/summonerrevolution_small.png"},
  {"id":"summoners_roulette","name":"召唤师峡谷的轮盘","en":"SummonersRoulette","tier":"prismatic","cat":"haste","short":"将你的召唤师技能用随机召唤师技能替换。当你施放了一个召唤师技能后，…","desc":"将你的召唤师技能用随机召唤师技能替换。当你施放了一个召唤师技能后，将其替换为另一个随机召唤师技能并拥有4秒冷却时间。","score":85,"pinyin":"zhsxgdlp summoners roulette","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/summonersroulette_small.png"},
  {"id":"symbiotic_mutation","name":"共生突变","en":"SymbioticMutation","tier":"gold","cat":"haste","short":"每回合，这个会转变为你友军的强化符文之一。 ；仅会突变为你能够刷新…","desc":"每回合，这个会转变为你友军的强化符文之一。 ；仅会突变为你能够刷新到的强化符文。","score":80,"pinyin":"gstb symbiotic mutation","roles":["support"],"icon":"assets/ux/cherry/augments/icons/symbioticmutation_small.png"},
  {"id":"symphonyof_war","name":"战争交响乐","en":"SymphonyofWar","tier":"prismatic","cat":"utility","short":"获得致命节奏和征服者基石符文。","desc":"获得致命节奏和征服者基石符文。","score":85,"pinyin":"zzjxl symphonyof war","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/symphonyofwar_small.png"},
  {"id":"tank_engine","name":"坦克引擎","en":"TankEngine","tier":"gold","cat":"survivability","short":"在参与击杀时，获得体型提升和百分比额外生命值。","desc":"在参与击杀时，获得体型提升和百分比额外生命值。","score":80,"pinyin":"tkyq tank engine","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/tank_engine_small.png"},
  {"id":"tank_it_or_leave_it","name":"会心防守","en":"TankItOrLeaveIt","tier":"silver","cat":"onhit","short":"你可以使用你的暴击几率(最大50%几率)来进行会心防御，使你有一定…","desc":"你可以使用你的暴击几率(最大50%几率)来进行会心防御，使你有一定几率来使所受伤害降低。获得25%暴击几率。","score":75,"pinyin":"hxfs tank it or leave it","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/tankitorleaveit_small.png"},
  {"id":"tap_dancer","name":"踢踏舞","en":"TapDancer","tier":"prismatic","cat":"onhit","short":"你的攻击会为你提供12移动速度 攻击特效。获得等同于你移动速度10…","desc":"你的攻击会为你提供12移动速度 攻击特效。获得等同于你移动速度10%的攻击速度。","score":85,"pinyin":"ttw tap dancer","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/tapdancer_small.png"},
  {"id":"the_brutalizer","name":"残暴之力","en":"TheBrutalizer","tier":"silver","cat":"haste","short":"获得20攻击力、15技能急速和15穿甲。","desc":"获得20攻击力、15技能急速和15穿甲。","score":75,"pinyin":"cbzl the brutalizer","roles":["fighter","assassin"],"icon":"assets/ux/cherry/augments/icons/thebrutalizer_small.png"},
  {"id":"threadthe_needle","name":"穿针引线","en":"ThreadtheNeedle","tier":"gold","cat":"survivability","short":"获得20%护甲穿透和法术穿透。","desc":"获得20%护甲穿透和法术穿透。","score":80,"pinyin":"czyx threadthe needle","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/threadtheneedle_small.png"},
  {"id":"tormentor","name":"折磨之叉","en":"Tormentor","tier":"silver","cat":"damage","short":"定身或缚地敌方英雄时提供一层灼烧，这个效果会持续造成伤害并可无限叠…","desc":"定身或缚地敌方英雄时提供一层灼烧，这个效果会持续造成伤害并可无限叠加。","score":75,"pinyin":"zmzc tormentor","roles":["tank"],"icon":"assets/ux/cherry/augments/icons/tormentor_small.png"},
  {"id":"trailblazer","name":"引路者","en":"Trailblazer","tier":"silver","cat":"damage","short":"冲刺或闪烁会对一名附近的敌方英雄时施加一层灼烧，这个效果会持续造成…","desc":"冲刺或闪烁会对一名附近的敌方英雄时施加一层灼烧，这个效果会持续造成伤害并可无限叠加。","score":75,"pinyin":"ylz trailblazer","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/trailblazer_small.png"},
  {"id":"transmute_chaos","name":"质变：混沌","en":"TransmuteChaos","tier":"prismatic","cat":"utility","short":"获得2个随机强化符文。","desc":"获得2个随机强化符文。","score":85,"pinyin":"zbhd transmute chaos","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/transmutechaos_small.png"},
  {"id":"transmute_gold","name":"质变：黄金阶","en":"TransmuteGold","tier":"silver","cat":"utility","short":"获得1个随机黄金阶强化符文。","desc":"获得1个随机黄金阶强化符文。","score":75,"pinyin":"zbhjj transmute gold","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/transmutegold_small.png"},
  {"id":"transmute_prismatic","name":"质变：棱彩阶","en":"TransmutePrismatic","tier":"gold","cat":"utility","short":"获得1个随机棱彩阶强化符文。","desc":"获得1个随机棱彩阶强化符文。","score":80,"pinyin":"zblcj transmute prismatic","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/transmuteprismatic_small.png"},
  {"id":"trickster_demon","name":"诡术恶魔","en":"TricksterDemon","tier":"gold","cat":"damage","short":"当你离开潜行状态时会引发爆炸，造成高额魔法伤害，你的复制体和陷阱将…","desc":"当你离开潜行状态时会引发爆炸，造成高额魔法伤害，你的复制体和陷阱将在阵亡时造成相同效果。","score":80,"pinyin":"gsem trickster demon","roles":["mage","assassin"],"icon":"assets/ux/cherry/augments/icons/tricksterdemon_small.png"},
  {"id":"trueshot_prodigy","name":"精准奇才","en":"TrueshotProdigy","tier":"prismatic","cat":"damage","short":"在你从远处对一名敌人造成伤害时，对其发射一道精准弹幕。","desc":"在你从远处对一名敌人造成伤害时，对其发射一道精准弹幕。","score":85,"pinyin":"jzqc trueshot prodigy","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/trueshotprodigy_small.png"},
  {"id":"twice_thrice","name":"接二连三","en":"TwiceThrice","tier":"gold","cat":"onhit","short":"每2次攻击，你的攻击特效效果会触发第二次。","desc":"每2次攻击，你的攻击特效效果会触发第二次。","score":80,"pinyin":"jels twice thrice","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/twicethrice_small.png"},
  {"id":"typhoon","name":"台风","en":"Typhoon","tier":"silver","cat":"onhit","short":"你的攻击会对一个额外目标发射一根弩箭，这个弩箭会造成削减过的伤害并…","desc":"你的攻击会对一个额外目标发射一根弩箭，这个弩箭会造成削减过的伤害并施加攻击特效。","score":75,"pinyin":"tf typhoon","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/typhoon_small.png"},
  {"id":"ultimate_revolution","name":"终极刷新","en":"UltimateRevolution","tier":"prismatic","cat":"haste","short":"每回合一次，在你施放终极技能后将其刷新。","desc":"每回合一次，在你施放终极技能后将其刷新。","score":85,"pinyin":"zjsx ultimate revolution","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/ultimaterevolution_small.png"},
  {"id":"ultimate_roulette","name":"终极转盘","en":"UltimateRoulette","tier":"prismatic","cat":"utility","short":"将闪人替换成一个随机英雄的终极技能。在施放这个终极技能后，会将它随…","desc":"将闪人替换成一个随机英雄的终极技能。在施放这个终极技能后，会将它随机替换为另一个终极技能。","score":85,"pinyin":"zjzp ultimate roulette","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/ultimaterevolution_small.png"},
  {"id":"ultimate_unstoppable","name":"终极不可阻挡","en":"UltimateUnstoppable","tier":"silver","cat":"haste","short":"在你使用你的终极技能后，你获得持续2秒的控制免疫。 (8秒冷却时间…","desc":"在你使用你的终极技能后，你获得持续2秒的控制免疫。 (8秒冷却时间)。","score":75,"pinyin":"zjbkzd ultimate unstoppable","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/ultimateunstoppable_small.png"},
  {"id":"undying_guard","name":"不灭守护","en":"UndyingGuard","tier":"gold","cat":"survivability","short":"在通过【不落之志】复活时，亚恒对附近的敌人造成基于目标当前生命值的…","desc":"在通过【不落之志】复活时，亚恒对附近的敌人造成基于目标当前生命值的伤害，并击退所有目标，同时自身不会受到来自生成圆环之外的敌人所造成的伤害并且获得短暂的爆发性移动速度。","score":80,"pinyin":"bmsh undying guard","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/dawnbringersresolve_small.png"},
  {"id":"unshackled","name":"解脱者","en":"Unshackled","tier":"gold","cat":"haste","short":"你现在可以对你的友军施放其人之道，窃取其终极技能。参与击杀时，减少…","desc":"你现在可以对你的友军施放其人之道，窃取其终极技能。参与击杀时，减少20%其人之道对每个英雄的窃取锁定时间和冷却时间。获得60终极技能急速。","score":80,"pinyin":"jtz unshackled","roles":["support","assassin"],"icon":"assets/ux/cherry/augments/icons/unshackled_small.png"},
  {"id":"vanish","name":"遁入暗影","en":"Vanish","tier":"gold","cat":"utility","short":"获得召唤师技能遁入暗影。遁入暗影会使你进入潜行状态。","desc":"获得召唤师技能遁入暗影。遁入暗影会使你进入潜行状态。","score":80,"pinyin":"dray vanish","roles":["assassin"],"icon":"assets/ux/cherry/augments/icons/vanish_small.png"},
  {"id":"vengeance","name":"复仇","en":"Vengeance","tier":"gold","cat":"utility","short":"复仇官方强化符文","desc":"复仇官方强化符文","score":80,"pinyin":"fc vengeance","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/vengeance_small.png"},
  {"id":"vulnerability","name":"易损","en":"Vulnerability","tier":"gold","cat":"onhit","short":"你的装备效果和持续伤害效果可以暴击。获得 25%暴击几率。","desc":"你的装备效果和持续伤害效果可以暴击。获得 25%暴击几率。","score":80,"pinyin":"ys vulnerability","roles":["marksman"],"icon":"assets/ux/cherry/augments/icons/vulnerability_small.png"},
  {"id":"warmup_routine","name":"热身动作","en":"WarmupRoutine","tier":"silver","cat":"damage","short":"获得召唤师技能热身动作。引导你的内在之舞，每秒使你的伤害提升2%，…","desc":"获得召唤师技能热身动作。引导你的内在之舞，每秒使你的伤害提升2%，至多至20%。","score":75,"pinyin":"rsdz warmup routine","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/warmuproutine_small.png"},
  {"id":"well_be_right_back","name":"我们马上就回来","en":"WellBeRightBack","tier":"gold","cat":"survivability","short":"获得召唤师技能时间停止。时间停止：所有附近的英雄都被置入凝滞状态。…","desc":"获得召唤师技能时间停止。时间停止：所有附近的英雄都被置入凝滞状态。你离开凝滞状态的时间加快，并且在此效果期间，基于你的已损失生命值为你提供治疗。","score":80,"pinyin":"wmmsjhl well be right back","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/wellberightback_small.png"},
  {"id":"willing_sacrifice","name":"自愿牺牲","en":"WillingSacrifice","tier":"gold","cat":"survivability","short":"当一名友方英雄跌到30%生命值以下时，将你的一些生命值换成护盾值来…","desc":"当一名友方英雄跌到30%生命值以下时，将你的一些生命值换成护盾值来提供给你的友军。","score":80,"pinyin":"zyxs willing sacrifice","roles":["support"],"icon":"assets/ux/cherry/augments/icons/willingsacrifice_small.png"},
  {"id":"wisdomof_ages","name":"时光之智慧","en":"WisdomofAges","tier":"prismatic","cat":"utility","short":"立刻提升1级，并且每隔1回合额外提升1级。你的等级上限已被移除。如…","desc":"立刻提升1级，并且每隔1回合额外提升1级。你的等级上限已被移除。如果在4回合后选取，获得2额外等级。","score":85,"pinyin":"sgzzh wisdomof ages","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/wisdomofages_small.png"},
  {"id":"witchful_thinking","name":"巫师式思考","en":"WitchfulThinking","tier":"silver","cat":"utility","short":"获得60法术强度。","desc":"获得60法术强度。","score":75,"pinyin":"wsssk witchful thinking","roles":["mage"],"icon":"assets/ux/cherry/augments/icons/witchfulthinking_small.png"},
  {"id":"with_haste","name":"急急小子","en":"WithHaste","tier":"gold","cat":"haste","short":"获得移动速度，相当于你的225%技能急速。","desc":"获得移动速度，相当于你的225%技能急速。","score":80,"pinyin":"jjxz with haste","roles":["mage","marksman","fighter","tank","assassin","support"],"icon":"assets/ux/cherry/augments/icons/withhaste_small.png"},
];

const OFFICIAL_ITEM_ROWS: ItemInfo[] = [
  {"id":"1001","name":"鞋子","shortTag":"鞋子","cost":300,"category":"移速鞋靴","desc":"略微提升移动速度。25移动速度"},
  {"id":"1004","name":"仙女护符","shortTag":"仙女护符","cost":200,"category":"团队增益辅助","desc":"略微提升法力回复。50%基础法力回复"},
  {"id":"1006","name":"治疗宝珠","shortTag":"治疗宝珠","cost":300,"category":"团队增益辅助","desc":"略微提升生命回复。100%基础生命回复"},
  {"id":"1011","name":"巨人腰带","shortTag":"巨人腰带","cost":900,"category":"生命续航防装","desc":"显著提升生命值。350生命值"},
  {"id":"1018","name":"灵巧披风","shortTag":"灵巧披风","cost":600,"category":"暴击射手装备","desc":"提升暴击几率。15%暴击几率"},
  {"id":"1026","name":"爆裂魔杖","shortTag":"爆裂魔杖","cost":850,"category":"法术强度装备","desc":"适度提升法术强度。45法术强度"},
  {"id":"1027","name":"蓝水晶","shortTag":"蓝水晶","cost":300,"category":"过渡合成组件","desc":"提升法力值。300法力"},
  {"id":"1028","name":"红水晶","shortTag":"红水晶","cost":400,"category":"生命续航防装","desc":"提升生命值。150生命值"},
  {"id":"1029","name":"布甲","shortTag":"布甲","cost":300,"category":"护甲防御装备","desc":"略微提升护甲。15护甲"},
  {"id":"1031","name":"锁子甲","shortTag":"锁子甲","cost":800,"category":"护甲防御装备","desc":"显著提升护甲。40护甲"},
  {"id":"1033","name":"抗魔斗篷","shortTag":"抗魔斗篷","cost":400,"category":"魔抗防御装备","desc":"略微提升魔法抗性。20魔法抗性"},
  {"id":"1036","name":"长剑","shortTag":"长剑","cost":350,"category":"物理输出装备","desc":"略微提升攻击力。10攻击力"},
  {"id":"1037","name":"十字镐","shortTag":"十字镐","cost":875,"category":"物理输出装备","desc":"适度提升攻击力。25攻击力"},
  {"id":"1038","name":"暴风之剑","shortTag":"暴风之剑","cost":1300,"category":"物理输出装备","desc":"显著提升攻击力。40攻击力"},
  {"id":"1042","name":"短剑","shortTag":"短剑","cost":250,"category":"过渡合成组件","desc":"略微提升攻击速度。10%攻击速度"},
  {"id":"1043","name":"反曲之弓","shortTag":"反曲之弓","cost":700,"category":"攻速特效装备","desc":"显著提升攻击速度。15%攻击速度；叮刺；攻击附带15额外物理伤害 攻击特效。"},
  {"id":"1052","name":"增幅典籍","shortTag":"增幅典籍","cost":400,"category":"法术强度装备","desc":"略微提升法术强度。20法术强度"},
  {"id":"1053","name":"吸血鬼节杖","shortTag":"吸血节杖","cost":900,"category":"物理输出装备","desc":"普攻回复生命值。15攻击力；7%生命偷取"},
  {"id":"1054","name":"多兰之盾","shortTag":"多兰之盾","cost":450,"category":"生命续航防装","desc":"优秀的防御型起始装备。110生命值；耐久专注；每5秒回复4生命值。在承受来自英雄的伤害后，在8秒里回复生命值。帮助之手；攻击对小兵造成5额外物理伤害。"},
  {"id":"1055","name":"多兰之刃","shortTag":"多兰之刃","cost":450,"category":"重装战士装备","desc":"普攻型英雄的优秀起始装备。10攻击力；80生命值；2.5%全能吸血"},
  {"id":"1056","name":"多兰之戒","shortTag":"多兰之戒","cost":400,"category":"法术强度装备","desc":"施法型英雄的优秀起始装备。18法术强度；90生命值；汲取；每秒回复1法力值，在对一名敌方英雄造成伤害后，提升至每秒2法力值，持续5秒。如果你不能获得法力值，则转而治疗45%此数值的生命值。帮助之手；攻击会对小兵造成5额外物理伤害。"},
  {"id":"1057","name":"负极斗篷","shortTag":"负极斗篷","cost":850,"category":"魔抗防御装备","desc":"适度提升魔法抗性。45魔法抗性"},
  {"id":"1058","name":"无用大棒","shortTag":"无用大棒","cost":1200,"category":"法术强度装备","desc":"极大提升法术强度。65法术强度"},
  {"id":"1086","name":"多兰之弓","shortTag":"多兰之弓","cost":400,"category":"物理输出装备","desc":"7攻击力；15%攻击速度；1.5%全能吸血"},
  {"id":"1120","name":"多兰之盔","shortTag":"多兰之盔","cost":450,"category":"前排抗性防装","desc":"150生命值；8护甲；8魔法抗性；帮助之手；攻击会对小兵造成5额外物理伤害。"},
  {"id":"123430","name":"毁坏仪式","shortTag":"毁坏仪式","cost":3000,"category":"法术强度装备","desc":"55法术强度；10技能急速；25%暴击几率；4%移动速度；怒火与破坏；在施放技能时，获得持续6秒的2.5%暴击几率，最多可叠加至20%。打捞残骸；你的技能有几率(等同于你的暴击几率)给你或你的目标友军提供持续3秒的0护盾值。"},
  {"id":"124011","name":"花晓之剑","shortTag":"花晓之剑","cost":2350,"category":"法术强度装备","desc":"45法术强度；200生命值；12%治疗和护盾强度；15技能急速；欢腾；你每拥有1%治疗和护盾强度，就会获得+1.2%攻击速度。薄荷；攻击特效，为你附近生命值最低的那个友方英雄治疗0生命值，优先治疗更低生命值的友军。"},
  {"id":"126697","name":"狂妄","shortTag":"狂妄","cost":2950,"category":"物理穿甲装备","desc":"55攻击力；18穿甲；10技能急速；盛名；击杀英雄时获得基于英雄击杀数的临时攻击力。"},
  {"id":"2003","name":"生命药水","shortTag":"生命药水","cost":50,"category":"消耗补给","desc":"饮用后持续回复生命值。消耗；在15秒里持续回复共120生命值。"},
  {"id":"2019","name":"钢铁印章","shortTag":"钢铁印章","cost":1100,"category":"物理输出装备","desc":"15攻击力；30护甲"},
  {"id":"2020","name":"残暴之力","shortTag":"残暴之力","cost":1337,"category":"物理穿甲装备","desc":"25攻击力；10技能急速；5穿甲"},
  {"id":"2021","name":"掘道钻头","shortTag":"掘道钻头","cost":1150,"category":"重装战士装备","desc":"15攻击力；250生命值"},
  {"id":"2022","name":"荧尘","shortTag":"荧尘","cost":250,"category":"过渡合成组件","desc":"5技能急速"},
  {"id":"2031","name":"复用型药水","shortTag":"复用药水","cost":150,"category":"消耗补给","desc":"持续回复生命。在商店填满充能。主动 (2层)；在12秒里持续回复共100生命值。在访问商店时重新补满层数。"},
  {"id":"2051","name":"守护者号角","shortTag":"守护号角","cost":950,"category":"大乱斗出门神话件","desc":"坦克型英雄的优秀起始装备。150生命值；复原力：每5秒回复20生命值。不屈不挠：格挡来自英雄的攻击和技能的15伤害(对抗持续伤害技能时的效能为25%)。"},
  {"id":"2065","name":"舒瑞娅的战歌","shortTag":"舒瑞娅战歌","cost":2200,"category":"法术强度装备","desc":"激活以加速附近的友军。50法术强度；15技能急速；4%移动速度；125%基础法力回复；鼓舞演讲；为附近友军们提供持续4秒的30%移动速度。"},
  {"id":"2138","name":"钢铁合剂","shortTag":"钢铁合剂","cost":500,"category":"消耗补给","desc":"临时提升防御属性。留下一条让友军跟随的道路。消耗；获得300生命值，25%韧性，并提升体型，持续3分钟。在合剂生效期间，你会在身后留下一条道路，友方英雄在这条道路上会提升15%移动速度。"},
  {"id":"2139","name":"巫术合剂","shortTag":"巫术合剂","cost":500,"category":"消耗补给","desc":"临时提供法术强度，并对英雄和防御塔造成额外伤害。消耗；获得50法术强度和15%法力回复，持续3分钟。在合剂生效期间，对英雄或防御塔造成伤害时会造成25额外真实伤害 (对英雄的冷却为5秒)。"},
  {"id":"2140","name":"愤怒合剂","shortTag":"愤怒合剂","cost":500,"category":"消耗补给","desc":"临时提升攻击力，并在对英雄造成物理伤害时治愈自身。消耗；获得30攻击力和12%物理吸血(对英雄)，持续3分钟。"},
  {"id":"2141","name":"帽子饮品","shortTag":"帽子饮品","cost":300,"category":"消耗补给","desc":"帮助你出人头地。主动 - 消耗：这个饮品什么也不做。"},
  {"id":"228002","name":"沃格勒特的巫师帽","shortTag":"沃格勒特","cost":6000,"category":"法术强度装备","desc":"300法术强度；50护甲；20技能急速；魔法乐章：；使你的总法术强度提升50%(0)。时间停止；进入凝滞状态2.5秒。"},
  {"id":"2420","name":"探索者的护臂","shortTag":"探索者护臂","cost":1600,"category":"法术强度装备","desc":"主动施放来变得无敌但无法行动。40法术强度；25护甲；时间停止(单次使用)；进入凝滞状态2.5秒。"},
  {"id":"2421","name":"碎裂的护臂","shortTag":"碎裂护臂","cost":1600,"category":"过渡合成组件","desc":"升级为秒表。40法术强度；25护甲；支离破碎的时间；【护臂】目前是破碎状态，但仍然可以用于升级。在打破一个【护臂】后，商店主人就只会卖给你碎裂的护臂了。"},
  {"id":"2501","name":"霸王血铠","shortTag":"血铠","cost":3300,"category":"重装战士装备","desc":"40攻击力；550生命值；专横；获得相当于你2.5%额外生命值的攻击力。报复；获得基于你的百分比已损失生命值的10%攻击力提升。"},
  {"id":"2502","name":"无终恨意","shortTag":"无终恨意","cost":2800,"category":"前排抗性防装","desc":"400生命值；50护甲；15技能急速；苦楚；在与英雄的战斗状态下，每4秒对附近的敌方英雄们造成魔法伤害，并治疗自身相当于250%已造成伤害的生命值。"},
  {"id":"2503","name":"黯炎火炬","shortTag":"黑火炬","cost":2800,"category":"法力续航法强","desc":"80法术强度；600法力；20技能急速；邪焰；伤害型技能造成额外魔法伤害，持续3秒。黯炎；被你的邪焰影响的每个敌方英雄、史诗级野怪和大型野怪都会为你提供4%法术强度。"},
  {"id":"2504","name":"败魔","shortTag":"败魔","cost":2900,"category":"前排抗性防装","desc":"400生命值；80魔法抗性；100%基础生命回复；法师之祸；如果连续15秒没有受到魔法伤害，获得魔法护盾。"},
  {"id":"2508","name":"命定灰烬","shortTag":"命定灰烬","cost":900,"category":"法术强度装备","desc":"30法术强度；激燃；伤害型技能在3秒里持续造成15额外魔法伤害。对野怪造成额外的45魔法伤害。"},
  {"id":"2510","name":"黄昏与黎明","shortTag":"黄昏与黎明","cost":3100,"category":"法术强度装备","desc":"300生命值；60法术强度；20技能急速；20%攻击速度；咒刃 ；施放技能后，你的下一次攻击会造成0额外魔法伤害并治疗你自身0 攻击特效然后将攻击特效施加额外的一次。"},
  {"id":"2512","name":"猎魔人弩箭","shortTag":"猎魔人弩箭","cost":2650,"category":"暴击射手装备","desc":"45%攻击速度；25%暴击几率；4%移动速度；守夜；获得30终极技能急速。开战弹幕 ；在施放你的终极技能后，你的下3次攻击获得50%攻击速度并且必定产生暴击，造成你的80%常规暴击伤害，持续8秒。如果一次攻击本应暴击，则此攻击转而造成15%额外真实伤害。"},
  {"id":"2517","name":"无穷饥渴","shortTag":"无穷饥渴","cost":3100,"category":"物理输出装备","desc":"65攻击力；5%全能吸血；20%韧性；饥馑；获得技能急速，基于你的额外攻击力。盛宴；如果一名在近期曾被你造成过伤害的英雄阵亡，则获得持续适中时长的全能吸血。"},
  {"id":"2522","name":"实现器","shortTag":"实现器","cost":2800,"category":"法力续航法强","desc":"90法术强度；300法力；10技能急速；法力成真 (0秒)；在8秒的持续期间里，你的法力值获得强化。在强化状态下，你的技能花费100%额外法力值，你获得额外的0技能伤害、护盾值、治疗效果，并且你的基础技能的冷却时间转速加快30%。"},
  {"id":"2523","name":"海克斯镜片 C44","shortTag":"海克斯镜","cost":2800,"category":"暴击射手装备","desc":"55攻击力；25%暴击几率；高倍望远镜；攻击造成至多10%额外伤害，基于敌人离你有多远 (在500码时达到最大伤害)。奥术瞄准；当一个你在3秒内造成过伤害的英雄阵亡时，你获得持续8秒的100额外攻击距离。"},
  {"id":"2524","name":"班德尔音管","shortTag":"班德尔音管","cost":2300,"category":"前排抗性防装","desc":"200生命值；15技能急速；20护甲；20魔法抗性；嘹亮旋律；减速或定身一个敌方英雄时会提供一个持续0秒的【嘹亮旋律】。【嘹亮旋律】会为你提供20移动速度。当你拥有【嘹亮旋律】时，附近的友军，包括你自己，获得0攻击速度。"},
  {"id":"2525","name":"原生质护带","shortTag":"原生质护带","cost":2600,"category":"生命续航防装","desc":"600生命值；20技能急速；救主灵刃 (0秒)；在受到将使你的生命值跌到30%以下的伤害时，获得持续5秒的0最大生命值，然后在此期间持续治疗0生命值。在回复生命值状态下，你获得15%体型增长、10%移动速度、以及25%韧性。"},
  {"id":"2526","name":"耳语头环","shortTag":"耳语头环","cost":2250,"category":"生命续航防装","desc":"200生命值；8%治疗和护盾强度；75%基础法力回复；300法力；和谐；获得0%治疗和护盾强度。法力流 (8秒，最大5层)；技能在命中时会提供4最大法力值(对英雄时翻倍)。在360最大法力值时转变为歌之权冠。"},
  {"id":"3003","name":"大天使之杖","shortTag":"大天使","cost":2900,"category":"法力续航法强","desc":"基于最大法力值提升法术强度。70法术强度；600法力；25技能急速；敬畏；获得相当于1%额外法力值的法术强度。法力流 (8秒，最大5层充能)；技能在命中时提供5最大法力值(对英雄时翻倍)。在360最大法力值时转变为炽天使之拥。"},
  {"id":"3004","name":"魔宗","shortTag":"魔切","cost":2900,"category":"物理输出装备","desc":"基于最大法力值提升攻击力。35攻击力；500法力；15技能急速；敬畏；获得0额外攻击力。法力流 (8秒，最大4层)；普攻和技能在命中时会提供3最大法力值(对英雄时翻倍)。在360最大法力值时转变为魔切。"},
  {"id":"3006","name":"狂战士胫甲","shortTag":"攻速鞋","cost":1100,"category":"移速鞋靴","desc":"增强移动速度和攻击速度。30%攻击速度；45移动速度"},
  {"id":"3008","name":"暴食胫甲","shortTag":"暴食胫甲","cost":1100,"category":"移速鞋靴","desc":"基于最大法力值提升攻击力。45移动速度；4%全能吸血；杀戮；参与击杀英雄后获得0.6%全能吸血，可叠加至多10次。"},
  {"id":"3009","name":"轻灵之靴","shortTag":"三速鞋","cost":1000,"category":"移速鞋靴","desc":"增强移动速度并抵抗减速效果。55移动速度；迅捷步；将减速效果的效能降低25%。"},
  {"id":"3020","name":"法师之靴","shortTag":"法穿鞋","cost":1100,"category":"移速鞋靴","desc":"增强移动速度和魔法伤害。12法术穿透；45移动速度"},
  {"id":"3024","name":"冰川圆盾","shortTag":"冰川圆盾","cost":900,"category":"护甲防御装备","desc":"提升护甲和冷却缩减。25护甲；300法力；10技能急速"},
  {"id":"3031","name":"无尽之刃","shortTag":"无尽","cost":3500,"category":"暴击射手装备","desc":"巨幅加强暴击。75攻击力；25%暴击几率；30%暴击伤害"},
  {"id":"3032","name":"育恩塔尔荒野箭","shortTag":"育恩塔尔","cost":3000,"category":"暴击射手装备","desc":"50攻击力；45%攻击速度；0%暴击几率；熟能生巧；攻击时，永久获得暴击几率，至多至25%。疾风骤雨 ；攻击一个敌方英雄时，获得持续6秒的30%攻击速度(30秒冷却时间)。攻击可使这个冷却时间缩短1秒，这个缩减值会在暴击时提升至2秒。"},
  {"id":"3033","name":"凡性的提醒","shortTag":"重伤穿甲","cost":3000,"category":"暴击射手装备","desc":"用于对抗拥有高生命回复和高护甲的敌人。35攻击力；30%护甲穿透；25%暴击几率；重伤；对敌方英雄造成物理伤害时会施加40%重伤效果，持续3秒。"},
  {"id":"3035","name":"最后的轻语","shortTag":"轻语","cost":1450,"category":"物理穿甲装备","desc":"用于对抗拥有高护甲的敌人。20攻击力；18%护甲穿透"},
  {"id":"3036","name":"多米尼克领主的致意","shortTag":"大穿甲","cost":3300,"category":"暴击射手装备","desc":"用于对抗拥有高生命值和高护甲的敌人。35攻击力；35%护甲穿透；25%暴击几率；巨人杀手；基于敌方英雄的额外生命值，对其至多造成15%额外伤害。最大伤害加成在1500额外生命值时达成。"},
  {"id":"3039","name":"阿塔玛的清算","shortTag":"阿塔玛清算","cost":2900,"category":"暴击射手装备","desc":"700生命值；20%暴击几率；10技能急速；大手；获得0-30%暴击几率，受益于你的额外生命值。"},
  {"id":"3044","name":"净蚀","shortTag":"净蚀","cost":1100,"category":"重装战士装备","desc":"攻击和击杀会给予爆发性的加速效果。15攻击力；200生命值；狂怒；攻击会提供持续2秒的移动速度。"},
  {"id":"3046","name":"幻影之舞","shortTag":"绿叉","cost":2650,"category":"暴击射手装备","desc":"攻击敌方英雄时移动得更快，并在低血量时提供一层护盾。65%攻击速度；25%暴击几率；10%移动速度；幽影华尔兹变为幽灵状态。"},
  {"id":"3047","name":"铁板靴","shortTag":"布甲鞋","cost":1200,"category":"移速鞋靴","desc":"增强移动速度并减少即将到来的普攻伤害。25护甲；45移动速度；镀板；使即将到来的攻击伤害降低10%。"},
  {"id":"3050","name":"基克的聚合","shortTag":"基克聚合","cost":2200,"category":"前排抗性防装","desc":"在你施放终极技能时，为你和你的队友提供加成。300生命值；25护甲；25魔法抗性；10技能急速；霜火风暴；施放你的终极技能时会召唤一个风暴环绕于你5秒。这个风暴对敌方英雄们造成每秒30魔法伤害和30%减速。"},
  {"id":"3051","name":"缚炉之斧","shortTag":"缚炉之斧","cost":1200,"category":"物理输出装备","desc":"20攻击力；20%攻击速度"},
  {"id":"3053","name":"斯特拉克的挑战护手","shortTag":"血手","cost":3200,"category":"重装战士装备","desc":"提供抵抗大额爆发伤害的护盾。400生命值；20%韧性；抓人双爪；获得额外攻击力。救主灵刃；在受到将使你的生命值跌到30%以下的伤害时，提供持续4.5秒的不断衰减的护盾值。"},
  {"id":"3057","name":"耀光","shortTag":"耀光","cost":900,"category":"过渡合成组件","desc":"在施法后，为下次普攻提供加成效果。10技能急速；咒刃；施放技能后，你的下一次普通攻击会造成额外物理伤害攻击特效。"},
  {"id":"3065","name":"振奋盔甲","shortTag":"绿甲","cost":2700,"category":"前排抗性防装","desc":"提升生命值和治疗效果。400生命值；50魔法抗性；10技能急速；100%基础生命回复；无拘活力；你身上的治疗和护盾效果提升25%。"},
  {"id":"3066","name":"带翼的月板甲","shortTag":"带翼月板甲","cost":800,"category":"生命续航防装","desc":"200生命值；4%移动速度"},
  {"id":"3067","name":"燃烧宝石","shortTag":"燃烧宝石","cost":800,"category":"生命续航防装","desc":"提升生命值和冷却缩减。200生命值；10技能急速"},
  {"id":"3068","name":"日炎圣盾","shortTag":"日炎","cost":2800,"category":"前排抗性防装","desc":"高护甲。持续对附近敌人造成伤害。定身敌人时可释放一道伤害性的火焰波。350生命值；50护甲；10技能急速；献祭；承受或造成伤害后，每秒对附近敌人造成魔法伤害，持续3秒。"},
  {"id":"3070","name":"女神之泪","shortTag":"女神之泪","cost":400,"category":"团队增益辅助","desc":"在花费法力时提升最大法力值。240法力；法力流 (8秒，最大4层)；技能在命中时会提供3最大法力值(对英雄时翻倍)，至多至360。帮助之手；攻击会对小兵造成额外的5物理伤害。"},
  {"id":"3071","name":"黑色切割者","shortTag":"黑切","cost":3000,"category":"物理穿甲装备","desc":"对敌人造成物理伤害时会减少目标的护甲。45攻击力；400生命值；20技能急速；切割；对英雄造成物理伤害时会将该目标的护甲降低6%，持续6秒(可叠加5次)。热烈；造成物理伤害时会提供持续2秒的0移动速度。"},
  {"id":"3072","name":"饮血剑","shortTag":"饮血","cost":3400,"category":"物理输出装备","desc":"提供攻击力，生命偷取且生命偷取可过量治疗。80攻击力；15%生命偷取；灵液护盾；将来自你的生命偷取的溢出治疗效果转化为护盾值。"},
  {"id":"3073","name":"海克斯注力刚壁","shortTag":"海克斯注","cost":3000,"category":"重装战士装备","desc":"在花费法力时提升最大法力值。40攻击力；20%攻击速度；450生命值；海克斯充能；获得30终极技能急速。过载 ；在施放你的终极技能后，获得持续8秒的0%攻击速度和0%移动速度。"},
  {"id":"3074","name":"贪欲九头蛇","shortTag":"贪欲","cost":3300,"category":"物理输出装备","desc":"近战攻击会命中身边的敌人，造成伤害并回复生命值。65攻击力；15技能急速；12%生命偷取；顺劈；攻击会对附近的敌人们造成物理伤害。血斩；对你周围的敌人们造成物理伤害。你的生命偷取会作用于此伤害。"},
  {"id":"3075","name":"荆棘之甲","shortTag":"反甲","cost":2450,"category":"前排抗性防装","desc":"150生命值；75护甲；荆棘；在被一次攻击命中后，对攻击者造成魔法伤害，并且如果目标是英雄，还会施加持续3秒的40%重伤效果。"},
  {"id":"3076","name":"棘刺背心","shortTag":"棘刺背心","cost":800,"category":"护甲防御装备","desc":"30护甲；荆棘；在被一次攻击命中后，对攻击者造成0魔法伤害并且如果目标是英雄，还会对其施加持续3秒的40%重伤效果。"},
  {"id":"3077","name":"提亚马特","shortTag":"提亚马特","cost":1200,"category":"物理输出装备","desc":"近战攻击会命中身边的敌人。25攻击力；顺劈；攻击会对附近的敌人们造成物理伤害。新月；对你周围的敌人们造成物理伤害。"},
  {"id":"3078","name":"三相之力","shortTag":"三相","cost":3333,"category":"攻速特效装备","desc":"成吨的伤害。36攻击力；30%攻击速度；333生命值；15技能急速；咒刃；施放技能后，你的下一次普通攻击会造成额外物理伤害攻击特效。 ；加快；攻击一个单位时会提供持续2秒的20移动速度。"},
  {"id":"3082","name":"守望者铠甲","shortTag":"守望者铠甲","cost":1000,"category":"护甲防御装备","desc":"40护甲；坚如磐石；使所受的来自攻击的伤害降低。"},
  {"id":"3083","name":"狂徒铠甲","shortTag":"狂徒","cost":3100,"category":"生命续航防装","desc":"提供巨量生命值和生命回复。1000生命值；100%基础生命回复；狂徒之心 ；如果你拥有2000额外生命值，并且在8秒内没有受到伤害，则每秒回复0生命值。狂徒之活力；获得额外生命值，相当于你12%的装备生命值(0)。"},
  {"id":"3084","name":"心之钢","shortTag":"心之钢","cost":3000,"category":"生命续航防装","desc":"击杀或助攻时回复生命值。900生命值；100%基础生命回复；庞然吞食 每个目标(0秒)；如果一个敌方英雄在附近度过了若干秒，那么你的下一次对其打出的攻击会造成70外加你的6%最大生命值的额外物理伤害，并为你提供相当于10%该伤害的最大生命值。歌利亚巨人；每有1000最大生命值，…"},
  {"id":"3085","name":"卢安娜的飓风","shortTag":"飓风","cost":2650,"category":"暴击射手装备","desc":"远程攻击会对目标身边的2个敌人发射弩箭。40%攻击速度；25%暴击几率；5%移动速度；风怒；攻击对目标附近的2个额外敌人发射弩箭。每根弩箭造成物理伤害并施加攻击特效。"},
  {"id":"3086","name":"狂热","shortTag":"狂热","cost":1200,"category":"暴击射手装备","desc":"略微提升暴击几率，移动速度和攻击速度。15%攻击速度；15%暴击几率；4%移动速度"},
  {"id":"3087","name":"斯塔缇克电刃","shortTag":"电刀","cost":3000,"category":"法术强度装备","desc":"移动时积攒充能来让普攻附带一次闪电。45攻击力；45法术强度；30%攻击速度；4%移动速度；电火花；你的盈能攻击会发射连锁闪电，造成附带攻击特效，并且对附近的目标们造成魔法伤害。电疗 ；普通攻击提供额外盈能层数。"},
  {"id":"3089","name":"灭世者的死亡之帽","shortTag":"大帽","cost":3500,"category":"法术强度装备","desc":"巨幅提升法术强度。130法术强度；魔法乐章；使你的总法术强度提升30%。"},
  {"id":"3091","name":"智慧末刃","shortTag":"智慧末刃","cost":2800,"category":"攻速特效装备","desc":"普攻造成魔法伤害并抓回你的生命值。50%攻击速度；45魔法抗性；20%韧性；喧争；普攻造成额外魔法伤害 攻击特效。"},
  {"id":"3094","name":"疾射火炮","shortTag":"火炮","cost":2650,"category":"暴击射手装备","desc":"移动时积攒充能来释放一次攻城炮击。35%攻击速度；25%暴击几率；4%移动速度；神射手；你的盈能攻击造成40额外魔法伤害并获得35%额外攻击距离。"},
  {"id":"3095","name":"岚切","shortTag":"岚切","cost":3200,"category":"暴击射手装备","desc":"大幅强化其它盈能效果。50攻击力；25%攻击速度；25%暴击几率；盈能；移动和攻击会生成一次盈能攻击。弩箭；你的盈能攻击附带0额外魔法伤害并提供持续1.5秒的45%移动速度。"},
  {"id":"3100","name":"巫妖之祸","shortTag":"巫妖","cost":2900,"category":"法术强度装备","desc":"在施法后，为下次普攻提供加成效果。100法术强度；6%移动速度；10技能急速；咒刃；施放技能后，你的下一次攻击会造成额外魔法伤害攻击特效。"},
  {"id":"3102","name":"女妖面纱","shortTag":"女妖面纱","cost":3000,"category":"法术强度装备","desc":"周期性阻挡敌方技能。105法术强度；40魔法抗性；废除；提供一层法术护盾来格挡下一个敌方技能。"},
  {"id":"3107","name":"救赎","shortTag":"救赎","cost":2300,"category":"法术强度装备","desc":"主动使用以在一个区域内治愈友军和伤害敌军。30法术强度；15技能急速；100%基础法力回复；10%治疗和护盾强度；干涉 ；在2.5秒后，为友方单位们回复150 - 350生命值，并对敌方英雄们造成10%最大生命值的真实伤害。"},
  {"id":"3108","name":"恶魔法典","shortTag":"恶魔法典","cost":850,"category":"法术强度装备","desc":"提升法术强度和冷却缩减。25法术强度；10技能急速"},
  {"id":"3109","name":"骑士之誓","shortTag":"骑士之誓","cost":2300,"category":"前排抗性防装","desc":"与一名友方英雄搭档来保护彼此。200生命值；40护甲；10技能急速；100%基础生命回复；牺牲；当你的誓约者在附近时，将其所受的14%伤害转移到你身上，并为你提供相当于其对英雄的12%已造成伤害值的治疗效果。立誓(0秒)；指定一名友方英雄作为你的誓约者。"},
  {"id":"3110","name":"冰霜之心","shortTag":"冰心","cost":2500,"category":"护甲防御装备","desc":"巨幅提升护甲并减慢敌人的普攻。75护甲；400法力；20技能急速；凛冬之抚；使附近敌方英雄的攻击速度降低20%。"},
  {"id":"3111","name":"水银之靴","shortTag":"水银鞋","cost":1250,"category":"移速鞋靴","desc":"提升移动速度并降低限制效果的时长。20魔法抗性；45移动速度；30%韧性"},
  {"id":"3112","name":"守护者法球","shortTag":"守护法球","cost":950,"category":"大乱斗出门神话件","desc":"法师型英雄的优秀起始装备。50法术强度；150生命值；复原力：每5秒回复10法力值。如果你不能获得法力值，则转而回复15生命值。"},
  {"id":"3113","name":"以太精魂","shortTag":"以太精魂","cost":900,"category":"法术强度装备","desc":"提升法术强度和移动速度。30法术强度；4%移动速度"},
  {"id":"3114","name":"禁忌雕像","shortTag":"禁忌雕像","cost":600,"category":"团队增益辅助","desc":"提升治疗和护盾强度、法力回复和冷却缩减。50%基础法力回复；8%治疗和护盾强度"},
  {"id":"3115","name":"纳什之牙","shortTag":"纳什","cost":2900,"category":"法术强度装备","desc":"提升攻击力，法术强度和冷却缩减。80法术强度；50%攻击速度；15技能急速；艾卡西亚之咬；普攻造成额外魔法伤害 攻击特效。"},
  {"id":"3116","name":"瑞莱的冰晶节杖","shortTag":"冰杖","cost":2600,"category":"法术强度装备","desc":"技能使敌人减速。65法术强度；400生命值；凝霜；伤害型技能会使敌人减速30%，持续1秒。"},
  {"id":"3118","name":"残疫","shortTag":"残疫","cost":2700,"category":"法力续航法强","desc":"与一名友方英雄搭档来保护彼此。90法术强度；600法力；15技能急速；蔑视；获得20终极技能急速。憎恨之雾；在用你的终极技能对一个英雄造成伤害时，灼烧其脚下的地面3秒，每秒造成魔法伤害并削减其魔法抗性。"},
  {"id":"3119","name":"凛冬之临","shortTag":"末日寒冬","cost":2400,"category":"生命续航防装","desc":"550生命值；500法力；15技能急速；敬畏；获得0生命值。法力流 (8秒，最大4层)；普攻和技能在命中时会提供3最大法力值(对英雄时翻倍)。在360最大法力值时转变为末日寒冬。"},
  {"id":"3123","name":"死刑宣告","shortTag":"死刑宣告","cost":800,"category":"物理输出装备","desc":"用于对抗拥有高生命回复的敌人。15攻击力；重伤；对敌方英雄造成物理伤害时会施加持续3秒的40%重伤效果。"},
  {"id":"3124","name":"鬼索的狂暴之刃","shortTag":"羊刀","cost":3000,"category":"法术强度装备","desc":"30攻击力；30法术强度；25%攻击速度；怨怒；攻击造成30额外魔法伤害攻击特效。沸腾打击；攻击会提供8%攻击速度，持续4秒(可叠加4次)。在满层状态下，每第三次攻击会附带2次攻击特效。"},
  {"id":"3133","name":"考尔菲德的战锤","shortTag":"考尔菲德","cost":1050,"category":"物理输出装备","desc":"攻击力和冷却缩减。20攻击力；10技能急速"},
  {"id":"3134","name":"锯齿短匕","shortTag":"锯齿短匕","cost":1000,"category":"物理穿甲装备","desc":"提升攻击力和穿甲。20攻击力；10穿甲"},
  {"id":"3135","name":"虚空之杖","shortTag":"法穿棒","cost":3000,"category":"法术强度装备","desc":"提升魔法伤害。95法术强度；40%法术穿透"},
  {"id":"3137","name":"蜕生","shortTag":"蜕生","cost":3000,"category":"法术强度装备","desc":"主动施放来移除所有减益并提供巨幅移速。75法术强度；30%法术穿透；20技能急速；死中焕生；每当一个敌方英雄在被你造成伤害后的3秒内阵亡时，在其所在位置生成一个新星，来为友军们治疗生命值。"},
  {"id":"3139","name":"水银弯刀","shortTag":"水银弯刀","cost":3200,"category":"物理输出装备","desc":"主动施放来移除所有控制类减益效果并提供巨幅移速。50攻击力；35魔法抗性；10%生命偷取；主动 ；水银；移除所有控制类减益效果(浮空除外)，并提供移动速度。"},
  {"id":"3140","name":"水银饰带","shortTag":"水银饰带","cost":1300,"category":"魔抗防御装备","desc":"主动施放来移除所有控制类减益效果。30魔法抗性；水银；移除所有控制类减益效果(滞空除外)。"},
  {"id":"3142","name":"幽梦之灵","shortTag":"幽梦","cost":2800,"category":"物理穿甲装备","desc":"主动施放来显著提升移动速度。55攻击力；18穿甲；4%移动速度；鬼影萦绕；非战斗状态期间获得0移动速度。鬼魂步伐；提供移动速度和幽灵状态，持续0秒。"},
  {"id":"3143","name":"兰顿之兆","shortTag":"兰顿","cost":2700,"category":"前排抗性防装","desc":"显著提升防御属性，主动施放来减速身边的敌人。350生命值；75护甲；复原力；所受的来自暴击的伤害降低30%。谦卑；对附近敌人造成持续2秒的70%减速。"},
  {"id":"3144","name":"斥候弹弓","shortTag":"斥候弹弓","cost":600,"category":"过渡合成组件","desc":"主动施放来对目标英雄造成魔法伤害和减速。20%攻击速度；靶心；对一名敌方英雄造成伤害时会造成额外魔法伤害。攻击可使这个冷却时间缩减1秒。"},
  {"id":"3145","name":"海克斯科技发电机","shortTag":"海克斯科","cost":1100,"category":"法术强度装备","desc":"提升法术强度。普攻会周期性附带额外魔法伤害。45法术强度；转速加快；对一名敌方英雄造成伤害时会造成额外魔法伤害。"},
  {"id":"3146","name":"海克斯科技枪刃","shortTag":"海克斯科","cost":3000,"category":"法术强度装备","desc":"提升攻击力和法术强度，主动施放来减速目标。80法术强度；40攻击力；10%全能吸血；主动 (0秒)；闪电弹；震击目标敌方英雄，造成0魔法伤害和持续1.5秒的25%减速。"},
  {"id":"3147","name":"幽魂面具","shortTag":"幽魂面具","cost":1300,"category":"法术强度装备","desc":"偷袭敌人时造成额外物理伤害。30法术强度；200生命值；癫狂；在与敌方英雄作战时，每过1秒，就会造成2%额外伤害，至多至6%。"},
  {"id":"3152","name":"海克斯科技火箭腰带","shortTag":"推推棒","cost":2650,"category":"法术强度装备","desc":"主动施放来向前冲刺并释放一阵炫目的轰炸。60法术强度；350生命值；10技能急速；超音速；朝着目标方向冲刺，释放多颗魔法弹，魔法弹造成魔法伤害。"},
  {"id":"3153","name":"破败王者之刃","shortTag":"破败","cost":3200,"category":"攻速特效装备","desc":"造成基于目标生命值的伤害，并能偷取移动速度。40攻击力；25%攻击速度；10%生命偷取；雾之锋；攻击造成一部分敌人当前生命值的额外物理伤害 攻击特效。抓挠之影；攻击一位英雄3次会对其造成持续1秒的30%减速。"},
  {"id":"3155","name":"海克斯饮魔刀","shortTag":"海克斯饮","cost":1300,"category":"物理输出装备","desc":"提升攻击力和魔法抗性。25攻击力；25魔法抗性；救主灵刃；在受到将使你的生命值跌到30%以下的魔法伤害时，提供持续2.5秒的魔法伤害护盾。"},
  {"id":"3156","name":"玛莫提乌斯之噬","shortTag":"饮魔刀","cost":3100,"category":"物理输出装备","desc":"生命值很低时提供攻击力。60攻击力；15技能急速；40魔法抗性；救主灵刃；在受到将使你的生命值跌到30%以下的魔法伤害时，提供持续3秒的魔法伤害护盾和持续到战斗状态结束的10%全能吸血。"},
  {"id":"3157","name":"中娅沙漏","shortTag":"金身","cost":3250,"category":"法术强度装备","desc":"主动施放来变得无敌但无法行动。105法术强度；50护甲；时间停止；进入凝滞状态2.5秒。"},
  {"id":"3158","name":"明朗之靴","shortTag":"cd鞋","cost":900,"category":"移速鞋靴","desc":"提升移动速度和冷却缩减。10技能急速；45移动速度；艾欧尼亚的洞悉；获得10召唤师技能急速。"},
  {"id":"3161","name":"朔极之矛","shortTag":"朔极","cost":3100,"category":"重装战士装备","desc":"使来自英雄的伤害减少一个固定的数额。在多个敌方英雄附近时进行攻击，可使这个数额短暂提升。45攻击力；450生命值；龙之力量；获得25基础技能急速。专注意志；使用技能造成伤害会使你的英雄技能和被动伤害提升3%，持续6秒。（叠加4次）。"},
  {"id":"3165","name":"莫雷洛秘典","shortTag":"鬼书","cost":2850,"category":"法术强度装备","desc":"提升魔法伤害。75法术强度；350生命值；15技能急速；重伤；对敌方英雄造成魔法伤害时会施加持续3秒的40%重伤效果。"},
  {"id":"3177","name":"守护者之刃","shortTag":"守护之刃","cost":950,"category":"大乱斗出门神话件","desc":"普攻型英雄的优秀起始装备。30攻击力；150生命值；15技能急速"},
  {"id":"3179","name":"黯影阔剑","shortTag":"黯影阔剑","cost":2800,"category":"物理穿甲装备","desc":"周期性地提供陷阱和守卫侦测能力。60攻击力；18穿甲；15技能急速；夜行者；未被敌人看见达一小段时间后，你对英雄的下一次攻击造成额外真实伤害。封锁 ；在你处在敌方侦察守卫和陷阱附近时，将其短暂显形。在显形守卫状态下，你的攻击对其造成额外伤害。"},
  {"id":"3181","name":"破舰者","shortTag":"破舰者","cost":3000,"category":"重装战士装备","desc":"40攻击力；500生命值；4%移动速度；船长；对英雄和史诗级野怪的每第五次攻击造成额外物理伤害，对建筑物造成更多伤害。登舰小组；附近的友军攻城兵和超级士兵获得护甲和魔法抗性。"},
  {"id":"3184","name":"守护者战锤","shortTag":"守护战锤","cost":950,"category":"大乱斗出门神话件","desc":"普攻型英雄的优秀起始装备。25攻击力；150生命值；5%生命偷取"},
  {"id":"3190","name":"钢铁烈阳之匣","shortTag":"钢铁烈阳","cost":2200,"category":"前排抗性防装","desc":"主动施放来为附近友军提供吸收伤害的护盾。200生命值；30护甲；30魔法抗性；10技能急速；虔诚；为附近友军提供290 - 360护盾值，在2.5秒里持续衰减。"},
  {"id":"3211","name":"幽魂斗篷","shortTag":"幽魂斗篷","cost":1250,"category":"前排抗性防装","desc":"增强防御属性并在受到伤害时提供回复。200生命值；35魔法抗性；100%基础生命回复"},
  {"id":"3222","name":"米凯尔的祝福","shortTag":"米凯尔祝福","cost":2300,"category":"生命续航防装","desc":"主动施放来移除一名友军身上的限制效果。250生命值；100%基础法力回复；12%治疗和护盾强度；15技能急速；纯化 ；移除一名友方英雄身上的所有控制类减益效果(滞空和压制除外)并为其回复100 - 250生命值。"},
  {"id":"3302","name":"界弓","shortTag":"界弓","cost":3000,"category":"攻速特效装备","desc":"周期性击杀敌方小兵来为一名附近友军提供治疗和金币。30攻击力；35%攻击速度；晦影；攻击造成0额外魔法伤害 攻击特效。交相；对抗英雄时，在光明特效和黑暗特效之间轮换：附带光明特效的攻击提供持续5秒的护甲和魔抗。附带黑暗特效的攻击提供持续5秒的10%护甲穿透和法术穿透。"},
  {"id":"3330","name":"草间人","shortTag":"草间人","cost":0,"category":"过渡合成组件","desc":"周期性地放置一个侦察守卫。不能售出；主动 - 饰品：放置一个持续0秒的草间人，并且现身于敌人视野时会对敌人做出和费德提克一样的动作。每0秒储存1层充能，至多可储存2层充能。敌方英雄在接近草间人时会将其激活，使该草间人假装进行一个随机的动作，然后该草间人会四分五裂。"},
  {"id":"3363","name":"远见改造","shortTag":"远见改造","cost":0,"category":"过渡合成组件","desc":"提升施放距离并揭示目标区域。主动 (198 - 99秒)；显形一个远方区域2秒并留下一个守卫，这个守卫会在侦测到一个敌方英雄后到期。"},
  {"id":"3504","name":"炽热香炉","shortTag":"香炉","cost":2200,"category":"法术强度装备","desc":"施加于其他单位的护盾和治疗效果还会为你和目标提供攻击速度并使他们的攻击在命中时造成额外魔法伤害。45法术强度；10%治疗和护盾强度；125%基础法力回复；4%移动速度；圣洁化；对一名友方英雄施加治疗或护盾时，会使你们两个都获得持续6秒的强化，提供25%攻击速度和20魔法伤害 攻…"},
  {"id":"3508","name":"夺萃之镰","shortTag":"夺萃","cost":3050,"category":"暴击射手装备","desc":"50攻击力；20技能急速；25%暴击几率；咒刃 ；施放技能后，你的下一次普通攻击会造成额外物理伤害并提供法力值 攻击特效。"},
  {"id":"3599","name":"卡莉丝塔的黑色长矛","shortTag":"卡莉丝塔","cost":0,"category":"消耗补给","desc":"卡莉丝塔用来与誓约者进行连接的长矛。主动 - 消耗：选择一位友军进行绑定，让该友军在该局的剩余时间里成为誓约者。誓约者在你附近时，你和誓约者彼此都会得到强化。"},
  {"id":"3600","name":"卡莉丝塔的黑色长矛","shortTag":"卡莉丝塔","cost":0,"category":"消耗补给","desc":"卡莉丝塔用来与誓约者进行连接的长矛。主动 - 消耗：选择一位友军进行绑定，让该友军在该局的剩余时间里成为誓约者。誓约者在你附近时，你和誓约者彼此都会得到强化。需要使用卡莉丝塔的终极技能。"},
  {"id":"3742","name":"亡者的板甲","shortTag":"亡者板甲","cost":2900,"category":"前排抗性防装","desc":"在你四处移动时积攒气势，然后猛击敌人。350生命值；55护甲；4%移动速度；沉船者；在移动时，积攒至多20额外移动速度。你的下一次攻击会释放掉已积攒的移动速度来造成额外物理伤害。永不沉没；使所受的减速效果的效能降低15%。"},
  {"id":"3748","name":"巨型九头蛇","shortTag":"巨九","cost":3300,"category":"重装战士装备","desc":"造成基于携带者最大生命值的群体伤害。40攻击力；600生命值；顺劈；攻击附带物理伤害并对目标身后的敌人们造成物理伤害。刚斩；强化你的下一次顺劈，使其造成额外物理伤害 攻击特效并对目标身后的敌人们造成额外物理伤害。"},
  {"id":"3801","name":"晶体护腕","shortTag":"晶体护腕","cost":800,"category":"生命续航防装","desc":"提供生命值和生命回复。200生命值；100%基础生命回复"},
  {"id":"3802","name":"遗失的章节","shortTag":"遗失章节","cost":1200,"category":"法力续航法强","desc":"升级时回复法力值。40法术强度；300法力；10技能急速；启蒙；升级时会在3秒里持续回复共20%最大法力值。"},
  {"id":"3803","name":"万世催化石","shortTag":"催化石","cost":1300,"category":"生命续航防装","desc":"300生命值；375法力；永恒；将来自英雄的10%所受伤害回复为法力值。施放一个技能时，治疗自身相当于25%法力消耗的生命值。"},
  {"id":"3814","name":"夜之锋刃","shortTag":"夜之锋刃","cost":3000,"category":"物理穿甲装备","desc":"周期性地阻挡敌方技能。50攻击力；15穿甲；250生命值；废除；提供一层法术护盾来格挡下一个敌方技能。"},
  {"id":"3916","name":"湮灭宝珠","shortTag":"湮灭宝珠","cost":800,"category":"法术强度装备","desc":"提升魔法伤害。25法术强度；重伤；对敌方英雄造成魔法伤害时会施加持续3秒的40%重伤效果。"},
  {"id":"4003","name":"救生索","shortTag":"救生索","cost":1600,"category":"物理穿甲装备","desc":"标记地面，然后在一段时间后让你返回该位置。25攻击力；5穿甲；4%移动速度；主动 - 灵魂之锚 (0秒)；标记你的当前位置。在4秒后，回到被标记的位置。 你可以在灵魂之锚期间的任一时间点进行重新施放以提前回到你标记的位置。"},
  {"id":"4004","name":"幽魂弯刀","shortTag":"幽魂弯刀","cost":2800,"category":"物理穿甲装备","desc":"标记地面，然后在一段时间后让你返回该位置。50攻击力；15穿甲；4%移动速度；主动 - 灵魂之锚 (0秒)；标记你的当前位置。在4秒后，回到被标记的位置。 你可以在灵魂之锚期间的任一时间点进行重新施放以提前回到你标记的位置。"},
  {"id":"4005","name":"帝国指令","shortTag":"帝国指令","cost":2400,"category":"法术强度装备","desc":"将伤害延后。60法术强度；15技能急速；150%基础法力回复；控制；你的带有定身效果的那些技能获得20技能急速。命令；在定身一个敌方英雄时，为其打上标记，施加持续4秒的7%易损。"},
  {"id":"4401","name":"自然之力","shortTag":"自然之力","cost":2800,"category":"前排抗性防装","desc":"移动速度，魔法抗性，以及最大生命回复。400生命值；55魔法抗性；4%移动速度；坚定；受到8次来自英雄的魔法伤害后，获得70魔法抗性和6%额外移动速度。"},
  {"id":"4628","name":"视界专注","shortTag":"视界","cost":2700,"category":"法术强度装备","desc":"定身一名英雄时会引发闪电袭击该英雄。75法术强度；25技能急速；高能射击；在对600码或更远的英雄造成技能伤害时，将其显形6秒。专注；在高能射击触发时，显形目标1400码内的所有其它敌方英雄3秒。"},
  {"id":"4629","name":"星界驱驰","shortTag":"星界","cost":3000,"category":"法术强度装备","desc":"巨幅冷却缩减。70法术强度；350生命值；25技能急速；4%移动速度；咒舞；对英雄造成魔法伤害或真实伤害时会提供移动速度，持续4秒。"},
  {"id":"4630","name":"枯萎珠宝","shortTag":"枯萎珠宝","cost":1100,"category":"法术强度装备","desc":"25法术强度；13%法术穿透"},
  {"id":"4632","name":"翠绿屏障","shortTag":"翠绿屏障","cost":1600,"category":"法术强度装备","desc":"40法术强度；25魔法抗性；废除；提供一层法术护盾来格挡下一个敌方技能。"},
  {"id":"4633","name":"裂隙制造者","shortTag":"峡谷制造","cost":3100,"category":"法术强度装备","desc":"70法术强度；350生命值；15技能急速；虚空腐蚀；在与敌方英雄作战时，每过1秒，就会造成2%额外伤害，至多至8%。在最大强度时，获得全能吸血。虚空灌注；获得相当于你2%额外生命值的法术强度。"},
  {"id":"4642","name":"班德尔玻璃镜","shortTag":"班德尔玻","cost":900,"category":"法术强度装备","desc":"20法术强度；100%基础法力回复；10技能急速"},
  {"id":"4645","name":"影焰","shortTag":"影焰","cost":3200,"category":"法术强度装备","desc":"110法术强度；15法术穿透；余烬绽放；魔法伤害和真实伤害会暴击低于40%生命值的敌人，造成20%提升伤害。"},
  {"id":"4646","name":"风暴狂涌","shortTag":"风暴狂涌","cost":2800,"category":"法术强度装备","desc":"90法术强度；15法术穿透；6%移动速度；风暴掠袭 ；在2.5秒内对一个英雄造成相当于其25%最大生命值的伤害时，对其施加风啸。风啸；在2秒后，造成魔法伤害。如果目标在风啸触发前阵亡，那么它会对附近的敌人们造成伤害。"},
  {"id":"6032","name":"属性加成","shortTag":"属性加成","cost":750,"category":"消耗补给","desc":"主动 - 消耗： 自动开启一次半随机的选择，用来获得一个永久属性加成。以及一顶帽子！"},
  {"id":"6333","name":"死亡之舞","shortTag":"死舞","cost":3300,"category":"物理输出装备","desc":"60攻击力；50护甲；15技能急速；无视痛苦；所受的一部分伤害会以流血形式在3秒里持续扣除。蔑视；如果一名在过去3秒内曾被你造成过伤害的英雄阵亡，会净化无视痛苦的剩余伤害，并在2秒里持续为你回复生命值。"},
  {"id":"6609","name":"炼金朋克链锯剑","shortTag":"炼金朋克","cost":3000,"category":"重装战士装备","desc":"45攻击力；450生命值；15技能急速；劈削；对敌方英雄造成物理伤害时会施加40%重伤效果，持续3秒。"},
  {"id":"6610","name":"焚天","shortTag":"焚天","cost":3100,"category":"重装战士装备","desc":"40攻击力；400生命值；10技能急速；光盾打击；你对一个英雄打出的第一次攻击会暴击并回复生命值。"},
  {"id":"6616","name":"流水法杖","shortTag":"流水法杖","cost":2250,"category":"法术强度装备","desc":"你的治疗和护盾会缩短控制效果并提供移动速度。35法术强度；10%治疗和护盾强度；125%基础法力回复；10技能急速；湍流；当你为一名友军提供治疗或护盾效果时，你和你的目标都会获得持续6秒的40法术强度和15技能急速。"},
  {"id":"6617","name":"月石再生器","shortTag":"月石","cost":2200,"category":"法术强度装备","desc":"你的治疗和护盾的冷却时间更快并且对低生命值英雄造成更多效果。25法术强度；200生命值；20技能急速；125%基础法力回复；星光恩典；对一名友军的治疗或护盾会连锁至另一名友方英雄(你自己除外)，提供相当于 30%原治疗值的治疗效果或 35%原护盾值的护盾效果。"},
  {"id":"6620","name":"海力亚的回响","shortTag":"海力亚回响","cost":2200,"category":"法术强度装备","desc":"对低生命值的敌人们造成伤害时会触发一次爆炸，造成伤害并减速附近的敌人。35法术强度；200生命值；20技能急速；125%基础法力回复；灵魂吸取；获得【灵魂充能】，数额相当于对英雄的30%折前伤害值。为一位友军提供治疗或护盾时，会消耗所有灵魂充能来回复生命值。"},
  {"id":"6621","name":"黎明核心","shortTag":"黎明核心","cost":2500,"category":"法术强度装备","desc":"45法术强度；16%治疗和护盾强度；100%基础法力回复；最初之光；每100%基础法力回复获得2%治疗和护盾强度和15法术强度。"},
  {"id":"6631","name":"挺进破坏者","shortTag":"挺进","cost":3300,"category":"重装战士装备","desc":"40攻击力；25%攻击速度；450生命值；顺劈；攻击会对附近的敌人们造成物理伤害。破阵冲击波；对附近的敌人们造成物理伤害和35%减速。每命中一个英雄就会获得持续衰减的35%移动速度，持续3秒。"},
  {"id":"6653","name":"兰德里的折磨","shortTag":"面具","cost":3000,"category":"法术强度装备","desc":"在战斗中充能以造成高额持续伤害，尤其是在对抗耐久型敌人时。60法术强度；300生命值；折磨；伤害型技能会灼烧敌人，每秒造成2%最大生命值的魔法伤害，持续3秒。受苦；在与敌方英雄作战时，每过1秒，就会造成2%额外伤害，至多至6%。"},
  {"id":"6655","name":"卢登的回声","shortTag":"卢登回声","cost":2750,"category":"法力续航法强","desc":"高额爆发伤害，擅长对抗脆皮型敌人。100法术强度；600法力；10技能急速；回声；伤害型技能会发射6道回声，对目标和附近的敌人造成额外魔法伤害。剩余回声会对主要目标发射，造成20%伤害。"},
  {"id":"6657","name":"时光之杖","shortTag":"时光","cost":2600,"category":"法力续航法强","desc":"45法术强度；350生命值；500法力；时无限；这件装备每60秒获得10生命值、30法力值和3法术强度，至多至10层。在达到最大层数时，还会使英雄等级提升1级。永恒；承受来自英雄的伤害时，回复相当于10%伤害值的法力值。施放一个技能时，为自身治疗相当于25%法力消耗的生命值。"},
  {"id":"6660","name":"斑比的熔渣","shortTag":"斑比熔渣","cost":900,"category":"生命续航防装","desc":"150生命值；5技能急速；献祭；承受或造成伤害后，对附近敌人造成魔法伤害，持续3秒。"},
  {"id":"6662","name":"冰脉护手","shortTag":"冰脉护手","cost":2900,"category":"前排抗性防装","desc":"高魔法抗性。被动减速附近敌人。当附近有技能释放时，释放一道能量波来造成伤害和减速。300生命值；50护甲；20技能急速；咒刃；在施放一个技能后，你的下一次攻击造成额外物理伤害攻击特效并生成一个持续2秒的冰冷地带，这个地带可造成减速。"},
  {"id":"6664","name":"璀璨回响","shortTag":"璀璨回响","cost":2800,"category":"前排抗性防装","desc":"定身敌人以获得一层护盾。激活以更快跑向敌人。400生命值；40魔法抗性；10技能急速；100%基础生命回复；献祭；承受或造成伤害后，每秒对附近敌人造成魔法伤害，持续3秒。荒弃；击杀一个敌人时，会在其周围造成魔法伤害。"},
  {"id":"6665","name":"千变者贾修","shortTag":"贾修","cost":3200,"category":"前排抗性防装","desc":"350生命值；45护甲；45魔法抗性；虚空生物的复原力；在与英雄战斗5秒后，使你的额外护甲和魔法抗性提升30%，持续到战斗结束为止。"},
  {"id":"6670","name":"正午箭袋","shortTag":"正午箭袋","cost":1300,"category":"暴击射手装备","desc":"15攻击力；20%暴击几率"},
  {"id":"6672","name":"海妖杀手","shortTag":"海妖","cost":3000,"category":"攻速特效装备","desc":"45攻击力；40%攻击速度；4%移动速度；放倒它；每第三次攻击造成额外物理伤害攻击特效，这个伤害会基于目标的已损失生命值获得提升。"},
  {"id":"6673","name":"不朽盾弓","shortTag":"不朽盾弓","cost":3000,"category":"暴击射手装备","desc":"55攻击力；25%暴击几率；救主灵刃；在受到将使你的生命值跌到30%以下的伤害时，提供持续3秒的护盾值。"},
  {"id":"6675","name":"纳沃利烁刃","shortTag":"迅刃","cost":2650,"category":"暴击射手装备","desc":"40%攻击速度；25%暴击几率；4%移动速度；超凡入圣；攻击会使各基础技能的冷却时间缩短15%剩余冷却时间。"},
  {"id":"6676","name":"收集者","shortTag":"收集者","cost":3000,"category":"暴击射手装备","desc":"50攻击力；10穿甲；25%暴击几率；死；你的伤害会处决低于5%生命值的英雄。税；击杀英雄时提供25额外金币。"},
  {"id":"6690","name":"剑翎","shortTag":"剑翎","cost":775,"category":"物理输出装备","desc":"15攻击力；4%移动速度"},
  {"id":"6692","name":"星蚀","shortTag":"星蚀","cost":2900,"category":"物理输出装备","desc":"60攻击力；15技能急速；永升之月；在2秒内用2次独立的攻击或技能命中一名英雄时，会为你提供持续2秒的护盾值。"},
  {"id":"6694","name":"赛瑞尔达的怨恨","shortTag":"赛瑞尔达","cost":3000,"category":"物理穿甲装备","desc":"45攻击力；35%护甲穿透；15技能急速；严寒；伤害型技能会对低于50%生命值的敌人造成持续1秒的30%减速。"},
  {"id":"6695","name":"巨蛇之牙","shortTag":"巨蛇之牙","cost":2500,"category":"物理穿甲装备","desc":"55攻击力；15穿甲；掠盾者；对一名敌方英雄造成伤害时，会使其获得的护盾值降低0%，持续3秒。如果该敌方英雄尚未被掠盾者影响，会使其身上的所有护盾降低0%。"},
  {"id":"6696","name":"公理圆弧","shortTag":"公理圆弧","cost":2750,"category":"物理穿甲装备","desc":"55攻击力；18穿甲；20技能急速；涌动；在你对一名敌方英雄造成伤害后，如果该英雄在3秒内阵亡，则会返还你的终极技能的一些总冷却时间。"},
  {"id":"6698","name":"亵渎九头蛇","shortTag":"亵渎九头蛇","cost":2850,"category":"物理穿甲装备","desc":"55攻击力；18穿甲；10技能急速；顺劈；攻击会对附近的敌人们造成物理伤害。邪斩；对你附近的敌人们造成物理伤害。"},
  {"id":"6699","name":"电震涡流剑","shortTag":"电震涡流剑","cost":3000,"category":"物理穿甲装备","desc":"55攻击力；10穿甲；10技能急速；通电；用技能对一名敌人造成伤害会触发盈能(充能完毕时)。苍穹；你的盈能攻击造成相当于%目标当前生命值的额外物理伤害，并为你提供持续4秒的 额外穿甲。"},
  {"id":"8010","name":"放血者的诅咒","shortTag":"放血者诅咒","cost":2900,"category":"法术强度装备","desc":"65法术强度；400生命值；15技能急速；恶劣衰朽；用技能或被动对英雄造成魔法伤害时，会对其造成持续6秒的7.5%魔法抗性削减。(可叠加4次)。"},
  {"id":"8020","name":"深渊面具","shortTag":"深渊","cost":2650,"category":"前排抗性防装","desc":"350生命值；45魔法抗性；15技能急速；损毁；使附近的敌方英雄承受12%额外魔法伤害。"},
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

const AUG_SHORT_DESC_MAP: Record<string, string> = Object.fromEntries(
  OFFICIAL_AUGMENT_ROWS.map((a) => [a.id, a.short])
);

function hydrateMayhemAugmentRecs(
  tuples: CompactAugTuple[] | undefined,
  fallback: Champion['recommendedAugments']['prismatic']
): Champion['recommendedAugments']['prismatic'] {
  if (!tuples || tuples.length === 0) return fallback;
  return tuples.map(([augmentId, winRate, games], idx) => ({
    augmentId,
    priority: idx === 0 && winRate >= 52 ? 'S+' : idx <= 1 ? 'S' : 'A',
    winRate,
    games,
    reason:
      AUG_SHORT_DESC_MAP[augmentId]
        ? `${AUG_SHORT_DESC_MAP[augmentId]}（MayhemMeta ${games} 局实战统计）`
        : `MayhemMeta ${games} 局实战高胜率精选符文`,
  }));
}

function hydrateMayhemBuilds(
  row: CompactOfficialChampion,
  prov: DataProvenance,
  fallbackBuild: Champion['builds'][number]
): Champion['builds'] {
  if (!row.blds || row.blds.length === 0) return [fallbackBuild];
  const mayhemProv: DataProvenance = {
    ...prov,
    sources: [
      {
        type: 'official_data',
        label: `MayhemMeta v${APP_CONFIG.LOCAL_PATCH_VERSION} 实战出装统计`,
        refUrl: `https://mayhemmeta.com/champions/${row.id}`,
      },
    ],
  };
  return row.blds.map(([bootsId, coreItemIds, situationalItemIds, winRate, games], idx) => ({
    id: `build_${row.id}_mayhem_${idx + 1}`,
    name: idx === 0 ? `${row.title}海斗高胜率主流出装` : `${row.title}海斗热门变阵出装`,
    styleTag: idx === 0 ? '高胜率主流' : '热门变阵',
    bootsId,
    coreItemIds,
    situationalItemIds,
    winRate,
    games,
    summary: `基于 MayhemMeta ${games} 局海克斯大乱斗真实对局统计（三件套胜率 ${winRate}%），点击装备图标可查看属性与价格。`,
    allySynergy: fallbackBuild.allySynergy,
    counterEnemyComps: fallbackBuild.counterEnemyComps,
    avoidEnemyComps: fallbackBuild.avoidEnemyComps,
    provenance: mayhemProv,
  }));
}

export function applyOfficialLiveStats(curatedChampions: Champion[]): Champion[] {
  const rowById = new Map<string, CompactOfficialChampion>();
  const rowByKey = new Map<string, CompactOfficialChampion>();
  for (const row of OFFICIAL_CHAMPION_ROWS) {
    rowById.set(row.id, row);
    rowByKey.set(row.key.toLowerCase(), row);
  }

  return curatedChampions.map((ch) => {
    const row = rowById.get(ch.id) || rowByKey.get(ch.ddragonKey.toLowerCase());
    if (!row) return ch;
    const hasLiveWr = typeof row.wr === 'number' && row.wr > 0;
    const hasLiveBuff = Boolean(row.buff && (row.buff[0] !== '0%' || row.buff[1] !== '0%' || row.buff[2]));

    // 为手工精修英雄的推荐海克斯补齐 MayhemMeta 真实胜率（未命中则用该品阶高胜率条目补充）
    const augWrMap = new Map<string, { winRate: number; games: number }>();
    if (row.augs) {
      for (const tup of [...row.augs.p, ...row.augs.g, ...row.augs.s]) {
        augWrMap.set(tup[0], { winRate: tup[1], games: tup[2] });
      }
    }
    const enrichRecList = (
      curatedList: Champion['recommendedAugments']['prismatic'],
      mayhemTuples?: CompactAugTuple[]
    ) => {
      const enriched = curatedList.map((r) => {
        const hit = augWrMap.get(r.augmentId);
        return hit ? { ...r, winRate: hit.winRate, games: hit.games } : r;
      });
      if (mayhemTuples && mayhemTuples.length > 0 && !enriched.some((r) => typeof r.winRate === 'number')) {
        const [topId, topWr, topGames] = mayhemTuples[0];
        if (!enriched.some((r) => r.augmentId === topId)) {
          enriched.unshift({
            augmentId: topId,
            priority: topWr >= 52 ? 'S+' : 'S',
            winRate: topWr,
            games: topGames,
            reason: AUG_SHORT_DESC_MAP[topId]
              ? `${AUG_SHORT_DESC_MAP[topId]}（MayhemMeta ${topGames} 局高胜率推荐）`
              : `MayhemMeta ${topGames} 局实战高胜率推荐`,
          });
        }
      }
      return enriched;
    };

    // 为手工精修英雄的出装按核心件重合度挂载真实三件套胜率，若重合度不足则附带第 1 套 MayhemMeta 真实统计出装
    let nextBuilds = ch.builds;
    if (row.blds && row.blds.length > 0) {
      let anyMatched = false;
      nextBuilds = ch.builds.map((b) => {
        const coreSet = new Set(b.coreItemIds);
        let bestTuple: CompactBuildTuple | null = null;
        let bestOverlap = 0;
        for (const tup of row.blds!) {
          const overlap = tup[1].filter((id) => coreSet.has(id)).length;
          if (overlap > bestOverlap) {
            bestOverlap = overlap;
            bestTuple = tup;
          }
        }
        if (bestTuple && bestOverlap >= 2) {
          anyMatched = true;
          return { ...b, winRate: bestTuple[3], games: bestTuple[4] };
        }
        return b;
      });
      if (!anyMatched) {
        const topLiveBuild = hydrateMayhemBuilds(
          { ...row, blds: [row.blds[0]] },
          buildOfficialProv(),
          ch.builds[0]
        )[0];
        if (topLiveBuild) {
          nextBuilds = [topLiveBuild, ...nextBuilds];
        }
      }
    }

    return {
      ...ch,
      ...(hasLiveWr
        ? {
            tier: row.tier,
            winRate: row.wr,
            pickRate: row.pr,
            statsSource: row.src || 'MayhemMeta',
          }
        : {}),
      aramBuff: hasLiveBuff
        ? {
            damageDealt: row.buff[0],
            damageTaken: row.buff[1],
            ...(row.buff[2] ? { extra: row.buff[2] } : ch.aramBuff?.extra ? { extra: ch.aramBuff.extra } : {}),
          }
        : ch.aramBuff,
      recommendedAugments: {
        prismatic: enrichRecList(ch.recommendedAugments.prismatic, row.augs?.p),
        gold: enrichRecList(ch.recommendedAugments.gold, row.augs?.g),
        silver: enrichRecList(ch.recommendedAugments.silver, row.augs?.s),
      },
      builds: nextBuilds,
    };
  });
}

export function getOfficialExtraChampions(excludeIds: Set<string>, excludeDdragonKeys?: Set<string>): Champion[] {
  const prov = buildOfficialProv();
  const list: Champion[] = [];

  for (const row of OFFICIAL_CHAMPION_ROWS) {
    if (excludeIds.has(row.id)) continue;
    if (excludeDdragonKeys && excludeDdragonKeys.has(row.key.toLowerCase())) continue;

    const primary = row.roles[0] || 'fighter';
    const roleAugFallback = ROLE_DEFAULT_AUGMENTS[primary] || ROLE_DEFAULT_AUGMENTS.fighter;
    const roleBuildFallback = buildRoleDefaultBuild(row, prov);
    list.push({
      id: row.id,
      ddragonKey: row.key,
      name: row.name,
      title: row.title,
      aliases: row.aliases,
      pinyin: row.pinyin,
      roles: row.roles,
      tier: row.tier,
      winRate: row.wr,
      pickRate: row.pr,
      ...(row.src ? { statsSource: row.src } : {}),
      funIndex: 4,
      difficulty: '中等',
      aramBuff: {
        damageDealt: row.buff[0],
        damageTaken: row.buff[1],
        ...(row.buff[2] ? { extra: row.buff[2] } : {}),
      },
      oneLiner: `${row.title}（${row.name}）v${APP_CONFIG.LOCAL_PATCH_VERSION} 海斗真实胜率出装与高胜率符文配置`,
      recommendedAugments: {
        prismatic: hydrateMayhemAugmentRecs(row.augs?.p, roleAugFallback.prismatic),
        gold: hydrateMayhemAugmentRecs(row.augs?.g, roleAugFallback.gold),
        silver: hydrateMayhemAugmentRecs(row.augs?.s, roleAugFallback.silver),
      },
      builds: hydrateMayhemBuilds(row, prov, roleBuildFallback),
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
