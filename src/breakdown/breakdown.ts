import { BINYANIM } from '../../content/binyanim';
import { ENDINGS } from '../../content/endings';
import { baseLetter, graphemes } from '../shared/hebrew';
import type { Binyan, Breakdown, BreakdownPart, FormSlot, PartKind, RadicalChange, RootNote } from '../shared/types';

type Radical = 1 | 2 | 3 | 4;

/**
 * One consonant slot of a candidate spelling: a letter the form must (or, if optional, may) carry here.
 * `standIn` marks a ו/י pattern letter written in place of radical `radical`: it matches only a grapheme
 * that is really a vowel letter, and becomes its own part.
 */
interface Token {
  letter: string;
  kind: PartKind;
  radical?: Radical;
  optional: boolean;
  standIn?: true;
}

/** A way of reading a template: a token rewrite plus the radical changes that licence it. */
interface Rewrite {
  apply: (tokens: Token[]) => Token[] | null;
  changes: RadicalChange[];
}

const PLAIN: Rewrite = { apply: (t) => t, changes: [] };

/** Template grammar: digit = radical, letter = pattern letter, letter + `?` = optional pattern letter. */
function parseTemplate(template: string, r: string[]): Token[] {
  const chars = [...template];
  const out: Token[] = [];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c >= '1' && c <= '4') {
      const radical = Number(c) as Radical;
      out.push({ letter: r[radical - 1], kind: 'root', radical, optional: false });
    } else {
      const optional = chars[i + 1] === '?';
      if (optional) i++;
      out.push({ letter: baseLetter(c), kind: 'pattern', optional });
    }
  }
  return out;
}

const affix = (letters: string, kind: 'prefix' | 'suffix'): Token[] =>
  [...letters].map((c) => ({ letter: baseLetter(c), kind, optional: false }));

const isRadical = (t: Token, k: Radical): boolean => t.kind === 'root' && t.radical === k;

const HOLAM = 'ֹ'; // U+05B9 holam; U+05BA (holam haser for vav) marks a consonantal ו, so it is not accepted
const DAGESH = 'ּ';
/** Sheva … qubuts (U+05B0–U+05BB) and qamats qatan (U+05C7). */
const isVowelPoint = (c: string): boolean => (c >= 'ְ' && c <= 'ֻ') || c === 'ׇ';

/**
 * Is this grapheme a vowel letter rather than a consonant? Bare ו/י; holam-vav (ו + holam only);
 * shureq (ו + dagesh only); י with no dagesh and no vowel of its own. A ו/י with a vowel or with
 * dagesh plus a vowel is a consonant.
 */
function isVowelLetter(grapheme: string): boolean {
  const [letter, ...marks] = [...grapheme.normalize('NFC')];
  if (letter === 'ו') return marks.length === 0 || (marks.length === 1 && (marks[0] === HOLAM || marks[0] === DAGESH));
  if (letter === 'י') return !marks.some((c) => c === DAGESH || isVowelPoint(c));
  return false;
}

/** What a note's sentence licenses on its radical. Notes about gutturals, 4-letter roots, etc. license nothing. */
const DISAPPEARS = /disappears|turns into a vowel/i;
const ASSIMILATES = /assimilat/i;

/**
 * What a note licenses on its radical, in the order the engine tries it. "disappears / turns into a vowel" licenses
 * the radical missing ('dropped') or written as a vowel letter; "assimilat…" licenses it missing ('assimilated').
 * A note with no radical (or one beyond the root) licenses nothing. The engine and the sync report both use this.
 */
export function noteLicence(note: RootNote, radicalCount: number): ('dropped' | 'vowel-letter' | 'assimilated')[] {
  if (note.radical === null || note.radical > radicalCount) return [];
  const disappears = DISAPPEARS.test(note.text);
  const assimilates = ASSIMILATES.test(note.text);
  if (!disappears && !assimilates) return [];
  const out: ('dropped' | 'vowel-letter' | 'assimilated')[] = [assimilates ? 'assimilated' : 'dropped'];
  if (disappears) out.push('vowel-letter');
  return out;
}

