import { useEffect, useState } from 'react';
import { nextTheme, resolveTheme, THEME_MEDIA, themePreference } from '../theme';

const LABELS = { system: 'System', light: 'Light', dark: 'Dark' };
const ICON_PATHS = {
  system: 'M3 3h14v10H3z M10 13v4 M7 17h6',
  light: 'M14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4m0-12.8L15 5M5 15l-1.4 1.4',
  dark: 'M17 12A7.5 7.5 0 0 1 8 3a7.5 7.5 0 1 0 9 9Z',
};

export default function ThemeSwitch() {
  const [theme, setTheme] = useState(() => {
    try {
      return themePreference(window.localStorage.getItem('theme'));
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    const media = window.matchMedia(THEME_MEDIA);
    const apply = () => document.documentElement.classList.toggle('dark', resolveTheme(theme, media.matches) === 'dark');
    apply();
    if (theme !== 'system') return;
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  function cycle() {
    const next = nextTheme(theme);
    setTheme(next);
    try {
      window.localStorage.setItem('theme', next);
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Theme: ${LABELS[theme]}. Switch to ${LABELS[nextTheme(theme)]}`}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-stone-300 px-2 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-600 dark:text-stone-200 dark:hover:bg-stone-800"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={ICON_PATHS[theme]} />
      </svg>
      {LABELS[theme]}
    </button>
  );
}
