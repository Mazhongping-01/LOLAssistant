#!/usr/bin/env node
/**
 * 官网全量离线图鉴构建器
 * 将 scripts/sync_pipeline/state/prev-snapshot.json 中的最新 Riot Data Dragon（全英雄 + 嚎哭深渊可购装备）
 * 与 CommunityDragon（全量可选海克斯强化符文）直接编译为紧凑型离线 TypeScript 模块 miniprogram/data/officialCatalog.ts，
 * 并同步更新云函数词库（adminReview / recognizeAugments），无需等待云开发上线即可在本地与离线包拥有 100% 官网最新数据。
 */
import fs from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  fetchExternalChampionStats,
  loadCachedExternalDetails,
  loadCachedExternalStats,
  normalizeExternalChampionId,
} from './fetch_external_stats.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '../..');
const requireCjs = createRequire(import.meta.url);

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'wx-server-sdk') {
    return {
      DYNAMIC_CURRENT_ENV: 'offline-build',
      init() {},
      database() {
        return {};
      },
      getWXContext() {
        return {};
      },
    };
  }
  return origLoad.call(this, request, parent, isMain);
};

if (typeof Module.registerHooks === 'function') {
  Module.registerHooks({
    resolve(specifier, context, nextResolve) {
      if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const candidateTs = path.resolve(parentDir, `${specifier}.ts`);
        if (fs.existsSync(candidateTs)) {
          return nextResolve(pathToFileURL(candidateTs).href, context);
        }
      }
      return nextResolve(specifier, context);
    },
  });
}

const SNAPSHOT_PATH = path.join(ROOT_DIR, 'scripts/sync_pipeline/state/prev-snapshot.json');
const CATALOG_OUT_PATH = path.join(ROOT_DIR, 'miniprogram/data/officialCatalog.ts');
const ENV_TS_PATH = path.join(ROOT_DIR, 'miniprogram/config/env.ts');
const ADMIN_REVIEW_PATH = path.join(ROOT_DIR, 'cloudfunctions/adminReview/index.js');
const RECOGNIZE_AUG_PATH = path.join(ROOT_DIR, 'cloudfunctions/recognizeAugments/index.js');

// 基于 Node 24 原生 V8 ICU 汉语拼音排序规则的零依赖首字母提取器（经 U+4E00..U+9FA5 全量 20902 汉字边界校验）
const PINYIN_COLLATOR = new Intl.Collator('zh-Hans-u-co-pinyin');
const PINYIN_BOUNDARIES = [
  ['a', '吖'], ['b', '丷'], ['c', '嚓'], ['d', '咑'], ['e', '妸'], ['f', '发'], ['g', '旮'],
  ['h', '哈'], ['j', '丌'], ['k', '咔'], ['l', '垃'], ['m', '呣'], ['n', '拏'], ['o', '喔'],
  ['p', '妑'], ['q', '七'], ['r', '呥'], ['s', '仨'], ['t', '他'], ['w', '屲'], ['x', '夕'],
  ['y', '丫'], ['z', '帀'],
];

export function toPinyinInitials(str) {
  let out = '';
  for (const ch of String(str || '')) {
    if (/[a-z0-9]/i.test(ch)) {
      out += ch.toLowerCase();
      continue;
    }
    if (!/[\u4e00-\u9fa5]/.test(ch)) continue;
    if (PINYIN_COLLATOR.compare(ch, PINYIN_BOUNDARIES[0][1]) < 0) continue;
    for (let i = PINYIN_BOUNDARIES.length - 1; i >= 0; i--) {
      if (PINYIN_COLLATOR.compare(ch, PINYIN_BOUNDARIES[i][1]) >= 0) {
        out += PINYIN_BOUNDARIES[i][0];
        break;
      }
    }
  }
  return out;
}

// 国服高频外号补充字典（确保玩家搜“人马”“瞎子”“男枪”“诺手”“小火龙”等俗称秒中）
const POPULAR_HERO_NICKNAMES = {
  aatrox: ['剑魔'],
  ahri: ['狐狸'],
  akali: ['阿卡丽'],
  alistar: ['牛头', '老牛'],
  ambessa: ['狼母'],
  amumu: ['木木'],
  anivia: ['冰鸟', '凤凰'],
  annie: ['安妮', '火女'],
  aphelios: ['月男', '残月'],
  ashe: ['寒冰', '艾希'],
  aurelionsol: ['龙王', '索尔'],
  aurora: ['兔子', '双界灵兔'],
  azir: ['沙皇', '黄鸡'],
  bard: ['巴德'],
  belveth: ['虚空女皇', '卑尔维斯'],
  blitzcrank: ['机器人'],
  braum: ['布隆'],
  briar: ['贝蕾亚', '吸血鬼妹妹'],
  caitlyn: ['女警'],
  camille: ['青钢影', '卡蜜尔'],
  cassiopeia: ['蛇女'],
  chogath: ['大虫子', '虫子'],
  corki: ['飞机'],
  darius: ['诺手', '小学生之手'],
  diana: ['皎月'],
  drmundo: ['蒙多'],
  draven: ['文森特', '德莱文'],
  ekko: ['艾克', '时间刺客'],
  elise: ['蜘蛛'],
  evelynn: ['寡妇'],
  fiddlesticks: ['稻草人', '末日'],
  fiora: ['剑姬'],
  fizz: ['小鱼人', '鱼人'],
  galio: ['加里奥'],
  gangplank: ['船长'],
  garen: ['盖伦', '大宝剑', '德玛'],
  gnar: ['纳尔'],
  gragas: ['酒桶'],
  graves: ['男枪'],
  gwen: ['格温', '剪刀妹'],
  hecarim: ['人马'],
  heimerdinger: ['大发明家', '大头'],
  hwei: ['彗', '画家', '毛笔人'],
  illaoi: ['俄洛伊', '触手妈'],
  irelia: ['刀妹'],
  ivern: ['艾翁', '翠神'],
  janna: ['风女'],
  jarvaniv: ['皇子', '嘉文'],
  jax: ['武器'],
  jhin: ['烬', '瘸子'],
  kalista: ['滑板鞋'],
  karma: ['扇子妈'],
  karthus: ['死歌'],
  kassadin: ['卡萨丁'],
  kayle: ['天使'],
  kayn: ['凯隐', '红凯', '蓝凯'],
  kennen: ['凯南', '电耗子'],
  khazix: ['螳螂'],
  kindred: ['千珏'],
  kled: ['克烈'],
  kogmaw: ['大嘴'],
  ksante: ['奎桑提', '黑哥'],
  leblanc: ['妖姬'],
  leesin: ['盲僧', '瞎子'],
  leona: ['日女', '曙光'],
  lillia: ['小鹿'],
  lissandra: ['冰女', '丽桑卓'],
  lucian: ['卢锡安', '奥巴马'],
  lulu: ['璐璐', '露露'],
  malzahar: ['蚂蚱', '马尔扎哈'],
  maokai: ['大树', '茂凯'],
  masteryi: ['剑圣', '易大师'],
  mel: ['梅尔'],
  milio: ['米利欧', '火男仔'],
  missfortune: ['女枪', '好运姐', '赏金'],
  monkeyking: ['猴子', '悟空', '孙悟空'],
  wukong: ['猴子', '悟空', '孙悟空'],
  mordekaiser: ['铁男'],
  morgana: ['莫甘娜'],
  naafiri: ['狗群', '纳亚菲利'],
  nami: ['娜美', '人鱼'],
  nasus: ['狗头'],
  nautilus: ['泰坦'],
  neeko: ['妮蔻'],
  nidalee: ['豹女'],
  nilah: ['尼菈', '水弥拉'],
  nocturne: ['梦魇'],
  nunu: ['努努', '雪人'],
  olaf: ['奥拉夫', '狂战'],
  orianna: ['发条'],
  ornn: ['奥恩', '羊头'],
  pantheon: ['潘森', '斯巴达'],
  poppy: ['波比'],
  qiyana: ['奇亚娜', '超模姐'],
  quinn: ['奎因', '鸟人'],
  rakan: ['洛'],
  rammus: ['龙龟', '披甲龙龟'],
  reksai: ['挖掘机', '雷克塞'],
  rell: ['芮尔', '铁女'],
  renata: ['烈娜塔'],
  renekton: ['鳄鱼'],
  rengar: ['狮子狗'],
  riven: ['锐雯', '瑞文'],
  rumble: ['兰博'],
  ryze: ['瑞兹', '光头'],
  samira: ['莎弥拉'],
  sejuani: ['猪妹'],
  senna: ['赛娜'],
  seraphine: ['歌姬', '萨勒芬妮'],
  sett: ['腕豪', '劲夫'],
  shaco: ['小丑'],
  shen: ['慎', '腰子'],
  shyvana: ['龙女'],
  singed: ['炼金'],
  sion: ['老司机'],
  sivir: ['轮子妈'],
  skarner: ['蝎子'],
  smolder: ['小火龙', '斯莫德'],
  sona: ['琴女'],
  swain: ['乌鸦'],
  syndra: ['球女'],
  tahmkench: ['蛤蟆', '塔姆'],
  taliyah: ['岩雀'],
  talon: ['男刀'],
  taric: ['宝石'],
  teemo: ['提莫', '蘑菇'],
  thresh: ['锤石'],
  tristana: ['小炮'],
  trundle: ['巨魔'],
  tryndamere: ['蛮王'],
  twistedfate: ['卡牌'],
  twitch: ['老鼠'],
  udyr: ['乌迪尔'],
  urgot: ['螃蟹', '厄加特'],
  varus: ['韦鲁斯', '维鲁斯'],
  veigar: ['小法', '小法师'],
  velkoz: ['大眼', '维克兹'],
  vex: ['薇古丝', '熬夜波比'],
  vi: ['蔚', '拳姐'],
  viego: ['佛耶戈', '破败王'],
  viktor: ['三只手', '维克托'],
  vladimir: ['吸血鬼'],
  volibear: ['狗熊'],
  warwick: ['狼人'],
  xayah: ['霞'],
  xerath: ['泽拉斯', '法术炮台'],
  xinzhao: ['赵信', '菊花信'],
  yone: ['永恩'],
  yorick: ['掘墓', '牧魂人'],
  yunara: ['芸阿娜'],
  yuumi: ['猫咪', '悠米'],
  zac: ['扎克', '史莱姆'],
  zed: ['劫', '火影劫'],
  zeri: ['泽丽', '电妹'],
  ziggs: ['炸弹人'],
  zilean: ['时光老头', '基兰'],
  zoe: ['佐伊'],
  zyra: ['婕拉'],
};

