import type { RootNote } from '@/src/shared/types';
import { useDataLang, useText } from '@/src/client/lang';
import { RADICAL_TEXT } from '@/src/client/radicalColors';
import { isRadical } from '@/src/shared/types';

/** Pealim's plain-words notes on how the root behaves; `highlight` lists the notes the open form depends on. */
export default function RootNotes({ notes, highlight }: { notes: RootNote[]; highlight: number[] }) {
  const text = useText().root;
  const written = useDataLang();
  return (
    <section aria-labelledby="root-notes-heading" className="mt-3 max-w-[68ch] text-muted">
      <h2 id="root-notes-heading" className="sr-only">
        {text.notes}
      </h2>
      {notes.length === 0 ? (
        <p>{text.noNotes}</p>
      ) : (
        <ul className="space-y-1">
          {notes.map((n, i) => {
            const on = highlight.includes(i);
            return (
              <li
                key={i}
                id={`note-${i}`}
                data-highlight={on ? 'true' : 'false'}
                className={`-ml-3 border-l-2 pl-2.5 transition-colors ${on ? 'border-lit text-ink' : 'border-transparent'}`}
              >
                {isRadical(n.radical) && <span className={RADICAL_TEXT[n.radical]}>{`${text.letter(n.radical)}: `}</span>}
                <span lang={written.attr(n)}>{n.text}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
