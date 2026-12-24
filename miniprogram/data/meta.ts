import { APP_CONFIG } from '../config/env';
import type { MetaBundle } from '../types/index';
import { SEED_AUGMENTS } from './augments';
import { SEED_CHAMPIONS } from './champions';
import { SEED_COMBOS } from './combos';
import { SEED_ITEMS } from './items';

export const SEED_META_BUNDLE: MetaBundle = {
  schemaVersion: APP_CONFIG.CURRENT_SCHEMA_VERSION,
  patchVersion: APP_CONFIG.LOCAL_PATCH_VERSION,
  updatedAt: APP_CONFIG.LOCAL_UPDATED_AT_CST,
  netDislikesThreshold: APP_CONFIG.DEFAULT_NET_DISLIKES_THRESHOLD,
  champions: SEED_CHAMPIONS,
  augments: SEED_AUGMENTS,
  combos: SEED_COMBOS,
  items: SEED_ITEMS,
};
