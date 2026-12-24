import { describe, expect, it } from 'vitest';
import { FAMILIES, SHAPES, shapeById, shapeOfWord } from '../../content/shapes';

describe('shapes of the wheel', () => {
  it('has 58 shapes, 14 inner, with unique ids', () => {
    expect(SHAPES).toHaveLength(58);
    expect(SHAPES.filter((s) => s.ring === 'inner').map((s) => s.id).sort()).toEqual(
      ['haqtala', 'maqtel', 'maqtela', 'miqtal', 'miqtala', 'qatil', 'qatlan', 'qatlut', 'qatol', 'qattal', 'qattelet', 'qatul', 'qittul', 'qtila'].sort(),
    );
    expect(new Set(SHAPES.map((s) => s.id)).size).toBe(58);
  });
  it('matches no noun key and no adjective name twice', () => {
    const nouns = SHAPES.flatMap((s) => s.nouns);
    const adjectives = SHAPES.flatMap((s) => s.adjectives);
    expect(new Set(nouns).size).toBe(nouns.length);
    expect(new Set(adjectives).size).toBe(adjectives.length);
  });
  it('gives 26 shapes a family and leaves 32 without', () => {
    expect(SHAPES.filter((s) => s.family).length).toBe(26);
    expect(SHAPES.filter((s) => s.ring === 'outer' && !s.family).length).toBe(32);
    expect(SHAPES.filter((s) => s.ring === 'inner' && !s.family)).toEqual([]);
  });
  it('writes every template on the root letters, pointed, with a source', () => {
    for (const s of SHAPES) {
      expect(s.template, s.id).toMatch(/ק/);
      expect(s.template, s.id).toMatch(/[\u05B0-\u05BC]/);
      expect(s.source, s.id).not.toBe('');
    }
  });
  it('names six families, each in Hebrew, and uses no other', () => {
    expect(FAMILIES.map((f) => f.id)).toEqual(['people', 'instruments', 'places', 'actions', 'qualities', 'conditions']);
    for (const f of FAMILIES) expect(f.hebrew).toMatch(/[א-ת]/);
    const known = new Set<string>(FAMILIES.map((f) => f.id));
    for (const s of SHAPES) if (s.family) expect(known.has(s.family), s.id).toBe(true);
  });
  it('finds a shape by its id', () => {
    expect(shapeById('qittul')?.template).toBe('קִטּוּל');
    expect(shapeById('QITTUL')).toBeUndefined();
    expect(shapeById('nope')).toBeUndefined();
    // Not a property of Object.prototype either.
    expect(shapeById('constructor')).toBeUndefined();
  });
  it("finds a word's shape by part of speech", () => {
    expect(shapeOfWord({ pos: 'noun', patternKey: 'qotel-s', pattern: 'kotel' })?.id).toBe('qotel-s');
    expect(shapeOfWord({ pos: 'noun', patternKey: 'qotel', pattern: 'kotel' })?.id).toBe('qotel');
    expect(shapeOfWord({ pos: 'adjective', patternKey: null, pattern: 'kotel' })?.id).toBe('qotel');
    expect(shapeOfWord({ pos: 'adjective', patternKey: null, pattern: 'katil' })?.id).toBe('qatil');
    expect(shapeOfWord({ pos: 'noun', patternKey: 'miqtalayim', pattern: 'miktal' })).toBeUndefined();
    expect(shapeOfWord({ pos: 'adverb', patternKey: null, pattern: 'katil' })).toBeUndefined();
    expect(shapeOfWord({ pos: 'noun', patternKey: null, pattern: null })).toBeUndefined();
  });
});
