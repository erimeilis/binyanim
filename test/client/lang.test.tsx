import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { TEXT } from '../../content/text';
import App from '../../src/client/App';
import BinyanBadge from '../../src/client/components/BinyanBadge';
import EndingsTable from '../../src/client/components/EndingsTable';
import BreakdownView from '../../src/client/components/BreakdownView';
import RootNotes from '../../src/client/components/RootNotes';
import VerbMeaning from '../../src/client/components/VerbMeaning';
import RootWords from '../../src/client/components/RootWords';
import SearchBox from '../../src/client/components/SearchBox';
import { DataLangProvider, LangProvider } from '../../src/client/lang';
import { storeLang, storedLang } from '../../src/client/langChoice';
import Home from '../../src/client/pages/Home';
import RootPage, { RootNotFound } from '../../src/client/pages/RootPage';
import SearchResults from '../../src/client/pages/SearchResults';
import type { Lang } from '../../src/shared/lang';
import { listMeaning } from '../../src/shared/listMeaning';
import type { FormView, RootView, VerbView, WordView } from '../../src/shared/types';
import { verbMeaning } from '../../src/shared/verbMeaning';
import { flatten } from '../helpers/flatten';

const verb: VerbView = {
  id: 1, binyan: 'piel', voice: 'active', slug: '2-ledaber', lemma: 'לְדַבֵּר', translation: '§', activeLemma: null, activeTranslation: null,
  sourceUrl: 'https://www.pealim.com/dict/2-ledaber/',
  forms: [
    {
      slot: 'past.1s', form: 'דִּבַּרְתִּי', everyday: 'דיברתי',
      breakdown: {
        parts: [{ text: 'דִּ', kind: 'root', radical: 1 }, { text: 'י', kind: 'pattern' }, { text: 'בַּ', kind: 'pattern', radical: 2 }, { text: 'תִּי', kind: 'suffix' }],
        changes: [
          { radical: 1, change: 'dropped', noteIndex: null },
          { radical: 2, change: 'vowel-letter', noteIndex: null },
          { radical: 3, change: 'doubled', noteIndex: 0 },
          { radical: 1, change: 'metathesis', noteIndex: null },
        ],
      },
    },
    { slot: 'infinitive', form: 'לְדַבֵּר', everyday: 'לדבר', breakdown: null },
  ],
};
const word = (slug: string, pos: string | null): WordView => ({ slug, lemma: 'דִּבּוּר', translation: '§', pos, gender: 'masculine', pattern: '§', patternKey: 'qittul', sourceUrl: 'https://www.pealim.com/' });
const root = (lang: Lang): RootView => ({ lang, key: 'דבר', root: 'ד־ב־ר', radicals: ['ד', 'ב', 'ר'], notes: [{ text: '§', radical: 1 }], verbs: [verb], words: [word('a', 'noun'), word('b', 'adjective'), word('c', null)] });
const route = { name: 'root' as const, key: 'דבר', binyan: 'piel' as const, slug: '2-ledaber', form: 'past.1s' as const };

const inLang = (lang: Lang, node: ReactNode) => renderToString(<LangProvider lang={lang}>{node}</LangProvider>);

/** The English texts a page in `lang` must not show: whole texts, unless the language has the very same one. */
function leaks(lang: 'uk' | 'ro', html: string): string[] {
  const own = new Set(flatten(TEXT[lang]).map(([, v]) => v));
  const shown = html.replaceAll('<!-- -->', '').replaceAll('&#x27;', "'");
  return flatten(TEXT.en).map(([, v]) => v).filter((v) => v.length > 3 && !own.has(v) && new RegExp(`(?<![\\p{L}-])${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}-])`, 'u').test(shown.replace(/ class="[^"]*"/g, '').replace(/ (?:id|type|role|data-\w+|href|viewBox|aria-(?:labelledby|controls))="[^"]*"/g, '')));
}

const withWindow = (pathname: string, search: string, run: () => void) => {
  vi.stubGlobal('window', { location: { pathname, search, hash: '' }, localStorage: { getItem: () => null }, matchMedia: () => ({ matches: false }) });
  try {
    run();
  } finally {
    vi.unstubAllGlobals();
  }
};

it('the English-text check does find English', () => {
  const english = leaks('uk', inLang('en', <RootPage route={route} initial={root('en')} />));
  for (const v of ['Words with this root', 'Nouns', 'How this root behaves', 'Tap a form to see how it is built.', 'Passive', 'root letter 1', 'Infinitive']) expect(english).toContain(v);
});

describe.each(['uk', 'ro'] as const)('pages in %s', (lang) => {
  const pages: [string, () => ReactNode][] = [
    ['home', () => <Home />],
    ['root', () => <RootPage route={route} initial={root(lang)} />],
    ['root without an open verb', () => <RootPage route={{ ...route, binyan: null, slug: null, form: null }} initial={{ ...root(lang), notes: [] }} />],
    ['root with an unknown verb', () => <RootPage route={{ ...route, slug: 'x' }} initial={root(lang)} />],
    ['root not found', () => <RootNotFound />],
    ['search', () => <SearchResults q="x" initialHits={[{ key: 'דבר', root: 'ד־ב־ר', binyan: 'piel', verbId: 1, slug: 's', lemma: 'לְדַבֵּר', translation: '§', matched: { kind: 'root' } }]} />],
    ['empty search', () => <SearchResults q="" />],
    ['no hits', () => <SearchResults q="x" initialHits={[]} />],
    ['search box', () => <SearchBox initial="x" compact />],
    ['endings', () => <EndingsTable />],
    ['words', () => <RootWords words={root(lang).words} />],
    ['badge', () => <BinyanBadge count={5} />],
  ];
  it.each(pages)('%s shows no English text', (_name, page) => {
    expect(leaks(lang, inLang(lang, page()))).toEqual([]);
  });
  it.each(['', '/roots', '/search', '/nope'])('the whole site at %s shows no English text and links within the language', (path) => {
    withWindow(`/${lang}${path}`, '', () => {
      const html = renderToString(<App />);
      expect(leaks(lang, html)).toEqual([]);
      const inside = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
      expect(inside.length).toBeGreaterThan(0);
      for (const href of inside) expect(href).toMatch(new RegExp(`^/${lang}(/|$)`));
    });
  });
});

