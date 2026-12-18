/** Hands out request ids; only the most recently issued id is "latest". */
export function createLatestGuard(): { next(): number; isLatest(id: number): boolean; cancel(): void } {
  let last = 0;
  return {
    next: () => ++last,
    isLatest: (id) => id === last,
    /** Makes every id issued so far non-latest (call on unmount). */
    cancel: () => {
      last++;
    },
  };
}
