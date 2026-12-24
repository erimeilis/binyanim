import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import ThemeSwitch from '../../src/client/components/ThemeSwitch';
import { applyTheme, otherTheme, resolveTheme, THEME_COLOR } from '../../src/client/theme';

describe('applyTheme', () => {
  it('sets the dark class and the browser chrome colour from the resolved theme, not the OS', () => {
    const classes = new Set<string>();
    const meta = { content: '', setAttribute(_: string, v: string) { this.content = v; } };
    const doc = {
      documentElement: { classList: { toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)) } },
      querySelector: () => meta,
    } as unknown as Document;
    applyTheme(doc, 'dark');
    expect(classes.has('dark')).toBe(true);
    expect(meta.content).toBe(THEME_COLOR.dark);
    applyTheme(doc, 'light');
    expect(classes.has('dark')).toBe(false);
    expect(meta.content).toBe(THEME_COLOR.light);
  });
});

describe('theme', () => {
  it.each([null, '', 'invalid', 'system'])('starts as the device is set for stored value %s', (stored) => {
    expect(resolveTheme(stored, false)).toBe('light');
    expect(resolveTheme(stored, true)).toBe('dark');
  });

  it('keeps a stored choice whatever the device is set to', () => {
    for (const deviceDark of [false, true]) {
      expect(resolveTheme('light', deviceDark)).toBe('light');
      expect(resolveTheme('dark', deviceDark)).toBe('dark');
    }
  });

  it('switches between light and dark only', () => {
    expect(otherTheme('light')).toBe('dark');
    expect(otherTheme('dark')).toBe('light');
  });
});

describe('theme switch', () => {
  it.each([
    ['light', false, 'Light', 'Dark'],
    ['dark', false, 'Dark', 'Light'],
    [null, true, 'Dark', 'Light'],
  ])('is a sun in light and a moon in dark (stored %s, device dark %s)', (stored, deviceDark, current, next) => {
    vi.stubGlobal('window', { localStorage: { getItem: () => stored }, matchMedia: () => ({ matches: deviceDark }) });
    try {
      const html = renderToString(createElement(ThemeSwitch));
      const label = `Theme: ${current}. Switch to ${next}`;
      expect(html).toContain(`aria-label="${label}"`);
      expect(html).toContain(`title="${label}"`);
      expect(html).toContain(current === 'Light' ? 'd="M14 10a4' : 'd="M17 12A7.5');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