const EXCLUDED_AUGMENT_APIS = new Set([
  'NullAugment',
  'Augment404',
  'Augment405',
  'GoHSacrificeForSilver',
  'GoHSacrificeForGold',
  'GoHSacrificeForPrismatic',
]);

const KEYBIND_TOKENS = {
  spell1keybind: 'Q技能',
  spell2keybind: 'W技能',
  spell3keybind: 'E技能',
  spell4keybind: 'R技能',
};

export function interpolateCdragonDesc(rawDesc, dataValues = {}, rarity = 1) {
  const rankIdx = rarity === 2 ? 3 : rarity === 1 ? 2 : 1;
  const dvLower = {};
  for (const [k, v] of Object.entries(dataValues || {})) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      dvLower[k.toLowerCase()] = v;
    } else if (Array.isArray(v) && v.length > 0) {
      const picked = v[Math.min(rankIdx, v.length - 1)];
      if (typeof picked === 'number' && Number.isFinite(picked)) {
        dvLower[k.toLowerCase()] = picked;
      }
    }
  }
  return String(rawDesc || '')
    .replace(/\{\{\s*SpellName\s*\}\}/gi, '指定')
    .replace(/\{\{\s*Item_Keyword_OnHit\s*\}\}/gi, '攻击特效')
    .replace(/@([^@]+)@(%?)/g, (_m, expr, pctSign) => {
      const trimmedExpr = String(expr || '').trim();
      const keybind = KEYBIND_TOKENS[trimmedExpr.toLowerCase()];
      if (keybind) return `${keybind}${pctSign}`;

      const m = trimmedExpr.match(/^([A-Za-z0-9_]+)(?:\*([0-9.]+))?$/);
      if (m) {
        const base = dvLower[m[1].toLowerCase()];
        if (typeof base === 'number') {
          const mult = m[2] ? Number(m[2]) : 1;
          const val = base * mult;
          const rounded =
            Math.abs(val - Math.round(val)) < 1e-4 ? Math.round(val) : Number(val.toFixed(2));
          return `${rounded}${pctSign}`;
        }
      }
      if (pctSign) return '高额比例';
      if (/duration|cooldown|time|sec/i.test(trimmedExpr)) return '数';
      return '高额';
    })
    .replace(/<br\s*\/?>/gi, '；')
    .replace(/<[^>]+>/g, '')
    .replace(/%i:[^%]+%/g, '')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/造成额外的。/g, '造成额外暴击加成。')
    .replace(/造成高额。/g, '造成额外加成。')
    .replace(/提升高额。/g, '大幅提升。')
    .replace(/治疗高额。/g, '大量生命值。')
    .replace(/\s+/g, ' ')
    .replace(/\.\s*；/g, '。')
    .replace(/。；+/g, '。')
    .replace(/；。+/g, '。')
    .replace(/。+/g, '。')
    .replace(/；+/g, '；')
    .replace(/[；;，,\s]+$/g, '')
    .trim();
}

export function cleanRiotItemHtml(rawHtml, plaintext = '') {
  const stripped = String(rawHtml || '')
    .replace(/<br\s*\/?>/gi, '；')
    .replace(/<\/stats>/gi, '；')
    .replace(/<\/li>/gi, '；')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/。；+/g, '。')
    .replace(/；。+/g, '。')
    .replace(/。+/g, '。')
    .replace(/；+/g, '；')
    .replace(/^[；;，,\s]+|[；;，,\s]+$/g, '')
    .trim();

  const plain = String(plaintext || '').trim().replace(/[。；;]+$/g, '');
  const merged = stripped || plain;
  if (!merged) return '';
  return merged.length > 140 ? `${merged.slice(0, 139)}…` : merged;
}

const EXTRA_ITEM_SHORT_TAGS = {
  最后的轻语: '轻语',
  千变者贾修: '贾修',
  纳沃利烁刃: '迅刃',
  裂隙制造者: '峡谷制造',
  基克的聚合: '基克聚合',
  守护者号角: '守护号角',
  守护者法球: '守护法球',
  守护者战锤: '守护战锤',
  守护者之刃: '守护之刃',
  吸血鬼节杖: '吸血节杖',
  复用型药水: '复用药水',
  万世催化石: '催化石',
};

