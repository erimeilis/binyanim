import type { Lang } from '../shared/lang';

const KEY = 'lang';

/** The language the visitor last chose with the switcher; null when none is stored or storage is blocked. */
export function storedLang(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function storeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(KEY, lang);
  } catch {
    // The switch itself still works when storage is unavailable.
  }
}
