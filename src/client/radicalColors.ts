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
 * Dark hues             WCAG contrast (stone-950 / stone-900 / stone-800 / sky panel / amber panel / stone-700)
 * Blue #5cb8ff            9.18 / 8.12 / 7.05 / 6.68 / 6.69 / 4.78
 * Orange #ffab70         10.64 / 9.42 / 8.17 / 7.75 / 7.76 / 5.54
 * Green #57d6ac          10.93 / 9.68 / 8.39 / 7.96 / 7.97 / 5.69
 * Purple #f6a1cc         10.24 / 9.07 / 7.87 / 7.46 / 7.47 / 5.33
 * The dark panels are #172c3b and #362714; stone-700 is the open arm.
 * Colour is never the only cue: every coloured letter also carries its position in a label or title.
 */
export type Radical = 1 | 2 | 3 | 4;

/** The light-theme colour of each position (hex), for reference and tests. */
export const RADICAL_HEX: Readonly<Record<Radical, string>> = {
  1: '#0072b2',
  2: '#b34f00',
  3: '#007c5b',
  4: '#b34481',
};

/** The dark-theme colour of each position (hex), for reference and tests. */
export const RADICAL_DARK_HEX: Readonly<Record<Radical, string>> = {
  1: '#5cb8ff',
  2: '#ffab70',
  3: '#57d6ac',
  4: '#f6a1cc',
};

// Tailwind needs whole class names in the source, so each class is written out with its hex.

/** Text colour of root letter k. */
export const RADICAL_TEXT: Readonly<Record<Radical, string>> = {
  1: 'text-[#0072b2] dark:text-[#5cb8ff]',
  2: 'text-[#b34f00] dark:text-[#ffab70]',
  3: 'text-[#007c5b] dark:text-[#57d6ac]',
  4: 'text-[#b34481] dark:text-[#f6a1cc]',
};

/** Border colour of root letter k (boxes around a part). */
export const RADICAL_BORDER: Readonly<Record<Radical, string>> = {
  1: 'border-[#0072b2] dark:border-[#5cb8ff]',
  2: 'border-[#b34f00] dark:border-[#ffab70]',
  3: 'border-[#007c5b] dark:border-[#57d6ac]',
  4: 'border-[#b34481] dark:border-[#f6a1cc]',
};

/** Underline colour of root letter k (a vowel letter standing in for it). */
export const RADICAL_DECORATION: Readonly<Record<Radical, string>> = {
  1: 'decoration-[#0072b2] dark:decoration-[#5cb8ff]',
  2: 'decoration-[#b34f00] dark:decoration-[#ffab70]',
  3: 'decoration-[#007c5b] dark:decoration-[#57d6ac]',
  4: 'decoration-[#b34481] dark:decoration-[#f6a1cc]',
};

/** Neutral colour of pattern letters. */
export const NEUTRAL_TEXT = 'text-stone-500 dark:text-stone-400';

/**
 * Prefixes and endings: darker neutral text on a stone-300 tint chip, so they stand apart from the
 * pattern letters without a colour and without anything drawn under the letters (an underline
 * would collide with the niqqud below the ending letters). stone-700 on stone-300 is 6.9:1; the
 * chip is 1.49:1 against white and 1.37:1 against the stone-100 open/hover row.
 * In dark mode stone-100 text on the stone-700 chip is 9.43:1.
 */
export const AFFIX_TEXT = 'rounded-sm bg-stone-300 px-0.5 text-stone-700 dark:bg-stone-700 dark:text-stone-100';
export const AFFIX_BG_SHADE = 300;

export const isRadical = (k: number | null | undefined): k is Radical => k === 1 || k === 2 || k === 3 || k === 4;