export function deriveCompactItemShortTag(name, officialToAlias = {}) {
  const raw = String(name || '').trim();
  if (!raw) return '';
  if (EXTRA_ITEM_SHORT_TAGS[raw]) return EXTRA_ITEM_SHORT_TAGS[raw];
  if (officialToAlias[raw]) return officialToAlias[raw];
  if (raw.length <= 5 && !raw.includes('的')) return raw;
  const withoutDe = raw.replace(/的/g, '');
  if (withoutDe.length <= 5) return withoutDe;
  return withoutDe.slice(0, 4).replace(/[之与和]$/, '') || raw.slice(0, 4);
}

function toSnakeCase(str) {
  return String(str || '')
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
}

function cleanKey(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/[\s·•!！?？：:，,。.\-_'’"“”\[\]【】()（）/]/g, '');
}

function inferAugmentMeta(name, desc) {
  const text = `${name} ${desc}`;
  let category = 'utility';
  if (/攻击特效|攻击速度|分裂|暴击|攻击距离|射程/.test(text) && !/法术|治疗/.test(text)) {
    category = 'onhit';
  } else if (/冷却|技能急速|刷新/.test(text)) {
    category = 'haste';
  } else if (/护盾|治疗|生命值|护甲|魔抗|免疫|无敌|回血|吸血/.test(text)) {
    category = 'survivability';
  } else if (/任务：/.test(name)) {
    category = 'quest';
  } else if (/伤害|灼烧|爆炸|飞弹|震波|穿透|斩杀|激光/.test(text)) {
    category = 'damage';
  }

  const roles = [];
  if (/法术强度|魔法伤害|法力|技能命中/.test(text)) roles.push('mage');
  if (/攻击速度|攻击距离|暴击|攻击特效|弩箭/.test(text)) roles.push('marksman');
  if (/最大生命值|定身|缚地|护甲|魔抗|嘲讽/.test(text)) roles.push('tank');
  if (/治疗和护盾|友军|队友/.test(text)) roles.push('support');
  if (/攻击力|全能吸血|近战|突进/.test(text)) roles.push('fighter');
  if (/穿甲|潜行|斩杀|终极技能/.test(text)) roles.push('assassin');

  const bestRoles =
    roles.length > 0
      ? Array.from(new Set(roles))
      : ['mage', 'marksman', 'fighter', 'tank', 'assassin', 'support'];

  return { category, bestRoles };
}

function deriveItemCategory(tags = [], cost = 0, name = '') {
  const t = new Set(tags || []);
  if (t.has('Boots') || /之靴|胫甲|轻灵/.test(name)) return '移速鞋靴';
  if (t.has('Consumable') || cost <= 500 && /药水|合剂|眼/.test(name)) return '消耗补给';
  if (/守护者/.test(name)) return '大乱斗出门神话件';
  if (t.has('SpellDamage') && t.has('Mana')) return '法力续航法强';
  if (t.has('SpellDamage')) return '法术强度装备';
  if (t.has('CriticalStrike')) return '暴击射手装备';
  if (t.has('AttackSpeed') && t.has('OnHit')) return '攻速特效装备';
  if (t.has('Damage') && (t.has('ArmorPenetration') || /穿甲/.test(name))) return '物理穿甲装备';
  if (t.has('Damage') && t.has('Health')) return '重装战士装备';
  if (t.has('Damage')) return '物理输出装备';
  if (t.has('Health') && (t.has('Armor') || t.has('SpellBlock'))) return '前排抗性防装';
  if (t.has('Armor')) return '护甲防御装备';
  if (t.has('SpellBlock')) return '魔抗防御装备';
  if (t.has('Health')) return '生命续航防装';
  if (t.has('ManaRegen') || /治疗|护盾/.test(name)) return '团队增益辅助';
  return cost >= 2000 ? '大乱斗成装' : '过渡合成组件';
}

export async function buildOfflineCatalog(options = {}) {
  if (!fs.existsSync(SNAPSHOT_PATH)) {
    throw new Error(`未找到官方快照文件: ${SNAPSHOT_PATH}`);
  }
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
  const patchVersion = snapshot.patchVersion || '16.24';
  const ddragonVersion = snapshot.ddragonVersion || `${patchVersion}.1`;
  const generatedAt = snapshot.generatedAt || '2026-12-25 22:08 UTC+8';

  const externalStats =
    options.externalStats ||
    (options.refreshStats
      ? await fetchExternalChampionStats({ saveCache: true })
      : loadCachedExternalStats());
  const externalDetails = options.externalDetails || loadCachedExternalDetails();
  const statsById = externalStats.statsById || {};
  const balanceById = externalStats.balanceById || {};
  const augmentsByEn = externalStats.augmentsByEn || {};
  const difficultyById = externalStats.difficultyById || {};
  const detailsById = externalDetails.detailsById || {};

  const { SEED_CHAMPIONS } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/champions.ts')).href
  );
  const { SEED_AUGMENTS } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/augments.ts')).href
  );
  const { SEED_ITEMS } = await import(
    pathToFileURL(path.join(ROOT_DIR, 'miniprogram/data/items.ts')).href
  );
  const { OFFICIAL_CHAMPION_DIRECTORY, ITEM_ALIAS_TO_OFFICIAL } = await import(
    pathToFileURL(
      path.join(ROOT_DIR, '.agents/skills/hextech-curator/scripts/scoring_engine.mjs')
    ).href
  );

  // 逆向简称表（优先使用玩家熟悉的 2~4 字简称）
  const officialToAlias = {};
  for (const [alias, official] of Object.entries(ITEM_ALIAS_TO_OFFICIAL)) {
    if (
      /^[\u4e00-\u9fa5a-zA-Z0-9]{2,4}$/.test(alias) &&
      (!officialToAlias[official] || alias.length < officialToAlias[official].length)
    ) {
      officialToAlias[official] = alias;
    }
  }

  // 1. 组装全量官方英雄目录（优先使用 snapshot.champions 的全部 173 名官方英雄，兼容离线回退目录）
  const roleTagMap = {
    Mage: 'mage',
    Marksman: 'marksman',
    Tank: 'tank',
    Fighter: 'fighter',
    Assassin: 'assassin',
    Support: 'support',
  };

  const rawSourceChamps =
    Array.isArray(snapshot.champions) && snapshot.champions.length > 0
      ? snapshot.champions
      : OFFICIAL_CHAMPION_DIRECTORY.map((c) => ({
          id: c.id,
          ddragonKey: c.ddragonKey,
          name: c.name,
          title: c.title,
          tags: [],
          roles: c.roles,
          partype: c.manaless ? '无' : '法力',
        }));

  const compactChampions = [];
  const seenChampKeys = new Set();
  for (const rc of rawSourceChamps) {
    if (!rc || !rc.ddragonKey) continue;
    const dKey = String(rc.ddragonKey);
    if (seenChampKeys.has(dKey.toLowerCase())) continue;
    seenChampKeys.add(dKey.toLowerCase());

    const id = dKey === 'MonkeyKing' ? 'wukong' : String(rc.id || dKey).toLowerCase();
    const mappedRoles =
      Array.isArray(rc.roles) && rc.roles.length > 0
        ? rc.roles
        : (rc.tags || []).map((t) => roleTagMap[t]).filter(Boolean);
    const roles = mappedRoles.length > 0 ? mappedRoles : ['fighter'];
    const nicks = POPULAR_HERO_NICKNAMES[id] || POPULAR_HERO_NICKNAMES[dKey.toLowerCase()] || [];
    const aliases = Array.from(new Set([rc.title, rc.name, ...nicks].filter(Boolean)));
    const usesMana = rc.partype ? /法力/.test(rc.partype) : true;
    const pinyinTokens = Array.from(
      new Set(
        [
          id,
          dKey.toLowerCase(),
          toPinyinInitials(rc.title),
          toPinyinInitials(rc.name),
          ...nicks.map(toPinyinInitials),
        ].filter(Boolean)
      )
    ).join(' ');

    const extKey = normalizeExternalChampionId(id);
    const liveStat = statsById[extKey] || statsById[normalizeExternalChampionId(dKey)] || null;
    const liveBal = balanceById[extKey] || balanceById[normalizeExternalChampionId(dKey)] || null;
    const liveDiff = difficultyById[extKey] || difficultyById[normalizeExternalChampionId(dKey)] || '中等';
    const buffTuple = liveBal
      ? liveBal.extra
        ? [liveBal.damageDealt, liveBal.damageTaken, liveBal.extra]
        : [liveBal.damageDealt, liveBal.damageTaken]
      : ['0%', '0%'];

    compactChampions.push({
      id,
      key: dKey,
      name: rc.name,
      title: rc.title,
      aliases,
      pinyin: pinyinTokens,
      roles,
      mana: usesMana ? 1 : 0,
      tier: liveStat?.tier || 'T2',
      wr: typeof liveStat?.winRate === 'number' ? liveStat.winRate : null,
      pr: typeof liveStat?.pickRate === 'number' ? liveStat.pickRate : null,
      ...(liveStat?.statsSource ? { src: liveStat.statsSource } : {}),
      diff: liveDiff,
      buff: buffTuple,
    });
  }
  compactChampions.sort((a, b) => a.id.localeCompare(b.id));

  // 2. 组装全量官方海克斯强化符文（保留 rarity 0/1/2 全部正式可选符文，剔除 rarity 4 系统事件与 404 占位符）
  const seedAugEnSet = new Set(SEED_AUGMENTS.map((a) => cleanKey(a.enName)));
  const seedAugIdSet = new Set(SEED_AUGMENTS.map((a) => a.id));
  const seedAugById = new Map(SEED_AUGMENTS.map((a) => [a.id, a]));
  const seedAugNameMap = new Map(SEED_AUGMENTS.map((a) => [cleanKey(a.enName), a.id]));
  const seedAugZhNameMap = new Map();
  for (const sa of SEED_AUGMENTS) {
    for (const part of sa.name.split('/')) {
      const t = part.trim();
      if (t) seedAugZhNameMap.set(t, sa.id);
    }
  }

  const compactAugments = [];
  const seenAugIds = new Set();
  const tierMap = { 0: 'silver', 1: 'gold', 2: 'prismatic' };

  for (const ca of snapshot.augments || []) {
    if (!ca || ![0, 1, 2].includes(ca.rarity)) continue;
    if (EXCLUDED_AUGMENT_APIS.has(ca.apiName)) continue;

    const apiClean = cleanKey(ca.apiName);
    const apiNoAram = cleanKey(String(ca.apiName || '').replace(/^ARAM_/i, ''));
    const id =
      seedAugNameMap.get(apiClean) ||
      seedAugNameMap.get(apiNoAram) ||
      seedAugZhNameMap.get(String(ca.name || '').trim()) ||
      toSnakeCase(ca.apiName || `aug_${ca.id}`);
    if (!id || seenAugIds.has(id)) continue;
    seenAugIds.add(id);

    const tier = tierMap[ca.rarity] || 'gold';
    const curatedAug = seedAugById.get(id);
    const rawAugDesc =
      curatedAug?.description ||
      ca.cleanDesc ||
      interpolateCdragonDesc(ca.desc, ca.dataValues, ca.rarity) ||
      `${ca.name}官方强化符文`;
    const desc = rawAugDesc
      .replace(/在每个回合开始时[，,]?/g, '每次重生时，')
      .replace(/每回合一次[，,]?/g, '每次重生后首次触发，')
      .replace(/每回合[，,]?/g, '每次重生时，')
      .replace(/持续到回合结束的/g, '持续至阵亡的')
      .replace(/你的队伍在每回合的第一次阵亡/g, '你阵亡时')
      .replace(/如果在\d+回合之后拿取[，,]?则获得/g, '中后期拿取时额外获得');
    const shortDesc =
      curatedAug?.shortDesc || (desc.length > 34 ? `${desc.slice(0, 33)}…` : desc);
    const inferredMeta = inferAugmentMeta(ca.name, desc);
    const category = curatedAug?.category || inferredMeta.category;
    const bestRoles =
      curatedAug?.bestRoles && curatedAug.bestRoles.length > 0
        ? curatedAug.bestRoles
        : inferredMeta.bestRoles;
    const iconPath = ca.iconSmall
      ? ca.iconSmall.toLowerCase().replace(/^\/lol-game-data\/assets\//, 'assets/')
      : '';
    const pinyin = Array.from(
      new Set([toPinyinInitials(ca.name), id.replace(/_/g, ' ')].filter(Boolean))
    ).join(' ');

    const extAug = augmentsByEn[cleanKey(ca.apiName)] || augmentsByEn[cleanKey(id)] || null;
    const augWr = typeof extAug?.winRate === 'number' ? extAug.winRate : null;
    const derivedScore =
      augWr !== null
        ? Math.round(Math.max(60, Math.min(98, 78 + (augWr - 50) * 2.2)))
        : tier === 'prismatic'
        ? 85
        : tier === 'gold'
        ? 80
        : 75;

    compactAugments.push({
      id,
      name: ca.name,
      en: ca.apiName || id,
      tier,
      cat: category,
      short: shortDesc,
      desc,
      score: derivedScore,
      wr: augWr,
      pr: typeof extAug?.pickRate === 'number' ? extAug.pickRate : null,
      g: typeof extAug?.games === 'number' ? extAug.games : null,
      pinyin,
      roles: bestRoles,
      icon: iconPath,
    });
  }
  compactAugments.sort((a, b) => a.id.localeCompare(b.id));

  // 3. 组装全量嚎哭深渊可购买装备（保留全部标准 4 位 ID + Map12 专属 12xxxx + 228002 任务巫师帽，过滤 77xxxx/99xxxx 怀旧模式副本）
  const rawItemsEntries = Object.entries(snapshot.items || {});
  const chosenItemsById = new Map();
  const fourDigitNames = new Set();

  for (const [id, it] of rawItemsEntries) {
    if (/^\d{4}$/.test(id) && it && it.name) {
      fourDigitNames.add(cleanKey(it.name));
      chosenItemsById.set(id, it);
    }
  }
  for (const [id, it] of rawItemsEntries) {
    if (!it || !it.name) continue;
    if (/^12\d{4}$/.test(id) || id === '228002') {
      if (!fourDigitNames.has(cleanKey(it.name))) {
        chosenItemsById.set(id, it);
      }
    }
  }

  const compactItems = [];
  for (const [id, it] of [...chosenItemsById.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const shortTag = deriveCompactItemShortTag(it.name, officialToAlias);
    const category = deriveItemCategory(it.tags, it.cost, it.name);
    const rawDesc = it.desc || cleanRiotItemHtml(it.description, it.plaintext);
    const desc = rawDesc
      ? rawDesc.replace(/。；+/g, '。').replace(/；。+/g, '。').replace(/。+/g, '。')
      : `${it.name}（售价 ${it.cost} 金币），嚎哭深渊官方商店可购买装备。`;

    compactItems.push({
      id,
      name: it.name,
      shortTag,
      cost: Number(it.cost || 0),
      category,
      desc,
    });
  }

  const formatCompactRows = (rows) =>
    rows.length === 0 ? '[]' : `[\n${rows.map((r) => `  ${JSON.stringify(r)},`).join('\n')}\n]`;

  // 3b. 将 MayhemMeta 单英雄真实分品阶高胜率海克斯与核心出装映射并校验到全量 173 英雄
  const validItemById = new Map([
    ...Object.entries(SEED_ITEMS),
    ...compactItems.map((it) => [it.id, it]),
  ]);
  const validItemIdSet = new Set(validItemById.keys());

  const deriveAnvilKeysFromBuild = (buildTuple, roles) => {
    const scores = {
      ap: 0,
      ad: 0,
      crit: 0,
      attack_speed: 0,
      penetration: 0,
      haste: 0,
      health: 0,
      resist: 0,
      omnivamp: 0,
      heal_shield: 0,
      movespeed: 0,
    };
    const scoreItem = (iid, w) => {
      const it = validItemById.get(iid);
      const rawSnapItem = chosenItemsById.get(iid) || snapshot.items?.[iid];
      if (!it && !rawSnapItem) return;
      const tags = new Set(rawSnapItem?.tags || []);
      const txt = `${it?.name || ''} ${it?.desc || ''}`;

      if (tags.has('SpellDamage') || /提供[^。；]*法术强度/.test(txt)) scores.ap += w * 1.4;
      if (tags.has('Damage') || /提供[^。；]*攻击力/.test(txt)) scores.ad += w * 1.3;
      if (tags.has('CriticalStrike') || /提供[^。；]*暴击几率/.test(txt)) scores.crit += w * 1.6;
      if (tags.has('AttackSpeed') || /提供[^。；]*攻击速度/.test(txt)) scores.attack_speed += w * 1.4;
      if (
        tags.has('ArmorPenetration') ||
        tags.has('MagicPenetration') ||
        /穿甲|护甲穿透|法术穿透/.test(txt)
      ) {
        scores.penetration += w * 1.5;
      }
      if (tags.has('AbilityHaste') || tags.has('CooldownReduction') || /技能急速/.test(txt)) {
        scores.haste += w * 1.0;
      }
      if (tags.has('Health') || /提供[^。；]*\d+\s*(?:巨额)?生命值/.test(txt)) {
        scores.health += w * 1.05;
      }
      if (
        tags.has('Armor') ||
        tags.has('SpellBlock') ||
        tags.has('MagicResist') ||
        /提供[^。；]*(?:护甲|魔抗|魔法抗性|双抗)/.test(txt)
      ) {
        scores.resist += w * 1.15;
      }
      if (tags.has('LifeSteal') || tags.has('SpellVamp') || /生命偷取|全能吸血/.test(txt)) {
        scores.omnivamp += w * 1.1;
      }
      if (/治疗[和与]?护盾强度/.test(txt)) scores.heal_shield += w * 1.9;
      if (tags.has('NonbootsMovement')) scores.movespeed += w * 0.5;
    };

    if (buildTuple) {
      const [bootsId, coreIds, sitIds] = buildTuple;
      if (bootsId) scoreItem(bootsId, 0.8);
      for (const cid of coreIds || []) scoreItem(cid, 2.2);
      for (const sid of sitIds || []) scoreItem(sid, 0.6);
    }

    // 若出装偏法强或偏物理，补充对应的穿透倾向（后期满装打肉收益高）
    if (scores.ap >= 3.5 && scores.penetration < 2.2) scores.penetration += 2.0;
    if (scores.ad >= 3.5 && scores.penetration < 2.2) scores.penetration += 1.8;

    const ranked = Object.entries(scores)
      .filter(([, v]) => v >= 1.4)
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => k)
      .slice(0, 4);

    if (ranked.length >= 2) return ranked;
    const primary = (roles && roles[0]) || 'fighter';
    const fallbackByRole = {
      mage: ['ap', 'penetration', 'haste'],
      marksman: ['crit', 'attack_speed', 'ad', 'penetration'],
      tank: ['health', 'resist', 'haste'],
      fighter: ['ad', 'health', 'haste', 'resist'],
      assassin: ['penetration', 'ad', 'haste'],
      support: ['heal_shield', 'haste', 'ap'],
    };
    return fallbackByRole[primary] || fallbackByRole.fighter;
  };
  const augIdByCleanEn = new Map();
  const augMetaById = new Map();
  for (const sa of SEED_AUGMENTS) {
    augMetaById.set(sa.id, { tier: sa.tier, shortDesc: sa.shortDesc });
    if (sa.enName) augIdByCleanEn.set(cleanKey(sa.enName), sa.id);
    augIdByCleanEn.set(cleanKey(sa.id), sa.id);
  }
  for (const ca of compactAugments) {
    if (!augMetaById.has(ca.id)) {
      augMetaById.set(ca.id, { tier: ca.tier, shortDesc: ca.short });
    }
    const ck = cleanKey(ca.en);
    if (ck && !augIdByCleanEn.has(ck)) augIdByCleanEn.set(ck, ca.id);
    const ckId = cleanKey(ca.id);
    if (ckId && !augIdByCleanEn.has(ckId)) augIdByCleanEn.set(ckId, ca.id);
  }

  const ROLE_DEFAULT_BOOTS = {
    marksman: '3006',
    mage: '3020',
    tank: '3047',
    fighter: '3111',
    assassin: '3158',
    support: '3158',
  };

  for (const row of compactChampions) {
    const extKey = normalizeExternalChampionId(row.id);
    const det = detailsById[extKey] || detailsById[normalizeExternalChampionId(row.key)];
    if (!det) continue;

    // 匹配分品阶高胜率海克斯（优先 100+ 样本，去重，每品阶最多保留 3 个核心推荐）
    const tierAugTuples = { p: [], g: [], s: [] };
    const tierMapKey = [
      ['prismatic', 'p'],
      ['gold', 'g'],
      ['silver', 's'],
    ];
    for (const [srcTier, shortKey] of tierMapKey) {
      const seenAug = new Set();
      for (const a of det.augments?.[srcTier] || []) {
        const mappedId = augIdByCleanEn.get(cleanKey(a.enName));
        if (!mappedId || seenAug.has(mappedId)) continue;
        const meta = augMetaById.get(mappedId);
        if (!meta || meta.tier !== srcTier) continue;
        seenAug.add(mappedId);
        tierAugTuples[shortKey].push([mappedId, a.winRate, a.games]);
        if (tierAugTuples[shortKey].length >= 3) break;
      }
    }
    if (tierAugTuples.p.length || tierAugTuples.g.length || tierAugTuples.s.length) {
      row.augs = tierAugTuples;
    }

    // 匹配真实核心三件套出装 + 热门鞋靴 + 热门备选件（所有装备 ID 严格受限于 validItemIdSet）
    const primaryRole = row.roles[0] || 'fighter';
    const topBoot = (det.boots || []).find((b) => validItemIdSet.has(b.id));
    const resolvedBootId = topBoot?.id || ROLE_DEFAULT_BOOTS[primaryRole] || '3111';
    const popValidIds = (det.popularItems || [])
      .map((p) => p.id)
      .filter((id) => validItemIdSet.has(id) && id !== resolvedBootId);

    const buildTuples = [];
    const seenBuildSig = new Set();
    for (const b of det.builds || []) {
      const validCore = [];
      for (const iid of b.itemIds || []) {
        if (validItemIdSet.has(iid) && !validCore.includes(iid)) {
          validCore.push(iid);
        }
      }
      if (validCore.length < 2) continue;
      const sig = validCore.join(',');
      if (seenBuildSig.has(sig)) continue;
      seenBuildSig.add(sig);

      const sitIds = popValidIds.filter((id) => !validCore.includes(id)).slice(0, 3);
      buildTuples.push([resolvedBootId, validCore, sitIds, b.winRate, b.games]);
      if (buildTuples.length >= 2) break;
    }
    if (buildTuples.length > 0) {
      row.blds = buildTuples;
    }
    row.anv = deriveAnvilKeysFromBuild(buildTuples[0], row.roles);

    // 真实对位克制与最佳队友（MayhemMeta 50+ 局对位胜率）
    const toMuTuples = (arr) =>
      (arr || [])
        .filter((x) => x && x.id && typeof x.winRate === 'number')
        .slice(0, 3)
        .map((x) => [x.id, x.winRate]);
    const muB = toMuTuples(det.matchups?.bestMatchups);
    const muW = toMuTuples(det.matchups?.worstMatchups);
    const muT = toMuTuples(det.matchups?.bestTeammates);
    if (muB.length || muW.length || muT.length) {
      row.mu = { b: muB, w: muW, t: muT };
    }
  }

  // 4. 写出 miniprogram/data/officialCatalog.ts（紧凑表 + 运行时按定位与法力条智能组装完整可玩攻略）
  const tsSource = `import { APP_CONFIG } from '../config/env';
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
import { ANVIL_STAT_LABELS } from '../types/index';

/**
 * 由 scripts/sync_pipeline/build_offline_catalog.mjs 基于 Riot Data Dragon (${ddragonVersion})、
 * CommunityDragon、MayhemMeta 真实胜率与 Meraki Analytics 官方大乱斗暗改自动生成的全量离线图鉴基线。
 * 当 SEED_CHAMPIONS / SEED_AUGMENTS / SEED_ITEMS 中已有手工精修条目时，自动以精修条目优先，
 * 并由 applyOfficialLiveStats 实时覆盖最新的第三方真实胜率、梯队与大乱斗暗改数值。
 */

type CompactAugTuple = [string, number, number]; // [augmentId, winRate, games]
type CompactBuildTuple = [string, string[], string[], number, number]; // [bootsId, coreItemIds, situationalItemIds, winRate, games]
type CompactMatchupTuple = [string, number]; // [championId, winRate]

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
  diff?: '简单' | '中等' | '较高';
  buff: [string, string] | [string, string, string];
  augs?: {
    p: CompactAugTuple[];
    g: CompactAugTuple[];
    s: CompactAugTuple[];
  };
  blds?: CompactBuildTuple[];
  anv?: Array<AnvilStatRec['statKey']>;
  mu?: {
    b: CompactMatchupTuple[];
    w: CompactMatchupTuple[];
    t: CompactMatchupTuple[];
  };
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
  wr: number | null;
  pr: number | null;
  g: number | null;
  pinyin: string;
  roles: RoleType[];
  icon: string;
}

const CDRAGON_ASSET_BASE = 'https://raw.communitydragon.org/latest/game/';

const OFFICIAL_CHAMPION_ROWS: CompactOfficialChampion[] = ${formatCompactRows(compactChampions)};

const OFFICIAL_AUGMENT_ROWS: CompactOfficialAugment[] = ${formatCompactRows(compactAugments)};

const OFFICIAL_ITEM_ROWS: ItemInfo[] = ${formatCompactRows(
    compactItems.filter((it) => !SEED_ITEMS[it.id])
  )};

const ROLE_DEFAULT_AUGMENTS: Record<RoleType, Champion['recommendedAugments']> = {
  mage: {
    prismatic: [
      { augmentId: 'jeweled_gauntlet', priority: 'S+', reason: '技能暴击大幅拔高团战爆发上限' },
      { augmentId: 'eureka', priority: 'S+', reason: '法强转化为巨额技能急速实现高频丢技能' },
      { augmentId: 'infernal_conduit', priority: 'S', reason: '技能附加无限叠加灼烧并高频返还基础技能冷却' },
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
      { augmentId: 'ethereal_weapon', priority: 'S', reason: '技能命中同步触发攻击特效放大混合输出' },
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
      { augmentId: 'celestial_body', priority: 'S', reason: '巨幅提升基础生命值强化前排顶线承伤' },
    ],
    gold: [
      { augmentId: 'apex_inventor', priority: 'S+', reason: '大幅缩短心之钢与无终恨意装备触发冷却' },
      { augmentId: 'impassable', priority: 'S', reason: '同时获得余震双抗与冰川增幅减速领域' },
    ],
    silver: [
      { augmentId: 'dive_bomber', priority: 'S', reason: '阵亡引爆范围真实伤害强化开团换血收益' },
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
      { augmentId: 'flashy', priority: 'S', reason: '提供多层闪现充能大幅强化突进与收割拉扯' },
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
      { augmentId: 'erosion', priority: 'S', reason: '技能命中持续削减敌方双抗放大全队集火伤害' },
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
        label: \`Riot Data Dragon \${APP_CONFIG.DDRAGON_VERSION} & CommunityDragon 官方同步\`,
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
      id: \`build_\${row.id}_official\`,
      name: \`\${row.title}海斗标准法核出装\`,
      styleTag: isApAssassin ? '法系爆发切入' : '消耗爆发法核',
      bootsId: '3020',
      coreItemIds: core,
      situationalItemIds: ['3157', '3165', '3116'],
      summary: \`围绕高法强与法术穿透构建的 \${row.title} 海克斯大乱斗通用主力出装，敌方突脸多可提前补中娅沙漏。\`,
      allySynergy: ['搭配前排控制或先手开团队友衔接爆发'],
      counterEnemyComps: ['squishy', 'immobile'],
      avoidEnemyComps: ['assassins'],
      provenance: prov,
    };
  }

  if (primary === 'marksman') {
    return {
      id: \`build_\${row.id}_official\`,
      name: \`\${row.title}海斗主力射手出装\`,
      styleTag: '持续暴击输出',
      bootsId: '3006',
      coreItemIds: ['6672', '3031', '3036', '3085'],
      situationalItemIds: ['3153', '3072', '3033'],
      summary: \`兼顾前中期攻速清线与后期打坦暴击的 \${row.title} 通用射手出装，敌方肉多可补破败，消耗强可补饮血剑。\`,
      allySynergy: ['有软辅套盾或前排保排时输出环境最佳'],
      counterEnemyComps: ['tanks', 'fighters'],
      avoidEnemyComps: ['assassins'],
      provenance: prov,
    };
  }

  if (primary === 'tank') {
    return {
      id: \`build_\${row.id}_official\`,
      name: \`\${row.title}海斗前排重坦出装\`,
      styleTag: '团控承伤前排',
      bootsId: '3047',
      coreItemIds: ['3084', '3068', '2502', '3065'],
      situationalItemIds: ['3075', '3083', '3111'],
      summary: \`心之钢叠血配合日炎与无终恨意持续吸取周围生命值，在窄桥高频 5v5 团战中越打越肉。\`,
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
          id: \`build_\${row.id}_official\`,
          name: \`\${row.title}海斗开团保排防装\`,
          styleTag: '硬控保排前排',
          bootsId: '3111',
          coreItemIds: ['3084', '2502', '3107', '3075'],
          situationalItemIds: ['3065', '3083'],
          summary: \`兼顾先手开团坦度与团队救赎抬血的硬辅通用出装。\`,
          allySynergy: ['配合己方高爆发C位集火被控目标'],
          counterEnemyComps: ['assassins', 'squishy'],
          avoidEnemyComps: ['tanks'],
          provenance: prov,
        }
      : {
          id: \`build_\${row.id}_official\`,
          name: \`\${row.title}海斗增益续航软辅装\`,
          styleTag: '团队奶盾增益',
          bootsId: '3158',
          coreItemIds: ['6617', '3107', '3504', '3003'],
          situationalItemIds: ['3165', '3083'],
          summary: \`高技能急速配合月石与救赎群体抬血，为全队提供不间断护盾、攻速与续航增益。\`,
          allySynergy: ['搭配射手或重装战士持续抱团推进'],
          counterEnemyComps: ['fighters', 'tanks'],
          avoidEnemyComps: ['assassins'],
          provenance: prov,
        };
  }

  if (primary === 'assassin') {
    return {
      id: \`build_\${row.id}_official\`,
      name: \`\${row.title}海斗穿甲收割出装\`,
      styleTag: '穿甲秒杀收割',
      bootsId: '3158',
      coreItemIds: ['3142', '6698', '6676', '6694'],
      situationalItemIds: ['6333', '3153'],
      summary: \`高穿甲与移速机动性拉满，利用雪球或草丛视野盲区切入秒杀敌方后排脆皮C位。\`,
      allySynergy: ['等己方前排开团吸收控制后再第二时间切入收割'],
      counterEnemyComps: ['squishy', 'immobile'],
      avoidEnemyComps: ['tanks', 'fighters'],
      provenance: prov,
    };
  }

  // fighter 默认重装战士出装
  return {
    id: \`build_\${row.id}_official\`,
    name: \`\${row.title}海斗冲阵战士出装\`,
    styleTag: '能抗能打战士',
    bootsId: '3111',
    coreItemIds: ['6610', '3078', '6333', '2501'],
    situationalItemIds: ['3153', '3748', '3065'],
    summary: \`焚天首次普攻暴击回血配合死亡之舞延迟流血防秒，在混乱团战中具备极强持续作战与收割能力。\`,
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
    reason: AUG_SHORT_DESC_MAP[augmentId] || '当前英雄高胜率精选符文',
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
    sources: [],
  };
  return row.blds.map(([bootsId, coreItemIds, situationalItemIds, winRate, games], idx) => ({
    id: \`build_\${row.id}_mayhem_\${idx + 1}\`,
    name: idx === 0 ? \`\${row.title}海斗高胜率主流出装\` : \`\${row.title}海斗热门变阵出装\`,
    styleTag: idx === 0 ? '高胜率主流' : '热门变阵',
    bootsId,
    coreItemIds,
    situationalItemIds,
    winRate,
    games,
    summary: \`基于 \${games} 局海克斯大乱斗真实对局统计（三件套胜率 \${winRate}%），点击装备图标可查看属性与价格。\`,
    allySynergy: [],
    counterEnemyComps: [],
    avoidEnemyComps: [],
    provenance: mayhemProv,
  }));
}

const ANVIL_DERIVED_REASONS: Record<AnvilStatRec['statKey'], string> = {
  ap: '核心出装以法术强度为核心，锻体堆法强可线性放大技能伤害',
  ad: '核心出装偏高攻击力加成，锻体补攻击力直接提升爆发与持续输出',
  crit: '核心出装围绕暴击体系构建，锻体补暴击率/爆伤收益最高',
  attack_speed: '核心出装依赖高攻速与攻击特效，锻体补攻速显著拉高每秒输出',
  penetration: '中后期敌方护甲/魔抗成型后，锻体抢双穿收益远超纯面板',
  haste: '核心出装需要高频技能循环，锻体补技能急速加快输出与控制节奏',
  health: '核心出装包含生命值成长或半肉装，锻体补最大生命值提高团战容错',
  resist: '核心出装侧重前排双抗承伤，锻体补护甲与魔抗大幅提高有效生命质量',
  omnivamp: '核心出装含吸血续航机制，锻体补全能吸血增强残局持续作战能力',
  heal_shield: '核心出装以治疗/护盾增益为主，锻体补奶盾强度放大团队续航',
  movespeed: '核心出装含机动移速属性，锻体补移速强化拉扯风筝与切入找角度能力',
};

function hydrateDerivedAnvils(keys?: Array<AnvilStatRec['statKey']>): AnvilStatRec[] {
  if (!keys || keys.length === 0) return [];
  return keys.map((statKey, idx) => ({
    statKey,
    label: ANVIL_STAT_LABELS[statKey] || statKey,
    tier: idx <= 1 ? 'T1' : idx === 2 ? 'T2' : 'T3',
    reason: ANVIL_DERIVED_REASONS[statKey] || '基于核心出装属性倾向推导',
  }));
}

function hydrateMatchups(mu?: CompactOfficialChampion['mu']): Champion['matchups'] | undefined {
  if (!mu) return undefined;
  const mapList = (arr?: CompactMatchupTuple[]) =>
    (arr || []).map(([championId, winRate]) => ({ championId, winRate }));
  return {
    bestMatchups: mapList(mu.b),
    worstMatchups: mapList(mu.w),
    bestTeammates: mapList(mu.t),
  };
}

export function applyOfficialAugmentStats(curatedAugments: Augment[]): Augment[] {
  const byId = new Map<string, CompactOfficialAugment>();
  const byEn = new Map<string, CompactOfficialAugment>();
  for (const row of OFFICIAL_AUGMENT_ROWS) {
    byId.set(row.id, row);
    byEn.set(row.en.toLowerCase().replace(/[^a-z0-9]/g, ''), row);
  }
  return curatedAugments.map((aug) => {
    const row =
      byId.get(aug.id) || byEn.get((aug.enName || '').toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (!row || typeof row.wr !== 'number') return aug;
    return {
      ...aug,
      winRate: row.wr,
      pickRate: row.pr,
      games: row.g,
    };
  });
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
            reason: AUG_SHORT_DESC_MAP[topId] || '当前英雄高胜率精选符文',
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
      ...(row.diff ? { difficulty: row.diff } : {}),
      ...(row.mu ? { matchups: hydrateMatchups(row.mu) } : {}),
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
      funIndex: null,
      difficulty: row.diff || '中等',
      aramBuff: {
        damageDealt: row.buff[0],
        damageTaken: row.buff[1],
        ...(row.buff[2] ? { extra: row.buff[2] } : {}),
      },
      ...(row.mu ? { matchups: hydrateMatchups(row.mu) } : {}),
      oneLiner: \`\${row.title}（\${row.name}）v\${APP_CONFIG.LOCAL_PATCH_VERSION} 海斗真实胜率出装与高胜率符文配置\`,
      recommendedAugments: {
        prismatic: hydrateMayhemAugmentRecs(row.augs?.p, roleAugFallback.prismatic),
        gold: hydrateMayhemAugmentRecs(row.augs?.g, roleAugFallback.gold),
        silver: hydrateMayhemAugmentRecs(row.augs?.s, roleAugFallback.silver),
      },
      builds: hydrateMayhemBuilds(row, prov, roleBuildFallback),
      anvilPriorities: hydrateDerivedAnvils(row.anv),
      comboIds: [],
      tips: [],
      pitfalls: [],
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
      winRate: row.wr,
      pickRate: row.pr,
      games: row.g,
      tags: ['官网实装', tierLabelMap[row.tier]],
      aliases: [row.name],
      pinyin: row.pinyin,
      tips: '',
      bestRoles: row.roles,
      bestChampionIds: [],
      synergyAugmentIds: [],
      ...(row.icon ? { iconUrl: \`\${CDRAGON_ASSET_BASE}\${row.icon}\` } : {}),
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
`;

  fs.writeFileSync(CATALOG_OUT_PATH, tsSource, 'utf8');

  // 5. 同步更新 env.ts 的 DDRAGON_VERSION 与更新时间
  if (fs.existsSync(ENV_TS_PATH)) {
    let envSrc = fs.readFileSync(ENV_TS_PATH, 'utf8');
    envSrc = envSrc
      .replace(/LOCAL_PATCH_VERSION:\s*'[^']*'/, `LOCAL_PATCH_VERSION: '${patchVersion}'`)
      .replace(/DDRAGON_VERSION:\s*'[^']*'/, `DDRAGON_VERSION: '${ddragonVersion}'`)
      .replace(/LOCAL_UPDATED_AT_CST:\s*'[^']*'/, `LOCAL_UPDATED_AT_CST: '${generatedAt}'`);
    fs.writeFileSync(ENV_TS_PATH, envSrc, 'utf8');
  }

  // 6. 同步更新 cloudfunctions/adminReview/index.js 的 BASE_LEXICON（确保全英雄、全海克斯、全装备 100% 对齐）
  const { BASE_LEXICON } = requireCjs(ADMIN_REVIEW_PATH);
  const mergedLexChamps = new Map(BASE_LEXICON.champions.map((c) => [c.id, new Set(c.keys)]));
  for (const sc of SEED_CHAMPIONS) {
    const s = mergedLexChamps.get(sc.id) || new Set();
    for (const k of [sc.title, sc.name, ...(sc.aliases || [])]) if (k) s.add(k);
    mergedLexChamps.set(sc.id, s);
  }
  for (const rc of compactChampions) {
    const s = mergedLexChamps.get(rc.id) || new Set();
    for (const k of [rc.title, rc.name, ...(rc.aliases || [])]) if (k) s.add(k);
    mergedLexChamps.set(rc.id, s);
  }

  const mergedLexAugs = new Map();
  for (const sa of SEED_AUGMENTS) {
    const s = mergedLexAugs.get(sa.id) || new Set();
    for (const k of [sa.name, ...(sa.aliases || [])]) if (k) s.add(k);
    mergedLexAugs.set(sa.id, s);
  }
  for (const ra of compactAugments) {
    if (seedAugIdSet.has(ra.id) || seedAugEnSet.has(cleanKey(ra.en))) continue;
    const s = mergedLexAugs.get(ra.id) || new Set();
    s.add(ra.name);
    mergedLexAugs.set(ra.id, s);
  }

  const mergedLexItems = new Map(BASE_LEXICON.items.map((i) => [i.id, new Set(i.keys)]));
  for (const [id, si] of Object.entries(SEED_ITEMS)) {
    const s = mergedLexItems.get(id) || new Set();
    for (const k of [si.name, si.shortTag]) if (k) s.add(k);
    mergedLexItems.set(id, s);
  }
  for (const ri of compactItems) {
    const s = mergedLexItems.get(ri.id) || new Set();
    for (const k of [ri.name, ri.shortTag]) if (k) s.add(k);
    mergedLexItems.set(ri.id, s);
  }

  const formatLexList = (mapObj) =>
    [...mapObj.entries()]
      .map(([id, set]) => `    { id: ${JSON.stringify(id)}, keys: ${JSON.stringify([...set])} },`)
      .join('\n');

  const newLexBlock = `const BASE_LEXICON = {\n  champions: [\n${formatLexList(
    mergedLexChamps
  )}\n  ],\n  augments: [\n${formatLexList(mergedLexAugs)}\n  ],\n  items: [\n${formatLexList(
    mergedLexItems
  )}\n  ],\n};`;

  const adminSrc = fs.readFileSync(ADMIN_REVIEW_PATH, 'utf8');
  const updatedAdminSrc = adminSrc.replace(
    /const BASE_LEXICON = \{[\s\S]*?\n\};/,
    newLexBlock
  );
  fs.writeFileSync(ADMIN_REVIEW_PATH, updatedAdminSrc, 'utf8');

  // 7. 同步更新 cloudfunctions/recognizeAugments/index.js 的 DEFAULT_AUGMENT_NAMES 离线 OCR 全量词库
  if (fs.existsSync(RECOGNIZE_AUG_PATH)) {
    const allAugNames = new Set();
    for (const sa of SEED_AUGMENTS) {
      for (const part of sa.name.split('/')) {
        const trimmed = part.trim();
        if (trimmed) allAugNames.add(trimmed);
      }
      for (const al of sa.aliases || []) {
        if (al && al.trim().length >= 2) allAugNames.add(al.trim());
      }
    }
    for (const ra of compactAugments) {
      if (ra.name && ra.name.trim()) allAugNames.add(ra.name.trim());
    }
    const recSrc = fs.readFileSync(RECOGNIZE_AUG_PATH, 'utf8');
    const namesLiteral = `const DEFAULT_AUGMENT_NAMES = ${JSON.stringify([...allAugNames], null, 2)};`;
    const updatedRecSrc = recSrc.replace(
      /const DEFAULT_AUGMENT_NAMES = \[[\s\S]*?\];/,
      namesLiteral
    );
    fs.writeFileSync(RECOGNIZE_AUG_PATH, updatedRecSrc, 'utf8');
  }

  const totalUniqueChamps = new Set([
    ...SEED_CHAMPIONS.map((c) => c.ddragonKey.toLowerCase()),
    ...compactChampions.map((c) => c.key.toLowerCase()),
  ]).size;
  const totalUniqueAugs = new Set([
    ...SEED_AUGMENTS.map((a) => a.id),
    ...compactAugments.map((a) => a.id),
  ]).size;
  const totalUniqueItems = new Set([
    ...Object.keys(SEED_ITEMS),
    ...compactItems.map((i) => i.id),
  ]).size;

  console.log(
    `[offline-catalog] Built officialCatalog.ts (${(Buffer.byteLength(tsSource, 'utf8') / 1024).toFixed(
      1
    )} KB) | Total Champions: ${totalUniqueChamps} | Total Augments: ${totalUniqueAugs} | Total ARAM Items: ${totalUniqueItems}`
  );

  return {
    totalUniqueChamps,
    totalUniqueAugs,
    totalUniqueItems,
    catalogBytes: Buffer.byteLength(tsSource, 'utf8'),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const refreshStats = process.argv.includes('--refresh-stats');
  buildOfflineCatalog({ refreshStats }).catch((err) => {
    console.error('[offline-catalog] Fatal error:', err);
    process.exit(1);
  });
}
