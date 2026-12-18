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

export function rootPlain(pealimRoot: string): string {
  return mapFinals(plain(rootKey(pealimRoot)));
}

export function isHebrew(s: string): boolean {
  return /[א-ת]/.test(s);
}
