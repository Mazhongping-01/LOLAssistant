import type { Augment, Champion, ComboBuild } from '../types/index';

export function normalizeQuery(q: string): string {
  return (q || '').trim().toLowerCase().replace(/\s+/g, '');
}

export function searchChampions(champions: Champion[], rawQuery: string): Champion[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return champions;

  return champions.filter((c) => {
    const haystack = [
      c.name,
      c.title,
      c.ddragonKey,
      c.pinyin,
      ...c.aliases,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function searchAugments(augments: Augment[], rawQuery: string): Augment[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return augments;

  return augments.filter((a) => {
    const haystack = [
      a.name,
      a.enName,
      a.pinyin,
      a.shortDesc,
      ...a.aliases,
      ...a.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function searchCombos(
  combos: ComboBuild[],
  rawQuery: string,
  champMap: Map<string, Champion>,
  augMap: Map<string, Augment>
): ComboBuild[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return combos;

  return combos.filter((combo) => {
    const champTokens = (combo.championIds || []).flatMap((id) => {
      const ch = champMap.get(id);
      return ch ? [ch.id, ch.name, ch.title, ch.pinyin, ...ch.aliases] : [id];
    });
    const augTokens = [...(combo.coreAugmentIds || []), ...(combo.bonusAugmentIds || [])].flatMap(
      (id) => {
        const aug = augMap.get(id);
        return aug ? [aug.id, aug.name, aug.pinyin, ...aug.aliases] : [id];
      }
    );
    const haystack = [
      combo.name,
      combo.subtitle,
      combo.styleTag,
      ...(combo.gameplay || []),
      ...champTokens,
      ...augTokens,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * 针对拍照 OCR 返回的原始文本片段，结合本地全量海克斯词库做模糊纠错匹配
 */
export function fuzzyMatchAugmentFromOcr(
  ocrText: string,
  augments: Augment[]
): { augment: Augment | null; confidence: number } {
  const cleaned = normalizeQuery(ocrText).replace(/[·•!！?？：:，,。.\-_\[\]【】()（）]/g, '');
  if (!cleaned) return { augment: null, confidence: 0 };

  let best: Augment | null = null;
  let bestScore = 0;

  for (const aug of augments) {
    const candidates = [aug.name, ...aug.aliases].map((s) => normalizeQuery(s));
    for (const cand of candidates) {
      if (!cand) continue;
      if (cleaned.includes(cand) || cand.includes(cleaned)) {
        const ratio = Math.min(cleaned.length, cand.length) / Math.max(cleaned.length, cand.length);
        const score = 0.8 + ratio * 0.2;
        if (score > bestScore) {
          bestScore = score;
          best = aug;
        }
        continue;
      }
      const dist = levenshtein(cleaned, cand);
      const maxLen = Math.max(cleaned.length, cand.length);
      const similarity = maxLen > 0 ? 1 - dist / maxLen : 0;
      if (similarity > bestScore) {
        bestScore = similarity;
        best = aug;
      }
    }
  }

  return bestScore >= 0.52 ? { augment: best, confidence: Number(bestScore.toFixed(2)) } : { augment: null, confidence: 0 };
}
