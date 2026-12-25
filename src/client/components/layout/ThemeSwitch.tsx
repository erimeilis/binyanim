import { useEffect, useState } from 'react';
import { useText } from '@/src/client/lang';
import Icon from '@/src/client/components/common/Icon';
import { store, stored } from '@/src/client/storage';
import { applyTheme, otherTheme, resolveTheme, THEME_MEDIA } from '@/src/client/theme';
import { useMedia } from '@/src/client/useMedia';

const ICON_PATHS = {
  light: 'M14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4m0-12.8L15 5M5 15l-1.4 1.4',
  dark: 'M17 12A7.5 7.5 0 0 1 8 3a7.5 7.5 0 1 0 9 9Z',
};

const KEY = 'theme';

/** Light or dark: a sun in the light theme, a moon in the dark one. Follows the device until the visitor picks one. */
export default function ThemeSwitch() {
  const text = useText().theme;
  const [chosen, setChosen] = useState(() => stored(KEY));
  const theme = resolveTheme(chosen, useMedia(THEME_MEDIA));

  useEffect(() => applyTheme(document, theme), [theme]);

  function toggle() {
    const next = otherTheme(theme);
    setChosen(next);
    store(KEY, next);
  }

  const label = text.label(text[theme], text[otherTheme(theme)]);

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className="control icon-control">
      <Icon>
        <path d={ICON_PATHS[theme]} />
      </Icon>
    </button>
  );
}
