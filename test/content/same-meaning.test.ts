import { describe, expect, it } from 'vitest';
import { VERB_MEANINGS } from '../../content/meanings/verbs';
import { SAME_MEANING } from '../../content/same-meaning';
import type { VerbRow } from '../../scripts/sync/build-rows';
import { sameMeaningLines } from '../../scripts/sync/same-meaning';
import { LANGS } from '../../src/shared/lang';
import { senses, shareSense } from '../../src/shared/senses';

const verbsOf = SAME_MEANING.flatMap((c) => c.verbs);
/** Every text as [where, language, text]: a check that lists the wrong ones names each. */
const texts = SAME_MEANING.flatMap((c) => LANGS.flatMap((l) => (c[l] === undefined ? [] : [[c.verbs[0], l, c[l]] as const])));

describe('content/same-meaning', () => {
  it('comments on two or more known verbs, each verb once', () => {
    expect(SAME_MEANING.filter((c) => c.verbs.length < 2)).toEqual([]);
    expect(verbsOf.filter((v) => !Object.hasOwn(VERB_MEANINGS, v) && !v.endsWith(':passive'))).toEqual([]);
    expect(new Set(verbsOf).size).toBe(verbsOf.length);
  });
  it('is written in exactly the languages where verbs of the group share a meaning', () => {
    const wrong = SAME_MEANING.flatMap((c) => {
      const known = c.verbs.filter((v) => Object.hasOwn(VERB_MEANINGS, v)).map((v) => VERB_MEANINGS[v]);
      if (known.length < c.verbs.length) return []; // a rare passive's meaning is made by the sync
      return LANGS.filter((l) => known.some((a, i) => known.slice(i + 1).some((b) => shareSense(a[l], b[l], l))) !== (c[l] !== undefined)).map((l) => `${c.verbs[0]} ${l}`);
    });
    expect(wrong).toEqual([]);
  });
  it('is one clean line that names a Hebrew verb', () => {
    expect(texts.filter(([, , t]) => t !== t.trim() || /\s{2}|\n/.test(t) || !/[.!?][”»"]?$/.test(t) || !/[\u05D0-\u05EA]/.test(t))).toEqual([]);
  });
  it('keeps to the letters of its language', () => {
    expect(texts.filter(([, l, t]) => l === 'uk' && (/[ыэъё]/i.test(t) || /\p{L}['’`´]\p{L}/u.test(t)))).toEqual([]);
    expect(texts.filter(([, l, t]) => l === 'ro' && /[şţ\u0400-\u04FF]/i.test(t))).toEqual([]);
    expect(texts.filter(([, l, t]) => l === 'en' && /[\u0400-\u04FF]/.test(t))).toEqual([]);
  });
});

describe('the sync check for shared meanings', () => {
  const verb = (slug: string, translation: string, uk: string, rootKey = 'אבד') =>
    ({ slug, voice: 'active', rootKey, translation, meanings: { uk, ro: null } }) as VerbRow;
  it('compares senses without "to" and explanations', () => {
    expect([...senses('to skip, to omit (על (rare)); To hop', 'en')]).toEqual(['skip', 'omit', 'hop']);
    expect(shareSense('to roll (something)', 'to turn, to roll', 'en')).toBe(true);
    // The same word on two verbs: what sets them apart is for the comment to say.
    expect(shareSense('to change (something)', 'to change (oneself)', 'en')).toBe(true);
    expect(shareSense(null, null, 'en')).toBe(false);
  });
  it('lists a pair of one root with no comment, by language', () => {
    const verbs = [verb('a', 'to be lost', 'губитися'), verb('b', 'to be lost, to perish', 'гинути'), verb('c', 'to be lost', 'губитися', 'גבר')];
    expect(sameMeaningLines(verbs, [])).toEqual([
      'no comment on the same meaning (en) in אבד: a:active and b:active: add it to content/same-meaning.ts',
      'verb pairs with the same meaning and no comment: 1',
    ]);
    expect(sameMeaningLines(verbs, [{ verbs: ['a:active', 'b:active'], en: 'x' }])).toEqual(['verb pairs with the same meaning and no comment: 0']);
    expect(sameMeaningLines(verbs, [{ verbs: ['a:active', 'b:active'], uk: 'x' }])).toHaveLength(2);
  });
});
