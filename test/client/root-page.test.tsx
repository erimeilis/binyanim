import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { BINYANIM } from '../../content/binyanim';
import { SLOT_LABEL, SLOTS } from '../../content/endings';
import { HITPAEL_RULE } from '../../content/rules';
import { breakDown } from '../../src/breakdown/breakdown';
import BreakdownView from '../../src/client/components/BreakdownView';
import Menorah, { Pattern } from '../../src/client/components/Menorah';
import { parseSlotPerson } from '../../src/client/components/PersonIcon';
import RootNotes from '../../src/client/components/RootNotes';
import RootWords, { groupWords, toneOf } from '../../src/client/components/RootWords';
import { shownHits } from '../../src/client/pages/SearchResults';
import { autoRoute, searchOnScreen } from '../../src/client/components/SearchBox';
import VerbForms, { tabFollowing } from '../../src/client/components/VerbForms';
import { slotPattern } from '../../src/client/patternSlots';
import { AFFIX_BG_SHADE, AFFIX_TEXT, NEUTRAL_TEXT, RADICAL_BORDER, RADICAL_DARK_HEX, RADICAL_DECORATION, RADICAL_HEX, RADICAL_TEXT } from '../../src/client/radicalColors';
import RootPage, { RootNotFound } from '../../src/client/pages/RootPage';
import type { Route } from '../../src/client/router';
import type { FormView, RootView, SearchHit, WordView } from '../../src/shared/types';
import { fixtureRoot } from '../helpers/rootFixture';
import { PASSIVE_TRANSLATIONS } from '../../content/passive-translations';
import { verbMeaning } from '../../src/shared/verbMeaning';
import { listMeaning } from '../../src/shared/listMeaning';

/** Text as React escapes it in markup. */
const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' })[ch]!);

const he = (s: string) => s.normalize('NFC');
type RootRoute = Extract<Route, { name: 'root' }>;
const route = (binyan: RootRoute['binyan'], slug: string | null, form: RootRoute['form'] = null): RootRoute => ({
  name: 'root',
  key: 'דבר',
  binyan,
  slug,
  form,
});

let dvr: RootView;
let ala: RootView;
let shms: RootView;
let trgm: RootView;
beforeAll(async () => {
  dvr = await fixtureRoot('דבר');
  ala = await fixtureRoot('עלה');
  shms = await fixtureRoot(he('שׁמשׁ'));
  trgm = await fixtureRoot('תרגם');
});

describe('RootPage (brief)', () => {
  it('shows the root on the menorah with the opened verb', () => {
    const html = renderToString(<RootPage route={route('piel', '2-ledaber')} initial={dvr} />);
    expect(html).toContain(he('לְדַבֵּר'));
    expect(html).toContain('to speak');
    // The menorah lists the Pu'al meaning without the list-noise "to".
    expect(html).toContain(esc(listMeaning(PASSIVE_TRANSLATIONS['2-ledaber'])));
    expect(html).not.toContain('passive of');
    expect(html).toContain('data-arm="paal"');
    expect(html).toMatch(/data-arm="paal"[^>]*data-empty="true"/);
    expect(html).toContain('https://www.pealim.com/dict/2-ledaber/');
    expect(html).toMatch(/data-arm="piel"[\s\S]*data-radical="2"/);
  });
  it('lists every verb of an arm', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const two = { ...dvr, verbs: [...dvr.verbs, { ...piel, id: 999, slug: '999-test', lemma: he('לְבַדֵּק') }] };
    expect(renderToString(<RootPage route={route(null, null)} initial={two} />)).toContain(he('לְבַדֵּק'));
  });
});

describe('BreakdownView (brief)', () => {
  it('colours root letters and names the slot and pattern', () => {
    const f = dvr.verbs[0].forms.find((x) => x.slot === 'past.1s')!;
    const b = renderToString(<BreakdownView form={f} binyan="piel" slot="past.1s" notes={[]} />);
    expect(b).toContain('data-radical="1"');
    expect(b).toContain('CiCeC');
    expect(b).toContain('past · I');
    expect(renderToString(<BreakdownView form={{ ...f, breakdown: null }} binyan="piel" slot="past.1s" notes={[]} />)).toContain(
      'No breakdown for this form yet.',
    );
  });
});

