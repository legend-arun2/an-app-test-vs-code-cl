/** Which page is showing. Kept in the address (#/results) so the Back button works. */
import { useCallback, useEffect, useState } from 'react';

const SCREENS = ['home', 'options', 'results', 'saved', 'login', 'admin'] as const;
export type Screen = (typeof SCREENS)[number];

export function screenFromHash(hash: string): Screen {
  return SCREENS.find((screen) => hash === `#/${screen}`) ?? 'home';
}

export function useScreen() {
  const [screen, setScreen] = useState(() => screenFromHash(window.location.hash));

  useEffect(() => {
    const sync = () => setScreen(screenFromHash(window.location.hash));
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  /** Shows a page. Use `replace` for redirects, so Back doesn't return to the page left. */
  const go = useCallback((next: Screen, replace = false) => {
    if (screenFromHash(window.location.hash) !== next) {
      const url = next === 'home' ? window.location.pathname + window.location.search : `#/${next}`;
      window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
    }
    setScreen(next);
    window.scrollTo(0, 0);
  }, []);

  return { screen, go };
}
