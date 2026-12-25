import { triggerTapHaptic } from '../utils/haptics';
import { detectTabIndexByRoute, TAB_BAR_ITEMS } from '../utils/tabBar';

Component({
  options: {
    addGlobalClass: true,
  },

  data: {
    selected: 0,
    hidden: false,
    list: TAB_BAR_ITEMS,
  },

  lifetimes: {
    attached() {
      this.syncSelectedFromCurrentPage();
    },
  },

  pageLifetimes: {
    show() {
      this.syncSelectedFromCurrentPage();
    },
  },

  methods: {
    syncSelectedFromCurrentPage() {
      if (typeof getCurrentPages !== 'function') return;
      const pages = getCurrentPages();
      const top = pages && pages.length > 0 ? pages[pages.length - 1] : null;
      const route = (top && (top.route || (top as any).__route__)) || '';
      const idx = detectTabIndexByRoute(route);
      if (idx >= 0 && idx !== this.data.selected) {
        this.setData({ selected: idx });
      }
    },

    onSwitchTab(e: WechatMiniprogram.TouchEvent<{ path: string; index: number }>) {
      const { path, index } = e.currentTarget.dataset;
      if (!path || Number(index) === this.data.selected) return;
      triggerTapHaptic('light');
      wx.switchTab({ url: path });
    },
  },
});
