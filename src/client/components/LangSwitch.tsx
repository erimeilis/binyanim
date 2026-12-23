import { LANG_FLAG, LANG_LABEL, LANG_NAME, LANGS, parseLang, type Lang } from '../../shared/lang';
import { useLang, useText } from '../lang';
import Flag from './Flag';

/** The language on screen as its flag (and code, from the sm breakpoint up) over a native select, which opens the list. */
export default function LangSwitch({ onSwitch }: { onSwitch: (lang: Lang) => void }) {
  const lang = useLang();
  const label = useText().nav.language;
  return (
    <div className="relative inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-md px-1 text-sm font-medium text-stone-700 hover:bg-stone-100 has-focus-visible:outline-2 has-focus-visible:outline-sky-700 sm:px-2 dark:text-stone-200 dark:hover:bg-stone-800 dark:has-focus-visible:outline-sky-300">
      <Flag lang={lang} />
      <span aria-hidden="true" className="hidden sm:inline">{LANG_LABEL[lang]}</span>
      <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-3 shrink-0">
        <path d="m3 4.5 3 3 3-3" />
      </svg>
      {/* 16px text, or iOS Safari zooms the page when the select takes focus. */}
      <select
        aria-label={label}
        title={label}
        value={lang}
        onChange={(e) => onSwitch(parseLang(e.target.value))}
        className="absolute inset-0 w-full cursor-pointer appearance-none text-base opacity-0 dark:bg-stone-900 dark:text-stone-100"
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
