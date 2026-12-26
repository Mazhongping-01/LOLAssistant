const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 内置基础实体中文名/黑话 → 标准 ID 字典（当云存储有新版本包时会自动叠加扩展）
const BASE_LEXICON = {
  champions: [
    { id: "brand", keys: ["布兰德","复仇焰魂","火男"] },
    { id: "jinx", keys: ["金克丝","暴走萝莉","金克斯","萝莉","jinx"] },
    { id: "ezreal", keys: ["伊泽瑞尔","探险家","ez","小黄毛","EZ","伊泽"] },
    { id: "malphite", keys: ["墨菲特","熔岩巨兽","石头人","混分巨兽"] },
    { id: "lux", keys: ["拉克丝","光辉女郎","光辉","lux"] },
    { id: "vayne", keys: ["薇恩","暗夜猎手","vn","VN","枣子哥"] },
    { id: "jayce", keys: ["杰斯","未来守护者","高富帅","js"] },
    { id: "pyke", keys: ["派克","血港鬼影","水鬼","pk"] },
    { id: "yasuo", keys: ["亚索","疾风剑豪","风男","快乐风男","压缩","托儿索","ys"] },
    { id: "sylas", keys: ["塞拉斯","解脱者","偷男","sls"] },
    { id: "katarina", keys: ["卡特琳娜","不祥之刃","卡特","kt"] },
    { id: "soraka", keys: ["索拉卡","众星之子","奶妈","星妈","nm"] },
    { id: "masteryi", keys: ["易","无极剑圣","剑圣","易大师"] },
    { id: "jax", keys: ["贾克斯","武器大师","武器"] },
    { id: "caitlyn", keys: ["凯特琳","皮城女警","女警"] },
    { id: "twitch", keys: ["图奇","瘟疫之源","老鼠"] },
    { id: "kogmaw", keys: ["克格莫","深渊巨口","大嘴"] },
    { id: "amumu", keys: ["阿木木","殇之木乃伊","木木"] },
    { id: "sion", keys: ["塞恩","亡灵战神","老司机","赛恩"] },
    { id: "xerath", keys: ["泽拉斯","远古巫灵","法术炮台"] },
    { id: "ziggs", keys: ["吉格斯","爆破鬼才","炸弹人"] },
    { id: "veigar", keys: ["维迦","邪恶小法师","小法","小法师"] },
    { id: "syndra", keys: ["辛德拉","暗黑元首","球女"] },
    { id: "aatrox", keys: ["亚托克斯","暗裔剑魔","剑魔"] },
    { id: "ahri", keys: ["阿狸","九尾妖狐","狐狸"] },
    { id: "alistar", keys: ["阿利斯塔","牛头酋长","牛头","老牛"] },
    { id: "ashe", keys: ["艾希","寒冰射手","寒冰"] },
    { id: "aurelionsol", keys: ["奥瑞利安·索尔","铸星龙王","龙王","索尔"] },
    { id: "blitzcrank", keys: ["布里茨","蒸汽机器人","机器人"] },
    { id: "chogath", keys: ["科加斯","虚空恐惧","大虫子","虫子"] },
    { id: "darius", keys: ["德莱厄斯","诺克萨斯之手","诺手","小学生之手"] },
    { id: "draven", keys: ["德莱文","荣耀行刑官","文森特"] },
    { id: "drmundo", keys: ["蒙多医生","祖安狂人","蒙多"] },
    { id: "garen", keys: ["盖伦","德玛西亚之力","大宝剑","德玛"] },
    { id: "irelia", keys: ["艾瑞莉娅","刀锋舞者","刀妹"] },
    { id: "jhin", keys: ["烬","戏命师","瘸子"] },
    { id: "kaisa", keys: ["卡莎","虚空之女"] },
    { id: "karma", keys: ["卡尔玛","天启者","扇子妈"] },
    { id: "karthus", keys: ["卡尔萨斯","死亡颂唱者","死歌"] },
    { id: "kayn", keys: ["凯隐","影流之镰","红凯","蓝凯"] },
    { id: "leona", keys: ["蕾欧娜","曙光女神","日女","曙光"] },
    { id: "lillia", keys: ["莉莉娅","含羞蓓蕾","小鹿"] },
    { id: "lucian", keys: ["卢锡安","圣枪游侠","奥巴马"] },
    { id: "lulu", keys: ["璐璐","仙灵女巫","露露"] },
    { id: "missfortune", keys: ["厄运小姐","赏金猎人","女枪","好运姐","赏金"] },
    { id: "mordekaiser", keys: ["莫德凯撒","铁铠冥魂","铁男"] },
    { id: "morgana", keys: ["莫甘娜","堕落天使"] },
    { id: "nami", keys: ["娜美","唤潮鲛姬","人鱼"] },
    { id: "nautilus", keys: ["诺提勒斯","深海泰坦","泰坦"] },
    { id: "orianna", keys: ["奥莉安娜","发条魔灵","发条"] },
    { id: "ornn", keys: ["奥恩","山隐之焰","羊头"] },
    { id: "riven", keys: ["锐雯","放逐之刃","瑞文"] },
    { id: "samira", keys: ["莎弥拉","沙漠玫瑰"] },
    { id: "seraphine", keys: ["萨勒芬妮","星籁歌姬","歌姬"] },
    { id: "sett", keys: ["瑟提","腕豪","劲夫"] },
    { id: "shaco", keys: ["萨科","恶魔小丑","小丑"] },
    { id: "sona", keys: ["娑娜","琴瑟仙女","琴女"] },
    { id: "swain", keys: ["斯维因","诺克萨斯统领","乌鸦"] },
    { id: "tahmkench", keys: ["塔姆","河流之王","蛤蟆"] },
    { id: "teemo", keys: ["提莫","迅捷斥候","蘑菇"] },
    { id: "thresh", keys: ["锤石","魂锁典狱长"] },
    { id: "tristana", keys: ["崔丝塔娜","麦林炮手","小炮"] },
    { id: "varus", keys: ["韦鲁斯","惩戒之箭","维鲁斯"] },
    { id: "viego", keys: ["佛耶戈","破败之王","破败王"] },
    { id: "viktor", keys: ["维克托","机械先驱","三只手","奥术先驱"] },
    { id: "vladimir", keys: ["弗拉基米尔","猩红收割者","吸血鬼"] },
    { id: "wukong", keys: ["孙悟空","齐天大圣","猴子","悟空"] },
    { id: "yone", keys: ["永恩","封魔剑魂"] },
    { id: "zed", keys: ["劫","影流之主","火影劫"] },
    { id: "akali", keys: ["阿卡丽","离群之刺"] },
    { id: "akshan", keys: ["阿克尚","影哨"] },
    { id: "ambessa", keys: ["安蓓萨","铁血狼母","狼母"] },
    { id: "anivia", keys: ["艾尼维亚","冰晶凤凰","冰鸟","凤凰"] },
    { id: "annie", keys: ["安妮","黑暗之女","火女"] },
    { id: "aphelios", keys: ["厄斐琉斯","残月之肃","月男","残月"] },
    { id: "aurora", keys: ["阿萝拉","双界灵兔","兔子"] },
    { id: "azir", keys: ["阿兹尔","沙漠皇帝","沙皇","黄鸡"] },
    { id: "bard", keys: ["巴德","星界游神"] },
    { id: "belveth", keys: ["卑尔维斯","虚空女皇"] },
    { id: "braum", keys: ["布隆","弗雷尔卓德之心"] },
    { id: "briar", keys: ["贝蕾亚","狂厄蔷薇","吸血鬼妹妹"] },
    { id: "camille", keys: ["卡蜜尔","青钢影"] },
    { id: "cassiopeia", keys: ["卡西奥佩娅","魔蛇之拥","蛇女"] },
    { id: "corki", keys: ["库奇","英勇投弹手","飞机"] },
    { id: "diana", keys: ["黛安娜","皎月女神","皎月"] },
    { id: "ekko", keys: ["艾克","时间刺客"] },
    { id: "elise", keys: ["伊莉丝","蜘蛛女皇","蜘蛛"] },
    { id: "evelynn", keys: ["伊芙琳","痛苦之拥","寡妇"] },
    { id: "fiddlesticks", keys: ["费德提克","远古恐惧","稻草人","末日"] },
    { id: "fiora", keys: ["菲奥娜","无双剑姬","剑姬"] },
    { id: "fizz", keys: ["菲兹","潮汐海灵","小鱼人","鱼人"] },
    { id: "galio", keys: ["加里奥","正义巨像"] },
    { id: "gangplank", keys: ["普朗克","海洋之灾","船长"] },
    { id: "gnar", keys: ["纳尔","迷失之牙"] },
    { id: "gragas", keys: ["古拉加斯","酒桶"] },
    { id: "graves", keys: ["格雷福斯","法外狂徒","男枪"] },
    { id: "gwen", keys: ["格温","灵罗娃娃","剪刀妹"] },
    { id: "hecarim", keys: ["赫卡里姆","战争之影","人马"] },
    { id: "heimerdinger", keys: ["黑默丁格","大发明家","大头"] },
    { id: "hwei", keys: ["彗","异画师","画家","毛笔人"] },
    { id: "illaoi", keys: ["俄洛伊","海兽祭司","触手妈"] },
    { id: "ivern", keys: ["艾翁","翠神"] },
    { id: "janna", keys: ["迦娜","风暴之怒","风女"] },
    { id: "jarvaniv", keys: ["嘉文四世","德玛西亚皇子","皇子","嘉文"] },
    { id: "kalista", keys: ["卡莉丝塔","复仇之矛","滑板鞋"] },
    { id: "kassadin", keys: ["卡萨丁","虚空行者"] },
    { id: "kayle", keys: ["凯尔","正义天使","天使"] },
    { id: "kennen", keys: ["凯南","狂暴之心","电耗子"] },
    { id: "khazix", keys: ["卡兹克","虚空掠夺者","螳螂"] },
    { id: "kindred", keys: ["千珏","永猎双子"] },
    { id: "kled", keys: ["克烈","暴怒骑士"] },
    { id: "ksante", keys: ["奎桑提","纳祖芒荣耀","黑哥"] },
    { id: "leblanc", keys: ["乐芙兰","诡术妖姬","妖姬"] },
    { id: "leesin", keys: ["李青","盲僧","瞎子"] },
    { id: "lissandra", keys: ["丽桑卓","冰霜女巫","冰女"] },
    { id: "locke", keys: ["洛克","灰烬驱魔人"] },
    { id: "malzahar", keys: ["玛尔扎哈","虚空先知","蚂蚱","马尔扎哈"] },
    { id: "maokai", keys: ["茂凯","扭曲树精","大树"] },
    { id: "mel", keys: ["梅尔","流光镜影"] },
    { id: "milio", keys: ["米利欧","明烛","火男仔"] },
    { id: "naafiri", keys: ["纳亚菲利","百裂冥犬","狗群"] },
    { id: "nasus", keys: ["内瑟斯","沙漠死神","狗头"] },
    { id: "neeko", keys: ["妮蔻","万花通灵"] },
    { id: "nidalee", keys: ["奈德丽","狂野女猎手","豹女"] },
    { id: "nilah", keys: ["尼菈","不羁之悦","水弥拉"] },
    { id: "nocturne", keys: ["魔腾","永恒梦魇","梦魇"] },
    { id: "nunu", keys: ["努努和威朗普","雪原双子","努努","雪人"] },
    { id: "olaf", keys: ["奥拉夫","狂战士","狂战"] },
    { id: "pantheon", keys: ["潘森","不屈之枪","斯巴达"] },
    { id: "poppy", keys: ["波比","圣锤之毅"] },
    { id: "qiyana", keys: ["奇亚娜","元素女皇","超模姐"] },
    { id: "quinn", keys: ["奎因","德玛西亚之翼","鸟人"] },
    { id: "rakan", keys: ["洛","幻翎"] },
    { id: "rammus", keys: ["拉莫斯","披甲龙龟","龙龟"] },
    { id: "reksai", keys: ["雷克塞","虚空遁地兽","挖掘机"] },
    { id: "rell", keys: ["芮尔","镕铁少女","铁女"] },
    { id: "renata", keys: ["烈娜塔 · 戈拉斯克","炼金男爵","烈娜塔"] },
    { id: "renekton", keys: ["雷克顿","荒漠屠夫","鳄鱼"] },
    { id: "rengar", keys: ["雷恩加尔","傲之追猎者","狮子狗"] },
    { id: "rumble", keys: ["兰博","机械公敌"] },
    { id: "ryze", keys: ["瑞兹","符文法师","光头"] },
    { id: "sejuani", keys: ["瑟庄妮","北地之怒","猪妹"] },
    { id: "senna", keys: ["赛娜","涤魂圣枪"] },
    { id: "shen", keys: ["慎","暮光之眼","腰子"] },
    { id: "shyvana", keys: ["希瓦娜","龙血武姬","龙女"] },
    { id: "singed", keys: ["辛吉德","炼金术士","炼金"] },
    { id: "sivir", keys: ["希维尔","战争女神","轮子妈"] },
    { id: "skarner", keys: ["斯卡纳","上古领主","蝎子"] },
    { id: "smolder", keys: ["斯莫德","炽炎雏龙","小火龙"] },
    { id: "taliyah", keys: ["塔莉垭","岩雀"] },
    { id: "talon", keys: ["泰隆","刀锋之影","男刀"] },
    { id: "taric", keys: ["塔里克","瓦洛兰之盾","宝石"] },
    { id: "trundle", keys: ["特朗德尔","巨魔之王","巨魔"] },
    { id: "tryndamere", keys: ["泰达米尔","蛮族之王","蛮王"] },
    { id: "twistedfate", keys: ["崔斯特","卡牌大师","卡牌"] },
    { id: "udyr", keys: ["乌迪尔","兽灵行者"] },
    { id: "urgot", keys: ["厄加特","无畏战车","螃蟹"] },
    { id: "velkoz", keys: ["维克兹","虚空之眼","大眼"] },
    { id: "vex", keys: ["薇古丝","愁云使者","熬夜波比"] },
    { id: "vi", keys: ["蔚","皮城执法官","拳姐"] },
    { id: "volibear", keys: ["沃利贝尔","不灭狂雷","狗熊"] },
    { id: "warwick", keys: ["沃里克","祖安怒兽","狼人"] },
    { id: "xayah", keys: ["霞","逆羽"] },
    { id: "xinzhao", keys: ["赵信","德邦总管","菊花信"] },
    { id: "yorick", keys: ["约里克","牧魂人","掘墓"] },
    { id: "yunara", keys: ["芸阿娜","不破之誓"] },
    { id: "yuumi", keys: ["悠米","魔法猫咪","猫咪"] },
    { id: "zaahen", keys: ["亚恒","不落魔锋"] },
    { id: "zac", keys: ["扎克","生化魔人","史莱姆"] },
    { id: "zeri", keys: ["泽丽","祖安花火","电妹"] },
    { id: "zilean", keys: ["基兰","时光守护者","时光老头"] },
    { id: "zoe", keys: ["佐伊","暮光星灵"] },
    { id: "zyra", keys: ["婕拉","荆棘之兴"] },
  ],
  augments: [
    { id: "aram_windspeakers_blessing", keys: ["风语者的祝福"] },
    { id: "aram_draw_your_sword", keys: ["亮出你的剑"] },
    { id: "aram_spirit_bomb", keys: ["灵魄炸弹"] },
    { id: "aram_quest_void_immolation", keys: ["艾卡西亚的陷落"] },
    { id: "aram_backto_basics", keys: ["回归基本功"] },
    { id: "aram_protein_shake", keys: ["蛋白粉奶昔"] },
    { id: "aram_circleof_death", keys: ["死亡之环"] },
    { id: "quest_ultra_hydra", keys: ["终极九头蛇"] },
    { id: "aram_mad_scientist", keys: ["科学狂人"] },
    { id: "aram_clown_college", keys: ["小丑学院"] },
    { id: "aram_omni_soul", keys: ["全能龙魂"] },
    { id: "aram_quest_wooglets_witchcap", keys: ["沃格勒特的巫师帽"] },
    { id: "aram_tap_dancer", keys: ["踢踏舞"] },
    { id: "aram_im_the_juggernaut", keys: ["泰坦的坚决"] },
    { id: "aram_transmute_chaos", keys: ["质变：混沌"] },
    { id: "aram_empowered_by_the_faithful", keys: ["信念者的强化"] },
    { id: "upgrade_sword_of_blossom", keys: ["升级：花晓之剑"] },
    { id: "missile_split", keys: ["咒语裂变"] },
    { id: "aram_hellbent", keys: ["濒死悟道"] },
    { id: "aram_endless_hunt", keys: ["吃过路兵"] },
    { id: "aram_double_tap", keys: ["双发快射"] },
    { id: "aram_symphonyof_war", keys: ["战争交响乐"] },
    { id: "aram_quest_urfs_champion", keys: ["海牛阿福的勇士"] },
    { id: "spell_volley", keys: ["三重射击"] },
    { id: "aram_cruelty", keys: ["残忍"] },
    { id: "aram_stats_on_stats_on_stats", keys: ["属性叠属性叠属性！"] },
    { id: "aram_stuck_in_here_with_me", keys: ["和我一起困在这里"] },
    { id: "aram_earthwake", keys: ["大地苏醒"] },
    { id: "aram_dashing", keys: ["全凭身法"] },
    { id: "aram_inferno_triggered", keys: ["扳机炼狱"] },
    { id: "aram_archmage", keys: ["大法师"] },
    { id: "aram_divine_domain", keys: ["飞升仪式"] },
    { id: "aram_fey_magic", keys: ["精怪魔法"] },
    { id: "overkill", keys: ["针插垫"] },
    { id: "golden_snowball", keys: ["神圣雪球"] },
    { id: "aram_ultimate_revolution", keys: ["终极刷新"] },
    { id: "aram_pandoras_box", keys: ["潘朵拉的盒子"] },
    { id: "aram_multishot", keys: ["多重射击"] },
    { id: "king_me", keys: ["尊我为王"] },
    { id: "hand_of_baron", keys: ["男爵之手"] },
    { id: "bouncing_bees", keys: ["弹跳蜜蜂"] },
    { id: "dual_wield", keys: ["双刀流","双刀","双持","特效流"] },
    { id: "group_hug", keys: ["一起抱抱"] },
    { id: "giant_slayer", keys: ["巨人杀手","巨杀","缩小"] },
    { id: "empyrean_promise", keys: ["至高天诺言"] },
    { id: "goliath", keys: ["歌利亚巨人","歌利亚","大巨人","变大"] },
    { id: "eureka", keys: ["尤里卡","灵光一闪"] },
    { id: "infinite_recursion", keys: ["无限循环往复"] },
    { id: "infernal_conduit", keys: ["炼狱导管","导管","炼狱","烧烤"] },
    { id: "scopiest_weapons", keys: ["最万用的瞄准镜","万用瞄准镜","瞄准镜"] },
    { id: "goldrend", keys: ["夺金"] },
    { id: "final_form", keys: ["最终形态"] },
    { id: "mosh_monster", keys: ["热舞怪兽"] },
    { id: "mystic_punch", keys: ["秘术冲拳","冲拳"] },
    { id: "courageofthe_colossus", keys: ["巨像的勇气","巨像"] },
    { id: "ominous_pact", keys: ["不祥契约"] },
    { id: "blade_waltz", keys: ["利刃华尔兹","华尔兹","利刃","剑姬老R"] },
    { id: "big_shot", keys: ["大腕"] },
    { id: "jeweled_gauntlet", keys: ["珠光护手","宝石手套","法爆","珠光"] },
    { id: "echo_cast", keys: ["回响施放"] },
    { id: "masterof_duality", keys: ["物法皆修","双修大师"] },
    { id: "third_times_the_harm", keys: ["伤不过三"] },
    { id: "prom_queen", keys: ["舞会女王"] },
    { id: "biggest_snowball_ever", keys: ["史上最大雪球"] },
    { id: "squishy_slappy_grab", keys: ["软弹啪叽抓"] },
    { id: "totentanz", keys: ["死之舞"] },
    { id: "cant_touch_this", keys: ["你摸不到","别想碰我","无敌大招","摸不到"] },
    { id: "ultimate_awakening", keys: ["终极唤醒"] },
    { id: "overloaded", keys: ["超负荷"] },
    { id: "surge_field", keys: ["电涌力场"] },
    { id: "rise", keys: ["登峰造极境"] },
    { id: "glass_cannon", keys: ["玻璃大炮","大炮","脆皮炮台"] },
    { id: "aram_wee_woo_wee_woo", keys: ["喂呜喂呜"] },
    { id: "aram_quest_steel_your_heart", keys: ["钢化你心"] },
    { id: "aram_tank_engine", keys: ["坦克引擎"] },
    { id: "aram_all_for_you", keys: ["全心为你"] },
    { id: "aram_critical_healing", keys: ["会心治疗"] },
    { id: "aram_soul_siphon", keys: ["灵魂虹吸"] },
    { id: "bursting_teeth", keys: ["牙仙子"] },
    { id: "aram_outlaws_grit", keys: ["狂徒豪气"] },
    { id: "aram_dawnbringers_resolve", keys: ["黎明使者的坚决"] },
    { id: "aram_scopier_weapons", keys: ["更万用的瞄准镜"] },
    { id: "aram_overflow", keys: ["溢流"] },
    { id: "aram_from_beginning_to_end", keys: ["有始有终"] },
    { id: "upgrade_ravenous", keys: ["升级：贪欲九头蛇"] },
    { id: "aram_vulnerability", keys: ["易损"] },
    { id: "little_extra_help", keys: ["小小的额外帮助"] },
    { id: "aram_transmute_prismatic", keys: ["质变：棱彩阶"] },
    { id: "aram_marksmage", keys: ["神射法师"] },
    { id: "aram_stats_on_stats", keys: ["属性叠属性！"] },
    { id: "aram_upgrade_ie", keys: ["升级：无尽之刃"] },
    { id: "aram_with_haste", keys: ["急急小子"] },
    { id: "aram_ok_boomerang", keys: ["回力OK镖"] },
    { id: "aram_minionmancer", keys: ["仆从大师"] },
    { id: "aram_rabble_rousing", keys: ["活力焕发"] },
    { id: "dark_wind", keys: ["贪欲束缚"] },
    { id: "aram_recursion", keys: ["循环往复"] },
    { id: "aram_upgrade_sheen", keys: ["升级：耀光"] },
    { id: "aram_get_excited", keys: ["罪恶快感"] },
    { id: "steadfast_presence", keys: ["超坚定风采"] },
    { id: "aram_terror", keys: ["惊惧"] },
    { id: "aram_bang_bang", keys: ["狙神飞星"] },
    { id: "aram_searing_dawn", keys: ["炽烈黎明"] },
    { id: "aram_bread_and_cheese", keys: ["面包和奶酪"] },
    { id: "aram_divine_intervention", keys: ["神圣干预"] },
    { id: "fish_bait", keys: ["鲨鱼诱饵"] },
    { id: "aram_bread_and_butter", keys: ["面包和黄油"] },
    { id: "aram_bread_and_jam", keys: ["面包和果酱"] },
    { id: "specialized_empowerment", keys: ["威能之追求"] },
    { id: "aram_threadthe_needle", keys: ["穿针引线"] },
    { id: "aram_specialized_recursion", keys: ["急速之追求"] },
    { id: "aram_shrink_ray", keys: ["缩小射线"] },
    { id: "aram_quickstep", keys: ["快步"] },
    { id: "pinball_snowball", keys: ["弹球"] },
    { id: "enchanting_butterflies", keys: ["迷人蝴蝶"] },
    { id: "sonata", keys: ["咏叹奏鸣"] },
    { id: "still_here", keys: ["屹立不倒"] },
    { id: "soul_eater", keys: ["吞噬灵魂"] },
    { id: "the_boom_and_the_bass", keys: ["鼓声暴起 低音轰鸣"] },
    { id: "weapon_of_destiny", keys: ["命运之武器"] },
    { id: "armored_impact", keys: ["装甲冲击"] },
    { id: "salvation", keys: ["拯救"] },
    { id: "sap_magic", keys: ["吸元秘术"] },
    { id: "bonk", keys: ["邦！"] },
    { id: "bees", keys: ["小蜜蜂！！！"] },
    { id: "mercys_strike", keys: ["仁慈打击"] },
    { id: "warlock_juicebox", keys: ["术士果汁盒"] },
    { id: "takeem_down_down_down", keys: ["将他们放倒倒倒"] },
    { id: "big_brain", keys: ["超强大脑"] },
    { id: "shrink_engine", keys: ["缩小引擎"] },
    { id: "phenomenal_evil", keys: ["超凡邪恶"] },
    { id: "ethereal_weapon", keys: ["虚幻武器","技能特效"] },
    { id: "growth_spurt", keys: ["生机迸发"] },
    { id: "heavy_is_the_crown", keys: ["王冠之重"] },
    { id: "pressure_cooker", keys: ["高压锅"] },
    { id: "celestial_body", keys: ["星界躯体","星界","加血"] },
    { id: "donation", keys: ["捐赠"] },
    { id: "upgrade_stormsurge", keys: ["升级：风暴狂涌"] },
    { id: "critical_rhythm", keys: ["暴击律动"] },
    { id: "jeweled_bracelet", keys: ["珠光手镯"] },
    { id: "overextender", keys: ["过量延伸者"] },
    { id: "magic_missile", keys: ["魔法飞弹","飞弹","追踪导弹"] },
    { id: "its_critical", keys: ["关键暴击"] },
    { id: "endless_decimation", keys: ["无尽大杀四方"] },
    { id: "double_time", keys: ["翻倍时间"] },
    { id: "recoil", keys: ["反冲"] },
    { id: "firebrand", keys: ["火上浇油"] },
    { id: "nature_is_healing", keys: ["自然即是治愈"] },
    { id: "impassable", keys: ["不动如山"] },
    { id: "one_hit_wonder", keys: ["单曲红人"] },
    { id: "terraind", keys: ["地形专家"] },
    { id: "get_jinxed", keys: ["罪恶快感！"] },
    { id: "flashy", keys: ["闪现向前"] },
    { id: "apex_inventor", keys: ["尖端发明家","发明家","装备CD","尖端"] },
    { id: "crimson_cobalt", keys: ["深红钴蓝闪光"] },
    { id: "skilled_sniper", keys: ["老练狙神","狙神"] },
    { id: "nightstalking", keys: ["夜狩"] },
    { id: "pin_cushion", keys: ["豪猪"] },
    { id: "upgrade_sundered_sky", keys: ["升级：焚天"] },
    { id: "its_killing_time", keys: ["杀戮时间到了","杀戮时间","劫大招"] },
    { id: "arcane_axiom", keys: ["奥术公理"] },
    { id: "chain_reaction", keys: ["连锁反应"] },
    { id: "brass_blast", keys: ["黄铜爆音"] },
    { id: "tickle_monster", keys: ["嗡嗡怪兽"] },
    { id: "aram_stackosaurus_rex", keys: ["叠角龙"] },
    { id: "aram_slime_time", keys: ["史莱姆时间"] },
    { id: "aram_upgrade_immolate", keys: ["升级：献祭"] },
    { id: "aram_heavy_hitter", keys: ["重量级打击手"] },
    { id: "aram_sonic_boom", keys: ["天音爆"] },
    { id: "titans_pulse", keys: ["保持坚定"] },
    { id: "aram_homeguard", keys: ["家园卫士"] },
    { id: "aram_shadow_runner", keys: ["暗影疾奔"] },
    { id: "aram_tank_it_or_leave_it", keys: ["会心防御"] },
    { id: "aram_spin_to_win", keys: ["旋转至胜"] },
    { id: "aram_goredrink", keys: ["渴血"] },
    { id: "aram_dont_blink", keys: ["唯快不破"] },
    { id: "aram_leg_day", keys: ["练腿日"] },
    { id: "aram_ocean_soul", keys: ["海洋龙魂"] },
    { id: "aram_zealot", keys: ["狂热者"] },
    { id: "aram_lightem_up", keys: ["点亮他们！"] },
    { id: "aram_firefox", keys: ["火狐"] },
    { id: "aram_slap_around", keys: ["扇巴掌"] },
    { id: "upgrade_death_dance", keys: ["升级：死亡之舞"] },
    { id: "double_defense", keys: ["加固护盾"] },
    { id: "aram_transmute_gold", keys: ["质变：黄金阶"] },
    { id: "aram_sustaining_strike", keys: ["虹吸"] },
    { id: "aram_stats", keys: ["属性！"] },
    { id: "aram_witchful_thinking", keys: ["巫师式思考"] },
    { id: "aram_scoped_weapons", keys: ["万用瞄准镜"] },
    { id: "aram_mountain_soul", keys: ["山脉龙魂"] },
    { id: "aram_upgrade_collector", keys: ["升级：收集者"] },
    { id: "aram_upgrade_zh", keys: ["升级：中娅"] },
    { id: "aram_purist_caster", keys: ["纯粹主义者 - 术师"] },
    { id: "aram_ice_cold", keys: ["冰寒"] },
    { id: "aram_juiced", keys: ["注魔"] },
    { id: "aram_infernal_soul", keys: ["炼狱龙魂"] },
    { id: "aram_snowday", keys: ["下雪天"] },
    { id: "aram_ultimate_unstoppable", keys: ["终极不可阻挡"] },
    { id: "warding_weapon", keys: ["自适应防护"] },
    { id: "you_spin_me_right_round", keys: ["转得我眩晕了"] },
    { id: "aram_flashbang", keys: ["闪光弹"] },
    { id: "sound_barrier", keys: ["音之屏障"] },
    { id: "blue_barrier", keys: ["蓝色屏障"] },
    { id: "flow_of_spirit", keys: ["灵魂乐流"] },
    { id: "escape_plan", keys: ["逃跑计划"] },
    { id: "first_aid_kit", keys: ["急救用具"] },
    { id: "blunt_force", keys: ["大力"] },
    { id: "esc_apade", keys: ["魔法转物理","法转物"] },
    { id: "mindto_matter", keys: ["由心及物"] },
    { id: "fruitify", keys: ["水果化"] },
    { id: "erosion", keys: ["侵蚀","减双抗","破甲"] },
    { id: "deft", keys: ["灵巧"] },
    { id: "swift_and_safe", keys: ["快中求稳"] },
    { id: "lich_brain", keys: ["巫妖大脑"] },
    { id: "dont_change_the_channel", keys: ["别停止引导"] },
    { id: "forged_by_the_master", keys: ["大师铸就"] },
    { id: "no_mana_no_problem", keys: ["没法力，没问题"] },
    { id: "veil_of_warding", keys: ["防护面纱"] },
    { id: "lonely_warrior", keys: ["孤勇者"] },
    { id: "mystic_guard", keys: ["秘术卫士"] },
    { id: "adapt", keys: ["物理转魔法"] },
    { id: "twinfire", keys: ["双生火焰"] },
    { id: "fortified", keys: ["坚不可破"] },
    { id: "typhoon", keys: ["台风","小飓风"] },
    { id: "its_go_time", keys: ["前进时间到"] },
    { id: "kill_secured", keys: ["杀意翻涌"] },
    { id: "hextech_soul", keys: ["海克斯科技龙魂"] },
    { id: "mighty_shield", keys: ["强力护盾"] },
    { id: "giftofthe_drowned", keys: ["溺水之赠礼"] },
    { id: "dive_bomber", keys: ["俯冲轰炸","自爆","炸弹人"] },
    { id: "trusty_weapon", keys: ["可靠武器"] },
    { id: "poltergeist", keys: ["吵闹鬼"] },
    { id: "ultimate_recursion", keys: ["终极循环往复"] },
    { id: "hands_off_the_talent", keys: ["远射天资"] },
    { id: "flash2", keys: ["闪闪现现"] },
  ],
  items: [
    { id: "3020", keys: ["法师之靴","法穿鞋"] },
    { id: "3006", keys: ["狂战士胫甲","攻速鞋"] },
    { id: "3158", keys: ["明朗之靴","cd鞋","明朗鞋","CD鞋"] },
    { id: "3047", keys: ["铁板靴","布甲鞋"] },
    { id: "3111", keys: ["水银之靴","魔抗鞋","水银鞋"] },
    { id: "6653", keys: ["兰德里的折磨","大面具","面具"] },
    { id: "2503", keys: ["黯炎火炬","黑火炬"] },
    { id: "4645", keys: ["影焰","法爆斩杀"] },
    { id: "3089", keys: ["灭世者的死亡之帽","大帽","帽子"] },
    { id: "3157", keys: ["中娅沙漏","金身","中娅"] },
    { id: "3116", keys: ["瑞莱的冰晶节杖","冰杖"] },
    { id: "3135", keys: ["虚空之杖","法穿棒"] },
    { id: "3165", keys: ["莫雷洛秘典","鬼书","鬼书重伤"] },
    { id: "6655", keys: ["卢登的配枪","卢登","卢登的回声","卢登的回","卢登回声"] },
    { id: "3031", keys: ["无尽之刃","无尽"] },
    { id: "6672", keys: ["海妖杀手","海妖"] },
    { id: "3085", keys: ["卢安娜的飓风","飓风"] },
    { id: "3036", keys: ["多米尼克领主的致意","大穿甲"] },
    { id: "3033", keys: ["凡性的提醒","重伤穿甲"] },
    { id: "3153", keys: ["破败王者之刃","破败"] },
    { id: "3124", keys: ["鬼索的狂暴之刃","羊刀"] },
    { id: "3091", keys: ["智慧末刃"] },
    { id: "3042", keys: ["魔宗","魔切"] },
    { id: "3078", keys: ["三相之力","三相"] },
    { id: "6694", keys: ["赛瑞尔达的怨恨","赛瑞尔达","减速穿甲"] },
    { id: "6676", keys: ["收集者"] },
    { id: "3142", keys: ["幽梦之灵","幽梦"] },
    { id: "6698", keys: ["亵渎九头蛇","穿甲九头蛇","亵渎九头","亵渎"] },
    { id: "3084", keys: ["心之钢"] },
    { id: "2502", keys: ["无终恨意"] },
    { id: "3068", keys: ["日炎圣盾","日炎"] },
    { id: "2501", keys: ["霸王血铠","血铠"] },
    { id: "3065", keys: ["振奋盔甲","绿甲"] },
    { id: "3075", keys: ["荆棘之甲","反甲","反甲重伤"] },
    { id: "6610", keys: ["焚天"] },
    { id: "3083", keys: ["狂徒铠甲","狂徒"] },
    { id: "3504", keys: ["炽热香炉","香炉"] },
    { id: "6617", keys: ["月石再生器","月石"] },
    { id: "3107", keys: ["救赎"] },
    { id: "6333", keys: ["死亡之舞","死舞"] },
    { id: "3748", keys: ["巨型九头蛇","巨九"] },
    { id: "3161", keys: ["朔极之矛","青龙刀","朔极"] },
    { id: "3094", keys: ["疾射火炮","火炮"] },
    { id: "3072", keys: ["饮血剑","饮血"] },
    { id: "4628", keys: ["视界专注","视界"] },
    { id: "3003", keys: ["大天使之杖","大天使","炽天使"] },
    { id: "1001", keys: ["鞋子","草鞋"] },
    { id: "1004", keys: ["仙女护符"] },
    { id: "1006", keys: ["治疗宝珠"] },
    { id: "1011", keys: ["巨人腰带"] },
    { id: "1018", keys: ["灵巧披风"] },
    { id: "1026", keys: ["爆裂魔杖"] },
    { id: "1027", keys: ["蓝水晶"] },
    { id: "1028", keys: ["红水晶"] },
    { id: "1029", keys: ["布甲"] },
    { id: "1031", keys: ["锁子甲"] },
    { id: "1033", keys: ["抗魔斗篷"] },
    { id: "1036", keys: ["长剑"] },
    { id: "1037", keys: ["十字镐"] },
    { id: "1038", keys: ["暴风之剑","暴风大剑"] },
    { id: "1042", keys: ["短剑"] },
    { id: "1043", keys: ["反曲之弓"] },
    { id: "1052", keys: ["增幅典籍"] },
    { id: "1053", keys: ["吸血鬼节杖","吸血鬼节","吸血节杖"] },
    { id: "1054", keys: ["多兰之盾","多兰盾"] },
    { id: "1055", keys: ["多兰之刃","多兰刃"] },
    { id: "1056", keys: ["多兰之戒","多兰戒"] },
    { id: "1057", keys: ["负极斗篷"] },
    { id: "1058", keys: ["无用大棒"] },
    { id: "1086", keys: ["多兰之弓"] },
    { id: "1120", keys: ["多兰之盔"] },
    { id: "123430", keys: ["毁坏仪式"] },
    { id: "124011", keys: ["花晓之剑"] },
    { id: "126697", keys: ["狂妄"] },
    { id: "2003", keys: ["生命药水","红药"] },
    { id: "2019", keys: ["钢铁印章"] },
    { id: "2020", keys: ["残暴之力"] },
    { id: "2021", keys: ["掘道钻头"] },
    { id: "2022", keys: ["荧尘"] },
    { id: "2031", keys: ["复用型药水","复用型药","复用药水"] },
    { id: "2051", keys: ["守护者号角","守护者号","守护号角"] },
    { id: "2065", keys: ["舒瑞娅的战歌","舒瑞娅","舒瑞娅战歌","战歌"] },
    { id: "2138", keys: ["钢铁合剂"] },
    { id: "2139", keys: ["巫术合剂"] },
    { id: "2140", keys: ["愤怒合剂"] },
    { id: "2141", keys: ["帽子饮品"] },
    { id: "228002", keys: ["沃格勒特的巫师帽","沃格勒特","巫师帽"] },
    { id: "2420", keys: ["探索者的护臂","探索者","探索者护臂"] },
    { id: "2421", keys: ["碎裂的护臂","碎裂的护","碎裂护臂"] },
    { id: "2504", keys: ["败魔"] },
    { id: "2508", keys: ["命定灰烬"] },
    { id: "2510", keys: ["黄昏与黎明","黄昏与黎","黄昏黎明"] },
    { id: "2512", keys: ["猎魔人弩箭","猎魔人弩","猎魔弩"] },
    { id: "2517", keys: ["无穷饥渴"] },
    { id: "2522", keys: ["实现器"] },
    { id: "2523", keys: ["海克斯镜片 C44","海克斯镜","C44镜片"] },
    { id: "2524", keys: ["班德尔音管","班德尔音","班德尔管"] },
    { id: "2525", keys: ["原生质护带","原生质护","原生护带"] },
    { id: "2526", keys: ["耳语头环"] },
    { id: "3004", keys: ["魔宗","魔切"] },
    { id: "3008", keys: ["暴食胫甲"] },
    { id: "3009", keys: ["轻灵之靴","三速鞋"] },
    { id: "3024", keys: ["冰川圆盾"] },
    { id: "3032", keys: ["育恩塔尔荒野箭","育恩塔尔","荒野箭"] },
    { id: "3035", keys: ["最后的轻语","最后的轻","轻语"] },
    { id: "3039", keys: ["阿塔玛的清算","阿塔玛","阿塔玛清算"] },
    { id: "3044", keys: ["净蚀"] },
    { id: "3046", keys: ["幻影之舞","绿叉"] },
    { id: "3050", keys: ["基克的聚合","基克的聚","基克聚合","基克"] },
    { id: "3051", keys: ["缚炉之斧"] },
    { id: "3053", keys: ["斯特拉克的挑战护手","血手"] },
    { id: "3057", keys: ["耀光"] },
    { id: "3066", keys: ["带翼的月板甲","带翼的月","带翼月板甲","月板甲"] },
    { id: "3067", keys: ["燃烧宝石"] },
    { id: "3070", keys: ["女神之泪","女神泪"] },
    { id: "3071", keys: ["黑色切割者","黑切"] },
    { id: "3073", keys: ["海克斯注力刚壁","海克斯注","注力刚壁"] },
    { id: "3074", keys: ["贪欲九头蛇","贪欲"] },
    { id: "3076", keys: ["棘刺背心"] },
    { id: "3077", keys: ["提亚马特"] },
    { id: "3082", keys: ["守望者铠甲","守望者铠"] },
    { id: "3086", keys: ["狂热"] },
    { id: "3087", keys: ["斯塔缇克电刃","电刀"] },
    { id: "3095", keys: ["岚切"] },
    { id: "3100", keys: ["巫妖之祸","巫妖"] },
    { id: "3102", keys: ["女妖面纱","女妖"] },
    { id: "3108", keys: ["恶魔法典"] },
    { id: "3109", keys: ["骑士之誓"] },
    { id: "3110", keys: ["冰霜之心","冰心"] },
    { id: "3112", keys: ["守护者法球","守护者法","守护法球"] },
    { id: "3113", keys: ["以太精魂"] },
    { id: "3114", keys: ["禁忌雕像"] },
    { id: "3115", keys: ["纳什之牙","纳什"] },
    { id: "3118", keys: ["残疫"] },
    { id: "3119", keys: ["凛冬之临","末日寒冬"] },
    { id: "3123", keys: ["死刑宣告"] },
    { id: "3133", keys: ["考尔菲德的战锤","考尔菲德","战锤"] },
    { id: "3134", keys: ["锯齿短匕"] },
    { id: "3137", keys: ["蜕生"] },
    { id: "3139", keys: ["水银弯刀"] },
    { id: "3140", keys: ["水银饰带"] },
    { id: "3143", keys: ["兰顿之兆","兰顿"] },
    { id: "3144", keys: ["斥候弹弓"] },
    { id: "3145", keys: ["海克斯科技发电机","海克斯科","发电机"] },
    { id: "3146", keys: ["海克斯科技枪刃","海克斯科","科技枪"] },
    { id: "3147", keys: ["幽魂面具"] },
    { id: "3152", keys: ["海克斯科技火箭腰带","推推棒","火箭腰带"] },
    { id: "3155", keys: ["海克斯饮魔刀","海克斯饮","小饮魔刀"] },
    { id: "3156", keys: ["玛莫提乌斯之噬","饮魔刀","大饮魔刀"] },
    { id: "3177", keys: ["守护者之刃","守护者","守护之刃"] },
    { id: "3179", keys: ["黯影阔剑","排眼刀"] },
    { id: "3181", keys: ["破舰者"] },
    { id: "3184", keys: ["守护者战锤","守护者战","守护战锤"] },
    { id: "3190", keys: ["钢铁烈阳之匣","钢铁烈阳","鸟盾"] },
    { id: "3211", keys: ["幽魂斗篷"] },
    { id: "3222", keys: ["米凯尔的祝福","米凯尔","米凯尔祝福","坩埚"] },
    { id: "3302", keys: ["界弓"] },
    { id: "3330", keys: ["草间人"] },
    { id: "3363", keys: ["远见改造"] },
    { id: "3508", keys: ["夺萃之镰","夺萃","吸蓝刀"] },
    { id: "3599", keys: ["卡莉丝塔的黑色长矛","卡莉丝塔","黑色长矛"] },
    { id: "3600", keys: ["卡莉丝塔的黑色长矛","卡莉丝塔","黑色长矛"] },
    { id: "3742", keys: ["亡者的板甲","亡者的板","亡者板甲","板甲"] },
    { id: "3801", keys: ["晶体护腕"] },
    { id: "3802", keys: ["遗失的章节","遗失的章","遗失章节"] },
    { id: "3803", keys: ["万世催化石","万世催化","催化石"] },
    { id: "3814", keys: ["夜之锋刃"] },
    { id: "3916", keys: ["湮灭宝珠"] },
    { id: "4003", keys: ["救生索"] },
    { id: "4004", keys: ["幽魂弯刀"] },
    { id: "4005", keys: ["帝国指令"] },
    { id: "4401", keys: ["自然之力"] },
    { id: "4629", keys: ["星界驱驰","星界"] },
    { id: "4630", keys: ["枯萎珠宝"] },
    { id: "4632", keys: ["翠绿屏障"] },
    { id: "4633", keys: ["裂隙制造者","裂隙制造","峡谷制造"] },
    { id: "4642", keys: ["班德尔玻璃镜","班德尔玻","班德尔镜"] },
    { id: "4646", keys: ["风暴狂涌"] },
    { id: "6032", keys: ["属性加成","属性锻体"] },
    { id: "6609", keys: ["炼金朋克链锯剑","炼金朋克","链锯剑"] },
    { id: "6616", keys: ["流水法杖","流水杖"] },
    { id: "6620", keys: ["海力亚的回响","海力亚","海力亚回响"] },
    { id: "6621", keys: ["黎明核心"] },
    { id: "6631", keys: ["挺进破坏者","挺进"] },
    { id: "6657", keys: ["时光之杖","时光","时光杖"] },
    { id: "6660", keys: ["斑比的熔渣","斑比的熔","斑比熔渣","熔渣"] },
    { id: "6662", keys: ["冰脉护手","冰拳"] },
    { id: "6664", keys: ["璀璨回响"] },
    { id: "6665", keys: ["千变者贾修","千变者贾","贾修"] },
    { id: "6670", keys: ["正午箭袋"] },
    { id: "6673", keys: ["不朽盾弓","盾弓"] },
    { id: "6675", keys: ["纳沃利烁刃","纳沃利烁","迅刃"] },
    { id: "6690", keys: ["剑翎"] },
    { id: "6692", keys: ["星蚀"] },
    { id: "6695", keys: ["巨蛇之牙","巨蛇破盾"] },
    { id: "6696", keys: ["公理圆弧"] },
    { id: "6699", keys: ["电震涡流剑","电震涡流","电震剑"] },
    { id: "8010", keys: ["放血者的诅咒","放血者","放血者诅咒","放血诅咒"] },
    { id: "8020", keys: ["深渊面具","深渊"] },
  ],
};

