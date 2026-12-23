import { describe, expect, it } from 'vitest';
import { searchWords } from '../../src/shared/searchWords';

describe('searchWords', () => {
  it('spells English as before: lower case, one space around each word', () => {
    expect(searchWords('To sit; to settle (biblical)', 'en')).toBe(' to sit to settle biblical ');
    expect(searchWords("don't", 'en')).toBe(' don t ');
  });
  it('drops every Ukrainian apostrophe and keeps й and ї', () => {
    for (const w of ["п'ять", 'п’ять', 'пʼять', 'П`ять']) expect(searchWords(w, 'uk')).toBe(' пять ');
    expect(searchWords('йти, їхати', 'uk')).toBe(' йти їхати ');
    expect(searchWords('и\u0306ти', 'uk')).toBe(' йти ');
    expect(searchWords("'слово'", 'uk')).toBe(' слово ');
  });
  it('drops Romanian diacritics, comma-below and cedilla alike', () => {
    for (const w of ['a învăța', 'a învăţa', 'A INVATA']) expect(searchWords(w, 'ro')).toBe(' a invata ');
    expect(searchWords('a-și aminti', 'ro')).toBe(' a si aminti ');
  });
});
