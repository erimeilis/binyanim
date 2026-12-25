import { describe, expect, it } from 'vitest';
import { measure } from './measure';
import { badNames, brokenRule, cycles, LIMITS, misnamedFiles, over, repeatedLists } from './rules';

/** The rules themselves: each must catch code that breaks it, or a passing architecture test proves nothing. */
const fnOf = (body: string) => measure('src/shared/x.ts', `const word = 'שלום';\nfunction f(a, b) {\n${body}\n}`).fns.find(({ name }) => name === 'f')!;
const importOf = (from: string, spec: string) => measure(from, `import x from '${spec}';`).imports[0];

describe('measuring a function', () => {
  it('counts every if, else if too, on one level', () => {
    expect(fnOf('if (a) x(); else if (b) y(); else if (c) z(); if (d) w();')).toMatchObject({ at: 'src/shared/x.ts:2', ifs: 4, depth: 1 });
  });

  it('sees loops of every kind inside one another', () => {
    expect(fnOf('for (const x of a) for (const y of b) for (const z of x) if (z) y();')).toMatchObject({ loops: 3, depth: 4 });
    expect(fnOf('for (;;) { while (a) b(); }').loops).toBe(2);
    expect(fnOf('for (const x of a) x(); for (const y of b) y();').loops).toBe(1);
  });

  it('sees one ? : inside another', () => {
    expect(fnOf('return a ? 1 : b ? 2 : 3;').ternaries).toBe(2);
    expect(fnOf('return [a ? 1 : 2, b ? 3 : 4];').ternaries).toBe(1);
  });

  it('counts branches and conditions as complexity', () => {
    expect(fnOf('if (a && b || c) return a ?? b; for (;;) x(); switch (a) { case 1: case 2: default: }').complexity).toBe(8);
    expect(fnOf('return 1;').complexity).toBe(1);
  });

  it('measures a function inside a function on its own', () => {
    const { fns } = measure('src/shared/x.ts', 'const f = () => { if (a) b(); const g = () => { if (c) d(); if (e) h(); }; };');
    expect(fns.map(({ name, ifs }) => [name, ifs])).toEqual([['f', 1], ['g', 2]]);
  });

  it('names a function over a limit with its place', () => {
    const source = measure('src/shared/x.ts', `const f = () => {${'if (a) b();'.repeat(LIMITS.ifs + 1)}};`);
    expect(over([source], 'ifs')).toEqual([`src/shared/x.ts:1 f: ${LIMITS.ifs + 1}`]);
    expect(over([source], 'loops')).toEqual([]);
  });
});

describe('the rules for folders', () => {
  it.each([
    ['src/shared/a.ts', '@/src/client/api'],
    ['src/shared/a.ts', 'react'],
    ['content/a.ts', '@/src/worker/search'],
    ['src/client/api.ts', '@/src/breakdown/breakdown'],
    ['src/client/api.ts', '@/src/worker/search'],
    ['src/client/components/common/A.tsx', '@/src/client/components/verb/VerbForms'],
    ['src/client/components/root/A.tsx', '@/src/client/pages/Home'],
    ['src/client/pages/A.tsx', '@/src/client/App'],
    ['src/worker/a.ts', 'react'],
    ['src/new/a.ts', './b'],
    ['src/worker/a.ts', '@/scripts/sync/sync'],
    ['scripts/a.ts', '@/src/worker/search'],
    ['scripts/sync/a.ts', '../../src/shared/lang'],
  ])('%s may not import %s', (from, spec) => {
    expect(brokenRule(importOf(from, spec))).toBeDefined();
  });

  it.each([
    ['src/worker/a.ts', 'hono'],
    ['src/client/pages/A.tsx', '@/src/client/lang'],
    ['src/client/components/verb/A.tsx', './VerbHead'],
    ['scripts/sync/a.ts', '@/src/breakdown/breakdown'],
  ])('%s may import %s', (from, spec) => {
    expect(brokenRule(importOf(from, spec))).toBeUndefined();
  });

  it('finds a circle of imports', () => {
    const files = [measure('src/shared/a.ts', "import './b';"), measure('src/shared/b.ts', "export * from './c';"), measure('src/shared/c.ts', "import x from '@/src/shared/a';")];
    expect(cycles(files)).toEqual(['src/shared/a.ts -> src/shared/b.ts -> src/shared/c.ts -> src/shared/a.ts']);
    expect(cycles(files.slice(0, 2))).toEqual([]);
  });
});

describe('the rules for names', () => {
  const bad = (code: string) => badNames([measure('src/client/x.tsx', code)]);

  it.each([
    ['type word = string;', 'a type'],
    ['interface Root_Row { a: 1 }', 'a type'],
    ['function row() { return <p />; }', 'a component'],
    ['const load = () => { useEffect(f); };', 'a function that calls a hook'],
    ['const load = () => { React.useState(1); };', 'a function that calls a hook'],
    ['const useWord = () => 1;', 'only a function that calls a hook'],
    ['function useMount() { useEffect(f, []); }', 'a hook is named'],
    ['function read_word() {}', 'a function is'],
    ['const limit = 5;', 'a fixed value'],
    ["export const letters = ['a'] as const;", 'a fixed value'],
    ['function f() { const LIMIT = 5; }', 'a variable'],
    ['const word_list = read();', 'a variable'],
  ])('refuses %s', (code, rule) => {
    expect(bad(code)).toEqual([expect.stringContaining(rule)]);
  });

  it('accepts names of the right kind', () => {
    expect(bad('type Word = string; const LIMIT = 5; const R = 2; const words = read(); function useWord() { return useState(1); } function Row() { const [a] = useState(1); return <p>{a}</p>; }')).toEqual([]);
  });

  it('wants a file named as its default export', () => {
    expect(misnamedFiles([measure('src/client/Row.tsx', 'export default function Line() {}')])).toEqual(['src/client/Row.tsx exports Line']);
    expect(misnamedFiles([measure('src/client/Row.tsx', 'export default function Row() {}'), measure('src/worker/index.ts', 'export default app;')])).toEqual([]);
  });
});

it('finds a list written twice, any, and a database id', () => {
  const source = measure('src/shared/x.ts', "const a = ['x', 'y', 'z']; const b = ['x', 'y', 'z'] as any; const id = '01234567-89ab-cdef-0123-456789abcdef';");
  expect(repeatedLists([source])).toEqual(['x, y, z: src/shared/x.ts:1, src/shared/x.ts:1']);
  expect(source.anys).toHaveLength(1);
  expect(source.ids).toHaveLength(1);
});