function isAuthorizedAdmin(openid) {
  const raw = process.env.ADMIN_OPENIDS || '';
  const allowList = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return allowList.length > 0 && allowList.includes(openid);
}

function resolveIdsFromMentions(nameList, rawCorpus, entries, maxCount = 6) {
  const found = [];
  const lowerCorpus = String(rawCorpus || '').toLowerCase();
  const normalizedNames = (Array.isArray(nameList) ? nameList : [])
    .map((s) => String(s || '').trim().toLowerCase())
    .filter(Boolean);

  // 1) 先按 AI 提取的明确名称匹配
  for (const targetName of normalizedNames) {
    for (const entry of entries) {
      if (found.includes(entry.id)) continue;
      const hit = entry.keys.some((k) => {
        const lk = k.toLowerCase();
        return targetName === lk || targetName.includes(lk) || lk.includes(targetName);
      });
      if (hit) {
        found.push(entry.id);
        break;
      }
    }
    if (found.length >= maxCount) return found;
  }

  // 2) 再从原始投喂文本中补充扫描关键词（即使未配 DeepSeek 也能提取出标准 ID）
  if (lowerCorpus) {
    for (const entry of entries) {
      if (found.includes(entry.id)) continue;
      if (entry.keys.some((k) => lowerCorpus.includes(k.toLowerCase()))) {
        found.push(entry.id);
        if (found.length >= maxCount) break;
      }
    }
  }

  return found;
}

