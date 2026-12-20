import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BINYANIM, PEALIM_LABEL, type BinyanInfo } from '../../content/binyanim';
import { ENDINGS, SLOTS, SLOT_LABEL } from '../../content/endings';
import { breakDown } from '../../src/breakdown/breakdown';
import { baseLetter, skeleton } from '../../src/shared/hebrew';
import type { Binyan, FormSlot, RootNote } from '../../src/shared/types';
import { ACTIVE_TRANSLATIONS } from '../../content/active-translations';
import { PASSIVE_TRANSLATIONS, UNUSED_PASSIVES } from '../../content/passive-translations';

/** Radicals 1–4 and regular (non-final) letters, each letter optionally followed by `?`. */
const TEMPLATE_GRAMMAR = /^(?:[1-4]|[אבגדהוזחטיכלמנסעפצקרשת]\??)+$/;
const BY_ID = new Map(BINYANIM.map((b) => [b.id, b]));
const info = (id: Binyan): BinyanInfo => {
  const b = BY_ID.get(id);
  if (!b) throw new Error(`no binyan ${id}`);
  return b;
};

/** Every consonant string a template stands for: each `X?` both with and without X. */
function expandOptional(template: string): string[] {
  let out = [''];
  const chars = [...template];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (chars[i + 1] === '?') {
      out = out.flatMap((s) => [s + c, s]);
      i++;
    } else {
      out = out.map((s) => s + c);
    }
  }
  return out;
}

function substitute(template: string, radicals: string[]): string {
  return template.replace(/[1-4]/g, (d) => radicals[Number(d) - 1]);
}

/** Templates of a slot as plain consonant strings with the radicals filled in. */
function candidates(binyan: Binyan, slot: FormSlot, radicals: string[], templates?: readonly string[]): string[] {
  const r = radicals.map(baseLetter);
  const b = info(binyan);
  const ts = templates ?? (r.length === 4 ? b.templates4?.[slot] : b.templates[slot]) ?? [];
  const out: string[] = [];
  for (const p of ENDINGS[slot].prefix)
    for (const x of ENDINGS[slot].suffix)
      for (const t of ts) for (const v of expandOptional(t)) out.push(p + substitute(v, r) + x);
  // Skeleton level: endings are written with final letters (ים, תם, תן); the skeleton maps them to regular.
  return out.map((c) => [...c].map(baseLetter).join(''));
}

function fits(binyan: Binyan, slot: FormSlot, pealimForm: string, radicals: string[], templates?: readonly string[]): boolean {
  const target = skeleton(pealimForm.normalize('NFC')).join('');
  return candidates(binyan, slot, radicals, templates).includes(target);
}

interface Entry {
  slug: string;
  root: string;
  data: { voices: Record<string, { forms: Record<string, string | Record<string, string>> } | undefined> };
}
const entries: Entry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));

function formsOf(slug: string, voice: 'active' | 'passive'): [FormSlot, string][] {
  const e = entries.find((x) => x.slug === slug);
  if (!e) throw new Error(`no fixture ${slug}`);
  const forms = e.data.voices[voice]?.forms;
  if (!forms) throw new Error(`no ${voice} voice in ${slug}`);
  const out: [FormSlot, string][] = [];
  for (const [tense, value] of Object.entries(forms)) {
    if (typeof value === 'string') out.push([tense as FormSlot, value.normalize('NFC')]);
    else for (const [person, form] of Object.entries(value)) out.push([`${tense}.${person}` as FormSlot, form.normalize('NFC')]);
  }
  return out;
}

const radicalsOf = (slug: string): string[] =>
  entries
    .find((x) => x.slug === slug)!
    .root.normalize('NFC')
    .split('־')
    .map((r) => baseLetter(r));

describe('endings', () => {
  it('lists the 28 slots in display order', () => {
    expect(SLOTS).toHaveLength(28);
    expect(SLOTS).toEqual([
      'present.ms', 'present.fs', 'present.mp', 'present.fp',
      'past.1s', 'past.1p', 'past.2ms', 'past.2fs', 'past.2mp', 'past.2fp', 'past.3ms', 'past.3fs', 'past.3p',
      'future.1s', 'future.1p', 'future.2ms', 'future.2fs', 'future.2mp', 'future.2fp',
      'future.3ms', 'future.3fs', 'future.3mp', 'future.3fp',
      'imperative.2ms', 'imperative.2fs', 'imperative.2mp', 'imperative.2fp',
      'infinitive',
    ]);
    expect(Object.keys(ENDINGS).sort()).toEqual([...SLOTS].sort());
    expect(Object.keys(SLOT_LABEL).sort()).toEqual([...SLOTS].sort());
  });

  it('has the pinned prefixes and suffixes', () => {
    const past = { '1s': 'תי', '1p': 'נו', '2ms': 'ת', '2fs': 'ת', '2mp': 'תם', '2fp': 'תן', '3ms': '', '3fs': 'ה', '3p': 'ו' };
    for (const [p, s] of Object.entries(past)) expect(ENDINGS[`past.${p}`]).toEqual({ prefix: [''], suffix: [s] });

    const futurePrefix = { '1s': 'א', '1p': 'נ', '2ms': 'ת', '2fs': 'ת', '2mp': 'ת', '2fp': 'ת', '3ms': 'י', '3fs': 'ת', '3mp': 'י', '3fp': 'ת' };
    const futureSuffix: Record<string, string> = { '2fs': 'י', '2mp': 'ו', '3mp': 'ו', '2fp': 'נה', '3fp': 'נה' };
    for (const [p, pre] of Object.entries(futurePrefix))
      expect(ENDINGS[`future.${p}`]).toEqual({ prefix: [pre], suffix: [futureSuffix[p] ?? ''] });

    expect(ENDINGS['imperative.2ms']).toEqual({ prefix: [''], suffix: [''] });
    expect(ENDINGS['imperative.2fs']).toEqual({ prefix: [''], suffix: ['י'] });
    expect(ENDINGS['imperative.2mp']).toEqual({ prefix: [''], suffix: ['ו'] });
    expect(ENDINGS['imperative.2fp']).toEqual({ prefix: [''], suffix: ['נה'] });

    expect(ENDINGS['present.ms']).toEqual({ prefix: [''], suffix: [''] });
    expect(ENDINGS['present.fs']).toEqual({ prefix: [''], suffix: ['ת', 'ה'] });
    expect(ENDINGS['present.mp']).toEqual({ prefix: [''], suffix: ['ים'] });
    expect(ENDINGS['present.fp']).toEqual({ prefix: [''], suffix: ['ות'] });

    expect(ENDINGS.infinitive).toEqual({ prefix: ['ל'], suffix: [''] });
  });

  it('labels slots in plain English', () => {
    expect(SLOT_LABEL['past.1s']).toBe('past · I');
    expect(SLOT_LABEL['future.3fp']).toBe('future · they (f.)');
    expect(SLOT_LABEL.infinitive).toBe('infinitive');
  });
});

