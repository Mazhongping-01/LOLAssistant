export interface TabBarItemConfig {
  pagePath: string;
  text: string;
  iconPath: string;
  selectedIconPath: string;
}

export const TAB_BAR_ITEMS: ReadonlyArray<TabBarItemConfig> = [
  {
    pagePath: '/pages/index/index',
    text: '英雄榜',
    iconPath: '/assets/tabs/hero.png',
    selectedIconPath: '/assets/tabs/hero-active.png',
  },
  {
    pagePath: '/pages/augments/index',
    text: '海克斯',
    iconPath: '/assets/tabs/hextech.png',
    selectedIconPath: '/assets/tabs/hextech-active.png',
  },
  {
    pagePath: '/pages/combos/index',
    text: '黑科技',
    iconPath: '/assets/tabs/combo.png',
    selectedIconPath: '/assets/tabs/combo-active.png',
  },
  {
    pagePath: '/pages/mine/index',
    text: '我的',
    iconPath: '/assets/tabs/mine.png',
    selectedIconPath: '/assets/tabs/mine-active.png',
  },
];

export function detectTabIndexByRoute(route?: string): number {
  if (!route) return -1;
  const clean = String(route).replace(/^\//, '');
  return TAB_BAR_ITEMS.findIndex((item) => item.pagePath.replace(/^\//, '') === clean);
}

/**
 * 同步自定义底部栏的激活项与显隐状态（当页面底部抽屉/全屏遮罩打开时自动收起底部悬浮胶囊，避免层级遮挡）
 */
export function syncCustomTabBar(
  pageCtx: { getTabBar?: () => any } | null | undefined,
  selected: number,
  hidden = false
): void {
  if (!pageCtx || typeof pageCtx.getTabBar !== 'function') return;
  const tabBar = pageCtx.getTabBar();
  if (!tabBar || typeof tabBar.setData !== 'function') return;
  const patch: Record<string, any> = {};
  if (tabBar.data?.selected !== selected) {
    patch.selected = selected;
  }
  if (Boolean(tabBar.data?.hidden) !== Boolean(hidden)) {
    patch.hidden = Boolean(hidden);
  }
  if (Object.keys(patch).length > 0) {
    tabBar.setData(patch);
  }
}
