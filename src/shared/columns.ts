import type { Lang } from './lang';

/** The column that holds something in a language: `translation` for English, `translation_uk` for Ukrainian. */
export const columnIn = (column: string, lang: Lang): string => (lang === 'en' ? column : `${column}_${lang}`);