describe('binyanim', () => {
  it('is in menorah order', () => {
    expect(BINYANIM.map((b) => b.id)).toEqual(['nifal', 'pual', 'hufal', 'hitpael', 'hifil', 'piel', 'paal']);
  });

  it('pairs each passive binyan with its active one, as taught', () => {
    expect(BINYANIM.map((b) => [b.id, b.voice, b.activeOf])).toEqual([
      ['nifal', 'passive', 'paal'],
      ['pual', 'passive', 'piel'],
      ['hufal', 'passive', 'hifil'],
      ['hitpael', 'active', null],
      ['hifil', 'active', null],
      ['piel', 'active', null],
      ['paal', 'active', null],
    ]);
  });

  it('maps Pealim labels', () => {
    expect(PEALIM_LABEL).toEqual({
      "PA'AL": 'paal',
      "NIF'AL": 'nifal',
      "PI'EL": 'piel',
      "PU'AL": 'pual',
      "HIF'IL": 'hifil',
      "HUF'AL": 'hufal',
      "HITPA'EL": 'hitpael',
    });
  });

  it('has the text the site shows, one line each, Hebrew in NFC', () => {
    for (const b of BINYANIM) {
      for (const s of [b.name, b.hebrew, b.sense, b.example]) {
        expect(s.length).toBeGreaterThan(0);
        expect(s).not.toContain('\n');
        expect(s).toBe(s.normalize('NFC'));
      }
      expect(b.example).toMatch(/[א-ת]/);
    }
    expect(info('piel').display).toEqual({
      past: 'CiCeC', present: 'meCaCeC', future: 'yeCaCeC', imperative: 'CaCeC', infinitive: 'leCaCeC',
    });
    expect(info('paal').display).toEqual({
      past: 'CaCaC', present: 'CoCeC / CaCeC', future: 'yiCCoC / yiCCaC', imperative: 'CCoC / CCaC', infinitive: 'liCCoC',
    });
    expect(info('hifil').display.past).toBe('hiCCiC');
    expect(info('hitpael').display.past).toBe('hitCaCeC');
  });

  it('has templates for exactly the slots each binyan has', () => {
    const passiveSlots = SLOTS.filter((s) => !s.startsWith('imperative') && s !== 'infinitive');
    // Pu'al and Huf'al have no imperative and no infinitive; Nif'al, though passive in sense, has both.
    const noImperative = (b: BinyanInfo) => b.id === 'pual' || b.id === 'hufal';
    for (const b of BINYANIM) {
      const want = noImperative(b) ? passiveSlots : SLOTS;
      expect(Object.keys(b.templates).sort(), b.id).toEqual([...want].sort());
      expect(Object.keys(b.display).sort(), b.id).toEqual(
        noImperative(b) ? ['future', 'past', 'present'] : ['future', 'imperative', 'infinitive', 'past', 'present'],
      );
      if (b.templates4) expect(Object.keys(b.templates4).sort(), b.id).toEqual([...want].sort());
    }
    expect(BINYANIM.filter((b) => b.templates4).map((b) => b.id)).toEqual(['pual', 'hitpael', 'piel']);
  });

  it('is frozen, with no template list shared between slots', () => {
    expect(Object.isFrozen(BINYANIM)).toBe(true);
    for (const b of BINYANIM) {
      expect(Object.isFrozen(b), b.id).toBe(true);
      expect(Object.isFrozen(b.display), b.id).toBe(true);
      if (b.templatesIfDropped) expect(Object.isFrozen(b.templatesIfDropped), b.id).toBe(true);
      if (b.templatesIfNoted) expect(Object.isFrozen(b.templatesIfNoted), b.id).toBe(true);
      const extra = [
        ...Object.values(b.templatesIfDropped ?? {}),
        ...Object.values(b.templatesIfNoted ?? {}),
        ...(b.templatesIfGeminate ? [b.templatesIfGeminate] : []),
        ...(b.templatesIfPolel ? [b.templatesIfPolel] : []),
      ];
      for (const table of [b.templates, ...(b.templates4 ? [b.templates4] : []), ...extra]) {
        expect(Object.isFrozen(table), b.id).toBe(true);
        const lists = Object.values(table);
        for (const ts of lists) expect(Object.isFrozen(ts), b.id).toBe(true);
        expect(new Set(lists).size, b.id).toBe(lists.length);
      }
    }
    expect(() => (info('piel').templates['past.1s'] as string[]).push('x')).toThrow();
  });

  it('rejects a final letter in a template', () => {
    expect('מ123').toMatch(TEMPLATE_GRAMMAR);
    expect('ם123').not.toMatch(TEMPLATE_GRAMMAR);
  });

  it('writes templates in the template grammar', () => {
    for (const b of BINYANIM) {
      const extra = [
        ...Object.values(b.templatesIfDropped ?? {}),
        ...Object.values(b.templatesIfNoted ?? {}),
        ...(b.templatesIfGeminate ? [b.templatesIfGeminate] : []),
        ...(b.templatesIfPolel ? [b.templatesIfPolel] : []),
      ].map((t) => [t, 3] as const);
      for (const [table, n] of [[b.templates, 3], [b.templates4 ?? {}, 4], ...extra] as const) {
        for (const ts of Object.values(table)) {
          for (const t of ts ?? []) {
            expect(t, `${b.id} ${t}`).toMatch(TEMPLATE_GRAMMAR);
            expect(t.match(/[1-4]/g)?.join(''), `${b.id} ${t}`).toBe(n === 3 ? '123' : '1234');
          }
        }
      }
    }
  });
});

