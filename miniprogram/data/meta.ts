import { APP_CONFIG } from '../config/env';
import type { MetaBundle } from '../types/index';
import { SEED_AUGMENTS } from './augments';
import { SEED_CHAMPIONS } from './champions';
import { SEED_COMBOS } from './combos';
import { SEED_ITEMS } from './items';
import {
  applyOfficialAugmentStats,
  applyOfficialLiveStats,
  getOfficialExtraAugments,
  getOfficialExtraChampions,
  getOfficialExtraItems,
} from './officialCatalog';

const curatedChampIds = new Set(SEED_CHAMPIONS.map((c) => c.id));
const curatedChampDdragonKeys = new Set(SEED_CHAMPIONS.map((c) => c.ddragonKey.toLowerCase()));

const curatedAugIds = new Set(SEED_AUGMENTS.map((a) => a.id));
const curatedAugEnNames = new Set(
  SEED_AUGMENTS.map((a) => a.enName.toLowerCase().replace(/[^a-z0-9]/g, ''))
);

const curatedItemIds = new Set(Object.keys(SEED_ITEMS));

export const SEED_META_BUNDLE: MetaBundle = {
  schemaVersion: APP_CONFIG.CURRENT_SCHEMA_VERSION,
  patchVersion: APP_CONFIG.LOCAL_PATCH_VERSION,
  updatedAt: APP_CONFIG.LOCAL_UPDATED_AT_CST,
  netDislikesThreshold: APP_CONFIG.DEFAULT_NET_DISLIKES_THRESHOLD,
  champions: [
    ...applyOfficialLiveStats(SEED_CHAMPIONS),
    ...getOfficialExtraChampions(curatedChampIds, curatedChampDdragonKeys),
  ],
  augments: [
    ...applyOfficialAugmentStats(SEED_AUGMENTS),
    ...getOfficialExtraAugments(curatedAugIds, curatedAugEnNames),
  ],
  combos: SEED_COMBOS,
  items: {
    ...getOfficialExtraItems(curatedItemIds),
    ...SEED_ITEMS,
  },
};
