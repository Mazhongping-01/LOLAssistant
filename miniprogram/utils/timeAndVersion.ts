/**
 * 按段比较游戏版本号，保证 '16.10' > '16.9' 返回 1，避免字符串字典序错判
 */
export function comparePatchVersion(a: string, b: string): number {
  const segA = (a || '').trim().split(/[.\-_]/);
  const segB = (b || '').trim().split(/[.\-_]/);
  const len = Math.max(segA.length, segB.length);
  for (let i = 0; i < len; i++) {
    const sa = segA[i] ?? '0';
    const sb = segB[i] ?? '0';
    const na = Number(sa);
    const nb = Number(sb);
    if (sa !== '' && sb !== '' && !Number.isNaN(na) && !Number.isNaN(nb)) {
      if (na !== nb) return na > nb ? 1 : -1;
    } else if (sa !== sb) {
      return sa > sb ? 1 : -1;
    }
  }
  return 0;
}

/**
 * 与手机系统时区无关的严格东八区（UTC+8）时间格式化
 */
export function formatUtc8Time(ms = Date.now()): string {
  const d = new Date(ms + 8 * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC+8`;
}
