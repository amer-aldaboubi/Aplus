/* Minimal state router: { name: 'home' | 'practice' | 'progress' | 'teacher', sid?, key? } */
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const RouterContext = createContext({ route: { name: 'home' }, go: () => {} });
export const useRouter = () => useContext(RouterContext);

export function RouterProvider({ initial, children }) {
  const [route, setRoute] = useState(initial || { name: 'home' });
  const go = useCallback((r) => {
    const to = typeof r === 'string' ? { name: r } : r;
    try { history.pushState({ r: to }, ''); } catch { /* ignore */ }
    setRoute(to);
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    // Browser back returns to the page the student came from (a question → its chapter → home).
    const onPop = (e) => setRoute((e.state && e.state.r && e.state.r.name ? e.state.r : null) || { name: 'home' });
    try {
      history.replaceState({ r: { name: 'home' } }, '');
      if (initial && initial.name !== 'home') history.pushState({ r: initial }, '');
    } catch { /* ignore */ }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    // The installed app opens fresh after a long sleep, but never in the middle of a test.
    if (window.APPMODE) window.APPMODE.busy = () => route.name === 'test' || route.name === 'chapter';
  }, [route]);
  return <RouterContext.Provider value={{ route, go }}>{children}</RouterContext.Provider>;
}
