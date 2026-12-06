import { useState } from 'react';
import useGeo from '../hooks/useGeo';
import { go } from '../hooks/useHash';
import { slug, mapPath } from '../utils/geo';
import STATES from '../data/states.json';
import LOCS from '../data/plantationLocations.json';
export default function MapSearch() {
  const [q, setQ] = useState('');
  const india = useGeo('/geo/india-states.geojson');
  const dists = useGeo(STATES[0].districtsFile); // one active state for now; load one file per active state when more are added
  const t = q.trim().toLowerCase();
  const items = !t ? [] : [
    ...(india ? india.features.map((f) => { const s = STATES.find((x) => x.name === f.properties.st_nm); return { k: 'State', n: f.properties.st_nm, p: s && 'explore/' + s.slug }; }) : []),
    ...(dists ? dists.features.map((f) => ({ k: 'District', n: f.properties.district, p: `explore/${STATES[0].slug}/${slug(f.properties.district)}` })) : []),
    ...LOCS.map((l) => ({ k: 'Location', n: l.name, p: mapPath(l) })),
  ].filter((i) => i.n.toLowerCase().includes(t)).slice(0, 8);
  return <div className="relative mb-4 max-w-md">
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search states, districts or locations" aria-label="Search map" className="w-full rounded-full border border-forest/20 bg-white px-4 py-2 text-sm shadow-sm" />
    {t && <ul className="absolute z-[1100] mt-1 w-full overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-forest/10">
      {items.length ? items.map((i) => <li key={i.k + i.n}>
        <button disabled={!i.p} onClick={() => { go(i.p); setQ(''); }} className="flex w-full justify-between px-4 py-2 text-left text-sm hover:bg-lime/20 disabled:cursor-default disabled:text-ink/40 disabled:hover:bg-transparent">
          <span>{i.n}</span><span className="text-xs text-ink/50">{i.p ? i.k : i.k + ' · Coming soon'}</span></button></li>)
        : <li className="px-4 py-2 text-sm text-ink/60">No matches</li>}</ul>}
  </div>;
}
