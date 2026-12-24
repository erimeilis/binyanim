import { useEffect, useState } from 'react';
import { useText } from '../lang';
import { applyTheme, otherTheme, resolveTheme, THEME_MEDIA } from '../theme';

const ICON_PATHS = {
  light: 'M14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4m0-12.8L15 5M5 15l-1.4 1.4',
  dark: 'M17 12A7.5 7.5 0 0 1 8 3a7.5 7.5 0 1 0 9 9Z',
};

/** The visitor's own choice, or null before they have made one (or when storage is unavailable). */
function storedTheme(): string | null {
  try {
    return window.localStorage.getItem('theme');
  } catch {
    return null;
  }
}

/** Light or dark: a sun in the light theme, a moon in the dark one. Follows the device until the visitor picks one. */
export default function ThemeSwitch() {
  const text = useText().theme;
  const [stored, setStored] = useState(storedTheme);
  const [deviceDark, setDeviceDark] = useState(() => window.matchMedia(THEME_MEDIA).matches);
  const theme = resolveTheme(stored, deviceDark);

  useEffect(() => applyTheme(document, theme), [theme]);

  useEffect(() => {
    const media = window.matchMedia(THEME_MEDIA);
    const follow = () => setDeviceDark(media.matches);
    follow();
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);

  function toggle() {
    const next = otherTheme(theme);
    setStored(next);
    try {
      window.localStorage.setItem('theme', next);
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  }

  const label = text.label(text[theme], text[otherTheme(theme)]);

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="control icon-control">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="icon">
        <path d={ICON_PATHS[theme]} />
      </svg>
    </button>
  );
}
