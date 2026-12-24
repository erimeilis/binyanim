/** One or more Hebrew words with only spaces between them, and the hyphen of a preposition such as ב-. */
const HEBREW = /([\u0590-\u05FF]+(?: [\u0590-\u05FF]+)*-?)/;

/** A left-to-right sentence that names Hebrew words: each stands on its own, so two in a row keep the sentence's order. */
export default function HebrewInText({ text }: { text: string }) {
  return text.split(HEBREW).map((part, i) =>
    i % 2 === 1 ? (
      // One word (a root such as ק־ט־ל included) never breaks across lines.
      <bdi key={i} dir="rtl" lang="he" className={`text-[1.15em] leading-none${part.includes(' ') ? '' : ' whitespace-nowrap'}`}>
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}