/**
 * 将投喂记录（无论是否有 DeepSeek extractedDraft）转换为结构完整、带标准实体 ID 的 ComboBuild
 */
function buildApprovedComboFromSubmission(submissionId, sub, currentPatch = '16.24', lexicon = BASE_LEXICON) {
  const rawDraft = (sub && (sub.extractedDraft || sub.extractedCombo)) || null;
  const draft = rawDraft && typeof rawDraft === 'object' ? rawDraft : {};
  const rawCorpus = `${(sub && sub.championHint) || ''} ${(sub && sub.rawText) || ''}`.trim();

  const championIds =
    Array.isArray(draft.championIds) && draft.championIds.length > 0
      ? draft.championIds
      : resolveIdsFromMentions(draft.championNames, rawCorpus, lexicon.champions, 5);
  const coreAugmentIds =
    Array.isArray(draft.coreAugmentIds) && draft.coreAugmentIds.length > 0
      ? draft.coreAugmentIds
      : resolveIdsFromMentions(draft.coreAugmentNames, rawCorpus, lexicon.augments, 4);
  const coreItemIds =
    Array.isArray(draft.coreItemIds) && draft.coreItemIds.length > 0
      ? draft.coreItemIds
      : resolveIdsFromMentions(draft.coreItemNames, rawCorpus, lexicon.items, 5);
  const bonusAugmentIds = Array.isArray(draft.bonusAugmentIds) ? draft.bonusAugmentIds : [];

  const validStyles = ['爆发', '无限火力', '特效机关枪', '不死战神', '整活黑科技', '刺客秒杀'];
  const styleTag = validStyles.includes(draft.styleTag) ? draft.styleTag : '整活黑科技';

  const validEnemyTags = ['tanks', 'fighters', 'squishy', 'immobile', 'healing', 'assassins'];
  const counterEnemyComps = Array.isArray(draft.counterEnemyComps)
    ? draft.counterEnemyComps.filter((t) => validEnemyTags.includes(t))
    : [];
  if (counterEnemyComps.length === 0) {
    if (/肉|坦克|前排/.test(rawCorpus)) counterEnemyComps.push('tanks');
    if (/脆皮|秒杀|核弹/.test(rawCorpus)) counterEnemyComps.push('squishy');
    if (/奶|回复|回血/.test(rawCorpus)) counterEnemyComps.push('healing');
    if (counterEnemyComps.length === 0) counterEnemyComps.push('squishy');
  }

  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const cst = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;

  const fallbackTitle =
    sub && sub.championHint
      ? `${sub.championHint}玩家精选黑科技`
      : '社区精选黑科技套路';

  const gameplay =
    Array.isArray(draft.gameplay) && draft.gameplay.length > 0
      ? draft.gameplay
      : String((sub && sub.rawText) || '')
          .split(/[\n。；;]+/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 4);

  return {
    id: `usr_${submissionId}`,
    name: draft.name || fallbackTitle,
    subtitle: draft.subtitle || String((sub && sub.rawText) || '').slice(0, 44),
    styleTag,
    difficulty: '中等',
    funScore: 5,
    winPower: 4,
    coreAugmentIds,
    bonusAugmentIds,
    championIds,
    coreItemIds,
    situationalItemIds: Array.isArray(draft.situationalItemIds) ? draft.situationalItemIds : [],
    anvilPriorities: Array.isArray(draft.anvilPriorities) ? draft.anvilPriorities : [],
    allySynergy:
      Array.isArray(draft.allySynergy) && draft.allySynergy.length > 0
        ? draft.allySynergy
        : ['灵活百搭，根据阵容补控制或前排'],
    counterEnemyComps,
    avoidEnemyComps: Array.isArray(draft.avoidEnemyComps) ? draft.avoidEnemyComps : [],
    gameplay: gameplay.length > 0 ? gameplay : ['实战投喂精选构筑'],
    counters: draft.counters || '',
    provenance: {
      gamePatch: currentPatch,
      generatedAt: (sub && sub.generatedAt) || cst,
      verifiedAt: cst,
      freshness: 'current',
      sources:
        draft.provenance && Array.isArray(draft.provenance.sources) && draft.provenance.sources.length > 0
          ? draft.provenance.sources
          : [
              {
                type: 'user_submit',
                label: '社区投喂 / 多源采集 · 维护者审核上线',
                refUrl: (sub && sub.sourceUrl) || '',
              },
            ],
    },
  };
}

