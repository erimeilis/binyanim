import type { RootNote } from '../../shared/types';
import { isRadical, RADICAL_TEXT } from '../radicalColors';

/** Pealim's plain-words notes on how the root behaves; `highlight` lists the notes the open form depends on. */
export default function RootNotes({ notes, highlight }: { notes: RootNote[]; highlight: number[] }) {
  return (
    <section aria-labelledby="root-notes-heading" className="space-y-1">
      <h2 id="root-notes-heading" className="text-sm font-semibold uppercase tracking-wide text-stone-600 dark:text-stone-300">
        How this root behaves
      </h2>
      {notes.length === 0 ? (
        <p className="text-sm">This root has no special conjugation notes: its letters stay in every form.</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {notes.map((n, i) => {
            const on = highlight.includes(i);
            return (
              <li
                key={i}
                id={`note-${i}`}
                data-highlight={on ? 'true' : 'false'}
                className={`scroll-mt-4 rounded px-2 py-1 ${on ? 'bg-amber-100 dark:bg-[#362714] ring-1 ring-amber-400 dark:ring-amber-600' : ''}`}
              >
                {isRadical(n.radical) && <span className={`font-medium ${RADICAL_TEXT[n.radical]}`}>Root letter {n.radical}: </span>}
                {n.text}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
