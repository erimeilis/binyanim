import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import ThemeSwitch from '../../src/client/components/ThemeSwitch';
import { applyTheme, nextTheme, resolveTheme, THEME_COLOR, themePreference } from '../../src/client/theme';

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

describe('theme preference', () => {
  it.each([null, '', 'invalid', 'system'])('follows the system for stored value %s', (stored) => {
    expect(themePreference(stored)).toBe('system');
    expect(resolveTheme(stored, false)).toBe('light');
    expect(resolveTheme(stored, true)).toBe('dark');
  });

  it('honors explicitly stored choices across system changes', () => {
    expect(themePreference('light')).toBe('light');
    expect(themePreference('dark')).toBe('dark');
    for (const systemDark of [false, true]) {
      expect(resolveTheme('light', systemDark)).toBe('light');
      expect(resolveTheme('dark', systemDark)).toBe('dark');
    }
  });

  it('cycles from System to Light to Dark and back to System', () => {
    expect(nextTheme('system')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('system');
  });
});

describe('theme switch', () => {
  it.each([
    ['system', 'System', 'Light'],
    ['light', 'Light', 'Dark'],
    ['dark', 'Dark', 'System'],
  ])('renders an icon-only theme button in %s mode', (stored, current, next) => {
    vi.stubGlobal('window', { localStorage: { getItem: () => stored } });
    try {
      const html = renderToString(createElement(ThemeSwitch));
      const label = `Theme: ${current}. Switch to ${next}`;
      expect(html).toContain(`aria-label="${label}"`);
      expect(html).toContain(`title="${label}"`);
      expect(html).toMatch(/<button[^>]*><svg aria-hidden="true"[^>]*><path[^>]*><\/path><\/svg><\/button>/);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
