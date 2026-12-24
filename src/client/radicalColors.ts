/**
 * One fixed colour per root-letter position, used everywhere a root letter is coloured (menorah patterns, forms,
 * breakdowns, notes). Every other letter keeps the text colour; its part is named in a label or title.
 *
 * The hues are the Okabe–Ito palette (blue, vermillion, bluish green, reddish purple), chosen to stay distinguishable
 * under the common colour-vision deficiencies. The values are the --r1…--r4 tokens of styles.css, one set per theme;
 * test/client/root-page.test.tsx checks each against every surface a root letter sits on.
 */
export type Radical = 1 | 2 | 3 | 4;

/** Text colour of root letter k. */
export const RADICAL_TEXT: Readonly<Record<Radical, string>> = { 1: 'text-r1', 2: 'text-r2', 3: 'text-r3', 4: 'text-r4' };

export const isRadical = (k: number | null | undefined): k is Radical => k === 1 || k === 2 || k === 3 || k === 4;
