const MAQAF = '־';
const FINAL_TO_REGULAR: Record<string, string> = {
  'ך': 'כ',
  'ם': 'מ',
  'ן': 'נ',
  'ף': 'פ',
  'ץ': 'צ',
};

export const nfc = (s: string): string => s.normalize('NFC');

const isLetter = (c: string): boolean => c >= 'א' && c <= 'ת';
const mapFinals = (s: string): string => s.replace(/[ךםןףץ]/g, (c) => FINAL_TO_REGULAR[c] ?? c);

/** Split into base letter + following combining marks. Everything else is dropped. Input is NFC-normalized first. */
export const graphemes = (pointed: string): string[] =>
  nfc(pointed).replace(/[^\u0591-\u05BD\u05BF-\u05C7\u05D0-\u05EA]/g, '').match(/[\u05D0-\u05EA][^\u05D0-\u05EA]*/g) ?? [];

/** The letter of a grapheme without marks; final forms become regular. */
export function baseLetter(g: string): string {
  const letter = Array.from(nfc(g)).find(isLetter) ?? '';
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
  return stripMarks(nfc(s)).replace(/[!‎‏\s\-־]/g, '');
}

/** Split a Pealim root such as `ד־ב־ר`; each radical keeps its letter and shin/sin dot only. */
export function rootRadicals(pealimRoot: string): string[] {
  return nfc(pealimRoot).split(MAQAF).map((part) => part.replace(/[^\u05C1\u05C2\u05D0-\u05EA]/g, '')).filter((r) => r !== '');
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
const ROOT_KEY_CHARS = /^[\u0591-\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u05D0-\u05EA-]+$/u;

/**
 * The root key of a URL segment, the one validator of the Worker and the client: `דבר`, `ד־ב־ר`, `ד-ב-ר`, a pointed
 * or a non-NFC spelling all give `דבר`. null for anything else (`abcדבר123`, `דבר!`, `ד ב ר`), so no malformed key
 * becomes an alias of a real root.
 */
export function parseRootKey(segment: string): string | null {
  const s = nfc(segment);
  if (!ROOT_KEY_CHARS.test(s)) return null;
  const key = rootKey(s);
  return key === '' ? null : key;
}

export function rootPlain(pealimRoot: string): string {
  return mapFinals(plain(rootKey(pealimRoot)));
}

const REGULAR_TO_FINAL: Record<string, string> = Object.fromEntries(Object.entries(FINAL_TO_REGULAR).map(([f, r]) => [r, f]));

/** Standard spelling of one plain word: final letters inside become regular, a regular כ/מ/נ/פ/צ at the end becomes final (`דברימ` -> `דברים`). */
export const withFinalLetters = (word: string): string => mapFinals(word).replace(/.$/u, (last) => REGULAR_TO_FINAL[last] ?? last);

/** The 22 regular letters, aleph to tav (final forms are not listed). */
export const LETTERS = Array.from('אבגדהוזחטיכלמנסעפצקרשת');
