import { getItemIconUrl } from '../../config/env';
import type { ItemInfo } from '../../types/index';
import { copyTextWithToast, triggerTapHaptic } from '../../utils/haptics';

Component({
  options: {
    addGlobalClass: true,
  },

  properties: {
    visible: {
      type: Boolean,
      value: false,
    },
    item: {
      type: Object,
      value: null,
    },
  },

  data: {
    iconUrl: '',
    displayCategory: '大乱斗装备',
    displayDesc: '',
  },

  observers: {
    item(val: ItemInfo | null) {
      if (!val || !val.id) {
        this.setData({ iconUrl: '', displayCategory: '大乱斗装备', displayDesc: '' });
        return;
      }
      this.setData({
        iconUrl: getItemIconUrl(val.id),
        displayCategory: val.category || '大乱斗装备',
        displayDesc: val.desc || val.note || '海克斯大乱斗常用核心装备，可在游戏商店直接按名称搜索购买。',
      });
    },
  },

  methods: {
    onClose() {
      this.triggerEvent('close');
    },

    onCopyName() {
      const it = this.properties.item as ItemInfo | null;
      if (!it || !it.name) return;
      triggerTapHaptic('light');
      copyTextWithToast(it.name, `已复制「${it.name}」`);
    },

    noop() {},
  },
});
