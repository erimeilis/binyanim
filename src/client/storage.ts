/** What this browser keeps for a visitor under a key; null when nothing is kept or storage is blocked. */
export function stored(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Keeps a visitor's choice; where storage is blocked it still holds until the page is closed. */
export function store(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Nothing to do: the choice itself is already applied.
  }
}
