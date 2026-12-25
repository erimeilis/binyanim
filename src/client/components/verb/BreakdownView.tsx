import type { ReactNode } from 'react';
import { binyanById } from '@/content/binyanim';
import { tenseOf } from '@/content/endings';
import { slotLabel } from '@/content/text';
import type { Binyan, BreakdownPart, FormSlot, FormView, PartKind, RadicalChange, RootNote } from '@/src/shared/types';
import { useDataLang, useText } from '@/src/client/lang';
import HebrewInText from '@/src/client/components/common/HebrewInText';
import { RADICAL_TEXT } from '@/src/client/radicalColors';
import { partClass, partLabel } from './FormText';
import RootLetters from '@/src/client/components/root/RootLetters';

function ChangeLine({ change: { change, radical, noteIndex }, notes, radicals }: { change: RadicalChange; notes: RootNote[]; radicals?: string[] }) {
  const text = useText();
  const written = useDataLang();
  const color = RADICAL_TEXT[radical];
  const letter = radicals?.[radical - 1];
  const note = noteIndex === null ? undefined : notes[noteIndex];
  // A change no note explains comes from a rule of Hitpa'el, where there is one for it.
  const rules: Partial<Record<RadicalChange['change'], string>> = text.hitpael;
  const rule = noteIndex === null ? rules[change] : undefined;
  return (
    <li data-change={change}>
      {letter && (
        <span lang="he" className={`mr-1 text-lg ${color} ${change === 'dropped' ? 'line-through' : ''}`} title={text.breakdown.part.root(radical)}>
          {letter}
        </span>
      )}
      <span className={rule ? undefined : `font-medium ${color}`}>
        <HebrewInText text={rule ?? text.change[change](radical)} sized={false} />
      </span>
      {note && (
        <>
          {' '}
          <a href={`#note-${noteIndex}`} lang={written.attr(note)} className="text-link">
            {note.text}
          </a>
        </>
      )}
    </li>
  );
}

/** The parts of a form in a row, each with what it is. */
function Parts({ parts }: { parts: BreakdownPart[] }) {
  const text = useText();
  return (
    <ol dir="rtl" className="large-letters flex w-fit flex-wrap gap-x-9 gap-y-3 max-sm:gap-x-4" aria-label={text.breakdown.parts}>
      {parts.map((p, i) => (
        <li key={i} className="flex flex-col items-center">
          <span lang="he" className={['text-[2rem] leading-snug', partClass(p)].filter(Boolean).join(' ')} data-radical={p.radical}>
            {p.text}
          </span>
          <small dir="ltr" className="max-w-28 text-center text-sm leading-tight text-muted">
            {partLabel(p, text)}
          </small>
        </li>
      ))}
    </ol>
  );
}

const Affix = ({ children }: { children: ReactNode }) => (
  <span lang="he" dir="rtl" className="text-lg">
    {children}
  </span>
);

/** What a slot adds before and after the word: "I (past): ending ־תי …". */
function Affixes({ slot, parts }: { slot: FormSlot; parts: BreakdownPart[] }) {
  const text = useText();
  const { prefix: prefixLabel, ending, and, sameLetters, noAffix } = text.breakdown;
  const label = slotLabel(text, slot);
  const lettersOf = (kind: PartKind) => parts.filter((p) => p.kind === kind).map((p) => p.text).join('');
  const prefix = lettersOf('prefix');
  const suffix = lettersOf('suffix');
  if (!prefix && !suffix) return <li>{label}: {noAffix}</li>;
  return (
    <li>
      {label}: {prefix && <>{prefixLabel} <Affix>{prefix}־</Affix></>}
      {prefix && suffix && ` ${and} `}
      {suffix && <>{ending} <Affix>־{suffix}</Affix></>}
      {sameLetters}
    </li>
  );
}

/** How one form is built: its parts labelled, the slot, the binyan's pattern for the tense, the ending, and why root letters changed. */
export default function BreakdownView({ form, binyan, slot, notes, radicals }: {
  form: FormView;
  binyan: Binyan;
  slot: FormSlot;
  notes: RootNote[];
  /** The root's letters, to show dropped ones; optional. */
  radicals?: string[];
}) {
  const text = useText();
  const { none, root, pattern } = text.breakdown;
  const tense = tenseOf(slot);
  const { breakdown } = form;
  return (
    <div data-breakdown={slot} className="space-y-5 pt-6 pb-4">
      {breakdown ? <Parts parts={breakdown.parts} /> : <p className="text-muted">{none}</p>}
      <ul className="max-w-[68ch] space-y-1 text-[0.9375rem] text-muted">
        {radicals && radicals.length > 0 && (
          <li>
            {root} <RootLetters radicals={radicals} className="text-lg" />
          </li>
        )}
        <li>
          {pattern(text.binyan[binyan].name, text.tense[tense])} <span className="text-ink">{binyanById(binyan).display[tense] ?? '—'}</span>
        </li>
        {breakdown && <Affixes slot={slot} parts={breakdown.parts} />}
        {breakdown?.changes.map((c, i) => <ChangeLine key={i} change={c} notes={notes} radicals={radicals} />)}
      </ul>
    </div>
  );
}
