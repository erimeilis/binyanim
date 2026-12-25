import { found } from '@/src/shared/found';

/**
 * The noun and adjective shapes (mishkalim) of the wheel: 14 inner ones from the investigation
 * (docs/Mishkalim-Investigation.pdf) and 44 outer ones, every other shape with 10 or more nouns, or 10 or more
 * adjectives, on the site (data version 8). A shape has a meaning family only where sources give it one; the families are
 * tendencies, not rules.
 *
 * `source` says where a template's spelling comes from: INV the investigation; A1 and A2 the Academy of the Hebrew
 * Language's pages on action nouns ("שמות הפעולה – מגוון המשקלים וחריגים", "שמות הפעולה"); HW Hebrew Wikipedia,
 * "משקל (בלשנות)"; GK Gesenius' Hebrew Grammar §85; DB Pealim's name for the pattern together with the pointed words of
 * that pattern in the site's data.
 */
export type Family = 'people' | 'instruments' | 'places' | 'actions' | 'qualities' | 'conditions';

/** The six families in wheel order, clockwise from the top, with their Hebrew names. */
export const FAMILIES: readonly { id: Family; hebrew: string }[] = [
  { id: 'people', hebrew: 'אנשים' },
  { id: 'instruments', hebrew: 'כלים' },
  { id: 'places', hebrew: 'מקומות' },
  { id: 'actions', hebrew: 'פעולות' },
  { id: 'qualities', hebrew: 'תכונות' },
  { id: 'conditions', hebrew: 'מצבים' },
];

export const familyById = (id: Family): { id: Family; hebrew: string } => found(FAMILIES.find((f) => f.id === id), id);

export type Ring = 'inner' | 'outer';

export interface Shape {
  /** The address of the shape's page: Pealim's noun key, or the same spelling made from its adjective name. */
  id: string;
  /** The shape on the root ק־ט־ל, pointed. A shape whose words show two root letters has two. */
  template: string;
  ring: Ring;
  family: Family | null;
  /** Pealim pattern keys of the nouns in it. */
  nouns: readonly string[];
  /** Pealim pattern names of the adjectives in it (an adjective has no key). */
  adjectives: readonly string[];
  source: string;
}

const shape = (
  ring: Ring, family: Family | null, id: string, template: string, source: string,
  nouns: readonly string[] = [id], adjectives: readonly string[] = [],
): Shape => ({ id, template, ring, family, nouns, adjectives, source });