async function getGlobalConfig() {
  const fallback = {
    currentPatch: '16.24',
    bundleFileId: '',
    autoRemoveRule: { enabled: true, netDislikesThreshold: 50 },
  };
  try {
    const cfg = await db.collection('meta_config').doc('global').get();
    if (cfg && cfg.data) {
      return { ...fallback, ...cfg.data };
    }
  } catch (e) {
    // ignore
  }
  return fallback;
}

async function loadExtendedLexicon(bundleFileId) {
  if (!bundleFileId) return BASE_LEXICON;
  try {
    const fileRes = await cloud.downloadFile({ fileID: bundleFileId });
    const bundle = JSON.parse(fileRes.fileContent.toString('utf8'));
    const champions = [...BASE_LEXICON.champions];
    for (const c of bundle.champions || []) {
      if (c && c.id && !champions.some((x) => x.id === c.id)) {
        champions.push({
          id: c.id,
          keys: [c.title, c.name, ...(c.aliases || [])].filter(Boolean),
        });
      }
    }
    const augments = [...BASE_LEXICON.augments];
    for (const a of bundle.augments || []) {
      if (a && a.id && !augments.some((x) => x.id === a.id)) {
        augments.push({
          id: a.id,
          keys: [a.name, ...(a.aliases || [])].filter(Boolean),
        });
      }
    }
    const items = [...BASE_LEXICON.items];
    for (const [id, it] of Object.entries(bundle.items || {})) {
      if (it && !items.some((x) => x.id === id)) {
        items.push({
          id,
          keys: [it.name, it.shortTag].filter(Boolean),
        });
      }
    }
    return { champions, augments, items };
  } catch (e) {
    return BASE_LEXICON;
  }
}

