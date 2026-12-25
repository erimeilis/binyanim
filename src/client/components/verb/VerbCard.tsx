import { plain, rootRadicals } from '@/src/shared/hebrew';
import { hitRoute } from '@/src/shared/route';
import { listMeaning } from '@/src/shared/listMeaning';
import type { VerbHit } from '@/src/shared/types';
import { useDataLang, useText } from '@/src/client/lang';
import type { Navigate, Route } from '@/src/client/router';
import Link from '@/src/client/components/common/Link';
import RootLetters from '@/src/client/components/root/RootLetters';

/** One found verb, laid out like a word of a root (WordCard). The link in it covers the whole card, so all of it can be pressed. */
export default function VerbCard({ hit: h, navigate }: { hit: VerbHit; navigate?: Navigate }) {
  const text = useText();
  const written = useDataLang();
  // Like a search that opens its only root: a matched form is brought into view.
  const open = navigate && ((to: Route) => navigate(to, { reveal: to.name === 'root' && !!to.form }));
  return (
    <li className="word relative transition-colors hover:text-(--tone) has-focus-visible:text-(--tone)">
      <div className="word-name" dir="rtl" lang="he">
        <Link
          to={hitRoute(h)}
          navigate={open}
          className="block after:absolute after:inset-0 focus-visible:underline focus-visible:outline-none"
        >
          {h.lemma}
        </Link>
        <span className="hand block">{plain(h.lemma)}</span>
      </div>
      <div className="word-about">
        {h.translation && <p lang={written.attr(h)}>{listMeaning(h.translation, written.of(h))}</p>}
      </div>
      <p className="word-links">
        {text.binyan[h.binyan].name} · {text.search.root} <RootLetters radicals={rootRadicals(h.root)} className="text-[1.15em] leading-none" />
      </p>
    </li>
  );
}
