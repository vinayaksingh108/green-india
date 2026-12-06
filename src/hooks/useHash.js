import { useEffect, useState } from 'react';
// Hash routing: browser back/forward always restores the map level (#/explore/<state>/<district>/<locationId>).
export const go = (path) => {
  const next = '#/' + path;
  if (window.location.hash !== next) window.history.pushState({}, '', next);
  window.dispatchEvent(new Event('green-india-route'));
};
const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
export default function useHash() {
  const [seg, setSeg] = useState(read);
  useEffect(() => {
    const sync = () => setSeg(read());
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    window.addEventListener('green-india-route', sync);
    const poll = window.setInterval(sync, 250);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
      window.removeEventListener('green-india-route', sync);
      window.clearInterval(poll);
    };
  }, []);
  return seg;
}
