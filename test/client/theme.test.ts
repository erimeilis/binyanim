import { describe, expect, it } from 'vitest';
import { nextTheme, resolveTheme, themePreference } from '../../src/client/theme';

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
