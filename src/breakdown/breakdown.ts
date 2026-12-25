import { binyanById, type BinyanInfo } from '@/content/binyanim';
import { endingOf } from '@/content/endings';
import { baseLetter, graphemes, nfc } from '@/src/shared/hebrew';
import type { Binyan, Breakdown, BreakdownPart, FormSlot, HitpaelRule, PartKind, Radical, RadicalChange, RootNote } from '@/src/shared/types';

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

const byRadical = (changes: RadicalChange[]): RadicalChange[] => changes.toSorted((a, b) => a.radical - b.radical);

/** One rewrite after another, with the changes of both. */
const then = (first: Rewrite, second: Rewrite): Rewrite => ({
  apply: (tokens) => {
    const rewritten = first.apply(tokens);
    return rewritten && second.apply(rewritten);
  },
  changes: byRadical([...first.changes, ...second.changes]),
});

/** Template grammar: digit = radical, letter = pattern letter, letter + `?` = optional pattern letter. */
const parseTemplate = (template: string, r: string[]): Token[] =>
  [...template.matchAll(/([1-4])|(.)(\?)?/gu)].map(([, digit, letter = '', optional]): Token => {
    if (!digit) return { letter: baseLetter(letter), kind: 'pattern', optional: optional !== undefined };
    const radical = Number(digit) as Radical;
    return { letter: r[radical - 1] ?? '', kind: 'root', radical, optional: false };
  });

const affix = (letters: string, kind: 'prefix' | 'suffix'): Token[] =>
  Array.from(letters).map((c) => ({ letter: baseLetter(c), kind, optional: false }));

const isRadical = (t: Token | undefined, k: Radical): boolean => t?.kind === 'root' && t.radical === k;

const VOWEL_LETTERS = ['ו', 'י'];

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
  const [letter, ...marks] = Array.from(nfc(grapheme));
  if (letter === 'ו') return marks.length === 0 || (marks.length === 1 && (marks[0] === HOLAM || marks[0] === DAGESH));
  if (letter === 'י') return !marks.some((c) => c === DAGESH || isVowelPoint(c));
  return false;
}

/** What a note's sentence licenses on its radical. Notes about gutturals, 4-letter roots, etc. license nothing. */
const DISAPPEARS = /disappears|turns into a vowel/i;
const ASSIMILATES = /assimilat/i;

type Licence = 'dropped' | 'vowel-letter' | 'assimilated';

/**
 * What a note licenses on its radical, in the order the engine tries it. "disappears / turns into a vowel" licenses
 * the radical missing ('dropped') or written as a vowel letter; "assimilat…" licenses it missing ('assimilated').
 * A note with no radical (or one beyond the root) licenses nothing. The engine and the sync report both use this.
 */
export function noteLicence(note: RootNote, radicalCount: number): Licence[] {
  if (note.radical === null || note.radical > radicalCount) return [];
  const disappears = DISAPPEARS.test(note.text);
  const assimilates = ASSIMILATES.test(note.text);
  if (!disappears && !assimilates) return [];
  return [assimilates ? 'assimilated' : 'dropped', ...(disappears ? ['vowel-letter' as const] : [])];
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
  return [...(isGeminateNote(note) ? ['geminate' as const] : []), ...(isPolelNote(note) ? ['polel' as const] : [])];
}

/**
 * Variants licensed by the root notes, in note order. A note licenses by what it says:
 * "disappears / turns into a vowel" → the radical is missing ('dropped') or written as a vowel letter;
 * "assimilat…" → the radical is missing ('assimilated'). A note with no radical licenses nothing.
 */
function noteRewrites(notes: RootNote[], r: string[]): Rewrite[] {
  return notes.flatMap((note, noteIndex): Rewrite[] => {
    const k = note.radical;
    const [missing, ...written] = noteLicence(note, r.length);
    if (k === null || missing === undefined) return [];
    const standIns = written.length === 0 ? [] : VOWEL_LETTERS.map((letter): Token => ({ letter, kind: 'pattern', radical: k, optional: true, standIn: true }));
    return [
      { apply: (tokens) => tokens.filter((t) => !isRadical(t, k)), changes: [{ radical: k, change: missing, noteIndex }] },
      ...standIns.map((standIn): Rewrite => ({
        apply: (tokens) => tokens.map((t) => (isRadical(t, k) ? standIn : t)),
        changes: [{ radical: k, change: 'vowel-letter', noteIndex }],
      })),
    ];
  });
}

