/** One or more Hebrew words with only spaces between them, and the hyphen of a preposition such as ב-. */
const HEBREW = /([\u0590-\u05FF]+(?: [\u0590-\u05FF]+)*-?)/;

/**
 * A left-to-right sentence that names Hebrew words: each stands on its own, so two in a row, or a list such as
 * "ס, ש, צ or ז", keep the sentence's order. The Hebrew is a little larger than the text unless `sized` is false.
 */
export default function HebrewInText({ text, sized = true }: { text: string; sized?: boolean }) {
  return text.split(HEBREW).map((part, i) =>
    i % 2 === 1 ? (
      // One word (a root such as ק־ט־ל included) never breaks across lines.
      <bdi key={i} dir="rtl" lang="he" className={[sized && 'text-[1.15em] leading-none', !part.includes(' ') && 'whitespace-nowrap'].filter(Boolean).join(' ') || undefined}>
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}