describe('templates fit the strong-root fixtures', () => {
  it('fits the pinned examples', () => {
    expect(fits('piel', 'past.1s', 'דִּבַּרְתִּי', ['ד', 'ב', 'ר'])).toBe(true);
    expect(fits('pual', 'past.3ms', 'דֻּבַּר', ['ד', 'ב', 'ר'])).toBe(true);
    expect(fits('paal', 'present.ms', 'כּוֹתֵב', ['כ', 'ת', 'ב'])).toBe(true);
    expect(fits('paal', 'infinitive', 'לִכְתֹּב', ['כ', 'ת', 'ב'])).toBe(true); // Pealim writes holam without vav here
    expect(fits('nifal', 'past.3ms', 'נִכְנַס', ['כ', 'נ', 'ס'])).toBe(true);
    expect(fits('nifal', 'future.3ms', 'יִכָּנֵס', ['כ', 'נ', 'ס'])).toBe(true);
    expect(fits('hifil', 'past.3ms', 'הִדְבִּיר', ['ד', 'ב', 'ר'])).toBe(true);
    expect(fits('hufal', 'present.ms', 'מֻדְבָּר', ['ד', 'ב', 'ר'])).toBe(true);
    expect(fits('piel', 'past.3ms', 'תִּרְגֵּם', ['ת', 'ר', 'ג', 'ם'])).toBe(true);
  });

  it('does not fit a form of another binyan', () => {
    expect(fits('piel', 'past.1s', 'הִדְבַּרְתִּי', ['ד', 'ב', 'ר'])).toBe(false);
    expect(fits('hifil', 'past.3ms', 'דִּבֵּר', ['ד', 'ב', 'ר'])).toBe(false);
    expect(fits('nifal', 'past.3ms', 'כָּנַס', ['כ', 'נ', 'ס'])).toBe(false);
  });

  it("fits Pealim's optional vowel letter in the infinitive (form and headword spellings)", () => {
    expect(fits('nifal', 'infinitive', 'לְהִידָּבֵר', ['ד', 'ב', 'ר'])).toBe(true);
    expect(fits('nifal', 'infinitive', 'לְהִכָּנֵס', ['כ', 'נ', 'ס'])).toBe(true);
    expect(fits('paal', 'infinitive', 'לִכְתּוֹב', ['כ', 'ת', 'ב'])).toBe(true);
    for (const [slug, binyan] of [
      ['2-ledaber', 'piel'],
      ['1-lichtov', 'paal'],
      ['918-lehikanes', 'nifal'],
      ['399-lehadbir', 'hifil'],
      ['2260-lehishtamesh', 'hitpael'],
      ['2401-letargem', 'piel'],
    ] as const) {
      const lemma = (entries.find((x) => x.slug === slug)!.data as unknown as { lemma: string }).lemma;
      const radicals = radicalsOf(slug);
      const ts = slug === '2260-lehishtamesh' ? info('hitpael').templates.infinitive!.map((t) => t.replace('ת1', '1ת')) : undefined;
      expect(fits(binyan, 'infinitive', lemma, radicals, ts), `${slug} ${lemma}`).toBe(true);
    }
  });

  it('gives each binyan an example word of its own pattern', () => {
    const roots: Record<Binyan, string[]> = {
      nifal: ['כ', 'ת', 'ב'], pual: ['ד', 'ב', 'ר'], hufal: ['ד', 'ב', 'ר'], hitpael: ['ל', 'ב', 'ש'],
      hifil: ['כ', 'ת', 'ב'], piel: ['ד', 'ב', 'ר'], paal: ['כ', 'ת', 'ב'],
    };
    for (const b of BINYANIM) {
      const word = b.example.split(' — ')[0];
      const slot: FormSlot = b.templates.infinitive ? 'infinitive' : 'past.3ms';
      expect(fits(b.id, slot, word, roots[b.id]), `${b.id} ${word}`).toBe(true);
    }
    expect(info('nifal').example).toBe('לְהִכָּתֵב — to be written (passive of לִכְתֹּב)'.normalize('NFC'));
    expect(info('hitpael').example).toBe('לְהִתְלַבֵּשׁ — to get dressed (to dress oneself)'.normalize('NFC'));
    expect(info('hifil').example).toBe('לְהַכְתִּיב — to dictate (to make someone write)'.normalize('NFC'));
  });

  it("fits a stative or hollow Pa'al present without the holam vav", () => {
    expect(fits('paal', 'present.ms', 'יָשֵׁן', ['י', 'ש', 'נ'])).toBe(true);
  });

  const cases: [string, 'active' | 'passive', Binyan][] = [
    ['2-ledaber', 'active', 'piel'],
    ['2-ledaber', 'passive', 'pual'],
    ['1-lichtov', 'active', 'paal'],
    ['918-lehikanes', 'active', 'nifal'],
    ['399-lehadbir', 'active', 'hifil'],
    ['399-lehadbir', 'passive', 'hufal'],
    ['2401-letargem', 'active', 'piel'],
    ['2401-letargem', 'passive', 'pual'],
  ];
  for (const [slug, voice, binyan] of cases) {
    it(`fits every slot of ${slug} (${voice}, ${binyan})`, () => {
      const radicals = radicalsOf(slug);
      const forms = formsOf(slug, voice);
      const present = forms.filter(([, f]) => f !== '');
      expect(present.length).toBe(voice === 'passive' ? 23 : 28);
      const misfits = present
        .filter(([slot, f]) => !fits(binyan, slot, f, radicals))
        .map(([slot, f]) => `${slot} ${f} ${skeleton(f).join('')} vs ${candidates(binyan, slot, radicals).join('|')}`);
      expect(misfits).toEqual([]);
    });
  }

  it("fits Hitpa'el with ת and the first radical swapped (metathesis), as the engine does", () => {
    const swapped = (t: string) => t.replace(/ת1/, '1ת');
    const past3ms = info('hitpael').templates['past.3ms']!;
    expect(fits('hitpael', 'past.3ms', 'הִשְׁתַּמֵּשׁ', ['ש', 'מ', 'ש'], past3ms.map(swapped))).toBe(true);
    for (const [slot, form] of formsOf('2260-lehishtamesh', 'active')) {
      const ts = info('hitpael').templates[slot]!;
      expect(ts.every((t) => t.includes('ת1')), `${slot} ${ts}`).toBe(true);
      expect(fits('hitpael', slot, form, ['ש', 'מ', 'ש'], ts.map(swapped)), `${slot} ${form}`).toBe(true);
    }
  });

  /**
   * A templatesIfDropped[3] alternative read the way the engine reads it: radical 3 removed (the note drops it), and in
   * Hitpa'el with a sibilant radical 1 the ת swapped after it. Also returns whether the slot's own templates fit.
   */
  function fitsFinalHe(binyan: Binyan, slot: FormSlot, form: string, radicals: string[]): { dropped: boolean; own: boolean; kept: boolean } {
    const swap = (t: string) => (binyan === 'hitpael' ? t.replace('ת1', '1ת') : t);
    const ts = (info(binyan).templatesIfDropped?.[3]?.[slot] ?? []).map(swap);
    const own = (info(binyan).templates[slot] ?? []).map(swap);
    return {
      dropped: ts.length > 0 && fits(binyan, slot, form, radicals, ts.map((t) => t.replace('3', ''))),
      own: fits(binyan, slot, form, radicals, own) || fits(binyan, slot, form, radicals, own.map((t) => t.replace('3', ''))),
      kept: fits(binyan, slot, form, radicals, ts),
    };
  }

  it("fits final-ה past 'she' (-תָה) only with the old feminine ת and radical 3 dropped", () => {
    // Forms from the 50-verb sync data; the Nif'al/Hif'il/Huf'al rows (נִבְנְתָה, הִפְנְתָה, הֻפְנְתָה) were read from the
    // live Pealim pages 235-lehibanot and 1643-lehafnot on 2026-12-17. None are fixtures, so the suite does not re-check them.
    const rows: [Binyan, string, string[]][] = [
      ['paal', 'בָּכְתָה', ['ב', 'כ', 'ה']],
      ['paal', 'הָיְתָה', ['ה', 'י', 'ה']],
      ['paal', 'כָּבְתָה', ['כ', 'ב', 'ה']],
      ['piel', 'אִנְּתָה', ['א', 'נ', 'ה']],
      ['piel', 'שִׁנְּתָה', ['ש', 'נ', 'ה']],
      ['pual', 'אֻנְּתָה', ['א', 'נ', 'ה']],
      ['pual', 'שֻׁנְּתָה', ['ש', 'נ', 'ה']],
      ['hitpael', 'הִשְׁתַּנְּתָה', ['ש', 'נ', 'ה']],
      ['nifal', 'נִבְנְתָה', ['ב', 'נ', 'ה']],
      ['hifil', 'הִפְנְתָה', ['פ', 'נ', 'ה']],
      ['hufal', 'הֻפְנְתָה', ['פ', 'נ', 'ה']],
    ];
    for (const [binyan, form, radicals] of rows) {
      // Neither the slot's own templates (with or without radical 3) nor the alternative with radical 3 kept fit.
      expect(fitsFinalHe(binyan, 'past.3fs', form, radicals), `${binyan} ${form}`).toEqual({ dropped: true, own: false, kept: false });
    }
    // The ending stays the plain past 'she' ending ה; the ת is a pattern letter of the template.
    expect(ENDINGS['past.3fs']).toEqual({ prefix: [''], suffix: ['ה'] });
    expect(info('paal').templatesIfDropped?.[3]?.['past.3fs']).toEqual(['123ת']);
  });

  it('fits the final-ה infinitive (-וֹת) only with radical 3 dropped', () => {
    // Same sources as above: the 50-verb sync data, and the live pages 235-lehibanot / 1643-lehafnot (2026-12-17).
    const rows: [Binyan, string, string[]][] = [
      ['paal', 'לִבְכּוֹת', ['ב', 'כ', 'ה']],
      ['paal', 'לִהְיוֹת', ['ה', 'י', 'ה']],
      ['paal', 'לִכְבּוֹת', ['כ', 'ב', 'ה']],
      ['piel', 'לְאַנּוֹת', ['א', 'נ', 'ה']],
      ['piel', 'לְשַׁנּוֹת', ['ש', 'נ', 'ה']],
      ['hitpael', 'לְהִשְׁתַּנּוֹת', ['ש', 'נ', 'ה']],
      ['nifal', 'לְהִבָּנוֹת', ['ב', 'נ', 'ה']],
      ['hifil', 'לְהַפְנוֹת', ['פ', 'נ', 'ה']],
    ];
    for (const [binyan, form, radicals] of rows) {
      expect(fitsFinalHe(binyan, 'infinitive', form, radicals), `${binyan} ${form}`).toEqual({ dropped: true, own: false, kept: false });
    }
    expect(ENDINGS.infinitive).toEqual({ prefix: ['ל'], suffix: [''] });
    expect(info('paal').templatesIfDropped?.[3]?.infinitive).toEqual(['123ות']);
  });

  it("keeps templatesIfDropped to the two final-ה slots (radical 3) and hollow Huf'al (radical 2), in slots the binyan has", () => {
    for (const b of BINYANIM) {
      const t = b.templatesIfDropped;
      expect(t, b.id).toBeDefined();
      expect(Object.keys(t!), b.id).toEqual(b.id === 'hufal' ? ['2', '3'] : ['3']);
      const slots = Object.keys(t![3]!);
      expect(slots, b.id).toEqual(b.templates.infinitive ? ['past.3fs', 'infinitive'] : ['past.3fs']);
      for (const s of slots) expect(Object.keys(b.templates), `${b.id} ${s}`).toContain(s);
    }
    // Hollow Huf'al: every slot of the binyan, the shureq ו before radical 1.
    const hollow = info('hufal').templatesIfDropped![2]!;
    expect(Object.keys(hollow)).toEqual(Object.keys(info('hufal').templates));
    expect(hollow['present.ms']).toEqual(['מו123']);
    expect(hollow['past.1s']).toEqual(['הו123']);
    expect(hollow['future.1s']).toEqual(['ו123']);
  });

  it("keeps templatesIfNoted to Hif'il radical 3 and Nif'al radical 2, in slots the binyan has, none an own template", () => {
    expect(BINYANIM.filter((b) => b.templatesIfNoted).map((b) => [b.id, Object.keys(b.templatesIfNoted!)])).toEqual([
      ['nifal', ['2']],
      ['hifil', ['3']],
    ]);
    // Hif'il: exactly the slots whose own template carries the hiriq-yod, except past 'she' and the infinitive (their
    // final-ה forms take the templatesIfDropped ת and וֹת), each with the yod taken out.
    const hifil = info('hifil');
    const yodless = hifil.templatesIfNoted![3]!;
    const withYod = SLOTS.filter((s) => hifil.templates[s]!.some((t) => t.includes('2י3')) && s !== 'past.3fs' && s !== 'infinitive');
    expect(Object.keys(yodless)).toEqual(withYod);
    for (const s of withYod) expect(yodless[s], s).toEqual(hifil.templates[s]!.map((t) => t.replace('2י3', '23')));
    // Nif'al: the six past 1st/2nd persons, and 'you/they (f. pl.)' of the future and imperative.
    const nifal = info('nifal').templatesIfNoted![2]!;
    expect(nifal).toEqual({
      'past.1s': ['נ123ו'], 'past.1p': ['נ123ו'], 'past.2ms': ['נ123ו'], 'past.2fs': ['נ123ו'], 'past.2mp': ['נ123ו'],
      'past.2fp': ['נ123ו'], 'future.2fp': ['123י'], 'future.3fp': ['123י'], 'imperative.2fp': ['ה123י'],
    });
    for (const b of BINYANIM) {
      for (const table of Object.values(b.templatesIfNoted ?? {})) {
        for (const [s, ts] of Object.entries(table) as [FormSlot, readonly string[]][]) {
          expect(b.templates[s], `${b.id} ${s}`).toBeDefined();
          for (const t of ts) expect(b.templates[s], `${b.id} ${s} ${t}`).not.toContain(t);
        }
      }
    }
  });

  it("keeps templatesIfGeminate to Pa'al, Nif'al, Hif'il and Huf'al, and templatesIfPolel to Pi'el, Pu'al and Hitpa'el", () => {
    expect(BINYANIM.filter((b) => b.templatesIfGeminate).map((b) => b.id)).toEqual(['nifal', 'hufal', 'hifil', 'paal']);
    expect(BINYANIM.filter((b) => b.templatesIfPolel).map((b) => b.id)).toEqual(['pual', 'hitpael', 'piel']);
    // Polel: every slot of the binyan, its own template with a pattern ו right after radical 1.
    for (const id of ['pual', 'hitpael', 'piel'] as const) {
      const b = info(id);
      expect(Object.keys(b.templatesIfPolel!), id).toEqual(Object.keys(b.templates));
      for (const [s, ts] of Object.entries(b.templatesIfPolel!)) expect(ts, `${id} ${s}`).toEqual(b.templates[s as FormSlot]!.map((t) => t.replace('1', '1ו')));
    }
    // Huf'al geminate: the hollow shureq templates, every slot.
    expect(info('hufal').templatesIfGeminate).toEqual(info('hufal').templatesIfDropped![2]);
    // Hif'il geminate: the yod slots without the yod, plus וֹ before the past consonant endings and י before -נָה.
    const hifil = info('hifil');
    const gem = hifil.templatesIfGeminate!;
    for (const s of SLOTS.filter((x) => hifil.templates[x]!.some((t) => t.includes('2י3')))) {
      expect(gem[s], s).toEqual(hifil.templates[s]!.map((t) => t.replace('2י3', '23')));
    }
    for (const s of ['past.1s', 'past.1p', 'past.2ms', 'past.2fs', 'past.2mp', 'past.2fp'] as const) expect(gem[s], s).toEqual(['ה123ו']);
    expect([gem['future.2fp'], gem['future.3fp']]).toEqual([['123י'], ['123י']]);
    expect(Object.keys(gem)).toHaveLength(SLOTS.length - 2); // all but imperative.2ms / 2fp, whose own 'ה123' needs nothing
    // Pa'al and Nif'al: the past 1st/2nd persons with וֹ before the ending, 'you/they (f. pl.)' with י before -נָה.
    expect(info('paal').templatesIfGeminate).toEqual({
      'past.1s': ['123ו'], 'past.1p': ['123ו'], 'past.2ms': ['123ו'], 'past.2fs': ['123ו'], 'past.2mp': ['123ו'],
      'past.2fp': ['123ו'], 'future.2fp': ['123י'], 'future.3fp': ['123י'], 'imperative.2fp': ['123י'],
    });
    expect(info('nifal').templatesIfGeminate).toEqual({
      'present.ms': ['נ12ו3'], 'present.fs': ['נ12ו3'], 'present.mp': ['נ12ו3'], 'present.fp': ['נ12ו3'],
      'past.1s': ['נ123ו'], 'past.1p': ['נ123ו'], 'past.2ms': ['נ123ו'], 'past.2fs': ['נ123ו'], 'past.2mp': ['נ123ו'],
      'past.2fp': ['נ123ו'], 'past.3ms': ['נ12ו3'], 'past.3fs': ['נ12ו3'], 'past.3p': ['נ12ו3'],
      'future.2fp': ['123י'], 'future.3fp': ['123י'], 'imperative.2fp': ['ה123י'], infinitive: ['ה12ו3'],
    });
    // No alternative repeats an own template of its slot.
    for (const b of BINYANIM) {
      for (const table of [b.templatesIfGeminate, b.templatesIfPolel]) {
        for (const [s, ts] of Object.entries(table ?? {}) as [FormSlot, readonly string[]][]) {
          for (const t of ts) expect(b.templates[s], `${b.id} ${s} ${t}`).not.toContain(t);
        }
      }
    }
  });

  it("fits a regular Hitpa'el root and a four-radical Hitpa'el", () => {
    expect(fits('hitpael', 'past.3ms', 'הִתְלַבֵּשׁ', ['ל', 'ב', 'ש'])).toBe(true);
    expect(fits('hitpael', 'future.3ms', 'יִתְלַבֵּשׁ', ['ל', 'ב', 'ש'])).toBe(true);
    expect(fits('hitpael', 'present.fs', 'מִתְלַבֶּשֶׁת', ['ל', 'ב', 'ש'])).toBe(true);
    expect(fits('hitpael', 'infinitive', 'לְהִתְלַבֵּשׁ', ['ל', 'ב', 'ש'])).toBe(true);
    expect(fits('hitpael', 'past.3ms', 'הִתְגַּלְגֵּל', ['ג', 'ל', 'ג', 'ל'])).toBe(true);
  });
});

