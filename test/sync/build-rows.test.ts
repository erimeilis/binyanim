import { readFileSync } from 'node:fs';
import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { buildRows, type PealimEntry } from '../../scripts/sync/build-rows';
import { breakDown } from '../../src/breakdown/breakdown';
import { parsePealimPage, withRadicals } from '../../scripts/sync/pealim-page';
import { rootKey, rootRadicals } from '../../src/shared/hebrew';
import { d1 } from '../helpers/d1';

const entries: PealimEntry[] = JSON.parse(readFileSync('test/fixtures/entries.json', 'utf8'));
const pages = new Map(entries.map((e) => [e.slug, parsePealimPage(readFileSync(`test/fixtures/${e.slug}.html`, 'utf8'))]));
const nfc = (s: string) => s.normalize('NFC');

describe('buildRows', () => {
  const r = buildRows(entries, pages);

  it('builds the passive verb of a Pi\'el', () => {
    expect(r.verbs.find((v) => v.ref === '2-ledaber:passive')).toMatchObject({
      binyan: 'pual', lemma: nfc('דֻּבַּר'), translation: null, activeRef: '2-ledaber:active',
    });
  });

  it('makes no form for empty cells', () => {
    expect(r.forms.filter((f) => f.verbRef === '2-ledaber:passive' && f.slot.startsWith('imperative'))).toEqual([]);
  });

  it('takes everyday from the page', () => {
    expect(r.forms.find((f) => f.verbRef === '2-ledaber:active' && f.slot === 'past.1s')!.everyday).toBe('דיברתי');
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
    const bad = entries.map((e) => (e.slug === '2-ledaber' ? { ...e, data: { ...e.data, voices: { ...e.data.voices, active: { ...e.data.voices.active, binyan: "Hif'il" } } } } : e));
    const res = buildRows(bad, pages);
    expect(res.skipped).toEqual([{ slug: '2-ledaber', reason: 'label mismatch: stored hifil, page piel' }]);
  });

  it('skips only an unexpected passive voice', () => {
    const src = entries.find((e) => e.slug === '1-lichtov')!;
    const synthetic = { ...src, data: { ...src.data, voices: { ...src.data.voices, passive: entries.find((e) => e.slug === '2-ledaber')!.data.voices.passive } } };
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
  it('creates the six indexes', () => {
    const db = new Database(':memory:');
    db.exec(readFileSync('migrations/0001_init.sql', 'utf8'));
    const names = (db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'").all() as { name: string }[]).map((x) => x.name).sort();
    expect(names).toEqual(['idx_forms_everyday', 'idx_forms_plain', 'idx_roots_letter', 'idx_roots_plain', 'idx_verbs_lemma', 'idx_verbs_root']);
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
