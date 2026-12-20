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

/** The browser chrome colour of each theme: the page canvas (keep in sync with index.html's pre-paint script). */
export const THEME_COLOR: Readonly<Record<ResolvedTheme, string>> = { light: '#ffffff', dark: '#0c0a09' };

/** Show a resolved theme: the `dark` class on <html> and the matching browser chrome colour. */
export function applyTheme(doc: Document, resolved: ResolvedTheme): void {
  doc.documentElement.classList.toggle('dark', resolved === 'dark');
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[resolved]);
}

export function nextTheme(theme: Theme): Theme {
  switch (theme) {
    case 'system': return 'light';
    case 'light': return 'dark';
    case 'dark': return 'system';
  }
}
