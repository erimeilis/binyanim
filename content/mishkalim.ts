import type { Binyan } from '../src/shared/types';

/**
 * The noun pattern (mishkal) each binyan forms its action nouns with, by Pealim's pattern key, as read from Pealim's
 * word pages: כְּתִיבָה ktila (qtila), הִיכָּנְסוּת hikkatlut (hiqqatlut), דִּיבּוּר kittul (qittul), הַקְדָּמָה haktala
 * (haqtala) and its Aramaic-style variant אַזְכָּרָה aktala (aqtala), הִתְקַדְּמוּת hitkattlut (hitqatlut). The passive
 * binyanim (Pu'al, Huf'al) have none. A word in one of these patterns is shaped like that binyan's action nouns,
 * though not every such word is one (סְבִיבָה is ktila too).
 */
export const ACTION_NOUN_PATTERN: Readonly<Record<string, Binyan>> = {
  qtila: 'paal',
  hiqqatlut: 'nifal',
  qittul: 'piel',
  haqtala: 'hifil',
  aqtala: 'hifil',
  hitqatlut: 'hitpael',
};

/** Section headings for the parts of speech Pealim names, in the order the root page lists them. */
export const PART_OF_SPEECH: readonly { pos: string; title: string }[] = [
  { pos: 'noun', title: 'Nouns' },
  { pos: 'adjective', title: 'Adjectives' },
  { pos: 'adverb', title: 'Adverbs' },
  { pos: 'preposition', title: 'Prepositions' },
  { pos: 'pronoun', title: 'Pronouns' },
  { pos: 'conjunction', title: 'Conjunctions' },
  { pos: 'cardinal numeral', title: 'Numerals' },
  { pos: 'ordinal numeral', title: 'Ordinal numerals' },
  { pos: 'interjection', title: 'Interjections' },
];
