import { useEffect } from 'react';

/** The title of the page on screen, in the browser's tab and history. */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