describe('language switcher', () => {
  it('is one select of the languages by flag and own name, on the current one', () => {
    withWindow('/uk/roots', '', () => {
      const html = renderToString(<App />);
      const select = /<select[^>]*aria-label="([^"]*)"[^>]*>(.*?)<\/select>/s.exec(html)!;
      expect(select[1]).toBe(TEXT.uk.nav.language);
      expect([...select[2].matchAll(/<option value="(\w+)"[^>]*>([^<]*)</g)].map((m) => [m[1], m[2]])).toEqual([['en', '🇬🇧 English'], ['uk', '🇺🇦 Українська'], ['ro', '🇷🇴 Română']]);
      expect(select[2]).toMatch(/value="uk"[^>]*selected=""/);
    });
  });
  it('does not start a page from root data in another language', () => {
    expect(inLang('uk', <RootPage route={route} initial={root('en')} />)).toContain(TEXT.uk.loading);
  });
  it('survives blocked storage', () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    vi.stubGlobal('window', { localStorage: { getItem: blocked, setItem: blocked } });
    expect(storedLang()).toBeNull();
    expect(() => storeLang('uk')).not.toThrow();
    vi.unstubAllGlobals();
  });
});

describe('meaning lines', () => {
  it('keep the language of the data they came with when the page is in another', () => {
    const old = (node: ReactNode, data: Lang, page: Lang) => inLang(page, <DataLangProvider lang={data}>{node}</DataLangProvider>);
    const words = (t: string): WordView[] => [{ ...root('en').words[0], translation: t }];
    expect(old(<RootWords words={words('speech')} />, 'en', 'ro')).toContain('<p lang="en" class="text-sm">speech</p>');
    expect(old(<RootWords words={words('vorbire')} />, 'ro', 'en')).toContain('<p lang="ro" class="text-sm">vorbire</p>');
    expect(old(<RootWords words={words('vorbire')} />, 'ro', 'ro')).toContain('<p class="text-sm">vorbire</p>');
    expect(old(<RootNotes notes={[{ text: 'Note', radical: null }]} highlight={[]} />, 'en', 'uk')).toContain('<span lang="en">Note</span>');
    const form: FormView = { slot: 'past.1s', form: 'א', everyday: 'א', breakdown: { parts: [], changes: [{ radical: 1, change: 'dropped', noteIndex: 0 }] } };
    const view = <BreakdownView form={form} binyan="piel" slot="past.1s" notes={[{ text: 'Note', radical: 1 }]} />;
    expect(old(view, 'en', 'uk')).toMatch(/<a href="#note-0" lang="en"[^>]*>Note<\/a>/);
  });
  it('mark only the English gloss inside a localized "passive of" sentence', () => {
    const passive: VerbView = { ...verb, voice: 'passive', translation: null, activeLemma: 'לְדַבֵּר', activeTranslation: 'to speak', activeEnglish: true };
    const html = inLang('uk', <VerbMeaning verb={passive} />);
    expect(html).toMatch(/^<span>[^<]*לְדַבֵּר[^<]*<span lang="en">to speak<\/span>[^<]*<\/span>$/);
    expect(inLang('uk', <VerbMeaning verb={{ ...passive, activeTranslation: 'говорити', activeEnglish: undefined }} />)).not.toContain('lang=');
  });
  it('mark an English fallback as English and shorten it as English', () => {
    const hit = { key: 'דבר', root: 'ד־ב־ר', binyan: 'piel', verbId: 1, slug: 's', lemma: 'ל', translation: 'to speak', matched: { kind: 'translation' } } as const;
    expect(inLang('uk', <SearchResults q="x" initialHits={[{ ...hit, english: true }]} />)).toContain('<div lang="en" class="text-sm">speak</div>');
    expect(inLang('uk', <SearchResults q="x" initialHits={[{ ...hit, translation: 'говорити' }]} />)).toContain('<div class="text-sm">говорити</div>');
  });
  it('strip "to" only in English', () => {
    expect(listMeaning('to write; to note')).toBe('write; note');
    expect(listMeaning('a scrie; a nota', 'ro')).toBe('a scrie; a nota');
    expect(listMeaning('to write', 'uk')).toBe('to write');
  });
  it('name the active verb of an untranslated passive in the language', () => {
    const passive = { ...verb, voice: 'passive' as const, translation: null, activeLemma: 'לְדַבֵּר', activeTranslation: 'говорити' };
    expect(verbMeaning(passive, 'uk')).toBe('пасив до לְדַבֵּר (говорити)');
  });
});