/**
 * Model notes. Pealim names the conjugation model of some roots: "The middle and final radicals of this word are
 * identical. This word is conjugated according to the geminate root model." (or "… the polel model."), and "The middle
 * radical of this word is weak. This word is conjugated according to the polel model." `noteLicence` gives these notes
 * nothing (a geminate note names two radicals, so its radical is null; the weak-middle note neither disappears nor
 * assimilates); `noteModels` reads them.
 */
const IDENTICAL = /middle and final radicals of this word are identical/i;
const POLEL = /according to the polel model/i;
const WEAK_MIDDLE = /middle radical of this word is weak/i;

const isGeminateNote = (note: RootNote): boolean => IDENTICAL.test(note.text);
const isPolelNote = (note: RootNote): boolean => POLEL.test(note.text) && (IDENTICAL.test(note.text) || WEAK_MIDDLE.test(note.text));

/**
 * The conjugation models a note licenses on a three-radical root: 'geminate' (radical 2 merged into radical 3, written
 * once) for a note that says the middle and final radicals are identical; 'polel' (the polel/polal/hitpolel templates)
 * for a note that names the polel model of such a root or of a weak middle radical. The sync report prints these next
 * to `noteLicence`; the engine also checks the root's letters (identical radicals 2 and 3, a ו/י radical 2).
 */
export function noteModels(note: RootNote, radicalCount: number): ('geminate' | 'polel')[] {
  if (radicalCount !== 3) return [];
  const out: ('geminate' | 'polel')[] = [];
  if (isGeminateNote(note)) out.push('geminate');
  if (isPolelNote(note)) out.push('polel');
  return out;
}

/**
 * Variants licensed by the root notes, in note order. A note licenses by what it says:
 * "disappears / turns into a vowel" → the radical is missing ('dropped') or written as a vowel letter;
 * "assimilat…" → the radical is missing ('assimilated'). A note with no radical licenses nothing.
 */
function noteRewrites(notes: RootNote[], r: string[]): Rewrite[] {
  const out: Rewrite[] = [];
  notes.forEach((note, noteIndex) => {
    const k = note.radical;
    const licence = noteLicence(note, r.length);
    if (k === null || licence.length === 0) return;
    out.push({
      apply: (tokens) => tokens.filter((t) => !isRadical(t, k)),
      changes: [{ radical: k, change: licence[0] as 'dropped' | 'assimilated', noteIndex }],
    });
    if (!licence.includes('vowel-letter')) return;
    for (const vowel of ['ו', 'י']) {
      const standIn: Token = { letter: vowel, kind: 'pattern', radical: k, optional: true, standIn: true };
      out.push({
        apply: (tokens) => tokens.map((t) => (isRadical(t, k) ? standIn : t)),
        changes: [{ radical: k, change: 'vowel-letter', noteIndex }],
      });
    }
  });
  return out;
}

/** Index of the Hitpa'el pattern ת standing right before radical 1, or -1. */
function hitpaelTav(tokens: Token[]): number {
  return tokens.findIndex(
    (t, i) => t.kind === 'pattern' && t.letter === 'ת' && !t.optional && i + 1 < tokens.length && isRadical(tokens[i + 1], 1),
  );
}

