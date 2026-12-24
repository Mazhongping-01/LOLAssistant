import { APP_CONFIG } from '../config/env';

let cloudInitialized = false;

export function initCloud(): boolean {
  if (!APP_CONFIG.CLOUD_ENV_ID || !wx.cloud) {
    cloudInitialized = false;
    return false;
  }
  try {
    wx.cloud.init({
      env: APP_CONFIG.CLOUD_ENV_ID,
      traceUser: true,
    });
    cloudInitialized = true;
    return true;
  } catch (err) {
    console.warn('[cloud] init failed, using local mode:', err);
    cloudInitialized = false;
    return false;
  }
}

export function isCloudEnabled(): boolean {
  return cloudInitialized && Boolean(wx.cloud);
}

export async function callCloudFunction<T = any>(
  name: string,
  data?: Record<string, any>
): Promise<T | null> {
  if (!isCloudEnabled() || !wx.cloud) {
    return null;
  }
  try {
    const res = await wx.cloud.callFunction<T>({ name, data });
    return res.result;
  } catch (err) {
    console.warn(`[cloud] callFunction(${name}) failed:`, err);
    return null;
  }
}