describe('Menorah', () => {
  it('home version: seven arms in order, none empty, C patterns and senses, zone labels', () => {
    const html = renderToString(<Menorah root={null} selected={null} />);
    const arms = [...html.matchAll(/data-arm="(\w+)" data-empty="(true|false)"/g)];
    expect(arms.map((m) => m[1])).toEqual(['nifal', 'pual', 'hufal', 'hitpael', 'hifil', 'piel', 'paal']);
    expect(arms.every((m) => m[2] === 'false')).toBe(true);
    for (const b of BINYANIM) {
      expect(html).toContain(b.display.past!);
      expect(html).toContain(b.sense.replaceAll("'", '&#x27;'));
    }
    expect(html).toContain('Passive');
    expect(html).toContain('Active');
    expect(html).not.toContain('data-radical');
    expect(html).toMatch(/<svg[^>]*viewBox="/);
    expect((html.match(/<svg/g) ?? []).length).toBe(1);
  });
  it('root version: empty arms are dimmed and hold no link; filled arms link to their verb', () => {
    const html = renderToString(<Menorah root={dvr} selected={{ binyan: 'piel', slug: '2-ledaber' }} />);
    expect(html).toMatch(/data-arm="paal" data-empty="true"[^>]*opacity-40/);
    expect(html).toMatch(/data-arm="piel" data-empty="false"/);
    const paalRow = html.match(/<div[^>]*data-row="paal"[\s\S]*?<\/li>|<li[^>]*data-row="paal"[\s\S]*?<\/li>/)![0];
    expect(paalRow).toContain('opacity-40');
    expect(paalRow).not.toContain('<a');
    expect(html).toContain(`href="/r/${encodeURIComponent('דבר')}/piel/2-ledaber"`);
    expect(html).toMatch(/aria-current="true"[^>]*href="[^"]*\/piel\/2-ledaber"|href="[^"]*\/piel\/2-ledaber"[^>]*aria-current="true"/);
  });
  it('slots the radicals into each arm\'s past pattern, in radical colours', () => {
    const html = renderToString(<Menorah root={dvr} selected={null} />);
    const pielRow = html.match(/<li[^>]*data-row="piel"[\s\S]*?<\/li>/)![0];
    expect(pielRow).toContain(`data-radical="1"`);
    expect(pielRow).toContain(RADICAL_TEXT[2]);
    expect(pielRow).toMatch(/>ד<\/span>i<span[^>]*>ב<\/span>e<span[^>]*>ר<\/span>/);
  });
  it('arm verb entries carry no underline and signal with a hover tint and a focus ring', () => {
    const html = renderToString(<Menorah root={dvr} selected={{ binyan: 'piel', slug: '2-ledaber' }} />);
    const links = [...html.matchAll(/<a [^>]*href="[^"]*\/r\/[^"]*"[^>]*class="([^"]*)"/g)].map((m) => m[1]).filter((c) => c.includes('min-h-11'));
    expect(links.length).toBeGreaterThan(1);
    for (const c of links) {
      expect(c).not.toMatch(/underline|decoration|border-b/);
      for (const cls of ['cursor-pointer', 'rounded', 'hover:bg-white/80', 'dark:hover:bg-stone-800', 'focus-visible:ring-2']) expect(c.split(' ')).toContain(cls);
    }
  });
  it('no element in src/client underlines Hebrew-bearing links', () => {
    for (const f of ['pages/RootsBrowser.tsx', 'pages/SearchResults.tsx', 'components/BreakdownView.tsx', 'components/Menorah.tsx']) {
      const src = readFileSync(`src/client/${f}`, 'utf8');
      expect(src, f).not.toMatch(/className="underline|underline decoration-(stone|dotted)|decoration-dotted/);
    }
  });
  it('marks the slotted radicals as Hebrew and clamps meanings to one line at every width', () => {
    const html = renderToString(<Menorah root={dvr} selected={null} />);
    const radicals = [...html.matchAll(/<span [^>]*data-radical="\d"[^>]*>/g)].map((m) => m[0]);
    expect(radicals.length).toBeGreaterThan(0);
    for (const s of radicals) {
      expect(s).toContain('lang="he"');
      // No direction of its own: the pattern around it lays every character out right to left.
      expect(s).not.toContain('dir=');
    }
    expect(html).toContain('line-clamp-1');
    expect(html).not.toMatch(/\w+:line-clamp-/);
  });
  it('draws each arc at its layout level: outer, middle, inner', () => {
    const html = renderToString(<Menorah root={null} selected={null} />);
    const rx = (b: string) => Number(html.match(new RegExp(`data-arm="${b}"[\\s\\S]*?d="[^"]* A (\\d+) `))![1]);
    expect([rx('nifal'), rx('pual'), rx('hufal')]).toEqual([48, 32, 16]);
    expect([rx('paal'), rx('piel'), rx('hifil')]).toEqual([48, 32, 16]);
    expect(html).toMatch(/data-arm="hitpael"[\s\S]*?d="M \d+ 350 H \d+"/);
  });
  it('shows a 4-radical root\'s pattern unchanged', () => {
    const html = renderToString(<Menorah root={trgm} selected={null} />);
    const pielRow = html.match(/<li[^>]*data-row="piel"[\s\S]*?<\/li>/)![0];
    expect(pielRow).toContain('CiCeC');
    expect(pielRow).not.toContain('data-radical');
  });
});

describe('Pattern', () => {
  it('lays a pattern with root letters out right to left, every character', () => {
    const html = renderToString(<Pattern display="niCCaC" radicals={['שׁ', 'ל', 'ט']} />);
    expect(html).toMatch(/^<span dir="rtl" style="unicode-bidi:bidi-override"/);
    expect(html).not.toContain('dir="ltr"');
  });
  it('keeps a bare pattern (no Hebrew) left to right', () => {
    expect(renderToString(<Pattern display="niCCaC" radicals={[]} />)).toMatch(/^<span dir="ltr" class=/);
  });
});

describe('slotPattern', () => {
  it('replaces C in order with radicals', () => {
    expect(slotPattern('CiCeC', ['ד', 'ב', 'ר'])).toEqual([
      [
        { text: 'ד', radical: 1 },
        { text: 'i' },
        { text: 'ב', radical: 2 },
        { text: 'e' },
        { text: 'ר', radical: 3 },
      ],
    ]);
  });
  it('slots each alternative and keeps adjacent radicals apart', () => {
    const alts = slotPattern('yiCCoC / yiCCaC', ['כ', 'ת', 'ב']);
    expect(alts).toHaveLength(2);
    expect(alts[0]).toEqual([{ text: 'yi' }, { text: 'כ', radical: 1 }, { text: 'ת', radical: 2 }, { text: 'o' }, { text: 'ב', radical: 3 }]);
  });
  it('leaves the pattern unchanged when the C count differs from the radical count', () => {
    expect(slotPattern('CiCeC', ['ת', 'ר', 'ג', 'ם'])).toEqual([[{ text: 'CiCeC' }]]);
    expect(slotPattern('CiCeC', [])).toEqual([[{ text: 'CiCeC' }]]);
  });
});

describe('VerbForms tense tab', () => {
  it('starts on the open form\'s tense, or on the first tab with none open', () => {
    expect(tabFollowing(null, 'past.1s', 1).chosen).toBe('past');
    expect(tabFollowing(null, null, 1).chosen).toBeNull();
  });

  it('stays on the tense of a form the user just closed', () => {
    const open = tabFollowing(null, 'past.1s', 1);
    expect(tabFollowing(open, null, 1)).toEqual({ chosen: 'past', selected: null, verbId: 1 });
  });

  it('follows a newly opened form to its tense', () => {
    const browsing = { chosen: 'future' as const, selected: null, verbId: 1 };
    expect(tabFollowing(browsing, 'imperative.2ms', 1).chosen).toBe('imperative');
  });

  it('starts another verb fresh', () => {
    const open = tabFollowing(null, 'past.1s', 1);
    expect(tabFollowing(open, null, 2).chosen).toBeNull();
  });

  it('returns the same state when nothing changed, so rendering does not loop', () => {
    const s = tabFollowing(null, 'past.1s', 1);
    expect(tabFollowing(s, 'past.1s', 1)).toBe(s);
  });
});

describe('VerbForms', () => {
  const tabs = (html: string) => [...html.matchAll(/<button ([^>]*role="tab"[^>]*)>([^<]*)<\/button>/g)];
  const formButtons = (html: string) => [...html.matchAll(/<button [^>]*aria-expanded="(?:true|false)"[^>]*>/g)];
  const expectActiveTab = (html: string, title: string, formCount: number) => {
    const allTabs = tabs(html);
    expect(allTabs.filter(([, attrs]) => attrs.includes('aria-selected="true"')).map((tab) => tab[2])).toEqual([title]);
    const panels = [...html.matchAll(/<div ([^>]*role="tabpanel"[^>]*)>/g)].map((panel) => panel[1]);
    expect(panels).toHaveLength(allTabs.length);
    for (const [, attrs, label] of allTabs) {
      const tabId = attrs.match(/\bid="([^"]+)"/)![1];
      const panelId = attrs.match(/aria-controls="([^"]+)"/)![1];
      const panel = panels.find((p) => p.includes(`id="${panelId}"`));
      expect(panel).toContain(`aria-labelledby="${tabId}"`);
      expect(attrs).toContain(`tabindex="${label === title ? 0 : -1}"`);
      expect(panel?.includes('hidden=""')).toBe(label !== title);
    }
    expect(html.match(/<table[ >]/g)).toHaveLength(1);
    expect(formButtons(html)).toHaveLength(formCount);
  };

  it('lists tenses in order and renders only Present by default', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const html = renderToString(<VerbForms verb={piel} selected={null} notes={[]} />);
    expect(tabs(html).map((tab) => tab[2])).toEqual(['Present', 'Past', 'Future', 'Imperative', 'Infinitive']);
    expect(html).toContain('role="tablist" aria-label="Tense"');
    expectActiveTab(html, 'Present', piel.forms.filter((f) => f.slot.startsWith('present.')).length);
    expect(html).toContain('m. sg.');
    expect(html).toContain('f. pl.');
    expect(html).toMatch(/<svg [^>]*aria-hidden="true"/);
    expect(html).toContain('dir="rtl" lang="he"');
    expect(html).toContain('href="https://www.pealim.com/dict/2-ledaber/"');
    expect(html).toContain('Source: Pealim');
    expect(html).toMatch(/target="_blank" rel="noopener"|rel="noopener"[^>]*target="_blank"/);
    expect(html).not.toContain('data-breakdown');
  });

  it('renders the selected tense with slot order, labels, everyday spelling and form colours', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const html = renderToString(<VerbForms verb={piel} selected="past.1s" notes={[]} />);
    expectActiveTab(html, 'Past', piel.forms.filter((f) => f.slot.startsWith('past.')).length);
    const rows = [...html.matchAll(/<th [^>]*>[\s\S]*?<\/svg>([^<]+)<\/span><\/th>/g)].map((row) => row[1]);
    const expectedSlots = SLOTS.filter((slot) => slot.startsWith('past.') && piel.forms.some((f) => f.slot === slot));
    expect(rows).toEqual(expectedSlots.map((slot) => SLOT_LABEL[slot].split(' · ')[1]));
    expect(rows).toContain('I');
    expect(html.replace(/<[^>]+>/g, '')).toContain(he('דִּבַּרְתִּי'));
    expect(html).toContain(`<span class="${RADICAL_TEXT[1]}" data-radical="1" title="root letter 1">${he('דִּ')}</span>`);
    expect(html).toContain('<span dir="rtl" lang="he" class="text-sm text-stone-600 dark:text-stone-300">דיברתי</span>');
    expect(formButtons(html).every(([button]) => button.includes('min-h-11'))).toBe(true);
  });

  it('opens the Infinitive tab for the infinitive slot', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const html = renderToString(<VerbForms verb={piel} selected="infinitive" notes={[]} />);
    expectActiveTab(html, 'Infinitive', 1);
    expect(html).toContain('data-breakdown="infinitive"');
  });

  it('defaults to the first available tense when Present is missing', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const forms = piel.forms.filter((f) => f.slot.startsWith('future.') || f.slot === 'infinitive');
    const html = renderToString(<VerbForms verb={{ ...piel, forms }} selected={null} notes={[]} />);
    expect(tabs(html).map((tab) => tab[2])).toEqual(['Future', 'Infinitive']);
    expectActiveTab(html, 'Future', forms.length - 1);
  });

  it('highlights prefixes and endings inside every form, apart from the pattern letters', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const html = renderToString(<VerbForms verb={piel} selected="future.1s" notes={[]} />);
    expectActiveTab(html, 'Future', piel.forms.filter((f) => f.slot.startsWith('future.')).length);
    const otherSlots = ['present.ms', 'past.1s', 'imperative.2ms', 'infinitive'] as const;
    const otherTables = otherSlots.map((selected) =>
      renderToString(<VerbForms verb={piel} selected={selected} notes={[]} />)
        .replace(/<tr><td [^>]*>[\s\S]*?<\/td><\/tr>/g, ''),
    );
    const allTenses = [html, ...otherTables].join('');
    const parts = (title: string) => [...allTenses.matchAll(new RegExp(`<span class="([^"]*)"(?: data-radical="\\d")? title="${title}">`, 'g'))].map((m) => m[1]);
    const affixes = [...parts('prefix'), ...parts('ending')];
    expect(parts('prefix').length).toBeGreaterThan(0);
    expect(parts('ending').length).toBeGreaterThan(0);
    for (const c of affixes) {
      expect(c).toBe(AFFIX_TEXT);
      for (const cls of ['rounded-sm', 'bg-stone-300', 'px-0.5', 'text-stone-700', 'dark:bg-stone-700', 'dark:text-stone-100']) expect(c.split(' ')).toContain(cls);
      expect(c).not.toMatch(/underline|decoration/);
    }
    expect(parts('pattern').length).toBeGreaterThan(0);
    for (const c of parts('pattern')) {
      expect(c).toBe(NEUTRAL_TEXT);
      expect(c).not.toContain('decoration-dotted');
    }
    // the breakdown strip under the open form uses the same treatment
    const strip = html.slice(html.indexOf('data-breakdown'));
    expect(strip).toContain(`class="text-2xl ${AFFIX_TEXT}"`);
  });
  it('a passive verb shows only the tenses it has', () => {
    const pual = dvr.verbs.find((v) => v.binyan === 'pual')!;
    const html = renderToString(<VerbForms verb={pual} selected={null} notes={[]} />);
    expect(tabs(html).map((tab) => tab[2])).toEqual(['Present', 'Past', 'Future']);
    expect(html).toContain(esc(PASSIVE_TRANSLATIONS['2-ledaber']));
  });
  it('a passive verb without a translation falls back to "passive of" its active verb', () => {
    const pual = dvr.verbs.find((v) => v.binyan === 'pual')!;
    expect(verbMeaning({ ...pual, translation: null })).toBe(he(`passive of לְדַבֵּר (${pual.activeTranslation})`));
    expect(verbMeaning(pual)).toBe(PASSIVE_TRANSLATIONS['2-ledaber']);
  });
  it('the selected form shows its breakdown under its row', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const html = renderToString(<VerbForms verb={piel} selected="past.1s" notes={[]} />);
    expect(html).toMatch(/aria-expanded="true"[\s\S]*data-breakdown="past.1s"/);
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1);
    const after = html.slice(html.indexOf('data-breakdown'));
    expect(after).toContain('</svg>we</span>');
  });
});