/** Hitpa'el binyan rules for radical 1 (sibilant metathesis, dental assimilation). They need no note. */
function hitpaelRewrites(binyan: Binyan, r: string[]): Rewrite[] {
  if (binyan !== 'hitpael') return [];
  const swapped: Record<string, string> = { ס: 'ת', ש: 'ת', צ: 'ט', ז: 'ד' };
  const first = r[0];
  if (Object.hasOwn(swapped, first)) {
    const tav = swapped[first];
    return [
      {
        apply: (tokens) => {
          const i = hitpaelTav(tokens);
          if (i < 0) return null;
          const out = [...tokens];
          out[i] = tokens[i + 1];
          out[i + 1] = { ...tokens[i], letter: tav };
          return out;
        },
        changes: [{ radical: 1, change: 'metathesis', noteIndex: null }],
      },
    ];
  }
  if (first === 'ד' || first === 'ט' || first === 'ת') {
    return [
      {
        apply: (tokens) => {
          const i = hitpaelTav(tokens);
          return i < 0 ? null : tokens.filter((_, j) => j !== i);
        },
        changes: [{ radical: 1, change: 'assimilated', noteIndex: null }],
      },
    ];
  }
  return [];
}

/**
 * Variant tiers, tried in order: plain; each note variant; each Hitpa'el rule; one Hitpa'el rule with one
 * note variant. A whole tier is tried over every prefix × suffix × template before the next tier starts,
 * so a reading with no changed radical always beats one that claims a change.
 */
function tiers(binyan: Binyan, r: string[], notes: RootNote[]): Rewrite[][] {
  const byNote = noteRewrites(notes, r);
  const byBinyan = hitpaelRewrites(binyan, r);
  const combined = byBinyan.flatMap((b) =>
    byNote.map((nv) => ({
      apply: (tokens: Token[]) => {
        const t = b.apply(tokens);
        return t && nv.apply(t);
      },
      changes: [...b.changes, ...nv.changes],
    })),
  );
  return [[PLAIN], byNote, byBinyan, combined];
}

const byRadical = (changes: RadicalChange[]): RadicalChange[] => [...changes].sort((a, b) => a.radical - b.radical);

/**
 * The last tier: two note variants from two different notes on two different radicals, in note order (הוֹדוּ: radical 1
 * a vowel letter by one note, radical 3 dropped by another). It is tried only after every other reading, so it never
 * beats a plain, one-note or model reading.
 */
function twoNoteRewrites(byNote: Rewrite[]): Rewrite[] {
  const out: Rewrite[] = [];
  for (const a of byNote) {
    for (const b of byNote) {
      const [ca] = a.changes;
      const [cb] = b.changes;
      if (ca.noteIndex === null || cb.noteIndex === null || ca.noteIndex >= cb.noteIndex || ca.radical === cb.radical) continue;
      out.push({
        apply: (tokens) => {
          const t = a.apply(tokens);
          return t && b.apply(t);
        },
        changes: byRadical([...a.changes, ...b.changes]),
      });
    }
  }
  return out;
}

/**
 * Align letters to tokens left to right; optional tokens may be skipped. A stand-in token matches only a
 * grapheme that is a vowel letter. Returns the token of each letter.
 */
function align(tokens: Token[], g: string[], s: string[]): Token[] | null {
  const out: Token[] = [];
  const go = (ti: number, si: number): boolean => {
    if (ti === tokens.length) return si === s.length;
    const t = tokens[ti];
    if (si < s.length && t.letter === s[si] && (!t.standIn || isVowelLetter(g[si]))) {
      out.push(t);
      if (go(ti + 1, si + 1)) return true;
      out.pop();
    }
    return t.optional && go(ti + 1, si);
  };
  return go(0, 0) ? out : null;
}

/**
 * Group consecutive graphemes of equal kind and radical. A vowel letter standing in for a radical is always
 * its own part: kind 'pattern' with the radical it stands for (the only pattern part with a radical). A root letter
 * is always its own part too, so a radical written twice (polel קוֹמֵם) shows as two parts with the same radical.
 */