/**
 * Real forms, radicals and notes of the full Pealim sync (local D1 data, 2026-12-17); none are fixtures. Each row is
 * broken down by the engine with the root's notes as Pealim writes them, and the parts and changes are pinned.
 */
describe('template round B: forms the full sync left without a breakdown', () => {
  const MIDDLE_DISAPPEARS: RootNote = { text: 'The middle radical of this word disappears or turns into a vowel in inflected forms.', radical: 2 };
  const FINAL_DISAPPEARS: RootNote = { text: 'The final radical of this word disappears or turns into a vowel in inflected forms.', radical: 3 };
  const POLEL: RootNote = { text: 'The middle radical of this word is weak. This word is conjugated according to the polel model.', radical: 2 };
  const INITIAL_DISAPPEARS: RootNote = { text: 'The initial radical of this word disappears or turns into a vowel in inflected forms.', radical: 1 };
  const FIRST_ASSIMILATES: RootNote = { text: 'The first radical of this word can assimilate with the second radical in inflected forms.', radical: 1 };

  /** Parts as `text:kind` plus the radical, if any; the text in NFC. */
  const show = (form: string, slot: FormSlot, binyan: Binyan, radicals: string[], notes: RootNote[]) => {
    const bd = breakDown(form, slot, binyan, radicals, notes);
    return bd && { parts: bd.parts.map((p) => `${p.text}:${p.kind}${p.radical ?? ''}`), changes: bd.changes };
  };
  const nfc = (parts: string[]) => parts.map((p) => p.normalize('NFC'));
  const DROPPED = (radical: number, noteIndex = 0) => [{ radical, change: 'dropped', noteIndex }];

  it("T1: Huf'al hollow roots write a shureq ו before radical 1, radical 2 dropped by the note", () => {
    // 189-lehavich ב־ו־ך (one note); 1877-lehakim ק־ו־ם (Pealim adds the polel note, which licenses only the polel
    // templates, and Huf'al has none).
    const BVK = ['ב', 'ו', 'ך'];
    const QVM = ['ק', 'ו', 'ם'];
    const rows: [string, FormSlot, string[], RootNote[], string[]][] = [
      ['אוּבַךְ', 'future.1s', BVK, [MIDDLE_DISAPPEARS], ['א:prefix', 'וּ:pattern', 'בַ:root1', 'ךְ:root3']],
      ['אוּקַם', 'future.1s', QVM, [MIDDLE_DISAPPEARS, POLEL], ['א:prefix', 'וּ:pattern', 'קַ:root1', 'ם:root3']],
      ['הוּקַם', 'past.3ms', QVM, [MIDDLE_DISAPPEARS, POLEL], ['הוּ:pattern', 'קַ:root1', 'ם:root3']],
      ['הוּקַמְתִּי', 'past.1s', QVM, [MIDDLE_DISAPPEARS, POLEL], ['הוּ:pattern', 'קַ:root1', 'מְ:root3', 'תִּי:suffix']],
      ['מוּקָם', 'present.ms', QVM, [MIDDLE_DISAPPEARS, POLEL], ['מוּ:pattern', 'קָ:root1', 'ם:root3']],
    ];
    for (const [form, slot, radicals, notes, parts] of rows) {
      expect(show(form, slot, 'hufal', radicals, notes), form).toEqual({ parts: nfc(parts), changes: DROPPED(2) });
    }
    // The ו is no radical: with no note, or a note on another radical, nothing is explained.
    expect(show('אוּבַךְ', 'future.1s', 'hufal', BVK, [])).toBeNull();
    expect(show('הוּקַם', 'past.3ms', 'hufal', QVM, [POLEL])).toBeNull();
    expect(show('הוּקַם', 'past.3ms', 'hufal', QVM, [FINAL_DISAPPEARS])).toBeNull();
  });

  it("T2: Hif'il final-ה roots have no hiriq-yod; a written ה is radical 3, before a vowel ending it is dropped", () => {
    // 1643-lehafnot פ־נ־ה, 5370-lehavnot ב־נ־ה, 335-lehaglot ג־ל־ה: one note each, on radical 3.
    const PNH = ['פ', 'נ', 'ה'];
    const BNH = ['ב', 'נ', 'ה'];
    const GLH = ['ג', 'ל', 'ה'];
    const plain: [string, FormSlot, string[], string[]][] = [
      ['אַבְנֶה', 'future.1s', BNH, ['אַ:prefix', 'בְ:root1', 'נֶ:root2', 'ה:root3']],
      ['יַפְנֶה', 'future.3ms', PNH, ['יַ:prefix', 'פְ:root1', 'נֶ:root2', 'ה:root3']],
      ['הִפְנָה', 'past.3ms', PNH, ['הִ:pattern', 'פְ:root1', 'נָ:root2', 'ה:root3']],
      ['הִגְלָה', 'past.3ms', GLH, ['הִ:pattern', 'גְ:root1', 'לָ:root2', 'ה:root3']],
      ['מַפְנֶה', 'present.ms', PNH, ['מַ:pattern', 'פְ:root1', 'נֶ:root2', 'ה:root3']],
    ];
    for (const [form, slot, radicals, parts] of plain) {
      expect(show(form, slot, 'hifil', radicals, [FINAL_DISAPPEARS]), form).toEqual({ parts: nfc(parts), changes: [] });
    }
    const dropped: [string, FormSlot, string[], string[]][] = [
      ['הִפְנוּ', 'past.3p', PNH, ['הִ:pattern', 'פְ:root1', 'נ:root2', 'וּ:suffix']],
      ['הַפְנוּ!', 'imperative.2mp', PNH, ['הַ:pattern', 'פְ:root1', 'נ:root2', 'וּ:suffix']],
      ['הַפְנִי!', 'imperative.2fs', PNH, ['הַ:pattern', 'פְ:root1', 'נִ:root2', 'י:suffix']],
      ['הַגְלוּ!', 'imperative.2mp', GLH, ['הַ:pattern', 'גְ:root1', 'ל:root2', 'וּ:suffix']],
      ['מַפְנִים', 'present.mp', PNH, ['מַ:pattern', 'פְ:root1', 'נִ:root2', 'ים:suffix']],
    ];
    for (const [form, slot, radicals, parts] of dropped) {
      expect(show(form, slot, 'hifil', radicals, [FINAL_DISAPPEARS]), form).toEqual({ parts: nfc(parts), changes: DROPPED(3) });
    }
    // Combined notes (788-lehodot י־ד־ה, 2674-lehazot נ־ז־ה): the other note changes radical 1, and the ה stays radical 3.
    expect(show('אוֹדֶה', 'future.1s', 'hifil', ['י', 'ד', 'ה'], [FINAL_DISAPPEARS, INITIAL_DISAPPEARS])).toEqual({
      parts: nfc(['א:prefix', 'וֹ:pattern1', 'דֶ:root2', 'ה:root3']),
      changes: [{ radical: 1, change: 'vowel-letter', noteIndex: 1 }],
    });
    expect(show('אַזֶּה', 'future.1s', 'hifil', ['נ', 'ז', 'ה'], [FINAL_DISAPPEARS, FIRST_ASSIMILATES])).toEqual({
      parts: nfc(['אַ:prefix', 'זֶּ:root2', 'ה:root3']),
      changes: [{ radical: 1, change: 'assimilated', noteIndex: 1 }],
    });
    // תּוֹדוּ needs radical 1 as a vowel letter and radical 3 dropped: two notes, read only by the last tier (round C).
    expect(show('תּוֹדוּ', 'future.2mp', 'hifil', ['י', 'ד', 'ה'], [FINAL_DISAPPEARS, INITIAL_DISAPPEARS])!.changes).toEqual([
      { radical: 1, change: 'vowel-letter', noteIndex: 1 },
      { radical: 3, change: 'dropped', noteIndex: 0 },
    ]);
  });

  it("T3: Nif'al hollow roots put וֹ before a consonant ending in the past, and י before -נָה", () => {
    // 3963-lehiboch ב־ו־ך: radical 2 ו reads plainly, as in the other hollow Nif'al forms (נָבוֹךְ, יִבּוֹךְ).
    const BVK = ['ב', 'ו', 'ך'];
    const rows: [string, FormSlot, string[]][] = [
      ['נְבוּכוֹתִי', 'past.1s', ['נְ:pattern', 'ב:root1', 'וּ:root2', 'כ:root3', 'וֹ:pattern', 'תִי:suffix']],
      ['נְבוּכוֹנוּ', 'past.1p', ['נְ:pattern', 'ב:root1', 'וּ:root2', 'כ:root3', 'וֹ:pattern', 'נוּ:suffix']],
      ['נְבוּכוֹתָ', 'past.2ms', ['נְ:pattern', 'ב:root1', 'וּ:root2', 'כ:root3', 'וֹ:pattern', 'תָ:suffix']],
      ['תִּבּוֹכֶינָה', 'future.2fp', ['תִּ:prefix', 'בּ:root1', 'וֹ:root2', 'כֶ:root3', 'י:pattern', 'נָה:suffix']],
      ['הִבּוֹכֶינָה!', 'imperative.2fp', ['הִ:pattern', 'בּ:root1', 'וֹ:root2', 'כֶ:root3', 'י:pattern', 'נָה:suffix']],
    ];
    for (const [form, slot, parts] of rows) {
      expect(show(form, slot, 'nifal', BVK, [MIDDLE_DISAPPEARS]), form).toEqual({ parts: nfc(parts), changes: [] });
    }
    // A radical 2 that is not ו (synthetic: ב־י־ן) is written as the same shureq: a vowel letter licensed by the note.
    expect(show('נְבוּנוֹתִי', 'past.1s', 'nifal', ['ב', 'י', 'ן'], [MIDDLE_DISAPPEARS])).toEqual({
      parts: nfc(['נְ:pattern', 'ב:root1', 'וּ:pattern2', 'נ:root3', 'וֹ:pattern', 'תִי:suffix']),
      changes: [{ radical: 2, change: 'vowel-letter', noteIndex: 0 }],
    });
    // Only a root with a note on radical 2 gets these templates.
    expect(show('נְבוּכוֹתִי', 'past.1s', 'nifal', BVK, [])).toBeNull();
    expect(show('תִּבּוֹכֶינָה', 'future.2fp', 'nifal', BVK, [FINAL_DISAPPEARS])).toBeNull();
  });
});

