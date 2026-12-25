import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { readSources } from './measure';
import { badNames, brokenRule, cycles, isData, LIMITS, misnamedFiles, over, repeatedLists } from './rules';

/** The whole code of the site and its scripts against the rules of rules.ts; a failure names the file and line. */
const sources = readSources(path.join(import.meta.dirname, '../..'));

describe('architecture', () => {
  it('reads the code', () => {
    expect(sources.map(({ file }) => file)).toEqual(expect.arrayContaining(['src/client/App.tsx', 'src/worker/index.ts', 'content/rules.ts', 'scripts/sync/sync.ts', 'cloudflare.config.ts']));
  });

  it('lets each folder import only what it may', () => {
    expect(sources.flatMap(({ imports }) => imports).map(brokenRule).filter((rule) => rule !== undefined)).toEqual([]);
  });

  it('has no files importing each other in a circle', () => {
    expect(cycles(sources)).toEqual([]);
  });

  it.each([
    ['ifs', 'if statements'],
    ['loops', 'loops inside one another'],
    ['ternaries', '? : inside one another'],
    ['depth', 'levels of nesting'],
    ['complexity', 'cyclomatic complexity'],
    ['length', 'lines'],
  ] as const)('keeps every function within the limit: %s', (what, meaning) => {
    expect(over(sources, what), `more than ${LIMITS[what]}: ${meaning}`).toEqual([]);
  });

  it(`keeps every file within ${LIMITS.lines} lines`, () => {
    expect(sources.filter(({ file, lines }) => !isData(file) && lines > LIMITS.lines).map(({ file, lines }) => `${file}: ${lines}`)).toEqual([]);
  });

  it('names things by their kind', () => {
    expect(badNames(sources)).toEqual([]);
  });

  it('names a file as its default export', () => {
    expect(misnamedFiles(sources)).toEqual([]);
  });

  it('uses no any', () => {
    expect(sources.flatMap(({ anys }) => anys)).toEqual([]);
  });

  it('writes a list of names only once', () => {
    expect(repeatedLists(sources)).toEqual([]);
  });

  it('keeps database ids in cloudflare.config.ts', () => {
    expect(sources.filter(({ file }) => file !== 'cloudflare.config.ts').flatMap(({ ids }) => ids)).toEqual([]);
  });
});
