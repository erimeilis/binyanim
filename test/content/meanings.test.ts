import { describe, expect, it } from 'vitest';
import type { Meaning } from '../../content/meanings/types';
import { VERB_MEANINGS } from '../../content/meanings/verbs';
import { WORD_MEANINGS } from '../../content/meanings/words';
import { PASSIVE_TRANSLATIONS, UNUSED_PASSIVES } from '../../content/passive-translations';

const verbs = Object.entries(VERB_MEANINGS);
const all: [string, Meaning][] = [...verbs, ...Object.entries(WORD_MEANINGS)];
const hebrew = (t: string) => (t.match(/[\u0590-\u05FF]+/g) ?? []).sort();
/** Entries whose text a check finds wrong, as `key: text`: an empty list is a pass and a failure names each one. */
const wrong = (check: (m: Meaning, key: string) => string | false) =>
  all.flatMap(([key, m]) => { const text = check(m, key); return text === false ? [] : [`${key}: ${text}`]; });

/** Romanian meanings spelled exactly as the English one: the same word in both languages. */
const SAME_IN_ROMANIAN = new Set([
  '2939-heksher', '2949-mizbeach', '3144-pail', '3237-chumtza', '3268-kidomet', '3350-navat', '3357-pasal',
  '3454-alim', '3523-machtzav', '3540-mivta', '3570-misada', '3623-talmud', '3726-malon', '3771-takrit',
  '3952-shakuf', '4482-yabeshet', '4523-tivi', '4558-oman', '4575-chasfanut', '4589-mumche', '4751-takdim',
  '4758-chashmali', '4772-sochen', '4799-mekomi', '5198-mechaa', '5206-tzimchoni', '5207-tzimchonut', '5208-tivoni',
  '5209-tivonut', '5286-mekuvan', '5290-kamur', '5575-karkefet', '5725-mashten', '5755-matechet', '6307-hebet',
  '6404-taasiyati', '6556-machmaa', '6784-tasas', '6789-teuna', '6826-hesket', '6992-badlan', '7112-chashmalay',
  '7116-negif', '7132-merkazi', '7137-tachdish', '7312-dachuf', '7465-galay', '7466-refui', '7800-miluli',
  '7858-kalkali', '8154-shivti', '8378-chevrati', '8523-bore', '8578-ezori',
]);
/** Pealim's English has a stray Hebrew mark with no letter here; the translations leave it out. */
const STRAY_MARK = new Set(['6098-nehag', '4738-ibuk']);

describe('content/meanings', () => {
  it('covers every verb and word', () => {
    expect(verbs.length).toBe(4711);
    expect(Object.keys(WORD_MEANINGS).length).toBe(4208);
    for (const [key] of verbs) expect(key).toMatch(/^\d+-[a-z0-9-]+:(active|passive)$|^nave:active$/);
    for (const slug of Object.keys(PASSIVE_TRANSLATIONS)) expect(VERB_MEANINGS[`${slug}:passive`]?.en, slug).toBe(PASSIVE_TRANSLATIONS[slug]);
    for (const slug of UNUSED_PASSIVES) expect(VERB_MEANINGS[`${slug}:passive`], slug).toBeUndefined();
  });
  it('has no empty or padded text', () => {
    expect(wrong((m) => [m.en, m.uk, m.ro].some((t) => t === '' || t !== t.trim() || / {2}/.test(t)) && JSON.stringify(m))).toEqual([]);
  });
  it('is translated, not copied', () => {
    expect(wrong((m) => m.uk === m.en && m.uk)).toEqual([]);
    expect(wrong((m, key) => m.ro === m.en && !SAME_IN_ROMANIAN.has(key) && m.ro)).toEqual([]);
  });
  it('keeps the Hebrew of the English meaning', () => {
    expect(wrong((m, key) => !STRAY_MARK.has(key) && [m.uk, m.ro].some((t) => hebrew(t).join() !== hebrew(m.en).join()) && JSON.stringify(m))).toEqual([]);
  });
  it('is written in Ukrainian letters and with one apostrophe', () => {
    expect(wrong((m) => /[ыэъё]/i.test(m.uk) && m.uk)).toEqual([]);
    expect(wrong((m) => /\p{L}['’`´]\p{L}/u.test(m.uk) && m.uk)).toEqual([]);
  });
  it('is written in Romanian letters, with comma-below ș and ț', () => {
    expect(wrong((m) => /[şţ\u0400-\u04FF]/i.test(m.ro) && m.ro)).toEqual([]);
  });
  it('gives Romanian verbs in the infinitive', () => {
    const bad = verbs.filter(([key, m]) => key !== '855-lehorik:passive' && !/^a(-și)? /.test(m.ro));
    expect(bad.map(([key, m]) => `${key}: ${m.ro}`)).toEqual([]);
  });
  it('spells labels one way', () => {
    expect(wrong((m) => /\((літ|рідк|бібл|арх|застар|військ|юр|перен|офіц|поет|грам|іст|реліг)\./.test(m.uk) && m.uk)).toEqual([]);
    expect(wrong((m) => /\((lit|bibl|arh|înv|fig|gram|jur|ist|relig|coloc|colocvial|literar)[.)]/.test(m.ro) && m.ro)).toEqual([]);
  });
});
