import type { Binyan } from '@/src/shared/types';
import type { Shape } from './shapes';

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

/** The binyan whose action nouns have this shape, if one has. */
export const actionNounBinyan = (shape: Shape): Binyan | undefined => ACTION_NOUN_PATTERN[shape.nouns.find((key) => key in ACTION_NOUN_PATTERN) ?? ''];

/** The parts of speech Pealim names, in the order the root page lists them. */
export const PARTS_OF_SPEECH = [
  'noun', 'adjective', 'adverb', 'preposition', 'pronoun', 'conjunction', 'cardinal numeral', 'ordinal numeral', 'interjection',
] as const;
export type Pos = (typeof PARTS_OF_SPEECH)[number];