/**
 * Engine round C. Real forms, radicals and notes (in Pealim's order) of the synced local D1 data (version 2,
 * 2026-12-17); none are fixtures. Each row's parts and changes are pinned.
 */
describe('engine round C: geminate, polel and two-note readings of forms the sync left without a breakdown', () => {
  const GEMINATE: RootNote = {
    text: 'The middle and final radicals of this word are identical. This word is conjugated according to the geminate root model.',
    radical: null,
  };
  const GEMINATE_POLEL: RootNote = {
    text: 'The middle and final radicals of this word are identical. This word is conjugated according to the polel model.',
    radical: null,
  };
  const WEAK_POLEL: RootNote = { text: 'The middle radical of this word is weak. This word is conjugated according to the polel model.', radical: 2 };
  const MIDDLE_DISAPPEARS: RootNote = { text: 'The middle radical of this word disappears or turns into a vowel in inflected forms.', radical: 2 };
  const FINAL_DISAPPEARS: RootNote = { text: 'The final radical of this word disappears or turns into a vowel in inflected forms.', radical: 3 };
  const INITIAL_DISAPPEARS: RootNote = { text: 'The initial radical of this word disappears or turns into a vowel in inflected forms.', radical: 1 };
  const FIRST_ASSIMILATES: RootNote = { text: 'The first radical of this word can assimilate with the second radical in inflected forms.', radical: 1 };
  const FINAL_ASSIMILATES: RootNote = { text: 'The final radical of this word can assimilate with the suffix in inflected forms.', radical: 3 };

  const show = (form: string, slot: FormSlot, binyan: Binyan, radicals: string[], notes: RootNote[]) => {
    const bd = breakDown(form, slot, binyan, radicals, notes);
    return bd && { parts: bd.parts.map((p) => `${p.text}:${p.kind}${p.radical ?? ''}`), changes: bd.changes };
  };
  const nfc = (parts: string[]) => parts.map((p) => p.normalize('NFC'));
  type Row = [string, FormSlot, Binyan, string[]];
  const pin = (rows: Row[], radicals: string[], notes: RootNote[], changes: unknown[]) => {
    for (const [form, slot, binyan, parts] of rows) {
      expect(show(form, slot, binyan, radicals, notes), `${binyan} ${form}`).toEqual({ parts: nfc(parts), changes });
    }
  };
  const SBB = ['ס', 'ב', 'ב'];
  /** 1294-lasov, 1295-lehisov, 1298-lehasev, 1296-lesovev, 1297-lehistovev ס־ב־ב: the geminate note, then the geminate polel note. */
  const SBB_NOTES = [GEMINATE, GEMINATE_POLEL];
  const MERGED_2 = (noteIndex: number) => ({ radical: 2, change: 'assimilated', noteIndex });

  it('C1: geminate roots write radicals 2 and 3 as one letter, radical 2 merged into radical 3 by the geminate note', () => {
    pin(
      [
        ['אֶסֹּב', 'future.1s', 'paal', ['אֶ:prefix', 'סֹּ:root1', 'ב:root3']],
        ['יִסֹּב', 'future.3ms', 'paal', ['יִ:prefix', 'סֹּ:root1', 'ב:root3']],
        ['סֹב!', 'imperative.2ms', 'paal', ['סֹ:root1', 'ב:root3']],
        ['לָסֹב', 'infinitive', 'paal', ['לָ:prefix', 'סֹ:root1', 'ב:root3']],
        ['סַבּוֹתָ', 'past.2ms', 'paal', ['סַ:root1', 'בּ:root3', 'וֹ:pattern', 'תָ:suffix']],
        ['סֻבֶּינָה!', 'imperative.2fp', 'paal', ['סֻ:root1', 'בֶּ:root3', 'י:pattern', 'נָה:suffix']],
        ['נָסַב', 'past.3ms', 'nifal', ['נָ:pattern', 'סַ:root1', 'ב:root3']],
        ['אִסַּב', 'future.1s', 'nifal', ['אִ:prefix', 'סַּ:root1', 'ב:root3']],
        ['נְסַבּוֹתִי', 'past.1s', 'nifal', ['נְ:pattern', 'סַ:root1', 'בּ:root3', 'וֹ:pattern', 'תִי:suffix']],
        ['תִּסַּבֶּינָה', 'future.2fp', 'nifal', ['תִּ:prefix', 'סַּ:root1', 'בֶּ:root3', 'י:pattern', 'נָה:suffix']],
        ['הִסַּבֶּינָה!', 'imperative.2fp', 'nifal', ['הִ:pattern', 'סַּ:root1', 'בֶּ:root3', 'י:pattern', 'נָה:suffix']],
        ['לְהִסֹּב', 'infinitive', 'nifal', ['לְ:prefix', 'הִ:pattern', 'סֹּ:root1', 'ב:root3']],
        ['הֵסֵב', 'past.3ms', 'hifil', ['הֵ:pattern', 'סֵ:root1', 'ב:root3']],
        ['יָסֵב', 'future.3ms', 'hifil', ['יָ:prefix', 'סֵ:root1', 'ב:root3']],
        ['מֵסֵב', 'present.ms', 'hifil', ['מֵ:pattern', 'סֵ:root1', 'ב:root3']],
        ['מְסִבִּים', 'present.mp', 'hifil', ['מְ:pattern', 'סִ:root1', 'בִּ:root3', 'ים:suffix']],
        ['הָסֵבִּי!', 'imperative.2fs', 'hifil', ['הָ:pattern', 'סֵ:root1', 'בִּ:root3', 'י:suffix']],
        ['לְהָסֵב', 'infinitive', 'hifil', ['לְ:prefix', 'הָ:pattern', 'סֵ:root1', 'ב:root3']],
        ['הֵסַבְתִּי', 'past.1s', 'hifil', ['הֵ:pattern', 'סַ:root1', 'בְ:root3', 'תִּי:suffix']],
        ['הוּסַב', 'past.3ms', 'hufal', ['הוּ:pattern', 'סַ:root1', 'ב:root3']],
        ['אוּסַב', 'future.1s', 'hufal', ['א:prefix', 'וּ:pattern', 'סַ:root1', 'ב:root3']],
        ['מוּסָב', 'present.ms', 'hufal', ['מוּ:pattern', 'סָ:root1', 'ב:root3']],
      ],
      SBB,
      SBB_NOTES,
      [MERGED_2(0)],
    );
    // 1025-lamod מ־ד־ד (same two notes): י before -נָה.
    pin([['תְּמֻדֶּינָה', 'future.2fp', 'paal', ['תְּ:prefix', 'מֻ:root1', 'דֶּ:root3', 'י:pattern', 'נָה:suffix']]], ['מ', 'ד', 'ד'], SBB_NOTES, [MERGED_2(0)]);
    // 2412-lehimek מ־ק־ק (the geminate note only): the stem vowel written with ו.
    pin([['נִמּוֹק', 'past.3ms', 'nifal', ['נִ:pattern', 'מּ:root1', 'וֹ:pattern', 'ק:root3']]], ['מ', 'ק', 'ק'], [GEMINATE], [MERGED_2(0)]);
    // 5478-lehigol ג־ל־ל (the geminate polel note only: it says the radicals are identical too).
    pin([['לְהִגּוֹל', 'infinitive', 'nifal', ['לְ:prefix', 'הִ:pattern', 'גּ:root1', 'וֹ:pattern', 'ל:root3']]], ['ג', 'ל', 'ל'], [GEMINATE_POLEL], [
      MERGED_2(0),
    ]);
    // 3040-lehanetz נ־צ־ץ (geminate polel, first assimilates, geminate): וֹ before the past ending, י before -נָה; the
    // geminate change cites the first note that says the radicals are identical.
    const NTZ_NOTES = [GEMINATE_POLEL, FIRST_ASSIMILATES, GEMINATE];
    pin(
      [
        ['הֲנִצּוֹתִי', 'past.1s', 'hifil', ['הֲ:pattern', 'נִ:root1', 'צּ:root3', 'וֹ:pattern', 'תִי:suffix']],
        ['תְּנִצֶּינָה', 'future.2fp', 'hifil', ['תְּ:prefix', 'נִ:root1', 'צֶּ:root3', 'י:pattern', 'נָה:suffix']],
      ],
      ['נ', 'צ', 'ץ'],
      NTZ_NOTES,
      [MERGED_2(0)],
    );
    // 2373-latom ת־מ־ם (geminate, first assimilates): the geminate note alone explains it.
    pin([['תַּם', 'past.3ms', 'paal', ['תַּ:root1', 'ם:root3']]], ['ת', 'מ', 'ם'], [GEMINATE, FIRST_ASSIMILATES], [MERGED_2(0)]);
    // 365-lehagen ג־נ־ן (geminate polel, final assimilates, geminate): radical 2 merged and radical 3 merged with the suffix.
    pin(
      [
        ['הֵגַנּוּ', 'past.1p', 'hifil', ['הֵ:pattern', 'גַ:root1', 'נּוּ:suffix']],
        ['תָּגֵנָּה', 'future.2fp', 'hifil', ['תָּ:prefix', 'גֵ:root1', 'נָּה:suffix']],
        ['הוּגַנּוּ', 'past.1p', 'hufal', ['הוּ:pattern', 'גַ:root1', 'נּוּ:suffix']],
      ],
      ['ג', 'נ', 'ן'],
      [GEMINATE_POLEL, FINAL_ASSIMILATES, GEMINATE],
      [MERGED_2(0), { radical: 3, change: 'assimilated', noteIndex: 1 }],
    );
  });

  it('C1: the plain reading of a geminate root stays first (סָבַב, סוֹבֵב keep all three radicals and no change)', () => {
    pin(
      [
        ['סָבַב', 'past.3ms', 'paal', ['סָ:root1', 'בַ:root2', 'ב:root3']],
        ['סוֹבֵב', 'present.ms', 'paal', ['ס:root1', 'וֹ:pattern', 'בֵ:root2', 'ב:root3']],
      ],
      SBB,
      SBB_NOTES,
      [],
    );
  });

  it('C2: geminate polel writes all three radicals after a pattern וֹ, with no change', () => {
    pin(
      [
        ['סוֹבֵב', 'past.3ms', 'piel', ['ס:root1', 'וֹ:pattern', 'בֵ:root2', 'ב:root3']],
        ['אֲסוֹבֵב', 'future.1s', 'piel', ['אֲ:prefix', 'ס:root1', 'וֹ:pattern', 'בֵ:root2', 'ב:root3']],
        ['מְסוֹבֵב', 'present.ms', 'piel', ['מְ:pattern', 'ס:root1', 'וֹ:pattern', 'בֵ:root2', 'ב:root3']],
        ['לְסוֹבֵב', 'infinitive', 'piel', ['לְ:prefix', 'ס:root1', 'וֹ:pattern', 'בֵ:root2', 'ב:root3']],
        ['סוֹבַב', 'past.3ms', 'pual', ['ס:root1', 'וֹ:pattern', 'בַ:root2', 'ב:root3']],
        ['מְסוֹבָב', 'present.ms', 'pual', ['מְ:pattern', 'ס:root1', 'וֹ:pattern', 'בָ:root2', 'ב:root3']],
      ],
      SBB,
      SBB_NOTES,
      [],
    );
    // Hitpa'el adds only its own binyan rule: radical 1 ס swaps with the pattern ת.
    pin([['הִסְתּוֹבֵב', 'past.3ms', 'hitpael', ['הִ:pattern', 'סְ:root1', 'תּוֹ:pattern', 'בֵ:root2', 'ב:root3']]], SBB, SBB_NOTES, [
      { radical: 1, change: 'metathesis', noteIndex: null },
    ]);
    // 363-legonen ג־נ־ן: radical 3 merges with the suffix נוּ by the final-assimilates note.
    pin([['גּוֹנַנּוּ', 'past.1p', 'piel', ['גּ:root1', 'וֹ:pattern', 'נַ:root2', 'נּוּ:suffix']]], ['ג', 'נ', 'ן'], [GEMINATE_POLEL, FINAL_ASSIMILATES, GEMINATE], [
      { radical: 3, change: 'assimilated', noteIndex: 1 },
    ]);
  });

  it('C2: weak-middle polel writes radical 3 twice after a pattern וֹ, radical 2 missing', () => {
    // 1878-lekomem / 1879-lehitkomem ק־ו־ם: radical 2 dropped by the "disappears" note, radical 3 doubled by the polel note.
    const QVM = ['ק', 'ו', 'ם'];
    const QVM_NOTES = [MIDDLE_DISAPPEARS, WEAK_POLEL];
    const QVM_CHANGES = [
      { radical: 2, change: 'dropped', noteIndex: 0 },
      { radical: 3, change: 'doubled', noteIndex: 1 },
    ];
    pin(
      [
        ['קוֹמֵם', 'past.3ms', 'piel', ['ק:root1', 'וֹ:pattern', 'מֵ:root3', 'ם:root3']],
        ['אֲקוֹמֵם', 'future.1s', 'piel', ['אֲ:prefix', 'ק:root1', 'וֹ:pattern', 'מֵ:root3', 'ם:root3']],
        ['קוֹמַמְתִּי', 'past.1s', 'piel', ['ק:root1', 'וֹ:pattern', 'מַ:root3', 'מְ:root3', 'תִּי:suffix']],
        ['קוֹמַם', 'past.3ms', 'pual', ['ק:root1', 'וֹ:pattern', 'מַ:root3', 'ם:root3']],
        ['הִתְקוֹמֵם', 'past.3ms', 'hitpael', ['הִתְ:pattern', 'ק:root1', 'וֹ:pattern', 'מֵ:root3', 'ם:root3']],
      ],
      QVM,
      QVM_NOTES,
      QVM_CHANGES,
    );
    // 4843-lehishtovev שׁ־ו־ב: the Hitpa'el metathesis as well.
    pin([['הִשְׁתּוֹבֵב', 'past.3ms', 'hitpael', ['הִ:pattern', 'שְׁ:root1', 'תּוֹ:pattern', 'בֵ:root3', 'ב:root3']]], ['שׁ', 'ו', 'ב'], QVM_NOTES, [
      { radical: 1, change: 'metathesis', noteIndex: null },
      ...QVM_CHANGES,
    ]);
    // 1606-leforer פ־ו־ר has only the polel note: it licenses both changes.
    pin([['פּוֹרֵר', 'past.3ms', 'piel', ['פּ:root1', 'וֹ:pattern', 'רֵ:root3', 'ר:root3']]], ['פ', 'ו', 'ר'], [WEAK_POLEL], [
      { radical: 2, change: 'dropped', noteIndex: 0 },
      { radical: 3, change: 'doubled', noteIndex: 0 },
    ]);
  });

  it('C3: two notes on two radicals, read only by the last tier', () => {
    // 788-lehodot י־ד־ה: radical 1 a vowel letter (initial note), radical 3 dropped (final note).
    const YDH_NOTES = [FINAL_DISAPPEARS, INITIAL_DISAPPEARS];
    const YDH_CHANGES = [
      { radical: 1, change: 'vowel-letter', noteIndex: 1 },
      { radical: 3, change: 'dropped', noteIndex: 0 },
    ];
    pin(
      [
        ['הוּדוּ', 'past.3p', 'hufal', ['ה:pattern', 'וּ:pattern1', 'ד:root2', 'וּ:suffix']],
        ['תּוֹדוּ', 'future.2mp', 'hifil', ['תּ:prefix', 'וֹ:pattern1', 'ד:root2', 'וּ:suffix']],
      ],
      ['י', 'ד', 'ה'],
      YDH_NOTES,
      YDH_CHANGES,
    );
    // 7416-lehazot נ־ז־ה: radical 1 assimilated (first-assimilates note), radical 3 dropped.
    pin(
      [
        ['הֻזּוּ', 'past.3p', 'hufal', ['הֻ:pattern', 'זּ:root2', 'וּ:suffix']],
        ['תַּזּוּ', 'future.2mp', 'hifil', ['תַּ:prefix', 'זּ:root2', 'וּ:suffix']],
      ],
      ['נ', 'ז', 'ה'],
      [FINAL_DISAPPEARS, FIRST_ASSIMILATES],
      [
        { radical: 1, change: 'assimilated', noteIndex: 1 },
        { radical: 3, change: 'dropped', noteIndex: 0 },
      ],
    );
    // 217-lehavin ב־י־ן and 412-lehidon ד־ו־ן: hollow, and the final נ merged with the suffix נוּ.
    const HOLLOW_N = [
      { radical: 2, change: 'dropped', noteIndex: 0 },
      { radical: 3, change: 'assimilated', noteIndex: 1 },
    ];
    pin([['הוּבַנּוּ', 'past.1p', 'hufal', ['הוּ:pattern', 'בַ:root1', 'נּוּ:suffix']]], ['ב', 'י', 'ן'], [MIDDLE_DISAPPEARS, FINAL_ASSIMILATES, WEAK_POLEL], HOLLOW_N);
    pin([['נִדֹּנּוּ', 'past.1p', 'nifal', ['נִ:pattern', 'דֹּ:root1', 'נּוּ:suffix']]], ['ד', 'ו', 'ן'], [MIDDLE_DISAPPEARS, FINAL_ASSIMILATES], HOLLOW_N);
    // 52-lamut מ־ו־ת: מַתִּי would need radical 3 merged with the suffix ת, and no note says so: no breakdown.
    expect(show('מַתִּי', 'past.1s', 'paal', ['מ', 'ו', 'ת'], [MIDDLE_DISAPPEARS])).toBeNull();
  });
});

