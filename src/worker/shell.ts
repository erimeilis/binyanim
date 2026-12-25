import { TEXT } from '@/content/text';
import { LANGS, type Lang } from '@/src/shared/lang';
import type { RootView } from '@/src/shared/types';
import { verbMeaning } from '@/src/shared/verbMeaning';

const DESCRIPTION_LIMIT = 300;

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s: string): string => s.replace(/[&<>"']/g, (ch) => ENTITIES[ch] ?? ch);

/** JSON that is safe inside an inline script: no `<`, and no raw U+2028/U+2029. */
const scriptJson = (value: unknown): string =>
  JSON.stringify(value).replace(/[<\u2028\u2029]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`);

function describe(root: RootView, lang: Lang): string {
  const plain = root.verbs
    .map((v) => `${v.lemma} (${TEXT[lang].binyan[v.binyan].name}) ${verbMeaning(v, lang)}`)
    .join(' · ')
    .replace(/\s+/g, ' ');
  // Cut the plain text by code point (never inside a surrogate pair), then escape, so no entity is cut.
  return Array.from(plain).slice(0, DESCRIPTION_LIMIT).join('');
}

/** The shell in a language: `<html lang>`. The English shell is index.html as built. */
const inLanguage = (html: string, lang: Lang): string => (lang === 'en' ? html : html.replace(/<html(?: lang="[^"]*")?/, `<html lang="${lang}"`));

// A function as the replacement: in a string, `$&` and the like would be patterns.
const withTitle = (html: string, title: string): string => html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`);

const intoHead = (html: string, tags: string): string => html.replace('</head>', (end) => tags + end);

/** The shell of a page with no root data, in its language; an English one is unchanged. */
export function localizeShell(shellHtml: string, lang: Lang, title: string): string {
  if (lang === 'en') return shellHtml;
  return intoHead(withTitle(inLanguage(shellHtml, lang), title), `<meta name="description" content="${esc(TEXT[lang].description)}">`);
}

/**
 * Put one root's data and preview tags into the SPA shell. `addresses` is the page's address in every language. The data
 * is there before the app starts: the app is a module script, which runs once the page is read.
 */
export function injectRoot(shellHtml: string, root: RootView, lang: Lang, addresses: Readonly<Record<Lang, string>>): string {
  const title = TEXT[lang].title.sharedRoot(root.root);
  const description = esc(describe(root, lang));
  return intoHead(withTitle(inLanguage(shellHtml, lang), title), [
    `<meta name="description" content="${description}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${esc(addresses[lang])}">`,
    '<meta property="og:type" content="website">',
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(addresses[l])}">`),
    `<script>window.__ROOT__=${scriptJson(root)}</script>`,
  ].join(''));
}
