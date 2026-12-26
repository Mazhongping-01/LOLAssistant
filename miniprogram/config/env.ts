export const APP_CONFIG = {
  /**
   * 微信云开发环境 ID
   */
  CLOUD_ENV_ID: '',

  /**
   * 数据结构版本号（整数递增，与游戏补丁号解耦）
   * 每次代码迭代新增/调整字段时 +1，触发本地缓存与旧记录无损增量补全
   */
  CURRENT_SCHEMA_VERSION: 20,

  /**
   * 当前内置游戏补丁版本标识与完整 Data Dragon 资源版本号
   */
  LOCAL_PATCH_VERSION: '16.24',
  DDRAGON_VERSION: '16.24.1',
  LOCAL_UPDATED_AT_CST: '2026-12-26 14:07 UTC+8',

  /**
   * 默认赞踩自动移除阈值：dislikes - likes > 50 时软移除（云端 meta_config 可随时覆盖）
   */
  DEFAULT_NET_DISLIKES_THRESHOLD: 50,

  /**
   * 英雄 / 原画 / 装备官方视觉资源 CDN
   */
  CHAMPION_ICON_BASE: 'https://game.gtimg.cn/images/lol/act/img/champion',
  CHAMPION_SPLASH_BASE: 'https://ddragon.leagueoflegends.com/cdn/img/champion/splash',
  ITEM_ICON_BASE: 'https://game.gtimg.cn/images/lol/act/img/item',

  /**
   * 永久稳定的本地存储主键（禁止在后续版本通过改后缀丢弃用户历史数据；统一由 schemaMigration 原地无损升级）
   */
  STORAGE_KEYS: {
    SCHEMA_META: 'hex_aram_storage_schema_meta',
    META_CACHE: 'hex_aram_meta_cache',
    FAVORITES: 'hex_aram_favorites',
    FAVORITES_META: 'hex_aram_favorites_meta',
    RECENT_CHAMPIONS: 'hex_aram_recent_champions',
    MATCH_RECORDS: 'hex_aram_match_records',
    VOTE_STATE: 'hex_aram_vote_state',
    SUBMISSIONS: 'hex_aram_submissions',
    LOCAL_APPROVED_COMBOS: 'hex_aram_local_approved_combos',
    LIVE_SESSION: 'hex_aram_live_session',
  },

  /**
   * 历史版本曾用过的带后缀存储键（启动时自动吸纳合并到稳定主键中并清理旧键）
   */
  LEGACY_STORAGE_KEYS: {
    META_CACHE: ['hex_aram_meta_cache_v2', 'hex_aram_meta_cache_v1'],
    FAVORITES: ['hex_aram_favorites_v2', 'hex_aram_favorites_v1'],
    MATCH_RECORDS: ['hex_aram_match_records_v2', 'hex_aram_match_records_v1'],
    VOTE_STATE: ['hex_aram_vote_state_v2', 'hex_aram_vote_state_v1'],
    SUBMISSIONS: ['hex_aram_submissions_v2', 'hex_aram_submissions_v1'],
    LIVE_SESSION: ['hex_aram_live_session_v2', 'hex_aram_live_session_v1'],
  },
};

export function getChampionAvatarUrl(ddragonKey: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${APP_CONFIG.DDRAGON_VERSION}/img/champion/${ddragonKey}.png`;
}

export function getChampionSplashUrl(ddragonKey: string): string {
  return `${APP_CONFIG.CHAMPION_SPLASH_BASE}/${ddragonKey}_0.jpg`;
}

export function getItemIconUrl(itemId: string): string {
  if (/^\d{4}$/.test(itemId)) {
    return `${APP_CONFIG.ITEM_ICON_BASE}/${itemId}.png`;
  }
  return `https://ddragon.leagueoflegends.com/cdn/${APP_CONFIG.DDRAGON_VERSION}/img/item/${itemId}.png`;
}