const CLOUD_BOOT_IDS = new Set(['3020', '3006', '3158', '3047', '3111', '3009', '3117', '2422']);

function buildCloudSituationalClause(itemId, itemName) {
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

function mergeCloudComboIntoTarget(base, incoming, currentPatch, lexicon = BASE_LEXICON) {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  const cst = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC+8`;

  const sharedCoreAugs = (base.coreAugmentIds || []).filter((id) =>
    (incoming.coreAugmentIds || []).includes(id)
  );
  const nextCoreAugs = sharedCoreAugs.length > 0 ? sharedCoreAugs : [...(base.coreAugmentIds || [])];
  const diffAugs = [...(base.coreAugmentIds || []), ...(incoming.coreAugmentIds || [])].filter(
    (id) => !nextCoreAugs.includes(id)
  );
  const nextBonusAugs = Array.from(
    new Set([...diffAugs, ...(base.bonusAugmentIds || []), ...(incoming.bonusAugmentIds || [])])
  )
    .filter((id) => !nextCoreAugs.includes(id))
    .slice(0, 5);

  const baseBoot = (base.coreItemIds || []).find((id) => CLOUD_BOOT_IDS.has(id)) || '';
  const incBoot = (incoming.coreItemIds || []).find((id) => CLOUD_BOOT_IDS.has(id)) || '';
  const primaryBoot = baseBoot || incBoot;
  const extraBoot = baseBoot && incBoot && baseBoot !== incBoot ? incBoot : '';

  const baseMajors = (base.coreItemIds || []).filter((id) => !CLOUD_BOOT_IDS.has(id));
  const incMajors = (incoming.coreItemIds || []).filter((id) => !CLOUD_BOOT_IDS.has(id));
  const sharedMajors = baseMajors.filter((id) => incMajors.includes(id));
  const baseOnly = baseMajors.filter((id) => !incMajors.includes(id));
  const incOnly = incMajors.filter((id) => !baseMajors.includes(id));

  const targetCount = Math.min(4, Math.max(sharedMajors.length, Math.min(baseMajors.length, 3)));
  const nextMajors = [...sharedMajors];
  for (const id of [...baseOnly, ...incOnly]) {
    if (nextMajors.length >= targetCount) break;
    if (!nextMajors.includes(id)) nextMajors.push(id);
  }
  const nextCoreItems = primaryBoot ? [primaryBoot, ...nextMajors] : nextMajors;
  const leftover = [...baseOnly, ...incOnly, ...(extraBoot ? [extraBoot] : [])].filter(
    (id) => !nextCoreItems.includes(id)
  );
  const nextSituationalItems = Array.from(
    new Set([...leftover, ...(base.situationalItemIds || []), ...(incoming.situationalItemIds || [])])
  )
    .filter((id) => !nextCoreItems.includes(id))
    .slice(0, 4);

  const itemNameMap = new Map(
    ((lexicon && lexicon.items) || []).map((entry) => [entry.id, (entry.keys && entry.keys[0]) || entry.id])
  );
  let nextCounters = base.counters || incoming.counters || '';
  for (const sitId of leftover) {
    const itemName = itemNameMap.get(sitId);
    if (itemName && !nextCounters.includes(itemName)) {
      const clause = buildCloudSituationalClause(sitId, itemName);
      nextCounters = nextCounters ? `${nextCounters}；${clause}` : clause;
    }
  }

  const nextChamps = Array.from(
    new Set([...(base.championIds || []), ...(incoming.championIds || [])])
  ).slice(0, 6);

  const seenSrc = new Set();
  const nextSources = [];
  for (const s of [...(base.provenance?.sources || []), ...(incoming.provenance?.sources || [])]) {
    if (!s) continue;
    const k = (s.refUrl || `${s.type}:${s.label}`).toLowerCase();
    if (!seenSrc.has(k)) {
      seenSrc.add(k);
      nextSources.push(s);
    }
  }

  return {
    ...base,
    coreAugmentIds: nextCoreAugs,
    bonusAugmentIds: nextBonusAugs,
    championIds: nextChamps,
    coreItemIds: nextCoreItems,
    situationalItemIds: nextSituationalItems,
    counters: nextCounters,
    provenance: {
      ...(base.provenance || {}),
      gamePatch: currentPatch,
      verifiedAt: cst,
      freshness: 'current',
      sources: nextSources,
    },
  };
}

exports.BASE_LEXICON = BASE_LEXICON;
exports.buildApprovedComboFromSubmission = buildApprovedComboFromSubmission;
exports.mergeCloudComboIntoTarget = mergeCloudComboIntoTarget;

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext();
  const { action } = event || {};

  if (!isAuthorizedAdmin(OPENID)) {
    return {
      ok: false,
      isAdmin: false,
      message: `无维护者权限（请将你的 OpenID: ${OPENID || 'unknown'} 加入云函数环境变量 ADMIN_OPENIDS）`,
    };
  }

  const globalCfg = await getGlobalConfig();
  const currentPatch = globalCfg.currentPatch || '16.24';

  if (action === 'listDashboard') {
    const threshold = Number(
      (globalCfg.autoRemoveRule && globalCfg.autoRemoveRule.netDislikesThreshold) || 50
    );

    let submissions = [];
    try {
      const subRes = await db
        .collection('combo_submissions')
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get();
      submissions = subRes.data || [];
    } catch (e) {
      submissions = [];
    }

    let removedTargets = [];
    try {
      const rmRes = await db
        .collection('feedback_stats')
        .where({ status: 'auto_removed', gamePatch: currentPatch })
        .limit(100)
        .get();
      removedTargets = (rmRes.data || []).map((item) => {
        const patch = item.gamePatch || currentPatch;
        return {
          ...item,
          gamePatch: patch,
          rowKey: item._id || `${item.targetId}_${patch}`,
        };
      });
    } catch (e) {
      removedTargets = [];
    }

    return {
      ok: true,
      isAdmin: true,
      threshold,
      submissions,
      removedTargets,
    };
  }

  if (action === 'updateThreshold') {
    const val = Number(event.threshold);
    if (!val || val < 1) {
      return { ok: false, message: '阈值必须是大于 0 的整数' };
    }
    try {
      await db.collection('meta_config').doc('global').update({
        data: {
          'autoRemoveRule.netDislikesThreshold': val,
          'autoRemoveRule.enabled': true,
        },
      });
    } catch (e) {
      await db.collection('meta_config').doc('global').set({
        data: {
          currentPatch,
          autoRemoveRule: { enabled: true, netDislikesThreshold: val },
        },
      });
    }
    return { ok: true, threshold: val };
  }

  if (action === 'reviewSubmission') {
    const {
      submissionId,
      decision,
      similarTargetId: explicitTargetId,
      submissionPayload,
      targetBaseCombo,
    } = event;
    if (!submissionId || !['approved', 'merged', 'rejected'].includes(decision)) {
      return { ok: false, message: '参数无效' };
    }

    let sub = null;
    try {
      const subSnap = await db.collection('combo_submissions').doc(submissionId).get();
      sub = subSnap && subSnap.data ? subSnap.data : null;
    } catch (e) {
      sub = null;
    }
    if (!sub && submissionPayload && typeof submissionPayload === 'object') {
      sub = submissionPayload;
    }

    try {
      await db.collection('combo_submissions').doc(submissionId).update({
        data: {
          auditStatus: decision,
          reviewedAt: db.serverDate(),
        },
      });
    } catch (e) {
      if (sub) {
        const { id: _ignoreId, _id: _ignoreDocId, ...restSub } = sub;
        await db.collection('combo_submissions').doc(submissionId).set({
          data: {
            ...restSub,
            auditStatus: decision,
            createdAt: db.serverDate(),
            reviewedAt: db.serverDate(),
          },
        });
      }
    }

    if (decision === 'rejected' || decision === 'merged') {
      try {
        await db.collection('approved_combos').doc(`usr_${submissionId}`).remove();
      } catch (e) {
        // ignore if standalone doc did not exist
      }
    }

    if ((decision === 'approved' || decision === 'merged') && sub) {
      const lexicon = await loadExtendedLexicon(globalCfg.bundleFileId);
      const comboDoc = buildApprovedComboFromSubmission(submissionId, sub, currentPatch, lexicon);
      const targetComboId = explicitTargetId || sub.similarTargetId || '';

      if (decision === 'merged' && targetComboId) {
        let baseCombo = null;
        try {
          const existingApproved = await db.collection('approved_combos').doc(targetComboId).get();
          if (existingApproved && existingApproved.data) {
            baseCombo = existingApproved.data;
          }
        } catch (e) {
          baseCombo = null;
        }
        if (!baseCombo && globalCfg.bundleFileId) {
          try {
            const fileRes = await cloud.downloadFile({ fileID: globalCfg.bundleFileId });
            const bundle = JSON.parse(fileRes.fileContent.toString('utf8'));
            baseCombo = (bundle.combos || []).find((c) => c.id === targetComboId) || null;
          } catch (e) {
            baseCombo = null;
          }
        }
        if (!baseCombo && targetBaseCombo && targetBaseCombo.id === targetComboId) {
          baseCombo = targetBaseCombo;
        }

        if (baseCombo) {
          const mergedDoc = mergeCloudComboIntoTarget(baseCombo, comboDoc, currentPatch, lexicon);
          await db.collection('approved_combos').doc(targetComboId).set({
            data: {
              ...mergedDoc,
              approvedAt: db.serverDate(),
            },
          });
          return { ok: true, mergedInto: targetComboId };
        }
      }

      await db.collection('approved_combos').doc(comboDoc.id).set({
        data: {
          ...comboDoc,
          approvedAt: db.serverDate(),
        },
      });
    }

    return { ok: true };
  }

  if (action === 'restoreTarget') {
    const { targetId } = event;
    const targetPatch = event.gamePatch || currentPatch;
    if (!targetId) return { ok: false, message: '缺少 targetId' };

    await db
      .collection('feedback_stats')
      .where({ targetId, gamePatch: targetPatch })
      .update({
        data: {
          status: 'active',
          likes: 0,
          dislikes: 0,
          removedReason: '',
          restoredAt: db.serverDate(),
        },
      });

    // 同步清理当前版本该条目的历史旧投票明细，避免旧点踩记录残留导致计数错位
    try {
      await db.collection('user_votes').where({ targetId, gamePatch: targetPatch }).remove();
    } catch (e) {
      // ignore if collection empty
    }

    return { ok: true };
  }

  return { ok: false, message: '未知管理操作' };
};
