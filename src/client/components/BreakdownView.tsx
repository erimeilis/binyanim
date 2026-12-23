import { BINYANIM } from '../../../content/binyanim';
import { slotLabel } from '../../../content/text';
import type { Binyan, FormSlot, FormView, RadicalChange, RootNote, Tense } from '../../shared/types';
import { useDataLang, useText } from '../lang';
import { isRadical, RADICAL_BORDER, RADICAL_TEXT } from '../radicalColors';
import FormText, { partClass, partLabel } from './FormText';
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
          <a href={`#note-${change.noteIndex}`} lang={written.attr(note)} className="cursor-pointer rounded px-0.5 hover:bg-stone-200 dark:hover:bg-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-600 dark:focus-visible:ring-stone-400">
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
    <div data-breakdown={slot} className="space-y-3 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-900 p-3 text-left">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <FormText form={form} className="text-3xl" />
        <span className="text-sm text-stone-600 dark:text-stone-300">
          {name} · {label}
        </span>
      </div>

      {bd ? (
        <ol dir="rtl" className="flex flex-wrap gap-1.5" aria-label={bdText.parts}>
          {bd.parts.map((p, i) => (
            <li
              key={i}
              className={`flex min-w-12 flex-col items-center rounded border px-2 py-1 ${
                isRadical(p.radical) ? `${RADICAL_BORDER[p.radical]} ${p.kind === 'pattern' ? 'border-dashed' : ''}` : 'border-stone-300 dark:border-stone-600'
              }`}
            >
              <span lang="he" className={`text-2xl ${partClass(p)}`} data-radical={p.radical}>
                {p.text}
              </span>
              <span dir="ltr" className="max-w-20 text-center text-xs leading-tight text-stone-600 dark:text-stone-300">
                {partLabel(p, text)}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-stone-600 dark:text-stone-300">{bdText.none}</p>
      )}

      <ul className="space-y-1 text-sm">
        {radicals && radicals.length > 0 && (
          <li>
            {bdText.root} <RootLetters radicals={radicals} className="text-lg" />
          </li>
        )}
        <li>
          {bdText.pattern(name, text.tense[tense])} <span className="font-mono">{pattern ?? '—'}</span>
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