function group(g: string[], aligned: Token[]): BreakdownPart[] {
  const parts: BreakdownPart[] = [];
  for (let i = 0; i < g.length; i++) {
    const t = aligned[i];
    const prev = i > 0 ? aligned[i - 1] : null;
    if (t.standIn) parts.push({ text: g[i], kind: 'pattern', radical: t.radical });
    else if (prev && !prev.standIn && t.kind !== 'root' && prev.kind === t.kind && prev.radical === t.radical) parts[parts.length - 1].text += g[i];
    else parts.push(t.kind === 'root' ? { text: g[i], kind: 'root', radical: t.radical } : { text: g[i], kind: t.kind });
  }
  return parts;
}

/**
 * Split one form into prefix, pattern, root and suffix parts, or return null.
 * Never a guess: a form is explained only by a template of its binyan and slot, read plainly or with a
 * change that a root note (or a Hitpa'el binyan rule) licenses. A templatesIfDropped alternative is tried only
 * in a reading where a note has dropped its radical, after the slot's own templates (over every prefix and suffix)
 * in the same tier. A templatesIfNoted alternative is tried only for a root with a note that licenses its radical
 * dropped, in every tier, after the slot's own templates and the templatesIfDropped alternatives.
 *
 * After every one of those readings come two later stages, so no form they explain can change:
 * - model readings, for a root whose note names its conjugation model (`noteModels`), each tier again: the polel
 *   templates (geminate polel: all radicals written; weak-middle polel: radical 2 missing, radical 3 written twice),
 *   then, in a binyan with a templatesIfGeminate table, the slot's own and templatesIfGeminate templates with radical 2
 *   merged into radical 3 (geminate). A tier
 *   variant may add a change only on a radical the model leaves alone;
 * - the two-note tier (`twoNoteRewrites`) over the own, templatesIfDropped and templatesIfNoted templates.
 */
export function breakDown(form: string, slot: FormSlot, binyan: Binyan, radicals: string[], notes: RootNote[]): Breakdown | null {
  const g = graphemes(form);
  if (g.length === 0) return null;
  const s = g.map(baseLetter);
  const r = radicals.map(baseLetter);
  if ((r.length !== 3 && r.length !== 4) || r.some((x) => x === '')) return null;

  const info = BINYANIM.find((b) => b.id === binyan);
  const templates = r.length === 4 ? info?.templates4?.[slot] : info?.templates[slot];
  const ending = ENDINGS[slot];
  if (!templates || !ending) return null;

  // Three passes per tier: the slot's own templates over every prefix × suffix, then the templatesIfDropped
  // alternatives (`needs: k`), which only a reading that drops radical k may use, then the templatesIfNoted
  // alternatives, which only a root with a note licensing radical k dropped has (any reading may use them). An
  // assimilation note does not open them: ב־י־ן assimilates radical 3, and yod-less Hif'il would read its י as radical 2.
  // A model base already carries its model's changes (`changes`); a tier variant may not change those radicals again.
  type Base = { tokens: Token[]; needs: Radical | null; changes?: RadicalChange[] };
  const own: Base[] = templates.map((t) => ({ tokens: parseTemplate(t, r), needs: null }));
  const ifDropped: Base[] = [];
  const ifNoted: Base[] = [];
  const models: Base[] = [];
  if (r.length === 3) {
    for (const k of [1, 2, 3] as const) {
      for (const t of info?.templatesIfDropped?.[k]?.[slot] ?? []) ifDropped.push({ tokens: parseTemplate(t, r), needs: k });
      if (!notes.some((note) => note.radical === k && noteLicence(note, r.length).includes('dropped'))) continue;
      for (const t of info?.templatesIfNoted?.[k]?.[slot] ?? []) ifNoted.push({ tokens: parseTemplate(t, r), needs: null });
    }
    models.push(...polelBases(info?.templatesIfPolel?.[slot] ?? [], r, notes));
    // Geminate: a note says radicals 2 and 3 are identical, and they are the same letter; radical 2 merges into radical 3.
    // Only a binyan that conjugates geminate roots this way (it has a templatesIfGeminate table: Pa'al, Nif'al, Hif'il,
    // Huf'al) gets the reading; Pi'el, Pu'al and Hitpa'el write both radicals (or use the polel templates).
    const gem = notes.findIndex(isGeminateNote);
    if (info?.templatesIfGeminate && gem >= 0 && r[1] === r[2]) {
      for (const t of [...templates, ...(info?.templatesIfGeminate?.[slot] ?? [])]) {
        models.push({
          tokens: parseTemplate(t, r).filter((x) => !isRadical(x, 2)),
          needs: null,
          changes: [{ radical: 2, change: 'assimilated', noteIndex: gem }],
        });
      }
    }
  }
  const drops = (v: Rewrite, k: Radical): boolean => v.changes.some((c) => c.radical === k && c.change === 'dropped');
  const clashes = (v: Rewrite, base: Base): boolean => !!base.changes?.some((c) => v.changes.some((vc) => vc.radical === c.radical));

  const tierList = tiers(binyan, r, notes);
  const stages: [Rewrite[], Base[][]][] = [
    ...tierList.map((tier): [Rewrite[], Base[][]] => [tier, [own, ifDropped, ifNoted]]),
    ...tierList.map((tier): [Rewrite[], Base[][]] => [tier, [models]]),
    [twoNoteRewrites(tierList[1]), [own, ifDropped, ifNoted]],
  ];
  for (const [tier, groups] of stages) {
    for (const bases of groups) {
      for (const p of ending.prefix) {
        for (const x of ending.suffix) {
          for (const base of bases) {
            for (const v of tier) {
              if (base.needs !== null && !drops(v, base.needs)) continue;
              if (clashes(v, base)) continue;
              const stem = v.apply(base.tokens);
              if (!stem) continue;
              const aligned = align([...affix(p, 'prefix'), ...stem, ...affix(x, 'suffix')], g, s);
              if (!aligned) continue;
              const changes = base.changes ? byRadical([...v.changes, ...base.changes]) : v.changes;
              return { parts: group(g, aligned), changes: changes.map((c) => ({ ...c })) };
            }
          }
        }
      }
    }
  }
  return null;
}

