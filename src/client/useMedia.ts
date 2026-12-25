import { useCallback, useSyncExternalStore } from 'react';

/** Whether a media query matches now, kept current (false where there is no window). */
export function useMedia(query: string): boolean {
  const matches = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const subscribe = useCallback((changed: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener('change', changed);
    return () => media.removeEventListener('change', changed);
  }, [query]);
  return useSyncExternalStore(subscribe, matches, matches);
}
