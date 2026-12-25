import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseSync } from 'vite';

/** One measured function; a function inside it is measured on its own and counts only in its length. */
export interface Fn { at: string; name: string; ifs: number; depth: number; loops: number; ternaries: number; complexity: number; length: number }
/** One import: the file, and what it imports, as a path from the root of the repo or a package's name. */
export interface Import { from: string; to: string; spec: string; typeOnly: boolean }
/** One name the code gives. `fixed`: a constant of the file that holds a plain value, a list or a table. */
export interface Name { at: string; name: string; kind: 'type' | 'function' | 'variable' | 'default export'; top: boolean; fixed: boolean; callsHook: boolean; drawsJsx: boolean }
export interface Source { file: string; names: Name[]; lines: number; fns: Fn[]; imports: Import[]; anys: string[]; ids: string[]; lists: { at: string; list: string }[] }

interface Node { type: string; start: number; [key: string]: unknown }

const UUID = /[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}/;
const LOOPS = new Set(['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement']);
const NESTING = new Set([...LOOPS, 'IfStatement', 'SwitchStatement', 'TryStatement']);
const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression']);

const isNode = (v: unknown): v is Node => typeof v === 'object' && v !== null && typeof (v as Node).type === 'string';
const childrenOf = (node: Node): Node[] => Object.values(node).flat().filter(isNode);
const descendantsOf = (node: Node): Node[] => [node, ...childrenOf(node).flatMap(descendantsOf)];

/** The nodes of a function without those of the functions inside it. */
const ownNodes = (node: Node): Node[] => childrenOf(node).filter((n) => !FUNCTIONS.has(n.type)).flatMap((n) => [n, ...ownNodes(n)]);

/** How deep nodes of some types stand in one another inside a function; an `else if` stands beside its `if`. */
function nesting(node: Node, types: ReadonlySet<string>): number {
  const inner = childrenOf(node).filter((n) => !FUNCTIONS.has(n.type)).map((n) => {
    const elseIf = n === node.alternate && n.type === 'IfStatement' && node.type === 'IfStatement';
    return nesting(n, types) + (types.has(n.type) && !elseIf ? 1 : 0);
  });
  return Math.max(0, ...inner);
}

const isBranch = (n: Node): boolean =>
  LOOPS.has(n.type) || n.type === 'IfStatement' || n.type === 'ConditionalExpression' || n.type === 'LogicalExpression' || (n.type === 'SwitchCase' && n.test !== null);

/** The name a function is known by: its own, or that of the variable or property that holds it. */
function namesOf(program: Node): Map<Node, string> {
  const nameOf = (id: unknown): string | undefined => (isNode(id) ? (id.name as string | undefined) : undefined);
  const named = descendantsOf(program).flatMap((n): [unknown, string | undefined][] => [
    [n, nameOf(n.id)],
    [n.init, nameOf(n.id)],
    [n.value, nameOf(n.key)],
  ]);
  return new Map(named.filter((pair): pair is [Node, string] => isNode(pair[0]) && pair[1] !== undefined));
}

const HOOK = /^use(?=[A-Z]|$)/;
const callsHook = (fn: Node): boolean => ownNodes(fn).some((n) => {
  const callee = n.callee as Node | undefined;
  return n.type === 'CallExpression' && HOOK.test(((callee?.name ?? (callee?.property as Node | undefined)?.name) as string | undefined) ?? '');
});
const drawsJsx = (fn: Node): boolean => ownNodes(fn).some(({ type }) => type.startsWith('JSX'));

const isText = (v: Node): boolean => v.type === 'Literal' || (v.type === 'TemplateLiteral' && (v.expressions as Node[]).length === 0);
/** A plain value, or a list or table written out in the code. */
const isFixed = (v: Node): boolean => isText(v) || v.type === 'ArrayExpression' || v.type === 'ObjectExpression' || (v.type === 'TSAsExpression' && isFixed(v.expression as Node));

