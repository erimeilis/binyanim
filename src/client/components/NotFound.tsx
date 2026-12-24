import { useText } from '../lang';
import type { Navigate } from '../router';
import Link from './Link';

/** The page shown for an address that is no page of the site. */
export default function NotFound({ navigate }: { navigate?: Navigate }) {
  const text = useText();
  return (
    <div className="space-y-2">
      <h1 className="page-title">{text.notFound.heading}</h1>
      <Link to={{ name: 'home' }} navigate={navigate} className="text-link">
        {text.notFound.back}
      </Link>
    </div>
  );
}
