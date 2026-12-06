import { motion } from 'framer-motion';
import { go } from '../hooks/useHash';
import { exact, fmt, mapPath } from '../utils/geo';
import StatusBadge from './StatusBadge';
import Photo from './Photo';
import { speciesFor, useLabel } from '../utils/planting';
export default function LocationCard({ loc }) {
  return <motion.article initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4 }} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest/10 transition hover:-translate-y-1 hover:shadow-lg">
    <Photo loc={loc} className="h-32" />
    <div className="flex flex-1 flex-col gap-2 p-4">
      <StatusBadge loc={loc} />
      <h3 className="font-display text-lg font-semibold text-forest">{loc.name}</h3>
      <p className="text-xs font-medium uppercase tracking-wide text-leaf">{useLabel(loc)}</p>
      <p className="text-sm text-ink/70">{loc.description}</p>
      <dl className="grid grid-cols-2 gap-x-3 text-xs text-ink/70">
        <div><dt className="font-medium text-ink">Land type</dt><dd>{loc.landCategory}</dd></div>
        <div><dt className="font-medium text-ink">Est. capacity</dt><dd>{loc.capacity != null ? fmt(loc.capacity) + ' trees' : 'Not yet assessed'}</dd></div>
        <div className="col-span-2 mt-1"><dt className="font-medium text-ink">Coordinates</dt><dd>{exact(loc) ? `${loc.lat.toFixed(4)}°N, ${loc.lng.toFixed(4)}°E` : 'District-level zone (marker is approximate)'}</dd></div>
        <div className="col-span-2 mt-1"><dt className="font-medium text-ink">Suggested species</dt><dd>{speciesFor(loc).slice(0, 3).join(' · ')}</dd></div>
      </dl>
      <div className="mt-auto flex gap-2 pt-3">
        <button onClick={() => go(mapPath(loc))} className="flex-1 rounded-lg bg-forest px-3 py-2 text-sm font-medium text-white hover:bg-leaf">View on Map</button>
        <button onClick={() => go('location/' + loc.id)} className="flex-1 rounded-lg border border-forest/30 px-3 py-2 text-sm font-medium text-forest hover:bg-forest/5">View Details</button>
      </div>
    </div></motion.article>;
}