/** Index of the Hitpa'el pattern ת standing right before radical 1, or -1. */
function hitpaelTav(tokens: Token[]): number {
  return tokens.findIndex(
    (t, i) => t.kind === 'pattern' && t.letter === 'ת' && !t.optional && isRadical(tokens[i + 1], 1),
  );
}

/** Hitpa'el before a sibilant: the first root letter goes before the ת of the pattern, which is then written so. */
const TAV_AFTER = new Map([['ס', 'ת'], ['ש', 'ת'], ['צ', 'ט'], ['ז', 'ד']]);
/** Hitpa'el before a dental: the ת of the pattern merges into the first root letter. */
const TAV_MERGES_INTO = new Set(['ד', 'ט', 'ת']);

/** A rule on radical 1 and the ת at index `i` before it. */
const atTav = (change: HitpaelRule, rewrite: (tokens: Token[], i: number) => Token[]): Rewrite => ({
  apply: (tokens) => {
    const i = hitpaelTav(tokens);
    return i < 0 ? null : rewrite(tokens, i);
  },
  changes: [{ radical: 1, change, noteIndex: null }],
});

/** Hitpa'el binyan rules for radical 1 (sibilant metathesis, dental assimilation). They need no note. */
function hitpaelRewrites(binyan: Binyan, [first = '']: string[]): Rewrite[] {
  if (binyan !== 'hitpael') return [];
  const tav = TAV_AFTER.get(first);
  if (tav) return [atTav('metathesis', (tokens, i) => [
    ...tokens.slice(0, i), ...tokens.slice(i + 1, i + 2), ...tokens.slice(i, i + 1).map((t) => ({ ...t, letter: tav })), ...tokens.slice(i + 2),
  ])];
  if (TAV_MERGES_INTO.has(first)) return [atTav('assimilated', (tokens, i) => tokens.filter((_, j) => j !== i))];
  return [];
}

/**
 * Variant tiers, tried in order: plain; each note variant; each Hitpa'el rule; one Hitpa'el rule with one
 * note variant. A whole tier is tried over every prefix × suffix × template before the next tier starts,
 * so a reading with no changed radical always beats one that claims a change.
 */
const tiers = (byNote: Rewrite[], byBinyan: Rewrite[]): Rewrite[][] =>
  [[PLAIN], byNote, byBinyan, byBinyan.flatMap((rule) => byNote.map((variant) => then(rule, variant)))];

/**
 * The last tier: two note variants from two different notes on two different radicals, in note order (הוֹדוּ: radical 1
 * a vowel letter by one note, radical 3 dropped by another). It is tried only after every other reading, so it never
 * beats a plain, one-note or model reading.
 */
const twoNoteRewrites = (byNote: Rewrite[]): Rewrite[] =>
  byNote.flatMap((a) => byNote.filter((b) => fromLaterNote(a, b)).map((b) => then(a, b)));

/** Whether `b` comes from a later note than `a`, on another radical. */
const fromLaterNote = ({ changes: [a] }: Rewrite, { changes: [b] }: Rewrite): boolean =>
  !!a && !!b && a.noteIndex !== null && b.noteIndex !== null && a.noteIndex < b.noteIndex && a.radical !== b.radical;

/** Whether a token can stand for a grapheme: the same letter, and for a stand-in one that is a vowel letter. */
const fits = (token: Token, grapheme: string): boolean =>
  token.letter === baseLetter(grapheme) && (!token.standIn || isVowelLetter(grapheme));

/** The token of each grapheme, left to right, or null when they do not fit; an optional token may be skipped. */
function align([token, ...tokens]: Token[], form: string[]): Token[] | null {
  if (!token) return form.length === 0 ? [] : null;
  const [first, ...others] = form;
  const rest = first !== undefined && fits(token, first) ? align(tokens, others) : null;
  if (rest) return [token, ...rest];
  return token.optional ? align(tokens, form) : null;
}