/**
 * Polel bases for the slot's templatesIfPolel. A geminate polel note ("The middle and final radicals of this word are
 * identical. … the polel model.") on a root whose radicals 2 and 3 are the same letter reads the template as written:
 * סוֹבֵב is radical 1, pattern וֹ, radical 2, radical 3, with no change. A weak-middle polel note ("The middle radical of
 * this word is weak. … the polel model.") on a root whose radical 2 is ו or י reads radical 3 in radical 2's place:
 * קוֹמֵם is radical 1, pattern וֹ, radical 3, radical 3, with radical 2 dropped (by the root's "middle radical …
 * disappears" note when it has one, else by the polel note) and radical 3 doubled (by the polel note).
 */
function polelBases(templates: readonly string[], r: string[], notes: RootNote[]): { tokens: Token[]; needs: null; changes: RadicalChange[] }[] {
  const p = notes.findIndex(
    (n) => isPolelNote(n) && (IDENTICAL.test(n.text) ? r[1] === r[2] : r[1] === 'ו' || r[1] === 'י'),
  );
  if (p < 0) return [];
  if (IDENTICAL.test(notes[p].text)) return templates.map((t) => ({ tokens: parseTemplate(t, r), needs: null, changes: [] }));
  const d = notes.findIndex((n) => n.radical === 2 && noteLicence(n, r.length).includes('dropped'));
  const changes: RadicalChange[] = [
    { radical: 2, change: 'dropped', noteIndex: d >= 0 ? d : p },
    { radical: 3, change: 'doubled', noteIndex: p },
  ];
  return templates.map((t) => {
    const tokens = parseTemplate(t, r);
    const third = tokens.find((x) => isRadical(x, 3))!;
    return { tokens: tokens.map((x) => (isRadical(x, 2) ? { ...third } : x)), needs: null, changes };
  });
}
