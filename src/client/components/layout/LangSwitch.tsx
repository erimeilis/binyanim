import { LANG_FLAG, LANG_LABEL, LANG_NAME, LANGS, parseLang, type Lang } from '@/src/shared/lang';
import { useLang, useText } from '@/src/client/lang';
import Flag from './Flag';

/** The language on screen as its flag (and code, from the sm breakpoint up) over a native select, which opens the list. */
export default function LangSwitch({ onSwitch }: { onSwitch: (lang: Lang) => void }) {
  const lang = useLang();
  const label = useText().nav.language;
  return (
    <div className="control gap-2">
      <Flag lang={lang} />
      <span aria-hidden="true" className="hidden sm:inline">{LANG_LABEL[lang]}</span>
      <svg aria-hidden="true" viewBox="0 0 12 12" className="icon size-3!">
        <path d="m3 4.5 3 3 3-3" />
      </svg>
      {/* 16px text, or iOS Safari zooms the page when the select takes focus. */}
      <select
        name="lang"
        aria-label={label}
        title={label}
        value={lang}
        onChange={(e) => onSwitch(parseLang(e.target.value))}
        className="absolute inset-0 w-full appearance-none bg-page text-base text-ink opacity-0"
      >
        {LANGS.map((l) => (
          <option key={l} value={l} lang={l}>
            {`${LANG_FLAG[l]} ${LANG_NAME[l]}`}
          </option>
        ))}
      </select>
    </div>
  );
}
