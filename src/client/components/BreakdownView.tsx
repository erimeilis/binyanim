import { BINYANIM } from '../../../content/binyanim';
import { slotLabel } from '../../../content/text';
import type { Binyan, FormSlot, FormView, RadicalChange, RootNote, Tense } from '../../shared/types';
import { useDataLang, useText } from '../lang';
import { RADICAL_TEXT } from '../radicalColors';
import { partClass, partLabel } from './FormText';
import RootLetters from './RootLetters';

/**
 * Text with Hebrew letters in it: each Hebrew run is isolated (its own dir="rtl" span), so a
 * list such as "ס, ש, צ or ז" keeps its order instead of being reversed as one right-to-left run.
 */
export function MixedText({ text }: { text: string }) {
  return (
    <>
      {text.split(/([\u0590-\u05FF]+)/).map((piece, i) =>
        i % 2 === 1 ? (
          <span key={i} dir="rtl" lang="he">
            {piece}
          </span>
        ) : (
          piece
        ),
      )}
    </>
  );
}

function ChangeLine({ change, notes, radicals }: { change: RadicalChange; notes: RootNote[]; radicals?: string[] }) {
  const text = useText();
  const written = useDataLang();
  const k = change.radical;
  const letter = radicals?.[k - 1];
  const note = change.noteIndex !== null ? notes[change.noteIndex] : undefined;
  const rule = change.change === 'metathesis' || change.change === 'assimilated' ? text.hitpael[change.change] : undefined;
  return (
    <li data-change={change.change}>
      {letter && (
        <span
          lang="he"
          className={`mr-1 text-lg ${RADICAL_TEXT[k]} ${change.change === 'dropped' ? 'line-through' : ''}`}
          title={text.breakdown.part.root(k)}
        >
          {letter}
        </span>
      )}
      {note ? (
        <>
          <span className={`font-medium ${RADICAL_TEXT[k]}`}>
            <MixedText text={text.change[change.change](k)} />
          </span>{' '}
          <a href={`#note-${change.noteIndex}`} lang={written.attr(note)} className="text-link">
            {note.text}
          </a>
        </>
      ) : rule && change.noteIndex === null ? (
        <span>
          <MixedText text={rule} />
        </span>
      ) : (
        <span className={`font-medium ${RADICAL_TEXT[k]}`}>
          <MixedText text={text.change[change.change](k)} />
        </span>
      )}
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
  const info = BINYANIM.find((b) => b.id === binyan)!;
  const text = useText();
  const bdText = text.breakdown;
  const name = text.binyan[binyan].name;
  const label = slotLabel(text, slot);
  const tense = slot.split('.')[0] as Tense;
  const pattern = info.display[tense];
  const bd = form.breakdown;
  const prefix = bd?.parts.filter((p) => p.kind === 'prefix').map((p) => p.text).join('') ?? '';
  const suffix = bd?.parts.filter((p) => p.kind === 'suffix').map((p) => p.text).join('') ?? '';

  return (
    <div data-breakdown={slot} className="space-y-5 pt-6 pb-4">
      {bd ? (
        <ol dir="rtl" className="large-letters flex w-fit flex-wrap gap-x-9 gap-y-3 max-sm:gap-x-4" aria-label={bdText.parts}>
          {bd.parts.map((p, i) => (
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
      ) : (
        <p className="text-muted">{bdText.none}</p>
      )}

      <ul className="max-w-[68ch] space-y-1 text-[0.9375rem] text-muted">
        {radicals && radicals.length > 0 && (
          <li>
            {bdText.root} <RootLetters radicals={radicals} className="text-lg" />
          </li>
        )}
        <li>
          {bdText.pattern(name, text.tense[tense])} <span className="text-ink">{pattern ?? '—'}</span>
        </li>
        {bd && (
          <li>
            {prefix || suffix ? (
              <>
                {label}:{' '}
                {prefix && (
                  <>
                    {bdText.prefix}{' '}
                    <span lang="he" dir="rtl" className="text-lg">
                      {prefix}־
                    </span>
                  </>
                )}
                {prefix && suffix && ` ${bdText.and} `}
                {suffix && (
                  <>
                    {bdText.ending}{' '}
                    <span lang="he" dir="rtl" className="text-lg">
                      ־{suffix}
                    </span>
                  </>
                )}
                {bdText.sameLetters}
              </>
            ) : (
              <>{label}: {bdText.noAffix}</>
            )}
          </li>
        )}
        {bd?.changes.map((c, i) => <ChangeLine key={i} change={c} notes={notes} radicals={radicals} />)}
      </ul>
    </div>
  );
}
