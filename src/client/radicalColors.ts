/**
 * One fixed colour per root-letter position, used everywhere a root letter is coloured
 * (menorah arm patterns, form tables, breakdowns, notes). Affixes and pattern letters stay neutral
 * (no colour); affixes are set apart from pattern letters by darker text on a tint chip.
 *
 * The hues are the Okabe–Ito palette (blue #0072B2, vermillion #D55E00, bluish green #009E73,
 * reddish purple #CC79A7), chosen to stay distinguishable under the common colour-vision
 * deficiencies. Each is darkened in HSL lightness only (hue and saturation kept) until its text
 * passes WCAG AA 4.5:1 on every background a root letter sits on: white, the zone tints sky-100
 * and amber-100, stone-100 (the open form) and white/60 over either tint. The blue already passed.
 * Colour is never the only cue: every coloured letter also carries its position in a label or title.
 */
export type Radical = 1 | 2 | 3 | 4;

/** The final colour of each position (hex), for reference and tests. */
export const RADICAL_HEX: Readonly<Record<Radical, string>> = {
  1: '#0072b2',
  2: '#b34f00',
  3: '#007c5b',
  4: '#b34481',
};

// Tailwind needs whole class names in the source, so each class is written out with its hex.

/** Text colour of root letter k. */
export const RADICAL_TEXT: Readonly<Record<Radical, string>> = {
  1: 'text-[#0072b2]',
  2: 'text-[#b34f00]',
  3: 'text-[#007c5b]',
  4: 'text-[#b34481]',
};

/** Border colour of root letter k (boxes around a part). */
export const RADICAL_BORDER: Readonly<Record<Radical, string>> = {
  1: 'border-[#0072b2]',
  2: 'border-[#b34f00]',
  3: 'border-[#007c5b]',
  4: 'border-[#b34481]',
};

/** Underline colour of root letter k (a vowel letter standing in for it). */
export const RADICAL_DECORATION: Readonly<Record<Radical, string>> = {
  1: 'decoration-[#0072b2]',
  2: 'decoration-[#b34f00]',
  3: 'decoration-[#007c5b]',
  4: 'decoration-[#b34481]',
};

/** Neutral colour of pattern letters. */
export const NEUTRAL_TEXT = 'text-stone-500';

/**
 * Prefixes and endings: darker neutral text on a stone-300 tint chip, so they stand apart from the
 * pattern letters without a colour and without anything drawn under the letters (an underline
 * would collide with the niqqud below the ending letters). stone-700 on stone-300 is 6.9:1; the
 * chip is 1.49:1 against white and 1.37:1 against the stone-100 open/hover row.
 */
export const AFFIX_TEXT = 'rounded-sm bg-stone-300 px-0.5 text-stone-700';
export const AFFIX_BG_SHADE = 300;

export const isRadical = (k: number | null | undefined): k is Radical => k === 1 || k === 2 || k === 3 || k === 4;
