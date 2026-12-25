import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { buildRows, withoutGrammarLabels, type PealimEntry } from '@/scripts/sync/build-rows';
import { ACTIVE_TRANSLATIONS } from '@/content/active-translations';
import { PASSIVE_TRANSLATIONS } from '@/content/passive-translations';
import { breakDown } from '@/src/breakdown/breakdown';
import { parsePealimPage, withRadicals } from '@/scripts/sync/pealim-page';
import { rootKey, rootRadicals } from '@/src/shared/hebrew';
import { d1 } from '@/test/helpers/d1';
import { migrate } from '@/test/helpers/migrate';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const nfc = (s: string) => s.normalize('NFC');

describe('buildRows', () => {
  const r = buildRows(entries, pages);

  it('builds the passive verb of a Pi\'el', () => {
    expect(r.verbs.find((v) => v.ref === '2-ledaber:passive')).toMatchObject({
      binyan: 'pual', lemma: nfc('דֻּבַּר'), translation: PASSIVE_TRANSLATIONS['2-ledaber'], activeRef: '2-ledaber:active',
    });
  });

  describe('passive translation', () => {
    it('comes from the passive translations, without grammar labels; search words stay active-only', () => {
      const res = buildRows(entries, pages, { translations: { '2-ledaber': 'to be spoken (intransitive), to be discussed' }, unused: new Set() });
      expect(res.verbs.find((v) => v.ref === '2-ledaber:passive')).toMatchObject({
        translation: 'to be spoken, to be discussed', translationWords: null,
      });
    });

    it('says a form Hebrew barely uses is rarely used, and gives the active verb and its meaning', () => {
      const res = buildRows(entries, pages, { translations: {}, unused: new Set(['2-ledaber']) });
      expect(res.verbs.find((v) => v.ref === '2-ledaber:passive')).toMatchObject({
        translation: `rarely used; the passive of ${nfc('לְדַבֵּר')} — ${entries.find((e) => e.slug === '2-ledaber')!.translation}`,
        translationWords: null,
      });
      expect(res.untranslated).not.toContain('2-ledaber');
    });

    it('is null and listed as untranslated when the passive translations lack the slug', () => {
      const res = buildRows(entries, pages, { translations: {}, unused: new Set() });
      expect(res.verbs.find((v) => v.ref === '2-ledaber:passive')!.translation).toBeNull();
      const passives = res.verbs.filter((v) => v.voice === 'passive').map((v) => v.slug);
      expect(res.untranslated).toEqual(passives);
      expect(passives).toContain('2-ledaber');
    });

    it('covers every passive verb of the fixtures', () => {
      expect(r.untranslated).toEqual([]);
    });
  });

  describe('withoutGrammarLabels', () => {
    it.each([
      ['to advance, to progress (intransitive)', 'to advance, to progress'],
      ['to burn (transitive), to set on fire', 'to burn, to set on fire'],
      ['to deepen (transitive and intransitive), to delve into', 'to deepen, to delve into'],
      ['to thaw, to melt (both transitive and intransitive)', 'to thaw, to melt'],
      ['to land (a plane, transitive); to impose (a task, responsibility) (coll.)', 'to land (a plane); to impose (a task, responsibility) (coll.)'],
      ['to incline, to tilt; to conjugate, to decline (transitive) (gramm.)', 'to incline, to tilt; to conjugate, to decline (gramm.)'],
      ['to return (intransitive); to repeat (על)', 'to return; to repeat (על)'],
      ['to set (a pot on fire)', 'to set (a pot on fire)'],
      ['to rot, to putrefy (lit.)', 'to rot, to putrefy (lit.)'],
    ])('%s', (input, output) => {
      expect(withoutGrammarLabels(input)).toBe(output);
    });

    it('drops the labels from active translations', () => {
      const entry: PealimEntry = {
        slug: '1-a', root: 'ק־ד־ם', translation: 'to advance, to progress (intransitive)', sourceUrl: 'https://www.pealim.com/dict/1-a/',
        data: { voices: { active: { binyan: null, forms: { infinitive: 'לְהִתְקַדֵּם' } } } },
      };
      const res = buildRows([entry], new Map([['1-a', { binyan: 'hitpael' as const, rootNotes: [], everyday: {} }]]));
      expect(res.verbs[0]).toMatchObject({ translation: 'to advance, to progress', translationWords: ' to advance to progress ' });
    });

    it('takes an active meaning from the active translations over Pealim\'s labelled one', () => {
      const entry: PealimEntry = {
        slug: '741-lehatis', root: 'ט־ו־ס', translation: 'to fly (transitive)', sourceUrl: 'https://www.pealim.com/dict/741-lehatis/',
        data: { voices: { active: { binyan: null, forms: { infinitive: 'לְהָטִיס' } } } },
      };
      const res = buildRows([entry], new Map([['741-lehatis', { binyan: 'hifil' as const, rootNotes: [], everyday: {} }]]));
      expect(res.verbs[0].translation).toBe(ACTIVE_TRANSLATIONS['741-lehatis']);
    });

    it('turns a meaning that was only a label into null, never an empty string', () => {
      const entry: PealimEntry = {
        slug: '1-a', root: 'ק־ד־ם', translation: '(intransitive)', sourceUrl: 'https://www.pealim.com/dict/1-a/',
        data: { voices: { active: { binyan: null, forms: { infinitive: 'לְהִתְקַדֵּם' } } } },
      };
      const res = buildRows([entry], new Map([['1-a', { binyan: 'hitpael' as const, rootNotes: [], everyday: {} }]]));
      expect(res.verbs[0]).toMatchObject({ translation: null, translationWords: null });
    });
  });

  it('makes no form for empty cells', () => {
    expect(r.forms.filter((f) => f.verbRef === '2-ledaber:passive' && f.slot.startsWith('imperative'))).toEqual([]);
  });

  it('takes everyday from the page', () => {
    expect(r.forms.find((f) => f.verbRef === '2-ledaber:active' && f.slot === 'past.1s')!.everyday).toBe('דיברתי');
  });

  it('stores the everyday spelling normalized like plain: no imperative `!`', () => {
    for (const f of r.forms) expect(f.everyday, `${f.verbRef} ${f.slot}`).not.toContain('!');
    expect(r.forms.find((f) => f.verbRef === '918-lehikanes:active' && f.slot === 'imperative.2ms')!.everyday).toBe('היכנס');
    expect(r.forms.find((f) => f.verbRef === '1-lichtov:active' && f.slot === 'imperative.2ms')!.everyday).toBe('כתוב');
  });

  describe('lemma', () => {
    const entry = (slug: string, forms: any): PealimEntry => ({
      slug, root: 'ש־מ־ר', translation: 'to x', sourceUrl: `https://www.pealim.com/dict/${slug}/`,
      data: { voices: { active: { binyan: null, forms } } },
    });
    const page = (binyan: 'paal' | 'pual' | 'hufal') => ({ binyan, rootNotes: [], everyday: {} });

    it('is the infinitive when there is one', () => {
      const res = buildRows([entry('1-a', { infinitive: 'לִשְׁמֹר', past: { '3ms': 'שָׁמַר' } })], new Map([['1-a', page('paal')]]));
      expect(res.verbs[0].lemma).toBe(nfc('לִשְׁמֹר'));
    });

    it('falls back to the past 3ms for an entry without an infinitive', () => {
      const res = buildRows([entry('1-a', { past: { '3ms': 'זָקֵן' } })], new Map([['1-a', page('paal')]]));
      expect(res.verbs[0]).toMatchObject({ lemma: nfc('זָקֵן'), lemmaPlain: 'זקן' });
      expect(res.skipped).toEqual([]);
    });

    it('is the past 3ms for an entry whose own page is Pu\'al or Huf\'al', () => {
      for (const binyan of ['pual', 'hufal'] as const) {
        const res = buildRows([entry('1-a', { infinitive: 'לְהִשָּׁמֵר', past: { '3ms': 'שֻׁמַּר' } })], new Map([['1-a', page(binyan)]]));
        expect(res.verbs[0]).toMatchObject({ binyan, lemma: nfc('שֻׁמַּר') });
      }
    });

    it('skips an entry with neither, with reason `no lemma`, and adds no root', () => {
      const res = buildRows([entry('1-a', { present: { ms: 'שׁוֹמֵר' } })], new Map([['1-a', page('paal')]]));
      expect(res.verbs).toEqual([]);
      expect(res.forms).toEqual([]);
      expect(res.roots).toEqual([]);
      expect(res.skipped).toEqual([{ slug: '1-a', reason: 'no lemma' }]);
    });

    it('every fixture verb has a lemma', () => {
      for (const v of r.verbs) expect(v.lemma, v.ref).not.toBe('');
    });
  });

  it('counts coverage per root-note sentence over the forms of the verbs whose own page carries it', () => {
    const note = pages.get('1876-lakum')!.rootNotes[0].text;
    const lakum = r.forms.filter((f) => f.verbRef === '1876-lakum:active');
    expect(r.noteCoverage.get(note)).toEqual({ forms: lakum.length, explained: lakum.filter((f) => f.breakdown).length });
    // Every note of every page, recounted by hand from the forms of the verbs whose page carries it.
    const texts = new Set([...pages.values()].flatMap((p) => p.rootNotes.map((n) => n.text)));
    expect([...r.noteCoverage.keys()].sort()).toEqual([...texts].sort());
    for (const text of texts) {
      const own = r.forms.filter((f) => pages.get(f.verbRef.split(':')[0])!.rootNotes.some((n) => n.text === text));
      expect(r.noteCoverage.get(text), text).toEqual({ forms: own.length, explained: own.filter((f) => f.breakdown).length });
    }
  });

  it('counts each form once under a note sentence the page repeats', () => {
    const text = 'The first radical of this word can assimilate with the second radical in inflected forms.';
    const entry: PealimEntry = {
      slug: '1-a', root: 'נ־כ־ר', translation: 'to x', sourceUrl: 'https://www.pealim.com/dict/1-a/',
      data: { voices: { active: { binyan: null, forms: { infinitive: 'לְהַכִּיר', past: { '3ms': 'הִכִּיר' } } } } },
    };
    const page = { binyan: 'hifil' as const, rootNotes: [{ text, radical: null }, { text, radical: null }], everyday: {} };
    const res = buildRows([entry], new Map([['1-a', page]]));
    expect(res.forms).toHaveLength(2);
    expect(res.roots[0].notes).toHaveLength(1);
    expect(res.noteCoverage.get(text)!.forms).toBe(2);
  });

  it('counts binyanim per root', () => {
    expect(r.roots.find((x) => x.key === 'דבר')!.binyanCount).toBe(4);
    expect(r.roots.find((x) => x.key === 'תרגם')!.radicals).toHaveLength(4);
  });

  it('builds translation words', () => {
    expect(r.verbs.find((v) => v.slug === '9-lashevet')!.translationWords).toBe(' to sit to settle ');
  });

  it('stores NFC forms and plain lemma', () => {
    for (const f of r.forms) expect(f.form).toBe(f.form.normalize('NFC'));
    const v = r.verbs.find((x) => x.ref === '2-ledaber:active')!;
    expect(v.lemma).toBe(nfc('לְדַבֵּר'));
    expect(v.lemmaPlain).toBe('לדבר');
  });

  it('skips verbs without a binyan label', () => {
    const noLabel = buildRows(entries, new Map([...pages].map(([k, v]) => [k, { ...v, binyan: null }])));
    expect(noLabel.skipped.length).toBe(entries.length);
    expect(noLabel.skipped[0].reason).toBe('no binyan label');
  });

  it('skips a stored label that disagrees with the page', () => {
    const bad = entries.map((e) => (e.slug === '2-ledaber' ? { ...e, data: { ...e.data, voices: { ...e.data.voices, active: { ...e.data.voices!.active, binyan: "Hif'il" } } } } : e));
    const res = buildRows(bad, pages);
    expect(res.skipped).toEqual([{ slug: '2-ledaber', reason: 'label mismatch: stored hifil, page piel' }]);
  });

  it('skips only an unexpected passive voice', () => {
    const src = entries.find((e) => e.slug === '1-lichtov')!;
    const synthetic = { ...src, data: { ...src.data, voices: { ...src.data.voices, passive: entries.find((e) => e.slug === '2-ledaber')!.data.voices!.passive } } };
    const res = buildRows([synthetic], pages);
    expect(res.verbs.map((v) => v.ref)).toEqual(['1-lichtov:active']);
    expect(res.skipped).toEqual([{ slug: '1-lichtov', reason: 'unexpected passive under paal' }]);
  });

  it('re-derives a cached note\'s radical from its text (44-lehakir cached with radical null by the old parser)', () => {
    const text = 'The first radical of this word can assimilate with the second radical in inflected forms.';
    const entry: PealimEntry = {
      slug: '44-lehakir',
      root: 'נ־כ־ר',
      translation: 'to know, to recognize',
      sourceUrl: 'https://www.pealim.com/dict/44-lehakir/',
      data: { voices: { active: { binyan: null, forms: { past: { '3ms': 'הִכִּיר' } } } } },
    };
    // What readCachedPages returns for a row the old parser wrote: the stored radical is null.
    const cached = new Map([['44-lehakir', { binyan: 'hifil' as const, rootNotes: [{ text, radical: null }], everyday: {} }]]);
    const res = buildRows([entry], cached);
    expect(res.roots[0].notes).toEqual([{ text, radical: 1 }]);
    const bd = res.forms.find((f) => f.slot === 'past.3ms')!.breakdown;
    expect(bd!.parts).toEqual([
      { text: nfc('הִ'), kind: 'pattern' },
      { text: nfc('כִּ'), kind: 'root', radical: 2 },
      { text: nfc('י'), kind: 'pattern' },
      { text: nfc('ר'), kind: 'root', radical: 3 },
    ]);
    expect(bd!.changes).toEqual([{ radical: 1, change: 'assimilated', noteIndex: 0 }]);
    // The cached page object itself is not rewritten.
    expect(cached.get('44-lehakir')!.rootNotes[0].radical).toBeNull();
  });

  describe('noteIndex resolves against the root notes', () => {
    const other = 'Some unrelated remark about this root.';
    const assim = 'The first radical of this word can assimilate with the second radical in inflected forms.';
    const entry = (slug: string, root: string, form: string): PealimEntry => ({
      slug, root, translation: 'to x', sourceUrl: `https://www.pealim.com/dict/${slug}/`,
      data: { voices: { active: { binyan: null, forms: { past: { '3ms': form } } } } },
    });
    const page = (binyan: 'paal' | 'hifil' | 'hitpael', texts: string[]) => ({ binyan, rootNotes: texts.map((text) => ({ text, radical: null })), everyday: {} });

    it('remaps a change to the root index when the page notes differ and are reordered', () => {
      const res = buildRows(
        [entry('1-a', 'נ־כ־ר', 'נָכַר'), entry('2-b', 'נ־כ־ר', 'הִכִּיר')],
        new Map([['1-a', page('paal', [other])], ['2-b', page('hifil', [assim, other])]]),
      );
      expect(res.roots[0].notes.map((n) => n.text)).toEqual([other, assim]);
      const change = res.forms.find((f) => f.verbRef === '2-b:active')!.breakdown!.changes[0];
      expect(change).toMatchObject({ radical: 1, change: 'assimilated', noteIndex: 1 });
      expect(res.roots[0].notes[change.noteIndex!].text).toBe(assim);
    });

    it('remaps a change when the later page lists only its own note', () => {
      const res = buildRows(
        [entry('1-a', 'נ־כ־ר', 'נָכַר'), entry('2-b', 'נ־כ־ר', 'הִכִּיר')],
        new Map([['1-a', page('paal', [other])], ['2-b', page('hifil', [assim])]]),
      );
      const change = res.forms.find((f) => f.verbRef === '2-b:active')!.breakdown!.changes[0];
      expect(change.noteIndex).toBe(1);
      expect(res.roots[0].notes[change.noteIndex!].text).toBe(assim);
    });

    it('leaves a single-page root unchanged', () => {
      const res = buildRows([entry('2-b', 'נ־כ־ר', 'הִכִּיר')], new Map([['2-b', page('hifil', [assim])]]));
      expect(res.forms[0].breakdown!.changes).toEqual([{ radical: 1, change: 'assimilated', noteIndex: 0 }]);
    });

    it('keeps a null noteIndex null', () => {
      const res = buildRows(
        [entry('1-a', 'ש־מ־ר', 'שָׁמַר'), entry('2-b', 'ש־מ־ר', 'הִשְׁתַּמֵּר')],
        new Map([['1-a', page('paal', [other])], ['2-b', page('hitpael', [])]]),
      );
      const changes = res.forms.find((f) => f.verbRef === '2-b:active')!.breakdown!.changes;
      expect(changes.length).toBeGreaterThan(0);
      expect(changes.every((c) => c.noteIndex === null)).toBe(true);
    });

    it('every change of every fixture form cites the note text that licensed it', () => {
      const bySlug = new Map(entries.map((e) => [e.slug, e]));
      const verbBinyan = new Map(r.verbs.map((v) => [v.ref, v.binyan]));
      let checked = 0;
      for (const f of r.forms) {
        const e = bySlug.get(f.verbRef.split(':')[0])!;
        const radicals = rootRadicals(nfc(e.root));
        const pageNotes = withRadicals(pages.get(e.slug)!.rootNotes, radicals.length);
        const rootNotes = r.roots.find((x) => x.key === rootKey(nfc(e.root)))!.notes;
        // Re-run the engine against the page's own notes: the licensing note is pageNotes[c.noteIndex].
        const raw = breakDown(f.form, f.slot, verbBinyan.get(f.verbRef)!, radicals, pageNotes);
        expect(f.breakdown?.changes.length ?? 0).toBe(raw?.changes.length ?? 0);
        (raw?.changes ?? []).forEach((c, i) => {
          const got = f.breakdown!.changes[i].noteIndex;
          if (c.noteIndex === null) return expect(got).toBeNull();
          expect(rootNotes[got!].text).toBe(pageNotes[c.noteIndex].text);
          checked++;
        });
      }
      expect(checked).toBeGreaterThan(0);
    });
  });

  it('reports coverage', () => {
    expect(r.skipped).toEqual([]);
    for (const b of Object.values(r.coverage)) expect(b.explained).toBeLessThanOrEqual(b.forms);
    expect(r.coverage.piel.forms).toBeGreaterThan(0);
  });
});

describe('schema', () => {
  it('creates the eight indexes', () => {
    const db = new Database(':memory:');
    migrate(db);
    const names = (db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'").all() as { name: string }[]).map((x) => x.name).sort();
    expect(names).toEqual(['idx_forms_everyday', 'idx_forms_plain', 'idx_roots_letter', 'idx_roots_plain', 'idx_verbs_lemma', 'idx_verbs_root', 'idx_words_lemma', 'idx_words_root']);
  });

  it('d1 adapter batches in a transaction', async () => {
    const db = new Database(':memory:');
    const d = d1(db);
    await d.exec('CREATE TABLE t (a INTEGER PRIMARY KEY)');
    const res = await d.batch([d.prepare('INSERT INTO t VALUES (?)').bind(1), d.prepare('INSERT INTO t VALUES (?)').bind(2)]);
    expect(res).toHaveLength(2);
    await expect(d.batch([d.prepare('INSERT INTO t VALUES (?)').bind(3), d.prepare('INSERT INTO t VALUES (?)').bind(1)])).rejects.toThrow();
    expect(((await d.prepare('SELECT COUNT(*) c FROM t').first()) as any).c).toBe(2);
  });
});
