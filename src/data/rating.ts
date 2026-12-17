/** A hint costs one star. Each pair of invalid guesses costs one more. */
export function rating(errors: number, hints: number): number {
  return Math.max(0, 3 - hints - Math.floor(errors / 2));
}
