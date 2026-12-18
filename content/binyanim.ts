import type { Binyan, FormSlot, Tense } from '../src/shared/types';
import { SLOTS } from './endings';

/**
 * Teaching content for the seven binyanim, and the templates the breakdown engine matches.
 *
 * Template grammar (the consonants between the ending's prefix and suffix, no niqqud):
 * - `1`–`4` are the root's radicals;
 * - any Hebrew letter is a pattern letter of the binyan (present מ, Nif'al נ, Hif'il ה and י,
 *   Hitpa'el הת, …);
 * - a letter followed by `?` is optional: Pealim's vowelled spelling carries that vowel letter
 *   in some words of the slot and not in others.
 * Alternatives in a list are tried in order. `templates4` holds four-radical templates.
 * `templatesIfDropped[k]` holds extra alternatives for a few slots, tried only in a reading where a root note has
 * dropped radical k (never in the plain reading).
 * `templatesIfNoted[k]` holds extra alternatives for a few slots, tried only for a root with a note that licenses
 * radical k dropped (by `noteLicence`: a "disappears / turns into a vowel" note on radical k). For such a root they
 * are tried in every reading, the plain one included, after the slot's own templates and its templatesIfDropped
 * alternatives; for any other root, never. They are for spellings that would mislead on other roots: Hif'il without
 * its hiriq-yod would read the י of hollow הֵבִין as radical 2. A note that only assimilates radical k does not open
 * them: ב־י־ן has one on radical 3 ("can assimilate with the suffix").
 * `templatesIfGeminate` holds extra alternatives read the way the geminate model reads every template: radical 2
 * merged into radical 3 (written once). They are tried only for a root with a geminate note ("The middle and final
 * radicals of this word are identical.") whose radicals 2 and 3 are the same letter, and only after every reading the
 * other tables give. A binyan with no `templatesIfGeminate` (Pi'el, Pu'al, Hitpa'el) gets no geminate reading at all,
 * not even of its own templates: their geminate roots write both radicals (גִּשֵּׁשׁ) or follow the polel model.
 * `templatesIfPolel` holds the polel/polal/hitpolel templates (a pattern וֹ after radical 1), tried only for a root with
 * a polel note, after every reading the other tables give. With the geminate polel note all three radicals are written
 * (סוֹבֵב); with the weak-middle polel note radical 2 is missing and radical 3 is written twice (קוֹמֵם).
 */
export type Templates = Readonly<Partial<Record<FormSlot, readonly string[]>>>;

/** Extra templates keyed by the radical a root note must have dropped before they are tried. */
export type DroppedTemplates = Readonly<Partial<Record<1 | 2 | 3, Templates>>>;

/** Extra templates keyed by the radical a root note must license dropped before they are tried. */
export type NotedTemplates = Readonly<Partial<Record<1 | 2 | 3, Templates>>>;

export interface BinyanInfo {
  readonly id: Binyan;
  readonly name: string;
  readonly hebrew: string;
  readonly voice: 'active' | 'passive';
  readonly activeOf: Binyan | null;
  readonly sense: string;
  readonly example: string;
  /** 'CiCeC'-style pattern per tense; where two vowel classes are common for strong roots, both, e.g. 'yiCCoC / yiCCaC'. */
  readonly display: Readonly<Partial<Record<Tense, string>>>;
  readonly templates: Templates;
  readonly templates4?: Templates;
  /** Three-radical templates tried only when a root note has dropped radical k (key k). */
  readonly templatesIfDropped?: DroppedTemplates;
  /** Three-radical templates tried, in every reading, only for a root whose note licenses radical k dropped (key k). */
  readonly templatesIfNoted?: NotedTemplates;
  /** Geminate-model templates: tried only for a root with a geminate note, radical 2 merged into radical 3. */
  readonly templatesIfGeminate?: Templates;
  /** Polel-model templates (pattern וֹ after radical 1): tried only for a root with a polel note. */
  readonly templatesIfPolel?: Templates;
}

