import { APP_CONFIG } from './config/env';
import { initCloud } from './services/cloud';
import { preloadMetaData } from './services/dataService';
import { runStorageMigrations } from './services/schemaMigration';

export interface IAppGlobalData {
  cloudReady: boolean;
  patchVersion: string;
  selectedDecisionChampionId: string;
}

App<IAppGlobalData>({
  globalData: {
    cloudReady: false,
    patchVersion: APP_CONFIG.LOCAL_PATCH_VERSION,
    selectedDecisionChampionId: '',
  },

  onLaunch() {
    runStorageMigrations();

    const cloudReady = initCloud();
    this.globalData.cloudReady = cloudReady;

    preloadMetaData()
      .then((meta) => {
        this.globalData.patchVersion = meta.patchVersion;
      })
      .catch(() => {
        // 网络异常时继续使用本地数据
      });
  },
});
