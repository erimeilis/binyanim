import { createContext, useContext, type ReactNode } from 'react';
import { TEXT, type Text } from '@/content/text';
import type { Lang } from '@/src/shared/lang';
import type { Fallback } from '@/src/shared/types';

const LangContext = createContext<Lang>('en');

/** The language of everything inside; without a provider it is English. */
export const LangProvider = ({ lang, children }: { lang: Lang; children: ReactNode }) => (
  <LangContext value={lang}>{children}</LangContext>
);

export const useLang = (): Lang => useContext(LangContext);
export const useText = (): Text => TEXT[useLang()];

const DataLangContext = createContext<Lang | null>(null);

/**
 * The language of the meanings and notes inside, where it can differ from the page's: after a switch the old data stays
 * until the new lands, or for good when that request fails.
 */
export const DataLangProvider = ({ lang, children }: { lang: Lang; children: ReactNode }) => (
  <DataLangContext value={lang}>{children}</DataLangContext>
);

/** For text that comes with the data: `of` is the language it is written in, `attr` its `lang` attribute (none when it is the page's). */
export function useDataLang(): { of: (item?: Fallback) => Lang; attr: (item?: Fallback) => Lang | undefined } {
  const page = useLang();
  const data = useContext(DataLangContext) ?? page;
  const of = (item?: Fallback): Lang => (item?.english ? 'en' : data);
  return { of, attr: (item) => (of(item) === page ? undefined : of(item)) };
}
