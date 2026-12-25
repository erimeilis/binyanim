import type { MouseEvent, ReactNode } from 'react';
import { useLang } from '@/src/client/lang';
import { hrefFor, type Navigate, type Route } from '@/src/client/router';

/** Opens a page without loading it anew on a plain click; a click with a key or another button is the browser's. */
export function followLink(e: MouseEvent, to: Route, navigate?: Navigate): void {
  if (!navigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  navigate(to);
}

export default function Link({ to, navigate, className, lang, current, children }: {
  to: Route;
  navigate?: Navigate;
  className?: string;
  lang?: string;
  /** Marks the link as the current item (aria-current). */
  current?: boolean;
  children: ReactNode;
}) {
  const siteLang = useLang();
  return (
    <a
      aria-current={current ? 'true' : undefined}
      href={hrefFor(to, siteLang)}
      className={className}
      lang={lang}
      onClick={(e) => followLink(e, to, navigate)}
    >
      {children}
    </a>
  );
}
