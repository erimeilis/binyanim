import type { Lang } from '@/src/shared/lang';
import { store, stored } from './storage';

const KEY = 'lang';

/** The language the visitor last chose with the switcher; null when none is stored or storage is blocked. */
export const storedLang = (): string | null => stored(KEY);
export const storeLang = (lang: Lang): void => store(KEY, lang);
