import { useEffect, useState } from 'react';
import indiaStates from '../data/india-states.json';
import upDistricts from '../data/up-districts.json';

const cache = {};
const bundled = {
  '/geo/india-states.geojson': indiaStates,
  '/geo/up-districts.geojson': upDistricts,
};

export default function useGeo(url) {
  const [d, setD] = useState(url ? (cache[url] || bundled[url] || null) : null);
  useEffect(() => {
    if (!url) {
      setD(null);
      return;
    }
    if (bundled[url]) {
      cache[url] = bundled[url];
      setD(bundled[url]);
      return;
    }
    if (cache[url]) {
      setD(cache[url]);
      return;
    }
    fetch(url).then((r) => r.json()).then((j) => setD((cache[url] = j))).catch(() => setD(null));
  }, [url]);
  return d;
}