describe('passive translations', () => {
  const all = Object.entries(PASSIVE_TRANSLATIONS);

  it('has a real meaning for every passive verb: no empty text, no "passive of", no grammar label', () => {
    expect(all.length).toBeGreaterThan(0);
    for (const [slug, t] of all) {
      expect(t.trim(), slug).not.toBe('');
      expect(t, slug).not.toMatch(/passive of/i);
      expect(t, slug).not.toMatch(/\btransitive\b|\bintransitive\b/i);
      expect(t, slug).toBe(t.trim());
    }
  });

  it('is keyed by Pealim slug', () => {
    for (const [slug] of all) expect(slug).toMatch(/^\d+-[a-z0-9-]+$/);
    for (const slug of UNUSED_PASSIVES) expect(slug).toMatch(/^\d+-[a-z0-9-]+$/);
  });

  it('gives a passive either a written meaning or the rarely-used line, never both', () => {
    expect(UNUSED_PASSIVES.size).toBeGreaterThan(0);
    for (const slug of UNUSED_PASSIVES) expect(PASSIVE_TRANSLATIONS[slug], slug).toBeUndefined();
  });
});

describe('active translations', () => {
  it('say the difference in words: no grammar label, no empty meaning', () => {
    const all = Object.entries(ACTIVE_TRANSLATIONS);
    expect(all.length).toBeGreaterThan(0);
    for (const [slug, t] of all) {
      expect(slug).toMatch(/^\d+-[a-z0-9-]+$/);
      expect(t.trim(), slug).not.toBe('');
      expect(t, slug).not.toMatch(/\btransitive\b|\bintransitive\b/i);
    }
  });
});
