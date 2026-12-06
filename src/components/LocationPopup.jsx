import { go } from '../hooks/useHash';
import { directions, exact, fieldOrAwaiting, fmt, mapsView } from '../utils/geo';
import StatusBadge from './StatusBadge';
import Photo from './Photo';
export default function LocationPopup({ loc, onClose }) {
  const rows = [['District', loc.district], ...(exact(loc) ? [['Latitude', loc.lat], ['Longitude', loc.lng]] : [['Coordinates', 'District-level reference; marker is approximate']]), ['Planning area', fmt(loc.areaHa) + ' ha'],
    ['Land category', loc.landCategory], ['Responsible authority', fieldOrAwaiting(loc.responsibleAuthority)], ['Official reference', loc.source]];
  return <aside className="absolute z-[1000] max-h-[62%] w-auto overflow-auto rounded-2xl bg-white/95 shadow-2xl ring-1 ring-forest/10 backdrop-blur max-md:inset-x-3 max-md:bottom-3 md:right-4 md:top-4 md:max-h-[calc(100%-2rem)] md:w-80">
    <Photo loc={loc} className="h-28" />
    <div className="space-y-3 p-4">
      <StatusBadge loc={loc} />
      <h2 className="font-display text-xl font-semibold text-forest">{loc.name}</h2>
      <dl className="space-y-1 text-sm">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
      <div><p className="text-xs text-ink/60">Suggested species</p><div className="mt-1 flex flex-wrap gap-1">{(loc.species.length ? loc.species : ['Information awaiting verification.']).map((s) => <span key={s} className="rounded-full bg-lime/30 px-2 py-0.5 text-xs text-forest">{s}</span>)}</div></div>
      <p className="text-xs text-ink/60">{loc.remarks}</p>
      <div className="grid gap-2">
        <button onClick={() => go('location/' + loc.id)} className="rounded-lg bg-forest px-3 py-2 text-sm font-medium text-white hover:bg-leaf">View Full Details</button>
        {exact(loc) ? <><a href={mapsView(loc)} target="_blank" rel="noreferrer" className="rounded-lg border border-forest/30 px-3 py-2 text-center text-sm font-medium text-forest hover:bg-forest/5">View on Google Maps</a><a href={directions(loc)} target="_blank" rel="noreferrer" className="rounded-lg border border-forest/30 px-3 py-2 text-center text-sm font-medium text-forest hover:bg-forest/5">Get Directions</a></> : <p className="rounded-lg bg-amber-50 p-2 text-xs text-amber-800">Google Maps navigation is disabled because this is not an exact verified site.</p>}
        <button onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-ink/70 hover:bg-black/5">Close Popup</button>
      </div></div></aside>;
}
