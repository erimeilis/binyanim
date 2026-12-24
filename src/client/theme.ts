export type Theme = 'light' | 'dark';

export const THEME_MEDIA = '(prefers-color-scheme: dark)';

/** The theme to show: the visitor's own choice, or before they have made one, what their device uses. Keep the pre-paint script in index.html in sync. */
export function resolveTheme(stored: string | null, deviceDark: boolean): Theme {
  if (stored === 'light' || stored === 'dark') return stored;
  return deviceDark ? 'dark' : 'light';
}

/** The browser chrome colour of each theme: the page canvas (keep in sync with index.html's pre-paint script). */
export const THEME_COLOR: Readonly<Record<Theme, string>> = { light: '#ffffff', dark: '#1c1c1c' };

/** Show a theme: the `dark` class on <html> and the matching browser chrome colour. */
export function applyTheme(doc: Document, theme: Theme): void {
  doc.documentElement.classList.toggle('dark', theme === 'dark');
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

export const otherTheme = (theme: Theme): Theme => (theme === 'light' ? 'dark' : 'light');
