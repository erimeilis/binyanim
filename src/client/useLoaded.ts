import { useEffect, useEffectEvent, useState } from 'react';
import type { Lang } from '@/src/shared/lang';

interface Request { item: string; lang: Lang }
interface Answer<T> extends Request { data: T }

/**
 * The answer to show for a request, or null while there is none. Another item's answer never shows. After a language
 * switch the old language's answer stays until the new one lands, or if that fails (no flash). An answer of nothing
 * (null or an empty list) does not stay: it says nothing about the new language, and would hide that its request failed.
 */
export function answerFor<T>(answer: Answer<T> | null, item: string | null, lang: Lang): Answer<T> | null {
  if (answer === null || answer.item !== item) return null;
  const nothing = answer.data === null || (Array.isArray(answer.data) && answer.data.length === 0);
  return answer.lang === lang || !nothing ? answer : null;
}

/**
 * Data from the API for one item (a root, a letter, a query, …) in one language.
 * - `item`: null asks for nothing.
 * - `lang`: leave it out for data that is the same in every language.
 * - `known`: the answer for this item and language when it is already at hand; then nothing is fetched.
 */
export function useLoaded<T>({ item, lang = 'en', load, known }: {
  item: string | null;
  lang?: Lang;
  load: (item: string) => Promise<T>;
  known?: T;
}): {
  /** Undefined until there is an answer. */
  data: T | undefined;
  /** The language `data` is in. */
  lang: Lang;
  /** This request failed; `data` may still hold the old language's answer. */
  failed: boolean;
} {
  const [stored, setStored] = useState<Answer<T> | null>(null);
  const [asked, setAsked] = useState({ item, lang, failed: false });
  const isThis = (r: { item: string | null; lang: Lang } | null) => r !== null && r.item === item && r.lang === lang;
  // Another request starts without the failure of the last one.
  if (!isThis(asked)) setAsked({ item, lang, failed: false });

  let answer = stored;
  if (item !== null && known !== undefined && !(isThis(stored) && stored?.data === known)) {
    answer = { item, lang, data: known };
    setStored(answer);
  }

  const answered = isThis(answer);
  const ask = useEffectEvent(load);
  useEffect(() => {
    if (item === null || answered) return;
    let live = true;
    ask(item).then(
      (data) => live && setStored({ item, lang, data }),
      () => live && setAsked({ item, lang, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [item, lang, answered]);

  const shown = answerFor(answer, item, lang);
  return { data: shown?.data, lang: shown?.lang ?? lang, failed: !answered && isThis(asked) && asked.failed };
}