type TemplateSpec = Partial<Record<Tense | FormSlot, string[]>>;

/**
 * Expand per-tense templates to every slot of that tense; a per-slot entry overrides its tense, and an empty
 * per-slot list leaves that slot out. Each slot gets its own frozen copy, so no slot can change another through a
 * shared array.
 */
function bySlot(spec: TemplateSpec): Templates {
  const out: Partial<Record<FormSlot, readonly string[]>> = {};
  for (const slot of SLOTS) {
    const tense = slot.split('.')[0] as Tense;
    const t = spec[slot] ?? spec[tense];
    if (t && t.length > 0) out[slot] = Object.freeze([...t]);
  }
  return Object.freeze(out);
}

/**
 * Final-ה roots (licensed: "The final radical of this word disappears…"): with radical 3 gone, past 'she' keeps the
 * old feminine ת (-at) before the ending ה (בָּכְתָה, הִשְׁתַּנְּתָה), and the infinitive ends in the pattern letters וֹת
 * (לִבְכּוֹת, לְהִשְׁתַּנּוֹת). Both are pattern letters, not endings: the endings table is the same for every verb.
 * The `3` in each template is the radical the licence drops. Binyanim with no infinitive pass no infinitive stem.
 */
function finalHe(stem: string, infinitiveStem?: string): DroppedTemplates {
  const spec: TemplateSpec = { 'past.3fs': [`${stem}ת`] };
  if (infinitiveStem !== undefined) spec.infinitive = [`${infinitiveStem}ות`];
  return Object.freeze({ 3: bySlot(spec) });
}

const freezeInfo = (b: BinyanInfo): BinyanInfo => {
  Object.freeze(b.display);
  return Object.freeze(b);
};

