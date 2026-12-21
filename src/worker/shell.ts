import { BINYANIM } from '../../content/binyanim';
import type { RootView } from '../shared/types';
import { verbMeaning } from '../shared/verbMeaning';

const DESCRIPTION_LIMIT = 300;

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

/** JSON that is safe inside an inline script: no `<`, and no raw U+2028/U+2029. */
const scriptJson = (value: unknown): string =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .split(String.fromCharCode(0x2028))
    .join('\\u2028')
    .split(String.fromCharCode(0x2029))
    .join('\\u2029');

function describe(root: RootView): string {
  const plain = root.verbs
    .map((v) => {
      const binyan = BINYANIM.find((b) => b.id === v.binyan)?.name ?? v.binyan;
      return `${v.lemma} (${binyan}) ${verbMeaning(v)}`;
    })
    .join(' · ')
    .replace(/\s+/g, ' ');
  // Cut the plain text by code point (never inside a surrogate pair), then escape, so no entity is cut.
  return Array.from(plain).slice(0, DESCRIPTION_LIMIT).join('');
}

/** Insert `text` into `html` at `index` (no replacement patterns, unlike String.replace with a string). */
const insertAt = (html: string, index: number, text: string): string => html.slice(0, index) + text + html.slice(index);

/**
 * Put one root's data and preview tags into the SPA shell. Pure string work so it runs in Node tests.
 * A null root returns the shell unchanged.
 */
export function injectRoot(shellHtml: string, root: RootView | null, pageUrl: string): string {
  if (!root) return shellHtml;
  const title = `${root.root} — one root, seven binyanim · Binyanimator`;
  const description = esc(describe(root));
  let html = shellHtml.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`);

  const meta = [
    `<meta name="description" content="${description}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${esc(pageUrl)}">`,
    '<meta property="og:type" content="website">',
  ].join('');
  const head = html.indexOf('</head>');
  if (head !== -1) html = insertAt(html, head, meta);

  const data = `<script>window.__ROOT__=${scriptJson(root)}</script>`;
  const body = html.indexOf('<body');
  const script = body === -1 ? -1 : html.indexOf('<script', body);
  const end = html.lastIndexOf('</body>');
  const at = script !== -1 ? script : end !== -1 ? end : html.length;
  return insertAt(html, at, data);
}
