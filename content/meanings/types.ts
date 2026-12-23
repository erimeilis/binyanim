/**
 * One meaning in every language. `en` is the English meaning the other two were written from: it is not shown (the
 * English site text comes from Pealim and content/active-translations, content/passive-translations), and the sync
 * reports an entry whose English has changed since.
 */
export interface Meaning {
  readonly en: string;
  readonly uk: string;
  readonly ro: string;
}
export type Meanings = Readonly<Record<string, Meaning>>;
