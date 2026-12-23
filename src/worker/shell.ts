import { TEXT } from '../../content/text';
import { LANGS, type Lang } from '../shared/lang';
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

function describe(root: RootView, lang: Lang): string {
  const plain = root.verbs
    .map((v) => `${v.lemma} (${TEXT[lang].binyan[v.binyan].name}) ${verbMeaning(v, lang)}`)
    .join(' · ')
    .replace(/\s+/g, ' ');
  // Cut the plain text by code point (never inside a surrogate pair), then escape, so no entity is cut.
  return Array.from(plain).slice(0, DESCRIPTION_LIMIT).join('');
}

/** Insert `text` into `html` at `index` (no replacement patterns, unlike String.replace with a string). */
const insertAt = (html: string, index: number, text: string): string => html.slice(0, index) + text + html.slice(index);

/** The shell in a language: `<html lang>`. The English shell is index.html as built. */
const inLanguage = (html: string, lang: Lang): string => (lang === 'en' ? html : html.replace(/<html(?: lang="[^"]*")?/, `<html lang="${lang}"`));

const withTitle = (html: string, title: string): string => html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`);

const intoHead = (html: string, tags: string): string => {
  const head = html.indexOf('</head>');
  return head === -1 ? html : insertAt(html, head, tags);
};

/** The shell of a page with no root data, in its language; an English one is unchanged. */
export function localizeShell(shellHtml: string, lang: Lang, title: string): string {
  if (lang === 'en') return shellHtml;
  return intoHead(withTitle(inLanguage(shellHtml, lang), title), `<meta name="description" content="${esc(TEXT[lang].description)}">`);
}

/**
 * Put one root's data and preview tags into the SPA shell. Pure string work so it runs in Node tests.
 * A null root returns the shell unchanged. `alternates` is the page's address in every language.
 */
export function injectRoot(
  shellHtml: string, root: RootView | null, pageUrl: string, lang: Lang = 'en', alternates?: Readonly<Record<Lang, string>>,
): string {
  if (!root) return shellHtml;
  const title = TEXT[lang].title.sharedRoot(root.root);
  const description = esc(describe(root, lang));
  let html = withTitle(inLanguage(shellHtml, lang), title);

  const meta = [
    `<meta name="description" content="${description}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${esc(pageUrl)}">`,
    '<meta property="og:type" content="website">',
    ...(alternates ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(alternates[l])}">`) : []),
  ].join('');
  html = intoHead(html, meta);

  const data = `<script>window.__ROOT__=${scriptJson(root)}</script>`;
  const body = html.indexOf('<body');
  const script = body === -1 ? -1 : html.indexOf('<script', body);
  const end = html.lastIndexOf('</body>');
  const at = script !== -1 ? script : end !== -1 ? end : html.length;
  return insertAt(html, at, data);
}
