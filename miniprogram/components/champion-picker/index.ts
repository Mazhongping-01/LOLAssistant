import { getChampionAvatarUrl } from '../../config/env';
import { getActiveChampions } from '../../services/dataService';
import { searchChampions } from '../../services/search';
import type { Champion, RoleType } from '../../types/index';

interface ChampionView {
  id: string;
  title: string;
  tier: Champion['tier'];
  roles: RoleType[];
  avatarUrl: string;
}

const PICKER_ROLE_FILTERS: Array<{ key: 'all' | RoleType; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'marksman', label: '射手' },
  { key: 'mage', label: '法师' },
  { key: 'tank', label: '坦克' },
  { key: 'fighter', label: '战士' },
  { key: 'assassin', label: '刺客' },
  { key: 'support', label: '辅助' },
];

const TIER_ORDER: Record<string, number> = { T0: 0, T1: 1, T2: 2, T3: 3 };

Component({
  options: {
    addGlobalClass: true,
  },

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
    activeRole: 'all' as 'all' | RoleType,
    roleFilters: PICKER_ROLE_FILTERS,
    list: [] as ChampionView[],
  },

  observers: {
    visible(val: boolean) {
      if (val) {
        this.refreshList('', 'all');
      }
    },
  },

  methods: {
    refreshList(query: string, activeRole: 'all' | RoleType = this.data.activeRole) {
      let matched = searchChampions(getActiveChampions(), query);
      if (activeRole !== 'all') {
        matched = matched.filter((c) => c.roles.includes(activeRole));
      }
      matched = [...matched].sort((a, b) => {
        const ta = TIER_ORDER[a.tier] ?? 9;
        const tb = TIER_ORDER[b.tier] ?? 9;
        if (ta !== tb) return ta - tb;
        return (b.winRate ?? -1) - (a.winRate ?? -1);
      });
      const views: ChampionView[] = matched.map((c) => ({
        id: c.id,
        title: c.title,
        tier: c.tier,
        roles: c.roles,
        avatarUrl: getChampionAvatarUrl(c.ddragonKey),
      }));
      this.setData({ query, activeRole, list: views });
    },

    onInput(e: WechatMiniprogram.InputEvent) {
      this.refreshList(e.detail.value, this.data.activeRole);
    },

    onClearQuery() {
      this.refreshList('', this.data.activeRole);
    },

    onSelectRole(e: WechatMiniprogram.TouchEvent<{ role: 'all' | RoleType }>) {
      const role = e.currentTarget.dataset.role || 'all';
      if (role === this.data.activeRole) return;
      this.refreshList(this.data.query, role);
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
