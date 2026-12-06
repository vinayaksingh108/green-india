import { useEffect, useState } from 'react';
const cache = {};
export default function useGeo(url) {
  const [d, setD] = useState(url ? cache[url] : null);
  useEffect(() => {
    if (!url) return setD(null);
    if (cache[url]) return setD(cache[url]);
    fetch(url).then((r) => r.json()).then((j) => setD((cache[url] = j))).catch(() => setD(null));
  }, [url]);
  return d;
}