export const SHAPES: readonly Shape[] = [
  // Inner ring: the investigation's 14.
  shape('inner', 'people', 'qattal', 'קַטָּל', 'INV'),
  shape('inner', 'people', 'qatlan', 'קַטְלָן', 'INV', ['qatlan'], ['katlan']),
  shape('inner', 'instruments', 'maqtel', 'מַקְטֵל', 'INV'),
  shape('inner', 'instruments', 'maqtela', 'מַקְטֵלָה', 'INV'),
  shape('inner', 'places', 'miqtal', 'מִקְטָל', 'INV'),
  shape('inner', 'places', 'miqtala', 'מִקְטָלָה', 'INV'),
  shape('inner', 'actions', 'qtila', 'קְטִילָה', 'INV'),
  shape('inner', 'actions', 'qittul', 'קִטּוּל', 'INV'),
  shape('inner', 'actions', 'haqtala', 'הַקְטָלָה', 'INV'),
  shape('inner', 'qualities', 'qatil', 'קָטִיל', 'INV', ['qatil'], ['katil']),
  shape('inner', 'qualities', 'qatul', 'קָטוּל', 'INV', ['qatul'], ['katul']),
  shape('inner', 'qualities', 'qatol', 'קָטֹל', 'INV', ['qatol'], ['katol']),
  shape('inner', 'conditions', 'qattelet', 'קַטֶּלֶת', 'INV'),
  shape('inner', 'conditions', 'qatlut', 'קַטְלוּת', 'INV'),

  // Outer ring, with a family.
  shape('outer', 'actions', 'hitqatlut', 'הִתְקַטְּלוּת', 'A2'),
  shape('outer', 'actions', 'hiqqatlut', 'הִקָּטְלוּת', 'A2'),
  shape('outer', 'actions', 'aqtala', 'אַקְטָלָה', 'A2'),
  shape('outer', 'actions', 'tqula', 'תְּקוּלָה', 'A1'),
  shape('outer', 'actions', 'heqtel', 'הֶקְטֵל', 'A2'),
  shape('outer', 'actions', 'qattala', 'קַטָּלָה', 'A2'),
  shape('outer', 'people', 'qotel', 'קוֹטֵל', 'DB', ['qotel'], ['kotel']),
  shape('outer', 'instruments', 'miqtelet', 'מִקְטֶלֶת', 'HW'),
  shape('outer', 'conditions', 'qittalon', 'קִטָּלוֹן', 'A1'),
  shape('outer', 'qualities', 'mequttal', 'מְקֻטָּל', 'DB', ['mequttal'], ['mekuttal']),
  shape('outer', 'qualities', 'muqtal', 'מֻקְטָל', 'DB', ['muqtal'], ['muktal']),
  shape('outer', 'qualities', 'qatel', 'קָטֵל', 'DB', ['qatel'], ['katel']),

  // Outer ring, without a family: no source gives these one meaning.
  shape('outer', null, 'qetel', 'קֶטֶל', 'INV'),
  shape('outer', null, 'qotel-s', 'קֹטֶל', 'DB'),
  shape('outer', null, 'qitla', 'קִטְלָה', 'A1'),
  shape('outer', null, 'qatal', 'קָטָל', 'DB', ['qatal'], ['katal']),
  shape('outer', null, 'qtala', 'קְטָלָה', 'A1'),
  shape('outer', null, 'taqtil', 'תַּקְטִיל', 'DB'),
  shape('outer', null, 'qtil', 'קְטִיל', 'DB'),
  shape('outer', null, 'qtal', 'קְטָל', 'A1'),
  shape('outer', null, 'qatla', 'קַטְלָה', 'A1'),
  shape('outer', null, 'maqtil', 'מַקְטִיל', 'DB', ['maqtil'], ['maktil']),
  shape('outer', null, 'qtula', 'קְטוּלָה', 'A1'),
  shape('outer', null, 'qitlon', 'קִטְלוֹן', 'A1'),
  shape('outer', null, 'niqtal', 'נִקְטָל', 'DB', ['niqtal'], ['niktal']),
  shape('outer', null, 'meqattel', 'מְקַטֵּל', 'DB'),
  shape('outer', null, 'qtulla', 'קְטֻלָּה', 'A1'),
  shape('outer', null, 'qal', 'קַל', 'DB', ['qal'], ['kal']),
  shape('outer', null, 'qtela', 'קְטֵלָה', 'A1'),
  shape('outer', null, 'miqtol', 'מִקְטוֹל', 'DB'),
  shape('outer', null, 'qutla', 'קֻטְלָה', 'A1'),
  shape('outer', null, 'tiqtolet', 'תִּקְטֹלֶת', 'A1'),
  shape('outer', null, 'taqtela', 'תַּקְטֵלָה', 'DB'),
  shape('outer', null, 'taqtit', 'תַּקְטִית', 'DB'),
  shape('outer', null, 'qtul', 'קְטוּל', 'A1'),
  shape('outer', null, 'qtol', 'קְטוֹל', 'A1'),
  shape('outer', null, 'meqila', 'מְקִילָה', 'DB'),
  shape('outer', null, 'qtaltal', 'קְטַלְטַל', 'DB', ['qtaltal'], ['ktaltal']),
  shape('outer', null, 'taqtula', 'תַּקְטוּלָה', 'DB'),
  shape('outer', null, 'maqtal', 'מַקְטָל', 'HW'),
  shape('outer', null, 'qtili', 'קְטִילִי', 'DB', [], ['ktili']),
  shape('outer', null, 'taqtul', 'תַּקְטוּל', 'GK'),
  shape('outer', null, 'qtut', 'קְטוּת', 'DB'),
  shape('outer', null, 'mequla', 'מְקוּלָה', 'DB'),
];

const BY_ID = new Map(SHAPES.map((s) => [s.id, s]));
const BY_NOUN = new Map(SHAPES.flatMap((s) => s.nouns.map((key) => [key, s] as const)));
const BY_ADJECTIVE = new Map(SHAPES.flatMap((s) => s.adjectives.map((name) => [name, s] as const)));

export const shapeById = (id: string): Shape | undefined => BY_ID.get(id);

/** The shape a word is built in: a noun by Pealim's pattern key, an adjective by Pealim's pattern name. */
export function shapeOfWord(w: { pos: string | null; pattern: string | null; patternKey: string | null }): Shape | undefined {
  if (w.pos === 'noun') return w.patternKey ? BY_NOUN.get(w.patternKey) : undefined;
  if (w.pos === 'adjective') return w.pattern ? BY_ADJECTIVE.get(w.pattern) : undefined;
  return undefined;
}
