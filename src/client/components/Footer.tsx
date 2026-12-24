import { useText } from '../lang';

export default function Footer() {
  const text = useText();
  return (
    <footer className="mt-18 border-t border-rule py-6 text-sm text-muted">
      {`${text.footer} (`}
      <a className="text-link" href="https://www.pealim.com">
        pealim.com
      </a>
      )
    </footer>
  );
}
