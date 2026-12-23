import type { ReactNode } from 'react';
import type { Lang } from '../../shared/lang';

/** Flags as drawings, not emoji: Windows shows a flag emoji as two letters. */
const FLAGS: Readonly<Record<Lang, ReactNode>> = {
  en: (
    <>
      <path fill="#012169" d="M0 0h24v16H0z" />
      <path stroke="#fff" strokeWidth="3.2" d="m0 0 24 16M24 0 0 16" />
      <path stroke="#c8102e" strokeWidth="1.2" d="m0 0 24 16M24 0 0 16" />
      <path stroke="#fff" strokeWidth="5.2" d="M12 0v16M0 8h24" />
      <path stroke="#c8102e" strokeWidth="3.2" d="M12 0v16M0 8h24" />
    </>
  ),
  uk: (
    <>
      <path fill="#0057b7" d="M0 0h24v8H0z" />
      <path fill="#ffd700" d="M0 8h24v8H0z" />
    </>
  ),
  ro: (
    <>
      <path fill="#002b7f" d="M0 0h8v16H0z" />
      <path fill="#fcd116" d="M8 0h8v16H8z" />
      <path fill="#ce1126" d="M16 0h8v16h-8z" />
    </>
  ),
};

/** The flag that stands for a language; decoration, so the text beside it names the language. */
export default function Flag({ lang }: { lang: Lang }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 16" className="h-4 w-6 shrink-0 rounded-xs ring-1 ring-black/15 dark:ring-white/25">
      {FLAGS[lang]}
    </svg>
  );
}
