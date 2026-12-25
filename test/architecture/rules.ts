import path from 'node:path';
import type { Fn, Import, Name, Source } from './measure';

/** Limits: depth, complexity and length are those of Teranora's internal/archtest; the others are this project's own. */
export const LIMITS = { depth: 3, complexity: 15, length: 80, ifs: 3, loops: 1, ternaries: 1, lines: 400 } as const;

/** Files that hold only words and translations: a line per entry, so their length says nothing. */
export const isData = (file: string): boolean => /^content\/(meanings\/|same-meaning\.ts$|passive-translations\.ts$)/.test(file);

/** Stands for the files right in src/client (router, language, API calls), but not App or main, which put the pages together. */
const HELPER = 'src/client/*';
const allows = (start: string, to: string): boolean => (start === HELPER ? /^src\/client\/(?!App$|main$)[^/]+$/.test(to) : to.startsWith(start));

/** What code in each folder may import: other folders, and packages by the start of their name. The first match counts. */
const MAY_IMPORT: readonly { from: string; to: readonly string[] }[] = [
  { from: 'content/', to: ['content/', 'src/shared/'] },
  { from: 'src/shared/', to: ['src/shared/', 'content/'] },
  { from: 'src/breakdown/', to: ['src/breakdown/', 'src/shared/', 'content/'] },
  { from: 'src/worker/', to: ['src/worker/', 'src/shared/', 'content/', 'hono'] },
  ...[
    { group: 'common', uses: [] },
    { group: 'layout', uses: ['common'] },
    { group: 'root', uses: ['common'] },
    { group: 'verb', uses: ['common', 'root'] },
    { group: 'diagrams', uses: ['common', 'verb'] },
  ].map(({ group, uses }) => ({
    from: `src/client/components/${group}/`,
    to: [...[group, ...uses].map((g) => `src/client/components/${g}/`), HELPER, 'src/shared/', 'content/', 'react'],
  })),
  { from: 'src/client/pages/', to: ['src/client/pages/', 'src/client/components/', HELPER, 'src/shared/', 'content/', 'react'] },
  { from: 'src/client/', to: ['src/client/', 'src/shared/', 'content/', 'react'] },
  { from: 'scripts/', to: ['scripts/', 'src/breakdown/', 'src/shared/', 'content/', 'cloudflare.config', 'node:', 'node-html-parser'] },
];

/** The folder rule an import breaks, or undefined. */
export function brokenRule({ from, to, spec }: Import): string | undefined {
  if (spec.startsWith('../')) return `${from} imports ${spec}: another folder is imported by @/`;
  const allowed = MAY_IMPORT.find((rule) => from.startsWith(rule.from));
  if (!allowed && from.startsWith('src/')) return `${from}: its folder has no rule in MAY_IMPORT`;
  if (!allowed || allowed.to.some((start) => allows(start, to))) return undefined;
  return `${from} may not import ${to}`;
}

/** The functions over a limit, each with its place and number. */
export const over = (sources: readonly Source[], what: keyof Fn & keyof typeof LIMITS): string[] =>
  sources.flatMap(({ fns }) => fns).filter((fn) => fn[what] > LIMITS[what]).map((fn) => `${fn.at} ${fn.name}: ${fn[what]}`);

/** Files that import each other in a circle, as the way round. */
export function cycles(sources: readonly Source[]): string[] {
  const files = new Set(sources.map(({ file }) => file));
  const fileOf = (to: string): string | undefined => [to, `${to}.ts`, `${to}.tsx`, `${to}/index.ts`].find((f) => files.has(f));
  const next = new Map(sources.map(({ file, imports }) => [file, imports.filter((i) => !i.typeOnly).map((i) => fileOf(i.to)).filter((f) => f !== undefined)]));
  const done = new Set<string>();
  const walk = (file: string, way: readonly string[]): string[] => {
    if (way.includes(file)) return [[...way.slice(way.indexOf(file)), file].join(' -> ')];
    if (done.has(file)) return [];
    const found = (next.get(file) ?? []).flatMap((to) => walk(to, [...way, file]));
    done.add(file);
    return found;
  };
  return sources.flatMap(({ file }) => walk(file, []));
}

/** Lists of the same names written out in more than one place. */
export const repeatedLists = (sources: readonly Source[]): string[] =>
  [...Map.groupBy(sources.flatMap(({ lists }) => lists), ({ list }) => list)]
    .filter(([, places]) => places.length > 1)
    .map(([list, places]) => `${list}: ${places.map(({ at }) => at).join(', ')}`);

const CAMEL = /^_?[a-z][A-Za-z0-9]*$/;
const PASCAL = /^[A-Z](?:[A-Za-z0-9]*[a-z0-9][A-Za-z0-9]*)?$/;
const UPPER = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/;
const HOOK = /^use[A-Z]/;
/** Hooks named for when they run and not for what they do: https://react.dev/learn/reusing-logic-with-custom-hooks. */
const LIFECYCLE = /^use(?:Mount|Unmount|DidMount|DidUpdate|WillUnmount|EffectOnce|UpdateEffect|Update)$/;

/** What each kind of name has to be: the first rule it breaks is reported. */
const NAMING: readonly { rule: string; breaks: (n: Name) => boolean }[] = [
  { rule: 'a type is PascalCase', breaks: ({ kind, name }) => kind === 'type' && !PASCAL.test(name) },
  { rule: 'a component is PascalCase', breaks: ({ kind, name, drawsJsx }) => kind === 'function' && drawsJsx && !PASCAL.test(name) },
  { rule: 'a function that calls a hook is a hook (useName) or a component', breaks: ({ kind, name, callsHook }) => kind === 'function' && callsHook && !HOOK.test(name) && !PASCAL.test(name) },
  { rule: 'only a function that calls a hook is named useName', breaks: ({ kind, name, callsHook }) => kind === 'function' && HOOK.test(name) && !callsHook },
  { rule: 'a hook is named for what it does, not for when it runs', breaks: ({ kind, name }) => kind === 'function' && LIFECYCLE.test(name) },
  { rule: 'a function is camelCase', breaks: ({ kind, name, drawsJsx }) => kind === 'function' && !drawsJsx && !CAMEL.test(name) && !PASCAL.test(name) },
  { rule: 'a fixed value of a file is UPPER_CASE', breaks: ({ kind, name, top, fixed }) => kind === 'variable' && top && fixed && !UPPER.test(name) },
  { rule: 'a variable is camelCase', breaks: ({ kind, name, top }) => kind === 'variable' && !CAMEL.test(name) && !(top && (UPPER.test(name) || PASCAL.test(name))) },
];

/** The names that break a rule, each with its place and the rule. */
export const badNames = (sources: readonly Source[]): string[] =>
  sources.flatMap(({ names }) => names).flatMap((name) => {
    const broken = NAMING.find(({ breaks }) => breaks(name));
    return broken ? [`${name.at} ${name.name}: ${broken.rule}`] : [];
  });

/** Default exports whose file has another name; an index or a config file is named for its place. */
export const misnamedFiles = (sources: readonly Source[]): string[] =>
  sources.flatMap(({ file, names }) => {
    const own = path.basename(file).replace(/\.tsx?$/, '');
    const other = names.find(({ kind, name }) => kind === 'default export' && name !== own);
    return other && own !== 'index' ? [`${file} exports ${other.name}`] : [];
  });