/**
 * Group consecutive graphemes of equal kind and radical. A vowel letter standing in for a radical is always
 * its own part: kind 'pattern' with the radical it stands for (the only pattern part with a radical). A root letter
 * is always its own part too, so a radical written twice (polel קוֹמֵם) shows as two parts with the same radical.
 */
function group(g: string[], aligned: Token[]): BreakdownPart[] {
  const parts: BreakdownPart[] = [];
  for (const [i, { kind, radical }] of aligned.entries()) {
    const last = parts.at(-1);
    const text = g[i] ?? '';
    const continues = last?.kind === kind && last.radical === undefined && radical === undefined;
    if (continues) last.text += text;
    else parts.push({ text, kind, ...(radical && { radical }) });
  }
  return parts;
}

/** A template of a slot, read on the root's letters. */
interface Base {
  tokens: Token[];
  /** Only a reading that drops this radical may use it. */
  needs: Radical | null;
  /** The changes its conjugation model makes; a rewrite may not change those radicals again. */
  changes: RadicalChange[];
}

const baseOf = (template: string, r: string[], needs: Radical | null = null): Base => ({ tokens: parseTemplate(template, r), needs, changes: [] });

/** The place of the first note that licenses radical k dropped, or -1. */
const droppingNote = (notes: RootNote[], k: Radical, radicalCount: number): number =>
  notes.findIndex((n) => n.radical === k && noteLicence(n, radicalCount).includes('dropped'));

/**
 * Polel bases for the slot's templatesIfPolel. A geminate polel note ("The middle and final radicals of this word are
 * identical. … the polel model.") on a root whose radicals 2 and 3 are the same letter reads the template as written:
 * סוֹבֵב is radical 1, pattern וֹ, radical 2, radical 3, with no change. A weak-middle polel note ("The middle radical of
 * this word is weak. … the polel model.") on a root whose radical 2 is ו or י reads radical 3 in radical 2's place:
 * קוֹמֵם is radical 1, pattern וֹ, radical 3, radical 3, with radical 2 dropped (by the root's "middle radical …
 * disappears" note when it has one, else by the polel note) and radical 3 doubled (by the polel note).
 */
function polelBases(templates: readonly string[], r: string[], notes: RootNote[]): Base[] {
  const p = notes.findIndex((n) => isPolelNote(n) && (isGeminateNote(n) ? r[1] === r[2] : VOWEL_LETTERS.includes(r[1] ?? '')));
  const note = notes[p];
  if (!note) return [];
  const bases = templates.map((t) => baseOf(t, r));
  if (isGeminateNote(note)) return bases;
  const d = droppingNote(notes, 2, r.length);
  const changes: RadicalChange[] = [
    { radical: 2, change: 'dropped', noteIndex: d >= 0 ? d : p },
    { radical: 3, change: 'doubled', noteIndex: p },
  ];
  return bases.map(({ tokens, needs }) => {
    const third = tokens.find((x) => isRadical(x, 3));
    return { tokens: tokens.map((x) => (third && isRadical(x, 2) ? { ...third } : x)), needs, changes };
  });
}

/**
 * Geminate: a note says radicals 2 and 3 are identical, and they are the same letter; radical 2 merges into radical 3.
 * Only a binyan that conjugates geminate roots this way (it has a templatesIfGeminate table: Pa'al, Nif'al, Hif'il,
 * Huf'al) gets the reading; Pi'el, Pu'al and Hitpa'el write both radicals (or use the polel templates).
 */
function geminateBases(info: BinyanInfo, slot: FormSlot, r: string[], notes: RootNote[]): Base[] {
  const note = notes.findIndex(isGeminateNote);
  if (!info.templatesIfGeminate || note < 0 || r[1] !== r[2]) return [];
  return [...(info.templates[slot] ?? []), ...(info.templatesIfGeminate[slot] ?? [])].map((t) => ({
    tokens: parseTemplate(t, r).filter((x) => !isRadical(x, 2)),
    needs: null,
    changes: [{ radical: 2, change: 'assimilated', noteIndex: note }],
  }));
}

