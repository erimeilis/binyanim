import type { ReactNode } from 'react';
import { useLang } from '../lang';
import { hrefFor, type Route } from '../router';

export default function Link({ to, navigate, className, lang, current, children }: {
  to: Route;
  navigate?: (r: Route) => void;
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
      onClick={(e) => {
        if (!navigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
