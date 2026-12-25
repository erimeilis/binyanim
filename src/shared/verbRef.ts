import type { Voice } from './types';

/** What names a verb in content/meanings and content/same-meaning, and in the sync: `<slug>:<active|passive>`. */
export const verbRef = (slug: string, voice: Voice): string => `${slug}:${voice}`;
