const MAQAF = '־';
const FINAL_TO_REGULAR: Record<string, string> = {
  'ך': 'כ', // ך -> כ
  'ם': 'מ', // ם -> מ
  'ן': 'נ', // ן -> נ
  'ף': 'פ', // ף -> פ
  'ץ': 'צ', // ץ -> צ
};

const isLetter = (c: string): boolean => c >= 'א' && c <= 'ת';
const isMark = (c: string): boolean => c >= '֑' && c <= 'ׇ' && c !== MAQAF;
const isShinSinDot = (c: string): boolean => c === 'ׁ' || c === 'ׂ';

const mapFinals = (s: string): string => s.replace(/[ךםןףץ]/g, (c) => FINAL_TO_REGULAR[c]);

/** Split into base letter + following combining marks. Everything else is dropped. Input is NFC-normalized first. */
export function graphemes(pointed: string): string[] {
  const out: string[] = [];
  for (const c of pointed.normalize('NFC')) {
    if (isLetter(c)) out.push(c);
    else if (isMark(c) && out.length > 0) out[out.length - 1] += c;
  }
  return out;
}

/** The letter of a grapheme without marks; final forms become regular. */
export function baseLetter(g: string): string {
  const letter = [...g.normalize('NFC')].find(isLetter) ?? '';
  return FINAL_TO_REGULAR[letter] ?? letter;
}

export function skeleton(pointed: string): string[] {
  return graphemes(pointed).map(baseLetter);
}

/** Remove every mark U+0591-U+05C7 (maqaf included). */
export function stripMarks(s: string): string {
  return s.normalize('NFKC').replace(/[֑-ׇ]/g, '');
}

/** Unpointed text without `!`, bidi marks, spaces, hyphens and maqaf. Final letters are kept. */
export function plain(s: string): string {
  return stripMarks(s.normalize('NFC')).replace(/[!‎‏\s\-־]/g, '');
}

/** Split a Pealim root such as `ד־ב־ר`; each radical keeps its letter and shin/sin dot only. */
export function rootRadicals(pealimRoot: string): string[] {
  return pealimRoot
    .normalize('NFC')
    .split(MAQAF)
    .map((part) => [...part].filter((c) => isLetter(c) || isShinSinDot(c)).join(''))
    .filter((r) => r.length > 0);
}

export function rootKey(pealimRoot: string): string {
  return rootRadicals(pealimRoot).join('');
}

/**
 * What a root key in a URL may contain, after NFC: Hebrew letters (finals included), Hebrew points and accents
 * (U+0591-U+05C7 without the punctuation U+05C0, U+05C3, U+05C6), maqaf `־` and ASCII `-`. NFC first turns the
 * Hebrew presentation forms that have a canonical decomposition (e.g. U+FB2A shin with its dot) into letter + mark.
 * Spaces and every other character are refused.
 */
const ROOT_KEY_CHARS = /^[\u05D0-\u05EA\u0591-\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7-]+$/u;

/**
 * The root key of a URL segment, the one validator of the Worker and the client: `דבר`, `ד־ב־ר`, `ד-ב-ר`, a pointed
 * or a non-NFC spelling all give `דבר`. null for anything else (`abcדבר123`, `דבר!`, `ד ב ר`), so no malformed key
 * becomes an alias of a real root.
 */
export function parseRootKey(segment: string): string | null {
  const s = segment.normalize('NFC');
  if (!ROOT_KEY_CHARS.test(s)) return null;
  const key = rootKey(s);
  return key === '' ? null : key;
}

export function rootPlain(pealimRoot: string): string {
  return mapFinals(plain(rootKey(pealimRoot)));
}

const REGULAR_TO_FINAL: Record<string, string> = Object.fromEntries(Object.entries(FINAL_TO_REGULAR).map(([f, r]) => [r, f]));

/** Standard spelling of one plain word: final letters inside become regular, a regular כ/מ/נ/פ/צ at the end becomes final (`דברימ` -> `דברים`). */
export function withFinalLetters(word: string): string {
  const chars = [...mapFinals(word)];
  if (chars.length > 0) chars[chars.length - 1] = REGULAR_TO_FINAL[chars[chars.length - 1]] ?? chars[chars.length - 1];
  return chars.join('');
}

export function isHebrew(s: string): boolean {
  return /[א-ת]/.test(s);
}

/** The 22 regular letters, aleph to tav (final forms are not listed). */
export const LETTERS = [...'אבגדהוזחטיכלמנסעפצקרשת'];