/**
 * The templates to try for a slot, in groups: the slot's own; the templatesIfDropped alternatives (`needs: k`), which
 * only a reading that drops radical k may use; the templatesIfNoted alternatives, which only a root with a note
 * licensing radical k dropped has (any reading may use them); and those of the root's conjugation model. An
 * assimilation note does not open templatesIfNoted: ב־י־ן assimilates radical 3, and yod-less Hif'il would read its י as
 * radical 2. A four-radical root has its own templates only.
 */
function basesFor(info: BinyanInfo, slot: FormSlot, r: string[], notes: RootNote[]): { own: Base[]; ifDropped: Base[]; ifNoted: Base[]; models: Base[] } {
  if (r.length === 4) return { own: (info.templates4?.[slot] ?? []).map((t) => baseOf(t, r)), ifDropped: [], ifNoted: [], models: [] };
  const radicals = [1, 2, 3] as const;
  return {
    own: (info.templates[slot] ?? []).map((t) => baseOf(t, r)),
    ifDropped: radicals.flatMap((k) => (info.templatesIfDropped?.[k]?.[slot] ?? []).map((t) => baseOf(t, r, k))),
    ifNoted: radicals
      .filter((k) => droppingNote(notes, k, r.length) >= 0)
      .flatMap((k) => (info.templatesIfNoted?.[k]?.[slot] ?? []).map((t) => baseOf(t, r))),
    models: [...polelBases(info.templatesIfPolel?.[slot] ?? [], r, notes), ...geminateBases(info, slot, r, notes)],
  };
}

/** Whether a rewrite may be applied to a base: it drops the radical the base needs dropped, and leaves the model's radicals alone. */
const allows = (base: Base, rewrite: Rewrite): boolean =>
  (base.needs === null || rewrite.changes.some((c) => c.radical === base.needs && c.change === 'dropped')) &&
  !base.changes.some((own) => rewrite.changes.some((c) => c.radical === own.radical));

/** Every stem of a tier: each base, in each rewrite it allows. */
const stemsOf = (bases: Base[], tier: Rewrite[]): { tokens: Token[]; changes: RadicalChange[] }[] =>
  bases.flatMap((base) =>
    tier.filter((rewrite) => allows(base, rewrite)).flatMap((rewrite) => {
      const tokens = rewrite.apply(base.tokens);
      return tokens ? [{ tokens, changes: byRadical([...rewrite.changes, ...base.changes]) }] : [];
    }),
  );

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
  const r = radicals.map(baseLetter);
  if ((r.length !== 3 && r.length !== 4) || r.includes('')) return null;

  const { own, ifDropped, ifNoted, models } = basesFor(binyanById(binyan), slot, r, notes);
  if (own.length === 0) return null;
  const ending = endingOf(slot);
  const affixes = ending.prefix.flatMap((p) => ending.suffix.map((x) => ({ before: affix(p, 'prefix'), after: affix(x, 'suffix') })));

  const byNote = noteRewrites(notes, r);
  const tierList = tiers(byNote, hitpaelRewrites(binyan, r));
  const twoNotes = twoNoteRewrites(byNote);
  const ordinary = [own, ifDropped, ifNoted];
  const stages: { tier: Rewrite[]; bases: Base[] }[] = [
    ...tierList.flatMap((tier) => ordinary.map((bases) => ({ tier, bases }))),
    ...tierList.map((tier) => ({ tier, bases: models })),
    ...ordinary.map((bases) => ({ tier: twoNotes, bases })),
  ];
  // In order of preference; the iterator makes each reading only when the ones before it did not fit.
  const readings = stages.values().flatMap(({ tier, bases }) => {
    const stems = stemsOf(bases, tier);
    return affixes.flatMap(({ before, after }) => stems.map(({ tokens, changes }) => ({ tokens: [...before, ...tokens, ...after], changes })));
  });
  const reading = readings.map(({ tokens, changes }) => ({ aligned: align(tokens, g), changes })).find(({ aligned }) => aligned);
  return reading?.aligned ? { parts: group(g, reading.aligned), changes: reading.changes.map((c) => ({ ...c })) } : null;
}
