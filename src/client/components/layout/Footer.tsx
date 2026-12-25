import { useText } from '@/src/client/lang';

const YEAR = new Date().getFullYear();

export default function Footer() {
  const text = useText();
  return (
    <footer className="mt-18 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-rule py-6 text-sm text-muted">
      <p>
        {`${text.footer.source}: `}
        <a className="text-link" href="https://www.pealim.com">
          pealim.com
        </a>
      </p>
      <p>
        {`${text.footer.madeBy} `}
        <a className="text-link" href="https://redshoes.pro">
          redshoes.pro
        </a>
        {` · ${YEAR}`}
      </p>
    </footer>
  );
}
