import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderToString } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { BINYANIM } from '@/content/binyanim';
import { SLOTS } from '@/content/endings';
import { slotLabel, TEXT } from '@/content/text';
import { HITPAEL_RULE } from '@/content/rules';
import { breakDown } from '@/src/breakdown/breakdown';
import BreakdownView from '@/src/client/components/verb/BreakdownView';
import HebrewInText from '@/src/client/components/common/HebrewInText';
import Menorah, { Pattern } from '@/src/client/components/diagrams/Menorah';
import { parseSlotPerson } from '@/src/client/components/common/PersonIcon';
import RootNotes from '@/src/client/components/root/RootNotes';
import RootWords, { groupWords } from '@/src/client/components/root/RootWords';
import { THEME_COLOR } from '@/src/client/theme';
import { answerFor } from '@/src/client/useLoaded';
import { autoRoute, searchOnScreen } from '@/src/client/components/common/SearchBox';
import { toneOf } from '@/src/client/components/root/WordPanel';
import { Hits } from '@/src/client/pages/SearchResults';
import VerbForms, { tabFollowing, TWO_COLUMNS } from '@/src/client/components/verb/VerbForms';
import { sentences } from '@/src/client/components/verb/VerbHead';
import { zoneOf } from '@/src/client/components/diagrams/menorahLayout';
import { slotPattern } from '@/src/client/patternSlots';
import { RADICAL_TEXT } from '@/src/client/radicalColors';
import RootPage, { RootNotFound } from '@/src/client/pages/RootPage';
import type { Route } from '@/src/client/router';
import type { FormView, RootView, SearchHit, VerbHit, WordHit, WordView } from '@/src/shared/types';
import { fixtureRoot } from '@/test/helpers/rootFixture';
import { PASSIVE_TRANSLATIONS } from '@/content/passive-translations';
import { verbMeaning } from '@/src/shared/verbMeaning';
import { listMeaning } from '@/src/shared/listMeaning';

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
  it('says under the opened verb why another verb of the root means the same', () => {
    const verbs = dvr.verbs.map((v) => (v.binyan === 'piel' ? { ...v, comment: 'The two mean the same.' } : v));
    const page = (binyan: RootRoute['binyan'], slug: string) => renderToString(<RootPage route={route(binyan, slug)} initial={{ ...dvr, verbs }} />);
    expect(page('piel', '2-ledaber')).toContain('The two mean the same.');
    expect(page('hifil', dvr.verbs.find((v) => v.binyan === 'hifil')!.slug)).not.toContain('The two mean the same.');
  });
  it('gives every sentence of a comment its own row', () => {
    expect(sentences("One. לדבר is Pi'el; it is used. Three.")).toEqual(['One.', "לדבר is Pi'el; it is used.", 'Three.']);
    expect(sentences('The two mean the same.')).toEqual(['The two mean the same.']);
    const verb = { ...dvr.verbs[0], comment: 'The two mean the same. One is literary.' };
    const html = renderToString(<VerbForms verb={verb} selected={null} notes={[]} />);
    expect(html).toContain('<span class="block">The two mean the same.</span> <span class="block">One is literary.</span>');
  });
  it('sets each Hebrew word of a comment apart, so a list of them reads in the order of the sentence', () => {
    const html = renderToString(<HebrewInText text="לדבר, לומר and מתחשק לי (ב-) differ." />);
    expect([...html.matchAll(/<bdi dir="rtl" lang="he"[^>]*>([^<]*)<\/bdi>/g)].map((m) => m[1])).toEqual(['לדבר', 'לומר', 'מתחשק לי', 'ב-']);
    expect(html.replace(/<[^>]*>/g, '')).toBe('לדבר, לומר and מתחשק לי (ב-) differ.');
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
    expect(html.match(/class="flame"/g)).toHaveLength(7);
  });
  it('root version: an empty arm is grey, with the bare pattern and its sense in small type, and holds no link; filled arms link to their verb instead', () => {
    const html = renderToString(<Menorah root={dvr} selected={{ binyan: 'piel', slug: '2-ledaber' }} />);
    expect(html).toMatch(/data-arm="paal" data-empty="true"/);
    expect(html).toMatch(/data-arm="piel" data-empty="false"/);
    const paalRow = html.match(/<div[^>]*data-row="paal"[\s\S]*?<\/li>|<li[^>]*data-row="paal"[\s\S]*?<\/li>/)![0];
    expect(paalRow).toContain(BINYANIM.find((b) => b.id === 'paal')!.sense);
    expect(paalRow).toMatch(/class="binyan-name text-muted"/);
    expect(paalRow).toMatch(/<p class="[^"]*text-\[0\.8125rem\]/);
    expect(paalRow).toContain('CaCaC');
    expect(paalRow).not.toContain('data-radical');
    expect(renderToString(<Menorah root={null} selected={null} />)).not.toContain('text-[0.8125rem]');
    expect(html).not.toContain('opacity-');
    // An arm with verbs says what its binyan means only while one of them is chosen.
    const sense = (b: string) => esc(BINYANIM.find((x) => x.id === b)!.sense);
    expect(html).toContain(sense('piel'));
    expect(html).not.toContain(sense('hifil'));
    expect(renderToString(<Menorah root={dvr} selected={null} />)).not.toContain(sense('piel'));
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
  it('arm verb entries carry no underline; the picked one and its arm light up', () => {
    const html = renderToString(<Menorah root={dvr} selected={{ binyan: 'piel', slug: '2-ledaber' }} />);
    const links = [...html.matchAll(/<a ([^>]*)>/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(1);
    for (const a of links) expect(a).toContain('class="verb"');
    expect(links.filter((a) => a.includes('aria-current="true"'))).toHaveLength(1);
    expect(html.match(/data-lit="true"/g)).toHaveLength(1);
    expect(html).toMatch(/data-arm="piel"[^>]*data-lit="true"/);
    expect(renderToString(<Menorah root={dvr} selected={null} />)).not.toContain('data-lit="true"');
  });
  it('no element in src/client underlines Hebrew-bearing links', () => {
    for (const f of ['pages/RootsBrowser.tsx', 'pages/SearchResults.tsx', 'components/verb/BreakdownView.tsx', 'components/diagrams/Menorah.tsx']) {
      const src = readFileSync(`src/client/${f}`, 'utf8');
      expect(src, f).not.toMatch(/className="underline|underline decoration-(stone|dotted)|decoration-dotted/);
    }
  });
  it('marks the slotted radicals as Hebrew and clamps meanings to two lines at every width', () => {
    const html = renderToString(<Menorah root={dvr} selected={null} />);
    const radicals = [...html.matchAll(/<span [^>]*data-radical="\d"[^>]*>/g)].map((m) => m[0]);
    expect(radicals.length).toBeGreaterThan(0);
    for (const s of radicals) {
      expect(s).toContain('lang="he"');
      // No direction of its own: the pattern around it lays every character out right to left.
      expect(s).not.toContain('dir=');
    }
    expect(html).toContain('line-clamp-2');
    expect(html).not.toMatch(/\w+:line-clamp-/);
  });
  it('draws each pair of arms from the same place on the stem, and every arm at the middle of its row', () => {
    const html = renderToString(<Menorah root={null} selected={null} />);
    const arm = (b: string) => html.match(new RegExp(`data-arm="${b}"[^>]*style="([^"]*)"`))![1];
    const level = (b: string) => Number(/--level:(\d)/.exec(arm(b))![1]);
    expect(['nifal', 'pual', 'hufal'].map(level)).toEqual([1, 2, 3]);
    expect(['paal', 'piel', 'hifil'].map(level)).toEqual([1, 2, 3]);
    expect(Number(/top:([\d.]+)%/.exec(arm('nifal'))![1])).toBeCloseTo(100 / 14);
    expect(Number(/bottom:([\d.]+)%/.exec(arm('paal'))![1])).toBeCloseTo(100 / 14);
    expect(['nifal', 'hitpael', 'paal'].map((b) => zoneOf(b as 'nifal'))).toEqual(['passive', 'middle', 'active']);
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
    const rows = [...html.matchAll(/<button [^>]*class="form"><span class="who">[\s\S]*?<\/svg>([^<]+)<\/span>/g)].map((row) => row[1]);
    // Singular first, then plural: the two columns of a wide screen.
    const inPast = SLOTS.filter((slot) => slot.startsWith('past.') && piel.forms.some((f) => f.slot === slot));
    const expectedSlots = [...inPast.filter((s) => !s.endsWith('p')), ...inPast.filter((s) => s.endsWith('p'))];
    expect(rows).toEqual(expectedSlots.map((slot) => slotLabel(TEXT.en, slot).split(' · ')[1]));
    expect(rows).toContain('I');
    expect(html.replace(/<[^>]+>/g, '')).toContain(he('דִּבַּרְתִּי'));
    expect(html).toContain(`<span class="${RADICAL_TEXT[1]}" data-radical="1" title="root letter 1">${he('דִּ')}</span>`);
    expect(html).toContain('<span dir="rtl" lang="he" class="hand">דיברתי</span>');
    // Every form has its handwritten word, spelled as people write it.
    expect(html.match(/class="hand"/g)).toHaveLength(rows.length);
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

  it('leaves prefixes, endings and pattern letters in the text colour, each named in a title', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const all = (['present.ms', 'past.1s', 'future.1s', 'imperative.2ms', 'infinitive'] as const)
      .map((slot) => renderToString(<VerbForms verb={piel} selected={slot} notes={[]} />)).join('');
    for (const title of ['prefix', 'ending', 'pattern']) {
      const parts = [...all.matchAll(new RegExp(`<span([^>]*) title="${title}">`, 'g'))].map((m) => m[1]);
      expect(parts.length, title).toBeGreaterThan(0);
      for (const attrs of parts) expect(attrs, title).not.toContain('class=');
    }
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
  it('the selected form shows its breakdown right after its row, tied to its button', () => {
    const piel = dvr.verbs.find((v) => v.binyan === 'piel')!;
    const html = renderToString(<VerbForms verb={piel} selected="past.1s" notes={[]} />);
    expect(html).toMatch(/aria-expanded="true"[\s\S]*data-breakdown="past.1s"/);
    expect(html.match(/aria-expanded="true"/g)).toHaveLength(1);
    const after = html.slice(html.indexOf('data-breakdown'));
    expect(after).toContain('</svg>we</span>');
    const id = html.match(/aria-controls="([^"]+)" class="form"/)![1];
    expect(html).toContain(`<li id="${id}" tabindex="-1" class="opened"`);
    expect(html).not.toContain('Tap a form');
    expect(renderToString(<VerbForms verb={piel} selected={null} notes={[]} />)).toContain('Tap a form');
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
    expect(html).toMatch(/<bdi dir="rtl" lang="he"[^>]*>ס<\/bdi>, <bdi dir="rtl" lang="he"[^>]*>ש<\/bdi>/);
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
    const labels = [...html.matchAll(/<small dir="ltr"[^>]*>([^<]*)<\/small>/g)].map((m) => m[1]);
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
    const labels = (html: string) => [...html.matchAll(/<small dir="ltr"[^>]*>([^<]*)<\/small>/g)].map((m) => m[1]);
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
        const sep = k > 1 ? '<span class="text-muted">־</span>' : '';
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
    expect(html).not.toContain('class="form"');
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
    expect(answerFor({ item: 'a', lang: 'en', data: hits }, 'a', 'uk')?.data).toBe(hits);
    expect(answerFor({ item: 'a', lang: 'en', data: [] }, 'a', 'uk')).toBeNull();
    expect(answerFor({ item: 'a', lang: 'uk', data: [] }, 'a', 'uk')?.data).toEqual([]);
    expect(answerFor({ item: 'a', lang: 'en', data: hits }, 'b', 'en')).toBeNull();
    expect(answerFor(null, 'a', 'en')).toBeNull();
    // A root or pattern the site does not know, and a page that asks for nothing.
    expect(answerFor({ item: 'a', lang: 'en', data: null }, 'a', 'uk')).toBeNull();
    expect(answerFor({ item: 'a', lang: 'en', data: null }, 'a', 'en')?.data).toBeNull();
    expect(answerFor({ item: 'a', lang: 'en', data: hits }, null, 'en')).toBeNull();
  });
  const hit = (key: string, slot?: SearchHit['matched']['slot']): VerbHit => ({
    key,
    root: key,
    binyan: 'piel',
    verbId: 1,
    slug: '2-ledaber',
    lemma: 'x',
    translation: null,
    matched: slot ? { kind: 'form', slot } : { kind: 'root' },
  });
  const word = (key: string, slug: string, pos: string | null): WordHit => ({
    key, root: 'ד־ב־ר', slug, lemma: 'דִּיבּוּר', translation: 'speech', pos, gender: null, pattern: null, patternKey: null, sourceUrl: null, plural: null, matched: { kind: 'translation' },
  });
  it('shows what a search found in one panel of verbs, then one per part of speech', () => {
    const verbs = (['nifal', 'paal', 'hitpael'] as const).map((binyan, verbId) => ({ ...hit('כתב'), binyan, verbId }));
    const html = renderToString(<Hits hits={[...verbs, word('דבר', 'a', 'adjective'), word('דבר', 'n', 'noun'), word('דבר', 'x', null)]} />);
    expect([...html.matchAll(/data-pos="(\w+)"/g)].map((m) => m[1])).toEqual(['verb', 'noun', 'adjective']);
    expect(html.match(/<section/g)).toHaveLength(4); // the word of no known part of speech stands last
    expect(html).toContain('--tone:var(--verb)');
    expect(html.replaceAll('<!-- -->', '')).toContain('<h2>Verbs <span class="text-base">(3)</span></h2>');
    expect(renderToString(<Hits hits={[word('דבר', 'n', 'noun')]} />)).not.toContain('data-pos="verb"');
  });
  it('shows a found verb as a card: handwriting, meaning, binyan and coloured root, linked to the matched form', () => {
    const html = renderToString(<Hits hits={[{ ...hit('דבר', 'past.1s'), root: 'ד־ב־ר', lemma: 'לְדַבֵּר', translation: 'to speak, to talk' }]} />);
    expect(html).toContain('<span class="hand block">לדבר</span>');
    expect(html).toContain('<p>speak, talk</p>');
    expect(html).toContain('data-radical="3"');
    expect(html).toContain(`href="/r/${encodeURIComponent('דבר')}/piel/2-ledaber?form=past.1s"`);
  });
  it('opens the root of a verb and words that share it, but lists words alone', () => {
    expect(autoRoute([hit('דבר'), word('דבר', 'n', 'noun')])).toMatchObject({ name: 'root', key: 'דבר', slug: '2-ledaber' });
    expect(autoRoute([hit('כתב'), word('דבר', 'n', 'noun')])).toBeNull();
    expect(autoRoute([word('דבר', 'n', 'noun')])).toBeNull();
    // A word typed itself is shown beside a verb form spelled the same, but typing the root's letters opens the root.
    const typed: WordHit = { ...word('דבר', 'n', 'noun'), matched: { kind: 'lemma' } };
    expect(autoRoute([hit('דבר', 'past.1s'), typed])).toBeNull();
    expect(autoRoute([hit('דבר', 'past.3ms'), hit('דבר'), typed])).toMatchObject({ name: 'root', key: 'דבר', form: 'past.3ms' });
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

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast of two hex colours. */
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const CSS = readFileSync('src/client/styles.css', 'utf8');
/** A colour token's hex in one theme, from styles.css. */
function token(theme: 'light' | 'dark', name: string): string {
  const block = CSS.match(theme === 'light' ? /:root \{([^}]*)\}/ : /:root\.dark \{([^}]*)\}/)![1];
  return block.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];
}

const RADICALS = ['r1', 'r2', 'r3', 'r4'];
/** Two colours mixed in sRGB, as color-mix does: `share` of the first. */
const mix = (a: string, b: string, share: number) =>
  '#' + [0, 1, 2].map((i) => Math.round((rgb(a)[i] * share + rgb(b)[i] * (1 - share)) * 255).toString(16).padStart(2, '0')).join('');

describe.each(['light', 'dark'] as const)('colour tokens, %s theme', (theme) => {
  const on = (fg: string, bg: string) => contrast(token(theme, fg), token(theme, bg));
  const ZONES = ['page', 'passive', 'active'];
  it('text and root letters pass AA on the page and both menorah zones', () => {
    for (const bg of ZONES) for (const fg of ['ink', 'muted', ...RADICALS]) expect(on(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    expect(new Set(RADICALS.map((r) => token(theme, r))).size).toBe(4);
    expect(on('danger', 'page')).toBeGreaterThanOrEqual(4.5);
  });
  it('the colour of the chosen branch passes AA on the page and in its own zone', () => {
    for (const bg of ['page', 'passive']) expect(on('arm-passive', bg), `passive on ${bg}`).toBeGreaterThanOrEqual(4.5);
    for (const bg of ZONES) expect(on('active-text', bg), `active on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });
  it('large letters and flames pass 3:1', () => {
    expect(on('r2-large', 'page')).toBeGreaterThanOrEqual(3);
    for (const [fg, bg] of [['arm-active', 'active'], ['arm-passive', 'passive'], ['arm-middle', 'page']]) expect(on(fg, bg), fg).toBeGreaterThanOrEqual(3);
  });
  it('each part of speech reads in its own colour, in grey, and in the root letters\' colours, on its wash', () => {
    const share = Number(CSS.match(theme === 'light' ? /:root \{[^}]*--wash: (\d)%/ : /:root\.dark \{[^}]*--wash: (\d)%/)![1]) / 100;
    for (const tone of ['verb', 'noun', 'adjective', 'adverb', 'preposition', 'conjunction', 'numeral', 'pronoun', 'interjection', 'other']) {
      const wash = theme === 'light' && tone === 'adjective' ? token(theme, 'active') : mix(token(theme, tone), token(theme, 'page'), share);
      for (const fg of [tone, 'ink', 'muted', ...RADICALS]) expect(contrast(token(theme, fg), wash), `${fg} on ${tone}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('the binyan mark in a wheel cell stands on a rim of the page, where each binyan colour passes 3:1', () => {
    expect(CSS).toMatch(/\.wheel-mark \{[^}]*stroke: var\(--page\);[^}]*stroke-width: 4px;/);
    for (const arm of ['arm-active', 'arm-passive', 'arm-middle']) expect(on(arm, 'page'), arm).toBeGreaterThanOrEqual(3);
  });
  it('the wheel\'s text passes AA: names on a family\'s full colour, patterns and counts on its cells, also under the pointer', () => {
    const rule = theme === 'light' ? '\\.wheel' : ':root\\.dark \\.wheel';
    const share = (name: string) => Number(new RegExp(`\\n  ${rule} \\{[^}]*--${name}: (\\d+)%`).exec(CSS)![1]) / 100;
    const [typical, common] = [share('typical'), share('common')];
    // The cells are plainly tinted, the typical ones more.
    expect(common).toBeGreaterThanOrEqual(0.08);
    expect(typical).toBeGreaterThan(common);
    // The tones of FAMILY_TONE in Wheel.tsx.
    for (const tone of ['noun', 'adverb', 'preposition', 'conjunction', 'adjective', 'pronoun']) {
      expect(contrast(token(theme, 'page'), token(theme, tone)), `name on ${tone}`).toBeGreaterThanOrEqual(4.5);
      // The last is a cell under the pointer or the keyboard focus.
      expect(CSS).toContain('calc(var(--typical) + 10%)');
      for (const part of [typical, common, typical + 0.1]) {
        const cell = mix(token(theme, tone), token(theme, 'page'), part);
        // Patterns and counts are both in the ink: the grey of the page's notes fails on the stronger tints.
        expect(contrast(token(theme, 'ink'), cell), `ink on ${tone} at ${part}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

it('the forms count as two columns exactly when the stylesheet sets two', () => {
  expect(CSS).toContain(`@media ${TWO_COLUMNS} {\n    .two-up {\n      grid-template-columns: repeat(2,`);
});

describe('one style for every control', () => {
  const FILES = ['App.tsx', ...readdirSync('src/client/components', { recursive: true, encoding: 'utf8' }).filter((c) => /\.tsx?$/.test(c)).map((c) => `components/${c}`), ...readdirSync('src/client/pages').map((c) => `pages/${c}`)];
  it('no component draws a box, a corner or a focus ring of its own', () => {
    for (const f of FILES) {
      const src = readFileSync(`src/client/${f}`, 'utf8');
      // The flag's corners are part of the drawing.
      if (f !== 'components/layout/Flag.tsx') expect(src, f).not.toMatch(/\brounded-|\bshadow-|focus-visible:ring/);
      expect(src, f).not.toMatch(/["'` ]border(?=["'` ])/);
    }
  });
  it('no component names a palette grey: greys are tokens, so both themes stay in step', () => {
    for (const f of FILES) expect(readFileSync(`src/client/${f}`, 'utf8'), f).not.toMatch(/(?:bg|text|border|ring|fill|stroke)-(?:stone|slate|gray|zinc|neutral)-\d/);
  });
  it('the pre-paint script and the browser chrome use the page colour of each theme', () => {
    const html = readFileSync('index.html', 'utf8');
    for (const theme of ['light', 'dark'] as const) {
      expect(THEME_COLOR[theme]).toBe(token(theme, 'page'));
      expect(html.split(token(theme, 'page')).length - 1, theme).toBeGreaterThanOrEqual(2);
    }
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
    slug, lemma: slug, translation: 'to x, to y', pos, gender: null, pattern: null, patternKey: null, plural: null,
    sourceUrl: `https://www.pealim.com/dict/${slug}/`, ...extra,
  });

  it('the root page lists its words under their part of speech, with gender, pattern and action-noun binyan', () => {
    const html = renderToString(<RootPage route={route('piel', '2-ledaber')} initial={dvr} />);
    const section = /<section aria-labelledby="root-words-title"[^>]*>(.*?)<\/section>/s.exec(html)![1];
    expect(section).toContain('Words with this root');
    expect(section).toContain('Nouns');
    expect(section).toContain(he('דִּיבּוּר'));
    expect(section).toContain('speech, talk; speaking, talking');
    expect(section).toContain('aria-label="masculine"');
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
    const parts = ['noun', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'cardinal numeral', 'interjection'] as const;
    expect(new Set(parts.map((p) => toneOf(p))).size).toBe(parts.length);
    expect(renderToString(<RootWords words={[word('p', 'particle')]} />)).toContain('--tone:var(--other)');
    const html = renderToString(<RootWords words={[word('n', 'noun'), word('a', 'adjective')]} />);
    expect(html).toContain('--tone:var(--noun)');
    expect(html).toContain('--tone:var(--adjective)');
  });

  it('renders nothing for a root without words', () => {
    expect(renderToString(<RootWords words={[]} />)).toBe('');
  });
});