describe('parseSlotPerson', () => {
  const codes = {
    ms: [null, 'sg', 'm'], fs: [null, 'sg', 'f'],
    mp: [null, 'pl', 'm'], fp: [null, 'pl', 'f'],
    '1s': [1, 'sg', 'none'], '1p': [1, 'pl', 'none'],
    '2ms': [2, 'sg', 'm'], '2fs': [2, 'sg', 'f'],
    '2mp': [2, 'pl', 'm'], '2fp': [2, 'pl', 'f'],
    '3ms': [3, 'sg', 'm'], '3fs': [3, 'sg', 'f'],
    '3mp': [3, 'pl', 'm'], '3fp': [3, 'pl', 'f'],
    '3p': [3, 'pl', 'none'],
    infinitive: [null, null, 'none'],
  } as const;

  it.each(SLOTS)('parses %s', (slot) => {
    const code = slot.split('.').at(-1) as keyof typeof codes;
    const [person, number, gender] = codes[code];
    expect(parseSlotPerson(slot)).toEqual({ person, number, gender });
  });
});

describe('BreakdownView explains irregular roots', () => {
  const form = (root: () => RootView, slot: string): FormView => root().verbs[0].forms.find((f) => f.slot === slot)!;
  it('a vowel letter standing for a radical', () => {
    const html = renderToString(<BreakdownView form={form(() => ala, 'past.1s')} binyan="paal" slot="past.1s" notes={ala.notes} />);
    expect(html).toContain('stands for root letter 3');
    expect(html).toContain('Root letter 3 is written here as a vowel letter.');
    expect(html).toContain(ala.notes[0].text);
    expect(html).toContain('href="#note-0"');
    expect(html).toContain('CaCaC');
  });
  it('a dropped radical', () => {
    const html = renderToString(
      <BreakdownView form={form(() => ala, 'present.fs')} binyan="paal" slot="present.fs" notes={ala.notes} radicals={ala.radicals} />,
    );
    expect(html).toContain('Root letter 3 is missing from this form.');
    expect(html).toContain('CoCeC / CaCeC');
  });
  it('a Hitpa\'el metathesis uses the binyan rule', () => {
    const html = renderToString(<BreakdownView form={form(() => shms, 'past.1s')} binyan="hitpael" slot="past.1s" notes={shms.notes} />);
    expect(html.replace(/<[^>]+>/g, '')).toContain(HITPAEL_RULE.metathesis.replaceAll("'", '&#x27;'));
    // each Hebrew run is isolated so "ס, ש, צ or ז" is not reversed
    expect(html).toContain('<span dir="rtl" lang="he">ס</span>, <span dir="rtl" lang="he">ש</span>');
    expect(html).not.toContain('href="#note-');
  });
  it('a radical written twice (polel), and a geminate radical merged into the next one', () => {
    // 1878-lekomem ק־ו־ם, Pi'el קוֹמֵם, and 1294-lasov ס־ב־ב, Pa'al אֶסֹּב: real forms and notes, broken down by the engine.
    const qvmNotes = [
      { text: 'The middle radical of this word disappears or turns into a vowel in inflected forms.', radical: 2 as const },
      { text: 'The middle radical of this word is weak. This word is conjugated according to the polel model.', radical: 2 as const },
    ];
    const komem: FormView = { slot: 'past.3ms', form: he('קוֹמֵם'), everyday: '', breakdown: breakDown('קוֹמֵם', 'past.3ms', 'piel', ['ק', 'ו', 'ם'], qvmNotes) };
    const html = renderToString(<BreakdownView form={komem} binyan="piel" slot="past.3ms" notes={qvmNotes} radicals={['ק', 'ו', 'ם']} />);
    expect(html).toContain('data-change="doubled"');
    expect(html).toContain('Root letter 3 is written twice in this form.');
    expect(html).toMatch(/href="#note-1"[^>]*>The middle radical of this word is weak\./);
    expect(html).toContain('Root letter 2 is missing from this form.');
    expect(html).toMatch(/href="#note-0"[^>]*>The middle radical of this word disappears/);
    // the two ם/מ parts each carry radical 3
    const labels = [...html.matchAll(/<span dir="ltr" class="max-w-20[^"]*">([^<]*)<\/span>/g)].map((m) => m[1]);
    expect(labels).toEqual(['root letter 1', 'pattern', 'root letter 3', 'root letter 3']);

    const sbbNotes = [
      { text: 'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.', radical: null },
      { text: 'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.', radical: null },
    ];
    const esov: FormView = { slot: 'future.1s', form: he('אֶסֹּב'), everyday: '', breakdown: breakDown('אֶסֹּב', 'future.1s', 'paal', ['ס', 'ב', 'ב'], sbbNotes) };
    const gem = renderToString(<BreakdownView form={esov} binyan="paal" slot="future.1s" notes={sbbNotes} radicals={['ס', 'ב', 'ב']} />);
    expect(gem).toContain('data-change="assimilated"');
    expect(gem).toContain('Root letter 2 has merged into the next letter.');
    expect(gem).toMatch(/href="#note-0"[^>]*>The middle and final radicals of this word are identical\./);
    expect(gem).not.toContain(HITPAEL_RULE.assimilated.replaceAll("'", '&#x27;'));
  });
  it('labels prefixes, pattern letters and endings', () => {
    // the label under each part box of the strip
    const labels = (html: string) => [...html.matchAll(/<span dir="ltr" class="max-w-20[^"]*">([^<]*)<\/span>/g)].map((m) => m[1]);
    const past = labels(renderToString(<BreakdownView form={form(() => shms, 'past.1s')} binyan="hitpael" slot="past.1s" notes={[]} />));
    expect(past).toContain('pattern');
    expect(past).toContain('ending');
    expect(past).toContain('root letter 1');
    const future = labels(renderToString(<BreakdownView form={form(() => shms, 'future.1s')} binyan="hitpael" slot="future.1s" notes={[]} />));
    expect(future).toContain('prefix');
  });
});

describe('content/rules', () => {
  it('holds the two Hitpa\'el rule sentences', () => {
    expect(HITPAEL_RULE.metathesis).toBe(
      "In Hitpa'el, a first root letter ס, ש, צ or ז swaps places with the ת of the pattern (after צ the ת becomes ט, after ז it becomes ד).",
    );
    expect(HITPAEL_RULE.assimilated).toBe("In Hitpa'el, the ת of the pattern merges into a first root letter ד, ט or ת.");
  });
});

describe('RootNotes', () => {
  it('lists notes with anchors and highlights the given ones', () => {
    const html = renderToString(<RootNotes notes={ala.notes} highlight={[1]} />);
    expect(html).toContain('id="note-0"');
    expect(html).toContain('id="note-1"');
    expect(html).toMatch(/id="note-1"[^>]*data-highlight="true"/);
    expect(html).toMatch(/id="note-0"[^>]*data-highlight="false"/);
  });
  it('says so when the root has no notes', () => {
    expect(renderToString(<RootNotes notes={[]} highlight={[]} />)).toContain('no special conjugation notes');
  });
});

describe('RootPage', () => {
  it('the heading and the breakdown show the root with one component: coloured letters joined by a maqaf', () => {
    const letters = ([1, 2, 3] as const)
      .map((k) => {
        const sep = k > 1 ? '<span class="text-stone-500 dark:text-stone-400">־</span>' : '';
        return `<span>${sep}<span class="${RADICAL_TEXT[k]}" data-radical="${k}" title="root letter ${k}">${dvr.radicals[k - 1]}</span></span>`;
      })
      .join('');
    const page = renderToString(<RootPage route={route('piel', '2-ledaber', 'past.1s')} initial={dvr} />);
    const h1 = page.match(/<h1[\s\S]*?<\/h1>/)![0];
    expect(h1).toContain(letters);
    const bd = page.slice(page.indexOf('data-breakdown'));
    expect(bd).toContain(`<span dir="rtl" lang="he" class="text-lg">${letters}</span>`);
  });
  it('opens the form named in the URL', () => {
    const html = renderToString(<RootPage route={route('piel', '2-ledaber', 'past.1s')} initial={dvr} />);
    expect(html).toContain('data-breakdown="past.1s"');
    expect(html).toContain('CiCeC');
  });
  it('without a verb, asks to pick one and shows no forms', () => {
    const html = renderToString(<RootPage route={route(null, null)} initial={dvr} />);
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('<table');
    expect(html).toContain('Tap a verb');
  });
  it('a verb the root does not have', () => {
    const html = renderToString(<RootPage route={route('paal', 'nope')} initial={dvr} />);
    expect(html).toContain('not on this root');
  });
  it('not-found state points to the header search and the roots list, with no second search box', () => {
    const html = renderToString(<RootNotFound />);
    expect(html).toContain('Root not found');
    expect(html).toContain('search at the top of the page');
    expect(html).toContain('href="/roots"');
    expect(html).not.toContain('type="search"');
  });
});

describe('SearchBox auto-navigation', () => {
  it('asks again when the language was switched while a search was running', async () => {
    let onScreen: 'en' | 'uk' = 'en';
    const asked: string[] = [];
    const search = async (_q: string, l: string = 'en') => {
      asked.push(l);
      onScreen = 'uk';
      return [];
    };
    expect(await searchOnScreen('x', () => onScreen, search)).toEqual({ hits: [], lang: 'uk' });
    expect(asked).toEqual(['en', 'uk']);
  });
  it('reports a failed search only when it was in the language on screen', async () => {
    let onScreen: 'en' | 'uk' = 'en';
    const search = async (_q: string, l: string = 'en') => {
      onScreen = 'uk';
      if (l === 'en') throw new Error('offline');
      return [];
    };
    expect(await searchOnScreen('x', () => onScreen, search)).toEqual({ hits: [], lang: 'uk' });
    await expect(searchOnScreen('x', () => 'en', search)).rejects.toThrow('offline');
  });
  it('keeps results through a language switch, but not "nothing found" or another query', () => {
    const hits = [hit('דבר')];
    expect(shownHits({ q: 'a', lang: 'en', hits }, 'a', 'uk')).toBe(hits);
    expect(shownHits({ q: 'a', lang: 'en', hits: [] }, 'a', 'uk')).toBeNull();
    expect(shownHits({ q: 'a', lang: 'uk', hits: [] }, 'a', 'uk')).toEqual([]);
    expect(shownHits({ q: 'a', lang: 'en', hits }, 'b', 'en')).toBeNull();
    expect(shownHits(null, 'a', 'en')).toBeNull();
  });
  const hit = (key: string, slot?: SearchHit['matched']['slot']): SearchHit => ({
    key,
    root: key,
    binyan: 'piel',
    verbId: 1,
    slug: '2-ledaber',
    lemma: 'x',
    translation: null,
    matched: slot ? { kind: 'form', slot } : { kind: 'root' },
  });
  it('goes to the one root with the matched form open', () => {
    expect(autoRoute([hit('דבר', 'past.1s')])).toEqual({ name: 'root', key: 'דבר', binyan: 'piel', slug: '2-ledaber', form: 'past.1s' });
    expect(autoRoute([hit('דבר')])).toEqual({ name: 'root', key: 'דבר', binyan: 'piel', slug: '2-ledaber', form: null });
  });
  it('returns null for zero or several roots', () => {
    expect(autoRoute([])).toBeNull();
    expect(autoRoute([hit('דבר'), hit('כתב')])).toBeNull();
  });
});

describe('radical colours', () => {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lum = (h: string) => {
    const [r, g, b] = rgb(h).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  // white, sky-100 and amber-100 (zone tints, note highlight), stone-100 (open form button)
  const BACKGROUNDS = ['#ffffff', '#e0f2fe', '#fef3c7', '#f5f5f4'];
  it('four distinct colours, each passing WCAG AA 4.5:1 on every background', () => {
    const ks = [1, 2, 3, 4] as const;
    expect(new Set(ks.map((k) => RADICAL_HEX[k])).size).toBe(4);
    for (const k of ks) for (const bg of BACKGROUNDS) expect(contrast(RADICAL_HEX[k], bg), `${k} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('every dark radical colour passes WCAG AA 4.5:1 on dark backgrounds', () => {
    const backgrounds = ['#0c0a09', '#1c1917', '#292524', '#172c3b', '#362714', '#44403b'];
    for (const [position, hex] of Object.entries(RADICAL_DARK_HEX)) {
      for (const bg of backgrounds) expect(contrast(hex, bg), `${position} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('every root-letter text entry has a dark variant', () => {
    for (const classes of Object.values(RADICAL_TEXT)) expect(classes.split(' ').some((cls) => cls.startsWith('dark:'))).toBe(true);
  });

  it('every class uses its position\'s hex', () => {
    for (const k of [1, 2, 3, 4] as const) {
      expect(RADICAL_TEXT[k]).toBe(`text-[${RADICAL_HEX[k]}] dark:text-[${RADICAL_DARK_HEX[k]}]`);
      expect(RADICAL_BORDER[k]).toBe(`border-[${RADICAL_HEX[k]}] dark:border-[${RADICAL_DARK_HEX[k]}]`);
      expect(RADICAL_DECORATION[k]).toBe(`decoration-[${RADICAL_HEX[k]}] dark:decoration-[${RADICAL_DARK_HEX[k]}]`);
    }
  });
});

describe('neutral text contrast (Tailwind v4 oklch stone values)', () => {
  // Read the colours from the installed Tailwind theme, convert OKLCH → sRGB (8-bit, as rendered), then WCAG contrast.
  const theme = readFileSync('node_modules/tailwindcss/theme.css', 'utf8');
  const stone = (n: number): number[] => {
    const m = theme.match(new RegExp(`--color-stone-${n}: oklch\\(([\\d.]+)% ([\\d.]+) ([\\d.]+)\\)`))!;
    const [L, C, h] = [Number(m[1]) / 100, Number(m[2]), (Number(m[3]) * Math.PI) / 180];
    const [a, b] = [C * Math.cos(h), C * Math.sin(h)];
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const mm = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const lin = [
      4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
    ];
    return lin.map((c) => {
      const v = Math.min(1, Math.max(0, c));
      const e = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      const q = Math.round(e * 255) / 255;
      return q <= 0.04045 ? q / 12.92 : ((q + 0.055) / 1.055) ** 2.4;
    });
  };
  const Y = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const contrast = (fg: number[], bg: number[]) => {
    const [x, y] = [Y(fg), Y(bg)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const WHITE = [1, 1, 1];
  const shade = (cls: string) => Number(cls.match(/text-stone-(\d+)/)![1]);
  it('prefix/ending text on its tint chip passes AA, and the chip stays distinct on white and stone-100', () => {
    expect(AFFIX_TEXT).toContain(`bg-stone-${AFFIX_BG_SHADE}`);
    expect(contrast(stone(shade(AFFIX_TEXT)), stone(AFFIX_BG_SHADE))).toBeGreaterThanOrEqual(4.5);
    for (const bg of [WHITE, stone(100)]) expect(contrast(stone(AFFIX_BG_SHADE), bg)).toBeGreaterThanOrEqual(1.3);
  });
  it('dark prefix/ending text passes AA and the chip stays distinct on dark form rows', () => {
    expect(contrast(stone(100), stone(700))).toBeGreaterThanOrEqual(4.5);
    for (const bg of [stone(950), stone(900), stone(800)]) expect(contrast(stone(700), bg)).toBeGreaterThanOrEqual(1.3);
  });
  it('the everyday spelling (small text) passes AA on white and stone-100', () => {
    for (const bg of [WHITE, stone(100)]) expect(contrast(stone(600), bg)).toBeGreaterThanOrEqual(4.5);
    // the old stone-500 failed on stone-100
    expect(contrast(stone(500), stone(100))).toBeLessThan(4.5);
  });
});

describe('client source', () => {
  it('never uses dangerouslySetInnerHTML', () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
    for (const f of files('src/client')) expect(readFileSync(f, 'utf8'), f).not.toContain('dangerouslySetInnerHTML');
  });
});

describe('RootWords', () => {
  const word = (slug: string, pos: string | null, extra: Partial<WordView> = {}): WordView => ({
    slug, lemma: slug, translation: 'to x, to y', pos, gender: null, pattern: null, patternKey: null,
    sourceUrl: `https://www.pealim.com/dict/${slug}/`, ...extra,
  });

  it('the root page lists its words under their part of speech, with gender, pattern and action-noun binyan', () => {
    const html = renderToString(<RootPage route={route('piel', '2-ledaber')} initial={dvr} />);
    const section = /<section aria-labelledby="root-words-title"[^>]*>(.*?)<\/section>/s.exec(html)![1];
    expect(section).toContain('Words with this root');
    expect(section).toContain('Nouns');
    expect(section).toContain(he('דִּיבּוּר'));
    expect(section).toContain('speech, talk; speaking, talking');
    expect(section).toContain('m.');
    expect(section).toContain(esc('kittul pattern · Pi\'el action nouns'));
    expect(section).toContain('href="https://www.pealim.com/dict/6000-dibur/"');
  });

  it('groups nouns, adjectives, adverbs, … in that order, the rest last; keeps a leading "to" ("to the right")', () => {
    const groups = groupWords([word('a', 'adverb'), word('b', 'noun'), word('c', null), word('d', 'adjective'), word('e', 'particle')]);
    expect(groups.map((g) => g.title)).toEqual(['Nouns', 'Adjectives', 'Adverbs', 'Other words']);
    expect(groups.at(-1)!.words.map((w) => w.slug)).toEqual(['c', 'e']);
    expect(renderToString(<RootWords words={[word('b', 'noun', { translation: 'to the right' })]} />)).toContain('to the right');
  });

  it('marks the gender of a noun only, never of an adjective', () => {
    const html = renderToString(<RootWords words={[word('n', 'noun', { gender: 'feminine' }), word('a', 'adjective', { gender: 'masculine' })]} />);
    expect(html).toContain('title="feminine"');
    expect(html).not.toContain('title="masculine"');
  });

  it('names Hif\'il for both of its action-noun patterns, haktala and aktala', () => {
    for (const [pattern, patternKey] of [['haktala', 'haqtala'], ['aktala', 'aqtala']]) {
      expect(renderToString(<RootWords words={[word('n', 'noun', { pattern, patternKey })]} />)).toContain(esc(`${pattern} pattern · Hif'il action nouns`));
    }
  });

  it('links no Pealim page that is missing', () => {
    expect(renderToString(<RootWords words={[word('n', 'noun', { sourceUrl: null })]} />)).not.toContain('Pealim');
  });

  it('renders a root that has no words field (from a Worker before words)', () => {
    const { words: _omitted, ...old } = dvr;
    const html = renderToString(<RootPage route={route('piel', '2-ledaber')} initial={old as RootView} />);
    expect(html).not.toContain('root-words-title');
    expect(html).toContain(dvr.verbs.find((v) => v.slug === '2-ledaber')!.lemma);
  });

  it('tints each part of speech its own way, and unknown ones in grey', () => {
    const parts = ['noun', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'cardinal numeral', 'interjection'];
    expect(new Set(parts.map((p) => toneOf(p).card)).size).toBe(parts.length);
    expect(toneOf(null)).toEqual(toneOf('particle'));
    const html = renderToString(<RootWords words={[word('n', 'noun'), word('a', 'adjective')]} />);
    expect(html).toContain('bg-blue-100');
    expect(html).toContain('bg-amber-100');
  });

  it('renders nothing for a root without words', () => {
    expect(renderToString(<RootWords words={[]} />)).toBe('');
  });
});