/** Every name of a type, a function, a constant and a default export in a file. */
function givenNames(program: Node, nodes: readonly Node[], names: ReadonlyMap<Node, string>, at: (n: Node) => string): Name[] {
  const body = (program.body as Node[]).flatMap((n) => [n, n.declaration]).filter(isNode);
  const top = new Set(body.flatMap((n) => [n, ...((n.declarations as Node[] | undefined) ?? [])]));
  const nameOf = (n: Node, name: unknown, more: Partial<Name> & Pick<Name, 'kind'>): Name[] =>
    typeof name === 'string' ? [{ at: at(n), name, top: top.has(n), fixed: false, callsHook: false, drawsJsx: false, ...more }] : [];
  const idOf = (n: Node): unknown => (isNode(n.id) ? n.id.name : undefined);
  return nodes.flatMap((n) => {
    if (n.type === 'TSInterfaceDeclaration' || n.type === 'TSTypeAliasDeclaration') return nameOf(n, idOf(n), { kind: 'type' });
    if (FUNCTIONS.has(n.type)) return nameOf(n, names.get(n), { kind: 'function', callsHook: callsHook(n), drawsJsx: drawsJsx(n) });
    if (n.type === 'ExportDefaultDeclaration') return nameOf(n, isNode(n.declaration) ? (idOf(n.declaration) ?? n.declaration.name) : undefined, { kind: 'default export' });
    const holdsValue = n.type === 'VariableDeclarator' && !(isNode(n.init) && FUNCTIONS.has(n.init.type));
    return holdsValue ? nameOf(n, idOf(n), { kind: 'variable', fixed: isNode(n.init) && isFixed(n.init) }) : [];
  });
}

/** The string literals of an array of nothing else, at least three; a list of names. */
function namesListed(node: Node): string | undefined {
  const items = node.type === 'ArrayExpression' ? (node.elements as Node[]) : [];
  const names = items.map((item) => (item?.type === 'Literal' ? item.value : undefined));
  return names.length >= 3 && names.every((v) => typeof v === 'string') ? names.join(', ') : undefined;
}

export function measure(file: string, text: string): Source {
  const program = parseSync(file, text).program as unknown as Node;
  const nodes = descendantsOf(program);
  const lineOf = (offset: number): number => text.slice(0, offset).split('\n').length;
  const at = (n: Node): string => `${file}:${lineOf(n.start)}`;
  const names = namesOf(program);
  const target = (spec: string): string => {
    if (spec.startsWith('@/')) return spec.slice(2);
    return spec.startsWith('.') ? path.join(path.dirname(file), spec) : spec;
  };
  return {
    file,
    names: givenNames(program, nodes, names, at),
    lines: text.trimEnd().split('\n').length,
    fns: nodes.filter((n) => FUNCTIONS.has(n.type)).map((n) => {
      const own = ownNodes(n);
      return {
        at: at(n),
        name: names.get(n) ?? '(function)',
        ifs: own.filter(({ type }) => type === 'IfStatement').length,
        depth: nesting(n, NESTING),
        loops: nesting(n, LOOPS),
        ternaries: nesting(n, new Set(['ConditionalExpression'])),
        complexity: 1 + own.filter(isBranch).length,
        length: lineOf(n.end as number) - lineOf(n.start) + 1,
      };
    }),
    imports: nodes.filter((n) => isNode(n.source)).map((n) => {
      const spec = (n.source as Node).value as string;
      return { from: file, to: target(spec), spec, typeOnly: n.importKind === 'type' || n.exportKind === 'type' };
    }),
    anys: nodes.filter((n) => n.type === 'TSAnyKeyword').map(at),
    ids: nodes.filter((n) => n.type === 'Literal' && typeof n.value === 'string' && UUID.test(n.value)).map(at),
    lists: nodes.flatMap((n) => {
      const list = namesListed(n);
      return list === undefined ? [] : [{ at: at(n), list }];
    }),
  };
}

export const readSources = (root: string): Source[] =>
  globSync(['src/**/*.{ts,tsx}', 'content/**/*.ts', 'scripts/**/*.ts', '*.ts'], { cwd: root })
    .toSorted()
    .map((file) => measure(file, readFileSync(path.join(root, file), 'utf8')));
