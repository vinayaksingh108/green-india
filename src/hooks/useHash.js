import { useEffect, useState } from 'react';
// Hash routing: browser back/forward always restores the map level (#/explore/<state>/<district>/<locationId>).
export const go = (path) => {
  const next = '#/' + path;
  if (window.location.hash !== next) window.location.hash = next.slice(1);
};
const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
export default function useHash() {
  const [seg, setSeg] = useState(read);
  useEffect(() => {
    const sync = () => setSeg(read());
    sync();
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
    };
  }, []);
  return seg;
}