const LIST: BinyanInfo[] = [
  {
    id: 'nifal',
    name: "Nif'al",
    hebrew: 'נִפְעַל',
    voice: 'passive',
    activeOf: 'paal',
    sense: "Passive or reflexive of Pa'al: to be done, or to do it to oneself.",
    example: 'לְהִכָּתֵב — to be written (passive of לִכְתֹּב)',
    display: { past: 'niCCaC', present: 'niCCaC', future: 'yiCaCeC', imperative: 'hiCaCeC', infinitive: 'lehiCaCeC' },
    templates: bySlot({
      present: ['נ123'],
      past: ['נ123'],
      future: ['123'],
      imperative: ['ה123'],
      // Pealim spells the infinitive both לְהִכָּנֵס and לְהִיכָּנֵס (its headword).
      infinitive: ['הי?123'],
    }),
    templatesIfDropped: finalHe('נ123', 'הי?123'), // נִבְנְתָה, לְהִבָּנוֹת
    // Hollow roots (licensed: "The middle radical of this word disappears…"): the past 1st/2nd persons put a holam-vav
    // between the root and the consonant ending (נְבוּכוֹתִי, נְבוּכוֹנוּ), and the future/imperative 'you/they (f. pl.)'
    // put a י before -נָה (תִּבּוֹכֶינָה, הִבּוֹכֶינָה). Both are pattern letters. Radical 2 reads as in the other hollow
    // forms: a ו radical 2 plainly (as in נָבוֹךְ), any other as a vowel letter.
    templatesIfNoted: Object.freeze({
      2: bySlot({
        past: ['נ123ו'],
        'past.3ms': [],
        'past.3fs': [],
        'past.3p': [],
        'future.2fp': ['123י'],
        'future.3fp': ['123י'],
        'imperative.2fp': ['ה123י'],
      }),
    }),
    // Geminate roots (licensed: "The middle and final radicals of this word are identical."): radical 2 merged into
    // radical 3, so most forms are the own templates with one letter fewer (נָסַב, יִסַּב, הִסַּב, לְהִסֹּב). Beyond them:
    // the past 1st/2nd persons put וֹ before the consonant ending (נְסַבּוֹתִי), 'you/they (f. pl.)' put י before -נָה
    // (תִּסַּבֶּינָה, הִסַּבֶּינָה), and some verbs write the stem vowel with ו (נִמּוֹק, נִמּוֹקָה, לְהִגּוֹל).
    templatesIfGeminate: bySlot({
      'past.1s': ['נ123ו'],
      'past.1p': ['נ123ו'],
      'past.2ms': ['נ123ו'],
      'past.2fs': ['נ123ו'],
      'past.2mp': ['נ123ו'],
      'past.2fp': ['נ123ו'],
      'past.3ms': ['נ12ו3'],
      'past.3fs': ['נ12ו3'],
      'past.3p': ['נ12ו3'],
      present: ['נ12ו3'],
      'future.2fp': ['123י'],
      'future.3fp': ['123י'],
      'imperative.2fp': ['ה123י'],
      infinitive: ['ה12ו3'],
    }),
  },
  {
    id: 'pual',
    name: "Pu'al",
    hebrew: 'פֻּעַל',
    voice: 'passive',
    activeOf: 'piel',
    sense: "Passive of Pi'el.",
    example: 'דֻּבַּר — was spoken (passive of דִּבֵּר)',
    display: { past: 'CuCaC', present: 'meCuCaC', future: 'yeCuCaC' },
    templates: bySlot({ present: ['מ123'], past: ['123'], future: ['123'] }),
    templates4: bySlot({ present: ['מ1234'], past: ['1234'], future: ['1234'] }),
    templatesIfDropped: finalHe('123'), // שֻׁנְּתָה
    // Polal (licensed by a polel note): a pattern וֹ after radical 1 (סוֹבַב, מְסוֹבָב, אֲקוֹמַם).
    templatesIfPolel: bySlot({ present: ['מ1ו23'], past: ['1ו23'], future: ['1ו23'] }),
  },
  {
    id: 'hufal',
    name: "Huf'al",
    hebrew: 'הֻפְעַל',
    voice: 'passive',
    activeOf: 'hifil',
    sense: "Passive of Hif'il.",
    example: 'הֻדְבַּר — was vanquished (passive of הִדְבִּיר)',
    display: { past: 'huCCaC', present: 'muCCaC', future: 'yuCCaC' },
    templates: bySlot({ present: ['מ123'], past: ['ה123'], future: ['123'] }),
    // Hollow roots (licensed: "The middle radical of this word disappears…"): with radical 2 gone, the u-vowel is a
    // shureq before radical 1 (הוּקַם, מוּקָם, אוּקַם). The ו is a pattern letter, not a radical.
    templatesIfDropped: Object.freeze({
      ...finalHe('ה123'), // הֻפְנְתָה
      2: bySlot({ present: ['מו123'], past: ['הו123'], future: ['ו123'] }),
    }),
    // Geminate roots (licensed: "The middle and final radicals of this word are identical."): radical 2 merged into
    // radical 3, and the u-vowel is a shureq before radical 1, as in the hollow roots (הוּסַב, מוּסָב, אוּסַב).
    templatesIfGeminate: bySlot({ present: ['מו123'], past: ['הו123'], future: ['ו123'] }),
  },
  {
    id: 'hitpael',
    name: "Hitpa'el",
    hebrew: 'הִתְפַּעֵל',
    voice: 'active',
    activeOf: null,
    sense: 'Reflexive or reciprocal: doing it to oneself or to each other.',
    example: 'לְהִתְלַבֵּשׁ — to get dressed (to dress oneself)',
    display: { past: 'hitCaCeC', present: 'mitCaCeC', future: 'yitCaCeC', imperative: 'hitCaCeC', infinitive: 'lehitCaCeC' },
    // The future's ת follows the person prefix: יִתְ־ = prefix י + pattern ת.
    templates: bySlot({ present: ['מת123'], past: ['הת123'], future: ['ת123'], imperative: ['הת123'], infinitive: ['הת123'] }),
    templates4: bySlot({
      present: ['מת1234'],
      past: ['הת1234'],
      future: ['ת1234'],
      imperative: ['הת1234'],
      infinitive: ['הת1234'],
    }),
    templatesIfDropped: finalHe('הת123', 'הת123'), // הִשְׁתַּנְּתָה, לְהִשְׁתַּנּוֹת
    // Hitpolel (licensed by a polel note): a pattern וֹ after radical 1 (הִסְתּוֹבֵב, הִתְקוֹמֵם).
    templatesIfPolel: bySlot({
      present: ['מת1ו23'],
      past: ['הת1ו23'],
      future: ['ת1ו23'],
      imperative: ['הת1ו23'],
      infinitive: ['הת1ו23'],
    }),
  },
  {
    id: 'hifil',
    name: "Hif'il",
    hebrew: 'הִפְעִיל',
    voice: 'active',
    activeOf: null,
    sense: 'Causative: making something happen or making someone do it.',
    example: 'לְהַכְתִּיב — to dictate (to make someone write)',
    display: { past: 'hiCCiC', present: 'maCCiC', future: 'yaCCiC', imperative: 'haCCeC', infinitive: 'lehaCCiC' },
    // The hiriq-yod stays where the stem vowel is i; it gives way to a/e before a
    // consonant ending (הִדְבַּרְתִּי, תַּדְבֵּרְנָה) and in the short imperative (הַדְבֵּר).
    templates: bySlot({
      present: ['מ12י3'],
      past: ['ה123'],
      'past.3ms': ['ה12י3'],
      'past.3fs': ['ה12י3'],
      'past.3p': ['ה12י3'],
      future: ['12י3'],
      'future.2fp': ['123'],
      'future.3fp': ['123'],
      imperative: ['ה12י3'],
      'imperative.2ms': ['ה123'],
      'imperative.2fp': ['ה123'],
      infinitive: ['ה12י3'],
    }),
    templatesIfDropped: finalHe('ה123', 'ה123'), // הִפְנְתָה, לְהַפְנוֹת
    // Final-ה roots (licensed: "The final radical of this word disappears…") have no hiriq-yod: הִפְנָה, יַפְנֶה, מַפְנֶה,
    // הַפְנוּ. These are the slots whose own template carries it, without it. Read as Pa'al reads the same roots: a
    // written ה is radical 3 with no change (אַבְנֶה), and before a vowel ending radical 3 is dropped (הִפְנוּ).
    // Only for a root whose note says radical 3 disappears: for every root they would read the י of hollow הֵבִין as
    // radical 2.
    templatesIfNoted: Object.freeze({
      3: bySlot({
        present: ['מ123'],
        'past.3ms': ['ה123'],
        'past.3p': ['ה123'],
        future: ['123'],
        'future.2fp': [],
        'future.3fp': [],
        'imperative.2fs': ['ה123'],
        'imperative.2mp': ['ה123'],
      }),
    }),
    // Geminate roots (licensed: "The middle and final radicals of this word are identical."): radical 2 merged into
    // radical 3 and no hiriq-yod (הֵסֵב, יָסֵב, מֵסֵב, הָסֵבִּי). These are the yod slots without the yod, plus a וֹ before
    // the consonant ending of the past 1st/2nd persons (הֲנִצּוֹתִי) and a י before -נָה (תְּנִצֶּינָה); the slots whose
    // own template has no yod need nothing more (הֵסַבְתִּי, תָּסֵבְנָה, הָסֵב).
    templatesIfGeminate: bySlot({
      present: ['מ123'],
      past: ['ה123ו'],
      'past.3ms': ['ה123'],
      'past.3fs': ['ה123'],
      'past.3p': ['ה123'],
      future: ['123'],
      'future.2fp': ['123י'],
      'future.3fp': ['123י'],
      'imperative.2fs': ['ה123'],
      'imperative.2mp': ['ה123'],
      infinitive: ['ה123'],
    }),
  },
  {
    id: 'piel',
    name: "Pi'el",
    hebrew: 'פִּעֵל',
    voice: 'active',
    activeOf: null,
    sense: 'Active, often intensive or causing a state.',
    example: 'לְדַבֵּר — to speak',
    display: { past: 'CiCeC', present: 'meCaCeC', future: 'yeCaCeC', imperative: 'CaCeC', infinitive: 'leCaCeC' },
    templates: bySlot({ present: ['מ123'], past: ['123'], future: ['123'], imperative: ['123'], infinitive: ['123'] }),
    templates4: bySlot({ present: ['מ1234'], past: ['1234'], future: ['1234'], imperative: ['1234'], infinitive: ['1234'] }),
    templatesIfDropped: finalHe('123', '123'), // שִׁנְּתָה, לְשַׁנּוֹת
    // Polel (licensed by a polel note): a pattern וֹ after radical 1 (סוֹבֵב, מְסוֹבֵב, קוֹמֵם).
    templatesIfPolel: bySlot({ present: ['מ1ו23'], past: ['1ו23'], future: ['1ו23'], imperative: ['1ו23'], infinitive: ['1ו23'] }),
  },
  {
    id: 'paal',
    name: "Pa'al",
    hebrew: 'פָּעַל',
    voice: 'active',
    activeOf: null,
    sense: 'Simple active: the basic action.',
    example: 'לִכְתֹּב — to write',
    // Two vowel classes are common for strong roots: o-class (כּוֹתֵב, יִכְתֹּב, כְּתֹב) and
    // a-class/stative (יָשֵׁן, יִלְמַד, לְמַד; III-guttural יִשְׁמַע). The infinitive keeps o in both
    // (לִלְמֹד, לִשְׁמֹעַ), and the past is CaCaC in both.
    display: {
      past: 'CaCaC',
      present: 'CoCeC / CaCeC',
      future: 'yiCCoC / yiCCaC',
      imperative: 'CCoC / CCaC',
      infinitive: 'liCCoC',
    },
    templates: bySlot({
      // CoCeC (כּוֹתֵב) always writes the holam with ו; stative CaCeC (יָשֵׁן) and hollow
      // roots (קָם) have no ו, a different vowel pattern, hence a second template.
      present: ['1ו23', '123'],
      past: ['123'],
      future: ['123'],
      imperative: ['123'],
      // Pealim spells the infinitive both לִכְתֹּב and לִכְתּוֹב (its headword).
      infinitive: ['12ו?3'],
    }),
    templatesIfDropped: finalHe('123', '123'), // בָּכְתָה, לִבְכּוֹת
    // Geminate roots (licensed: "The middle and final radicals of this word are identical."): radical 2 merged into
    // radical 3, so most forms are the own templates with one letter fewer (יָסֹב, סֹב, לָסֹב, תַּם). Beyond them: the
    // past 1st/2nd persons put וֹ before the consonant ending (סַבּוֹתִי), and 'you/they (f. pl.)' put י before -נָה
    // (תְּסֻבֶּינָה, סֻבֶּינָה).
    templatesIfGeminate: bySlot({
      'past.1s': ['123ו'],
      'past.1p': ['123ו'],
      'past.2ms': ['123ו'],
      'past.2fs': ['123ו'],
      'past.2mp': ['123ו'],
      'past.2fp': ['123ו'],
      'future.2fp': ['123י'],
      'future.3fp': ['123י'],
      'imperative.2fp': ['123י'],
    }),
  },
];

/** In menorah order, frozen: entries, their display and template tables, every template list. */
export const BINYANIM: readonly BinyanInfo[] = Object.freeze(LIST.map(freezeInfo));

/** Pealim's binyan labels (upper-cased, straight apostrophe) → Binyan. */
export const PEALIM_LABEL: Record<string, Binyan> = {
  "PA'AL": 'paal',
  "NIF'AL": 'nifal',
  "PI'EL": 'piel',
  "PU'AL": 'pual',
  "HIF'IL": 'hifil',
  "HUF'AL": 'hufal',
  "HITPA'EL": 'hitpael',
};
