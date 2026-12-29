const MAX_OFFSET = 1_000_000;

/** 実在する日付の YYYY-MM-DD だけを通す。2026-02-30 のような日付は false。 */
export function isDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** 日本時間での今日 (YYYY-MM-DD)。 */
export function todayInJapan(): string {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** 0 以上の整数にそろえる。数値でない値と負の値は 0 とみなす。 */
export function parseOffset(value: string | null): number {
  const offset = parseInt(value ?? '', 10);
  return offset > 0 ? Math.min(offset, MAX_OFFSET) : 0;
}
