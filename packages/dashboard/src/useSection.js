import { useCallback, useEffect, useState } from 'react';

/**
 * The active section of a page, kept in the address (`?section=ratings`), so a
 * reload or a shared link opens the same section.
 *
 * The address is changed with history.replaceState, keeping the router's own
 * history state (Inertia, React Router), so switching sections never adds
 * history entries a router doesn't know about: Back leaves the page.
 *
 * @param {string[]} ids          - The page's section ids, in order
 * @param {object}   [options]
 * @param {string}   [options.param='section'] - The query parameter (false: don't use the address)
 * @param {string}   [options.initial]          - The section to start on (default: the address, else the first)
 * @returns {[string, (id: string) => void]}
 */
export default function useSection(ids, { param = 'section', initial } = {}) {
  const known = (id) => (id && ids.includes(id) ? id : null);
  const [active, setActive] = useState(() => known(initial) || known(param ? readParam(param) : null) || ids[0]);

  // A section that disappears (e.g. hidden for this team) falls back to the first.
  const current = known(active) || ids[0];
  useEffect(() => {
    if (current !== active) setActive(current);
  }, [current, active]);

  const select = useCallback((id) => {
    if (!ids.includes(id)) return;
    setActive(id);
    if (param) writeParam(param, id);
  }, [ids.join('|'), param]); // eslint-disable-line react-hooks/exhaustive-deps

  return [current, select];
}

function readParam(param) {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get(param);
}

function writeParam(param, id) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set(param, id);
  window.history.replaceState(window.history.state, '', url);
}
