import type { ComboSubmission } from '../types/index';

/**
 * 由仓库级 hextech-curator Skill 自动筛选写入的中等置信度待审草稿队列。
 * 本地与预览模式下会自动合并进「我的 → 维护者审核台」，点击通过后即时转正为完整黑科技流派。
 */
export const STAGED_SUBMISSIONS: ComboSubmission[] = [];
