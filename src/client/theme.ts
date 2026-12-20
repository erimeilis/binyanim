export type Theme = 'system' | 'light' | 'dark';
export type ResolvedTheme = Exclude<Theme, 'system'>;

export const THEME_MEDIA = '(prefers-color-scheme: dark)';

export function themePreference(stored: string | null): Theme {
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

/** Keep the pre-paint script in index.html in sync with this resolution rule. */
export function resolveTheme(stored: string | null, systemDark: boolean): ResolvedTheme {
  const preference = themePreference(stored);
  return preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
}

export function nextTheme(theme: Theme): Theme {
  switch (theme) {
    case 'system': return 'light';
    case 'light': return 'dark';
    case 'dark': return 'system';
  }
}
