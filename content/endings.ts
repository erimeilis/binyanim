import type { FormSlot } from '../src/shared/types';

/**
 * The tense/person ending of a form: what comes before and after the binyan template.
 * Consonants only (no niqqud); '' means "nothing"; alternatives are tried in order.
 * Binyan letters (present מ, Nif'al נ, Hif'il ה, Hitpa'el הת, the ה of an infinitive)
 * are not endings: they belong to the templates in content/binyanim.ts.
 */
export interface Affix {
  prefix: string[];
  suffix: string[];
}

/** The 28 form slots in display order. */
export const SLOTS: FormSlot[] = [
  'present.ms', 'present.fs', 'present.mp', 'present.fp',
  'past.1s', 'past.1p', 'past.2ms', 'past.2fs', 'past.2mp', 'past.2fp', 'past.3ms', 'past.3fs', 'past.3p',
  'future.1s', 'future.1p', 'future.2ms', 'future.2fs', 'future.2mp', 'future.2fp',
  'future.3ms', 'future.3fs', 'future.3mp', 'future.3fp',
  'imperative.2ms', 'imperative.2fs', 'imperative.2mp', 'imperative.2fp',
  'infinitive',
];

const a = (prefix: string | string[], suffix: string | string[]): Affix => ({
  prefix: Array.isArray(prefix) ? prefix : [prefix],
  suffix: Array.isArray(suffix) ? suffix : [suffix],
});

export const ENDINGS: Record<FormSlot, Affix> = {
  'present.ms': a('', ''),
  'present.fs': a('', ['ת', 'ה']),
  'present.mp': a('', 'ים'),
  'present.fp': a('', 'ות'),

  'past.1s': a('', 'תי'),
  'past.1p': a('', 'נו'),
  'past.2ms': a('', 'ת'),
  'past.2fs': a('', 'ת'),
  'past.2mp': a('', 'תם'),
  'past.2fp': a('', 'תן'),
  'past.3ms': a('', ''),
  'past.3fs': a('', 'ה'),
  'past.3p': a('', 'ו'),

  'future.1s': a('א', ''),
  'future.1p': a('נ', ''),
  'future.2ms': a('ת', ''),
  'future.2fs': a('ת', 'י'),
  'future.2mp': a('ת', 'ו'),
  'future.2fp': a('ת', 'נה'),
  'future.3ms': a('י', ''),
  'future.3fs': a('ת', ''),
  'future.3mp': a('י', 'ו'),
  'future.3fp': a('ת', 'נה'),

  'imperative.2ms': a('', ''),
  'imperative.2fs': a('', 'י'),
  'imperative.2mp': a('', 'ו'),
  'imperative.2fp': a('', 'נה'),

  infinitive: a('ל', ''),
};

/** The English person labels, by the part of a slot after the dot. */
export const PERSON = {
  ms: 'm. sg.',
  fs: 'f. sg.',
  mp: 'm. pl.',
  fp: 'f. pl.',
  '1s': 'I',
  '1p': 'we',
  '2ms': 'you (m.)',
  '2fs': 'you (f.)',
  '2mp': 'you (m. pl.)',
  '2fp': 'you (f. pl.)',
  '3ms': 'he',
  '3fs': 'she',
  '3p': 'they',
  '3mp': 'they (m.)',
  '3fp': 'they (f.)',
} as const;

/** 'past.1s' → 'past · I', 'future.3fp' → 'future · they (f.)', 'infinitive' → 'infinitive'. */
export const SLOT_LABEL = Object.fromEntries(
  SLOTS.map((slot) => {
    const [tense, person] = slot.split('.');
    return [slot, person ? `${tense} · ${PERSON[person as keyof typeof PERSON]}` : tense];
  }),
) as Record<FormSlot, string>;
