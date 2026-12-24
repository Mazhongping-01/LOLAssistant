import { getChampionAvatarUrl } from '../../config/env';
import { getActiveChampions } from '../../services/dataService';
import { searchChampions } from '../../services/search';
import type { Champion } from '../../types/index';

interface ChampionView extends Champion {
  avatarUrl: string;
}

Component({
  properties: {
    visible: {
      type: Boolean,
      value: false,
    },
    title: {
      type: String,
      value: '选择英雄',
    },
  },

  data: {
    query: '',
    list: [] as ChampionView[],
  },

  observers: {
    visible(val: boolean) {
      if (val) {
        this.refreshList('');
      }
    },
  },

  methods: {
    refreshList(query: string) {
      const matched = searchChampions(getActiveChampions(), query).map((c) => ({
        ...c,
        avatarUrl: getChampionAvatarUrl(c.ddragonKey),
      }));
      this.setData({ query, list: matched });
    },

    onInput(e: WechatMiniprogram.InputEvent) {
      this.refreshList(e.detail.value);
    },

    onSelect(e: WechatMiniprogram.TouchEvent<{ id: string }>) {
      const id = e.currentTarget.dataset.id;
      this.triggerEvent('select', { championId: id });
    },

    onClose() {
      this.triggerEvent('close');
    },

    noop() {
      // 阻止底部弹窗内部点击冒泡到遮罩层
    },
  },
});
