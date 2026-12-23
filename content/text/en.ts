import type { Binyan } from '../../src/shared/types';
import { BINYANIM } from '../binyanim';
import { PERSON } from '../endings';
import { PART_OF_SPEECH } from '../mishkalim';
import { changeSentence, HITPAEL_RULE } from '../rules';
import type { Text } from './types';

const number = (n: number): string => n.toLocaleString('en');
const rootsWord = (n: number): string => (n === 1 ? 'root' : 'roots');

/** English. The teaching text comes from the content files the breakdown engine and the sync share. */
export const en: Text = {
  title: {
    home: 'Binyanimator — home',
    roots: 'Binyanimator — roots',
    rootsLetter: (letter) => `Binyanimator — roots ${letter}`,
    search: (q) => `Binyanimator — search ${q}`,
    root: (root) => `Binyanimator — ${root}`,
    rootNotFound: 'Binyanimator — root not found',
    notFound: 'Binyanimator — page not found',
    sharedRoot: (root) => `${root} — one root, seven binyanim · Binyanimator`,
  },
  description: 'How Hebrew verb forms are built: root, binyan pattern, and tense and person ending.',
  nav: { primary: 'Primary', browse: 'Browse', browseNoun: 'roots', language: 'Language' },
  theme: { system: 'System', light: 'Light', dark: 'Dark', label: (now, next) => `Theme: ${now}. Switch to ${next}` },
  search: {
    label: 'Search',
    site: 'Site search',
    close: 'Close search',
    clear: 'Clear search',
    placeholder: 'Search a verb form, root or meaning',
    searching: 'Searching…',
    failed: 'Search failed — try again.',
    intro: 'Search a verb form, a root or a meaning, in Hebrew or English.',
    resultsFor: 'Results for',
    quotes: ['“', '”'],
    none: 'No results',
    root: 'root',
  },
  home: {
    heading: 'How Hebrew verb forms are built',
    intro: 'Seven binyanim, arranged as a menorah. Search any verb form to see how it is put together.',
    binyanim: 'The seven binyanim',
    binyanimText:
      "Each arm is one binyan: its past-tense pattern (C marks a root letter) and what it means. Passive binyanim sit on top, active ones below, Hitpa'el in the middle.",
  },
  notFound: { heading: 'Page not found', back: 'Back to the home page' },
  loading: 'Loading…',
  roots: {
    pick: 'Pick the first letter of the root.',
    letters: 'Letters',
    failed: 'Could not load roots — try again.',
    none: 'No roots for this letter.',
    startingWith: 'Roots starting with',
    productive: () => 'productive',
    productiveMeans: (min) => `(in ${min} or more of the 7 binyanim)`,
    badge: (count, productive) => `in ${count} of the 7 binyanim${productive ? ', productive' : ''}`,
  },
  count: { number, rootsWord, roots: (n) => `${number(n)} ${rootsWord(n)}` },
  root: {
    missing: {
      heading: 'Root not found',
      text: 'There is no root like that here. Search a verb form, a root or a meaning with the search at the top of the page, or',
      link: 'browse the roots',
      after: '.',
    },
    inBinyanim: (n) => `Root in ${n} of 7 binyanim.`,
    failed: 'Could not load this root — try again.',
    verbNotHere: 'That verb is not on this root. Tap a verb on the menorah.',
    tapVerb: 'Tap a verb on the menorah to see all its forms and how each one is built.',
    notes: 'How this root behaves',
    noNotes: 'This root has no special conjugation notes: its letters stay in every form.',
    letter: (k) => `Root letter ${k}`,
  },
  menorah: { active: 'Active', passive: 'Passive' },
  verb: {
    formsOf: (lemma) => `Forms of ${lemma}`,
    source: 'Source: Pealim',
    tapForm: 'Tap a form to see how it is built.',
    changes: 'root letter changes',
  },
  words: {
    heading: 'Words with this root',
    other: 'Other words',
    pos: Object.fromEntries(PART_OF_SPEECH.map((p) => [p.pos, p.title])) as Text['words']['pos'],
    genderShort: { masculine: 'm.', feminine: 'f.' },
    gender: { masculine: 'masculine', feminine: 'feminine' },
    pattern: (pattern) => `${pattern} pattern`,
    actionNouns: (binyan) => `${binyan} action nouns`,
  },
  endings: { heading: 'Endings by tense and person', person: 'Person', prefix: 'Prefix', suffix: 'Suffix' },
  tenses: 'Tense',
  tenseTitle: { present: 'Present', past: 'Past', future: 'Future', imperative: 'Imperative', infinitive: 'Infinitive' },
  tense: { present: 'present', past: 'past', future: 'future', imperative: 'imperative', infinitive: 'infinitive' },
  person: PERSON,
  breakdown: {
    parts: 'Parts of the form, right to left',
    none: 'No breakdown for this form yet.',
    root: 'Root',
    pattern: (binyan, tense) => `${binyan} ${tense} pattern:`,
    prefix: 'prefix',
    and: 'and',
    ending: 'ending',
    sameLetters: ', the same letters in all seven binyanim.',
    noAffix: 'no prefix or ending; the form is the pattern alone.',
    part: {
      root: (k) => `root letter ${k}`,
      vowelLetter: (k) => `stands for root letter ${k}`,
      pattern: () => 'pattern',
      prefix: () => 'prefix',
      suffix: () => 'ending',
    },
  },
  change: {
    dropped: (k) => changeSentence('dropped', k),
    'vowel-letter': (k) => changeSentence('vowel-letter', k),
    assimilated: (k) => changeSentence('assimilated', k),
    metathesis: (k) => changeSentence('metathesis', k),
    doubled: (k) => changeSentence('doubled', k),
  },
  hitpael: HITPAEL_RULE,
  binyan: Object.fromEntries(BINYANIM.map((b) => [b.id, { name: b.name, sense: b.sense }])) as Record<Binyan, { name: string; sense: string }>,
  meaning: {
    passiveOf: (lemma, meaning) => `passive of ${lemma}${meaning ? ` (${meaning})` : ''}`,
    rarelyUsed: (lemma, meaning) => `rarely used; the passive of ${lemma}${meaning ? ` — ${meaning}` : ''}`,
  },
  footer: 'Verb forms from Pealim',
  notes: {},
};
