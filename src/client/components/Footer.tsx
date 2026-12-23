import { useText } from '../lang';

export default function Footer() {
  const text = useText();
  return (
    <footer className="mt-12 border-t border-stone-200 dark:border-stone-700 py-6 text-center text-sm text-stone-600 dark:text-stone-300">
      {`${text.footer} (`}
      <a className="underline" href="https://www.pealim.com">
        pealim.com
      </a>
      )
    </footer>
  );
}
