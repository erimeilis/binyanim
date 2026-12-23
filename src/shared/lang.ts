/** The site's languages. `uk` is the code of Ukrainian (addresses, `<html lang>`); the switcher labels it UA. */
export type Lang = 'en' | 'uk' | 'ro';
export const LANGS: readonly Lang[] = ['en', 'uk', 'ro'];

export const LANG_LABEL: Readonly<Record<Lang, string>> = { en: 'EN', uk: 'UA', ro: 'RO' };
/** The flag shown for each language in the switcher's list; the header draws its own (Flag.tsx). */
export const LANG_FLAG: Readonly<Record<Lang, string>> = { en: '🇬🇧', uk: '🇺🇦', ro: '🇷🇴' };
/** Each language's name in itself. */
export const LANG_NAME: Readonly<Record<Lang, string>> = { en: 'English', uk: 'Українська', ro: 'Română' };

/** A language code from outside (a query parameter, storage); anything unknown is English. */
export const parseLang = (v: string | null | undefined): Lang => LANGS.find((l) => l === v) ?? 'en';

/** The language of a path and the path without its prefix, always with one leading slash (`//x` would name another host). English has no prefix, so `/en/…` is an ordinary (unknown) path. */
export function splitLang(pathname: string): { lang: Lang; path: string } {
  const m = /^\/(uk|ro)(?=\/|$)/.exec(pathname);
  const path = pathname.slice(m ? m[0].length : 0).replace(/^\/*/, '/');
  return { lang: m ? (m[1] as Lang) : 'en', path };
}

/** An unprefixed in-site href (path, query, fragment) in the given language: `/` → `/uk`, `/roots` → `/uk/roots`. */
export function withLang(lang: Lang, href: string): string {
  if (lang === 'en') return href;
  return href === '/' || /^\/[?#]/.test(href) ? `/${lang}${href.slice(1)}` : `/${lang}${href}`;
}
