/** Small shared helpers. */

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/** Convert Latin digits in a number/string to Persian digits. */
export function toFa(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[+d]);
}

/** Fisher–Yates shuffle (returns a new array). */
export function shuffled<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
