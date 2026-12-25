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
    { id: "jeweled_gauntlet", keys: ["珠光护手","宝石手套","法爆","珠光"] },
    { id: "eureka", keys: ["尤里卡","灵光一闪"] },
    { id: "cant_touch_this", keys: ["你摸不到","别想碰我","无敌大招","摸不到"] },
    { id: "blade_waltz", keys: ["利刃华尔兹","华尔兹","利刃","剑姬老R"] },
    { id: "infernal_conduit", keys: ["炼狱导管","导管","炼狱","烧烤"] },
    { id: "dual_wield", keys: ["双刀流","双刀","双持","特效流"] },
    { id: "goliath", keys: ["歌利亚巨人","歌利亚","大巨人","变大"] },
    { id: "giant_slayer", keys: ["巨人杀手","巨杀","缩小"] },
    { id: "glass_cannon", keys: ["玻璃大炮","大炮","脆皮炮台"] },
    { id: "culling", keys: ["砍伤","真伤普攻"] },
    { id: "apex_inventor", keys: ["尖端发明家","发明家","装备CD","尖端"] },
    { id: "its_killing_time", keys: ["杀戮时间到了","杀戮时间","劫大招"] },
    { id: "vampirism", keys: ["吸血习性","全能吸血","吸血"] },
    { id: "celestial_body", keys: ["星界躯体","星界","加血"] },
    { id: "magic_missile", keys: ["魔法飞弹","飞弹","追踪导弹"] },
    { id: "phenomenal_evil", keys: ["邪恶化身","全能灵魂","超凡邪恶","叠法强","全能灵魂 / 邪恶化身","邪恶"] },
    { id: "flashy", keys: ["闪光侠","三闪","多段闪现"] },
    { id: "cheating_recall", keys: ["作弊！我能回城","作弊我能回城","回城","作弊回城"] },
    { id: "deft", keys: ["敏捷","灵巧","加攻速"] },
    { id: "erosion", keys: ["侵蚀","减双抗","破甲"] },
    { id: "first_aid_kit", keys: ["急救包","治疗加成","奶盾"] },
    { id: "buff_buddies", keys: ["增益伙伴","双buff","红蓝buff","红蓝Buff","双Buff"] },
    { id: "blunt_force", keys: ["钝击之力","加攻击","钝击"] },
    { id: "adapt", keys: ["攻防转化","适应之力","物理转魔法","物转法","攻防转化 / 适应之力","AD转AP","双修"] },
    { id: "dive_bomber", keys: ["俯冲轰炸","自爆","炸弹人"] },
    { id: "adamant", keys: ["坚定","控加抗性"] },
    { id: "mystic_punch", keys: ["秘术冲拳","冲拳"] },
    { id: "ethereal_weapon", keys: ["虚幻武器","技能特效"] },
    { id: "scopiest_weapons", keys: ["最万用的瞄准镜","万用瞄准镜","瞄准镜"] },
    { id: "its_critical", keys: ["关键暴击"] },
    { id: "skilled_sniper", keys: ["老练狙神","狙神"] },
    { id: "typhoon", keys: ["台风","小飓风"] },
    { id: "masterof_duality", keys: ["物法皆修","双修大师"] },
    { id: "firebrand", keys: ["火上浇油"] },
    { id: "esc_apade", keys: ["魔法转物理","法转物"] },
    { id: "courageofthe_colossus", keys: ["巨像的勇气","巨像"] },
    { id: "slow_cooker", keys: ["慢炖","高压锅"] },
    { id: "impassable", keys: ["不动如山"] },
    { id: "trueshot_prodigy", keys: ["精准奇才","自动弹幕"] },
    { id: "spellwake", keys: ["法术苏醒","地裂震波"] },
    { id: "mindto_matter", keys: ["由心及物"] },
    { id: "big_brain", keys: ["超强大脑"] },
    { id: "accelerating_sorcery", keys: ["加速巫术"] },
    { id: "aim_for_the_head", keys: ["瞄准脑袋"] },
    { id: "all_for_you", keys: ["全心为你"] },
    { id: "and_my_axe", keys: ["还有我的斧头！"] },
    { id: "augmented_power", keys: ["强化之能量"] },
    { id: "backto_basics", keys: ["回归基本功"] },
    { id: "bannerof_command", keys: ["号令之旗"] },
    { id: "blood_brother", keys: ["血亲兄弟"] },
    { id: "bodyguard", keys: ["保镖"] },
    { id: "bravestofthe_brave", keys: ["勇中最勇"] },
    { id: "bread_and_butter", keys: ["面包和黄油"] },
    { id: "bread_and_cheese", keys: ["面包和奶酪"] },
    { id: "bread_and_jam", keys: ["面包和果酱"] },
    { id: "bread_sandwich", keys: ["面包三明治"] },
    { id: "cannon_fodder", keys: ["炮灰"] },
    { id: "castle", keys: ["王车易位"] },
    { id: "center_of_the_universe", keys: ["星原之准"] },
    { id: "cerberus", keys: ["地狱三头犬"] },
    { id: "chauffeur", keys: ["专属司机"] },
    { id: "circleof_death", keys: ["死亡之环"] },
    { id: "clothesline", keys: ["晾衣绳"] },
    { id: "clown_college", keys: ["小丑学院"] },
    { id: "combo_master", keys: ["连招大师"] },
    { id: "contract_killer", keys: ["职业杀手"] },
    { id: "critical_healing", keys: ["会心治疗"] },
    { id: "dark_blessing", keys: ["黑暗赐福"] },
    { id: "dashing", keys: ["全凭身法"] },
    { id: "dawnbringers_resolve", keys: ["黎明使者的坚决"] },
    { id: "deathtouch", keys: ["死亡触摸"] },
    { id: "defensive_maneuvers", keys: ["防御计略"] },
    { id: "dematerialize", keys: ["去质"] },
    { id: "demons_dance", keys: ["魔鬼之舞"] },
    { id: "desecrator", keys: ["亵渎者"] },
    { id: "despoil", keys: ["剥夺"] },
    { id: "die_another_day", keys: ["择日赴死"] },
    { id: "divine_intervention", keys: ["神圣干预"] },
    { id: "dont_blink", keys: ["唯快不破"] },
    { id: "dont_chase", keys: ["请勿追击"] },
    { id: "doomsayer", keys: ["末日预言者"] },
    { id: "draw_your_sword", keys: ["亮出你的剑"] },
    { id: "dreadbringer", keys: ["恐惧使者"] },
    { id: "earthwake", keys: ["大地苏醒"] },
    { id: "energetic", keys: ["能量充沛"] },
    { id: "executioner", keys: ["裁决使"] },
    { id: "extendo_arm", keys: ["弹簧飞爪"] },
    { id: "fallen_aegis", keys: ["堕落圣盾"] },
    { id: "fan_the_hammer", keys: ["连拨击锤"] },
    { id: "feelthe_burn", keys: ["感受燃烧"] },
    { id: "fey_magic", keys: ["精怪魔法"] },
    { id: "fire_sale", keys: ["火爆甩卖"] },
    { id: "firefox", keys: ["火狐"] },
    { id: "from_beginning_to_end", keys: ["有始有终"] },
    { id: "frost_wraith", keys: ["冰霜 幽灵"] },
    { id: "fruits_of_your_labor", keys: ["你的劳动果实"] },
    { id: "gamba_anvil", keys: ["财运锻造器"] },
    { id: "goredrink", keys: ["渴血"] },
    { id: "grievous_venom", keys: ["烈性毒液"] },
    { id: "guilty_pleasure", keys: ["恶趣味"] },
    { id: "hat_trick", keys: ["帽子戏法"] },
    { id: "heavy_hitter", keys: ["重量级打击手"] },
    { id: "hive_mind", keys: ["蜂巢思维"] },
    { id: "hold_very_still", keys: ["纹丝不动"] },
    { id: "holy_fire", keys: ["圣火"] },
    { id: "homeguard", keys: ["家园卫士"] },
    { id: "hybrid", keys: ["双管齐下"] },
    { id: "ice_cold", keys: ["冰寒"] },
    { id: "infernal_soul", keys: ["炼狱龙魂"] },
    { id: "juice_box", keys: ["果汁盒"] },
    { id: "keystone_conjurer", keys: ["基石法师"] },
    { id: "laser_eyes", keys: ["镭射眼"] },
    { id: "leg_day", keys: ["练腿日"] },
    { id: "light_warden", keys: ["光明守望者"] },
    { id: "lightem_up", keys: ["点亮他们！"] },
    { id: "lightning_strikes", keys: ["闪电打击"] },
    { id: "mad_scientist", keys: ["科学狂人"] },
    { id: "magical_girl", keys: ["魔法少女"] },
    { id: "marksmage", keys: ["神射法师"] },
    { id: "minionmancer", keys: ["仆从大师"] },
    { id: "mirror_image", keys: ["镜花水月"] },
    { id: "mountain_soul", keys: ["山脉龙魂"] },
    { id: "nesting_doll", keys: ["套娃"] },
    { id: "now_you_see_me", keys: ["位移魔术"] },
    { id: "numb_to_pain", keys: ["疼痛钝感"] },
    { id: "oathsworn", keys: ["誓约者"] },
    { id: "ocean_soul", keys: ["海洋龙魂"] },
    { id: "ok_boomerang", keys: ["回力OK镖"] },
    { id: "omni_soul", keys: ["全能龙魂"] },
    { id: "orbital_laser", keys: ["轨道镭射"] },
    { id: "outlaws_grit", keys: ["狂徒豪气"] },
    { id: "overflow", keys: ["溢流"] },
    { id: "pandoras_box", keys: ["潘朵拉的盒子"] },
    { id: "panic_room", keys: ["避难所"] },
    { id: "parasitic_mutation", keys: ["寄生突变"] },
    { id: "parasitic_relationship", keys: ["寄生关系"] },
    { id: "perseverance", keys: ["坚韧"] },
    { id: "prismatic_egg", keys: ["棱彩蛋"] },
    { id: "quantum_computing", keys: ["量子计算"] },
    { id: "quest_angelof_retribution", keys: ["任务：惩戒天使"] },
    { id: "quest_mad_hatter", keys: ["任务：疯狂帽子人"] },
    { id: "quest_rite_of_the_forge_god", keys: ["任务：熔铸之神的仪式"] },
    { id: "quest_steel_your_heart", keys: ["任务：钢化你心"] },
    { id: "quest_three_sacred_treasures", keys: ["任务：三圣宝"] },
    { id: "quest_urfs_champion", keys: ["任务：海牛阿福的勇士"] },
    { id: "quest_wooglets_witchcap", keys: ["任务：沃格勒特的巫师帽"] },
    { id: "rabble_rousing", keys: ["古式佳酿"] },
    { id: "raid_boss", keys: ["副本BOSS"] },
    { id: "recursion", keys: ["循环往复"] },
    { id: "repulsor", keys: ["退敌力场"] },
    { id: "restart", keys: ["重启"] },
    { id: "restless_restoration", keys: ["无休回复"] },
    { id: "righteous_fury", keys: ["正义之怒"] },
    { id: "searing_dawn", keys: ["炽烈黎明"] },
    { id: "self_destruct", keys: ["自我毁灭"] },
    { id: "serve_beyond_death", keys: ["超越死亡的效劳"] },
    { id: "shadow_runner", keys: ["暗影疾奔"] },
    { id: "shrink_ray", keys: ["缩小射线"] },
    { id: "silver_spoon", keys: ["银汤匙"] },
    { id: "slap_around", keys: ["扇巴掌"] },
    { id: "slime_time", keys: ["史莱姆时间"] },
    { id: "sonic_boom", keys: ["天音爆"] },
    { id: "soul_siphon", keys: ["灵魂虹吸"] },
    { id: "spin_to_win", keys: ["旋转至胜"] },
    { id: "spirit_link", keys: ["灵魂连接"] },
    { id: "stackosaurus_rex", keys: ["叠角龙"] },
    { id: "stats", keys: ["属性！"] },
    { id: "stats_on_stats", keys: ["属性叠属性！"] },
    { id: "stats_on_stats_on_stats", keys: ["属性叠属性叠属性！"] },
    { id: "summoner_revolution", keys: ["召唤师革新"] },
    { id: "summoners_roulette", keys: ["召唤师峡谷的轮盘"] },
    { id: "symbiotic_mutation", keys: ["共生突变"] },
    { id: "symphonyof_war", keys: ["战争交响乐"] },
    { id: "tank_engine", keys: ["坦克引擎"] },
    { id: "tank_it_or_leave_it", keys: ["会心防守"] },
    { id: "tap_dancer", keys: ["踢踏舞"] },
    { id: "the_brutalizer", keys: ["残暴之力"] },
    { id: "threadthe_needle", keys: ["穿针引线"] },
    { id: "tormentor", keys: ["折磨之叉"] },
    { id: "trailblazer", keys: ["引路者"] },
    { id: "transmute_chaos", keys: ["质变：混沌"] },
    { id: "transmute_gold", keys: ["质变：黄金阶"] },
    { id: "transmute_prismatic", keys: ["质变：棱彩阶"] },
    { id: "trickster_demon", keys: ["诡术恶魔"] },
    { id: "twice_thrice", keys: ["接二连三"] },
    { id: "ultimate_revolution", keys: ["终极刷新"] },
    { id: "ultimate_roulette", keys: ["终极转盘"] },
    { id: "ultimate_unstoppable", keys: ["终极不可阻挡"] },
    { id: "undying_guard", keys: ["不灭守护"] },
    { id: "unshackled", keys: ["解脱者"] },
    { id: "vanish", keys: ["遁入暗影"] },
    { id: "vengeance", keys: ["复仇"] },
    { id: "vulnerability", keys: ["易损"] },
    { id: "warmup_routine", keys: ["热身动作"] },
    { id: "well_be_right_back", keys: ["我们马上就回来"] },
    { id: "willing_sacrifice", keys: ["自愿牺牲"] },
    { id: "wisdomof_ages", keys: ["时光之智慧"] },
    { id: "witchful_thinking", keys: ["巫师式思考"] },
    { id: "with_haste", keys: ["急急小子"] },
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
    { id: "6698", keys: ["亵渎九头蛇","穿甲九头蛇","亵渎九头"] },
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
    { id: "1001", keys: ["鞋子"] },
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
    { id: "1038", keys: ["暴风之剑"] },
    { id: "1042", keys: ["短剑"] },
    { id: "1043", keys: ["反曲之弓"] },
    { id: "1052", keys: ["增幅典籍"] },
    { id: "1053", keys: ["吸血鬼节杖","吸血鬼节","吸血节杖"] },
    { id: "1054", keys: ["多兰之盾"] },
    { id: "1055", keys: ["多兰之刃"] },
    { id: "1056", keys: ["多兰之戒"] },
    { id: "1057", keys: ["负极斗篷"] },
    { id: "1058", keys: ["无用大棒"] },
    { id: "1086", keys: ["多兰之弓"] },
    { id: "1120", keys: ["多兰之盔"] },
    { id: "123430", keys: ["毁坏仪式"] },
    { id: "124011", keys: ["花晓之剑"] },
    { id: "126697", keys: ["狂妄"] },
    { id: "2003", keys: ["生命药水"] },
    { id: "2019", keys: ["钢铁印章"] },
    { id: "2020", keys: ["残暴之力"] },
    { id: "2021", keys: ["掘道钻头"] },
    { id: "2022", keys: ["荧尘"] },
    { id: "2031", keys: ["复用型药水","复用型药","复用药水"] },
    { id: "2051", keys: ["守护者号角","守护者号","守护号角"] },
    { id: "2065", keys: ["舒瑞娅的战歌","舒瑞娅","舒瑞娅战歌"] },
    { id: "2138", keys: ["钢铁合剂"] },
    { id: "2139", keys: ["巫术合剂"] },
    { id: "2140", keys: ["愤怒合剂"] },
    { id: "2141", keys: ["帽子饮品"] },
    { id: "228002", keys: ["沃格勒特的巫师帽","沃格勒特"] },
    { id: "2420", keys: ["探索者的护臂","探索者","探索者护臂"] },
    { id: "2421", keys: ["碎裂的护臂","碎裂的护","碎裂护臂"] },
    { id: "2504", keys: ["败魔"] },
    { id: "2508", keys: ["命定灰烬"] },
    { id: "2510", keys: ["黄昏与黎明","黄昏与黎"] },
    { id: "2512", keys: ["猎魔人弩箭","猎魔人弩"] },
    { id: "2517", keys: ["无穷饥渴"] },
    { id: "2522", keys: ["实现器"] },
    { id: "2523", keys: ["海克斯镜片 C44","海克斯镜"] },
    { id: "2524", keys: ["班德尔音管","班德尔音"] },
    { id: "2525", keys: ["原生质护带","原生质护"] },
    { id: "2526", keys: ["耳语头环"] },
    { id: "3004", keys: ["魔宗","魔切"] },
    { id: "3008", keys: ["暴食胫甲"] },
    { id: "3009", keys: ["轻灵之靴","三速鞋"] },
    { id: "3024", keys: ["冰川圆盾"] },
    { id: "3032", keys: ["育恩塔尔荒野箭","育恩塔尔"] },
    { id: "3035", keys: ["最后的轻语","最后的轻","轻语"] },
    { id: "3039", keys: ["阿塔玛的清算","阿塔玛","阿塔玛清算"] },
    { id: "3044", keys: ["净蚀"] },
    { id: "3046", keys: ["幻影之舞","绿叉"] },
    { id: "3050", keys: ["基克的聚合","基克的聚","基克聚合"] },
    { id: "3051", keys: ["缚炉之斧"] },
    { id: "3053", keys: ["斯特拉克的挑战护手","血手"] },
    { id: "3057", keys: ["耀光"] },
    { id: "3066", keys: ["带翼的月板甲","带翼的月","带翼月板甲"] },
    { id: "3067", keys: ["燃烧宝石"] },
    { id: "3070", keys: ["女神之泪"] },
    { id: "3071", keys: ["黑色切割者","黑切"] },
    { id: "3073", keys: ["海克斯注力刚壁","海克斯注"] },
    { id: "3074", keys: ["贪欲九头蛇","贪欲"] },
    { id: "3076", keys: ["棘刺背心"] },
    { id: "3077", keys: ["提亚马特"] },
    { id: "3082", keys: ["守望者铠甲","守望者铠"] },
    { id: "3086", keys: ["狂热"] },
    { id: "3087", keys: ["斯塔缇克电刃","电刀"] },
    { id: "3095", keys: ["岚切"] },
    { id: "3100", keys: ["巫妖之祸","巫妖"] },
    { id: "3102", keys: ["女妖面纱"] },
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
    { id: "3133", keys: ["考尔菲德的战锤","考尔菲德"] },
    { id: "3134", keys: ["锯齿短匕"] },
    { id: "3137", keys: ["蜕生"] },
    { id: "3139", keys: ["水银弯刀"] },
    { id: "3140", keys: ["水银饰带"] },
    { id: "3143", keys: ["兰顿之兆","兰顿"] },
    { id: "3144", keys: ["斥候弹弓"] },
    { id: "3145", keys: ["海克斯科技发电机","海克斯科"] },
    { id: "3146", keys: ["海克斯科技枪刃","海克斯科"] },
    { id: "3147", keys: ["幽魂面具"] },
    { id: "3152", keys: ["海克斯科技火箭腰带","推推棒"] },
    { id: "3155", keys: ["海克斯饮魔刀","海克斯饮"] },
    { id: "3156", keys: ["玛莫提乌斯之噬","饮魔刀"] },
    { id: "3177", keys: ["守护者之刃","守护者","守护之刃"] },
    { id: "3179", keys: ["黯影阔剑"] },
    { id: "3181", keys: ["破舰者"] },
    { id: "3184", keys: ["守护者战锤","守护者战","守护战锤"] },
    { id: "3190", keys: ["钢铁烈阳之匣","钢铁烈阳"] },
    { id: "3211", keys: ["幽魂斗篷"] },
    { id: "3222", keys: ["米凯尔的祝福","米凯尔","米凯尔祝福"] },
    { id: "3302", keys: ["界弓"] },
    { id: "3330", keys: ["草间人"] },
    { id: "3363", keys: ["远见改造"] },
    { id: "3508", keys: ["夺萃之镰","夺萃"] },
    { id: "3599", keys: ["卡莉丝塔的黑色长矛","卡莉丝塔"] },
    { id: "3600", keys: ["卡莉丝塔的黑色长矛","卡莉丝塔"] },
    { id: "3742", keys: ["亡者的板甲","亡者的板","亡者板甲"] },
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
    { id: "4642", keys: ["班德尔玻璃镜","班德尔玻"] },
    { id: "4646", keys: ["风暴狂涌"] },
    { id: "6032", keys: ["属性加成"] },
    { id: "6609", keys: ["炼金朋克链锯剑","炼金朋克"] },
    { id: "6616", keys: ["流水法杖"] },
    { id: "6620", keys: ["海力亚的回响","海力亚","海力亚回响"] },
    { id: "6621", keys: ["黎明核心"] },
    { id: "6631", keys: ["挺进破坏者","挺进"] },
    { id: "6657", keys: ["时光之杖","时光"] },
    { id: "6660", keys: ["斑比的熔渣","斑比的熔","斑比熔渣"] },
    { id: "6662", keys: ["冰脉护手"] },
    { id: "6664", keys: ["璀璨回响"] },
    { id: "6665", keys: ["千变者贾修","千变者贾","贾修"] },
    { id: "6670", keys: ["正午箭袋"] },
    { id: "6673", keys: ["不朽盾弓"] },
    { id: "6675", keys: ["纳沃利烁刃","纳沃利烁","迅刃"] },
    { id: "6690", keys: ["剑翎"] },
    { id: "6692", keys: ["星蚀"] },
    { id: "6695", keys: ["巨蛇之牙"] },
    { id: "6696", keys: ["公理圆弧"] },
    { id: "6699", keys: ["电震涡流剑","电震涡流"] },
    { id: "8010", keys: ["放血者的诅咒","放血者","放血者诅咒"] },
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
