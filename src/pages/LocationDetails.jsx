import { useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import useGeo from '../hooks/useGeo';
import STATES from '../data/states.json';
import LOCS from '../data/plantationLocations.json';
import { directions, exact, fieldOrAwaiting, fmt, mapPath, mapsView } from '../utils/geo';
import Breadcrumb from '../components/Breadcrumb';
import StatusBadge from '../components/StatusBadge';
import Photo from '../components/Photo';
import RouteLink from '../components/RouteLink';
import TreeMarker from '../components/TreeMarker';
import { speciesFor, useLabel } from '../utils/planting';

export default function LocationDetails({ id }) {
  const l = LOCS.find((x) => x.id === id);
  const [copied, setCopied] = useState(false);
  const dists = useGeo(STATES[0].districtsFile);
  const feat = dists && l && !exact(l) ? dists.features.find((f) => f.properties.district === l.district) : null;
  if (!l) return <section className="grid min-h-screen place-items-center pt-24"><p>Location not found. <RouteLink className="text-leaf underline" href="#/explore">Back to map</RouteLink></p></section>;
  const share = () => { navigator.clipboard?.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const facts = [['District', l.district], ['Tehsil / block', fieldOrAwaiting(l.block)], ['Village / ward', fieldOrAwaiting(l.village)], ['Coordinates', exact(l) ? `${l.lat}, ${l.lng}` : 'District-level zone (marker is approximate)'], ['Planning area', fmt(l.areaHa) + ' ha'], ['Planting habitat', useLabel(l)], ['Land ownership', fieldOrAwaiting(l.landOwnership)], ['Responsible authority', fieldOrAwaiting(l.responsibleAuthority)], ['Permission', fieldOrAwaiting(l.permissionNotes)], ['Plantation season', fieldOrAwaiting(l.season)], ['Last verification', fieldOrAwaiting(l.lastVerified)], ['Source / evidence', l.source]];
  return <section className="bg-paper pb-16 pt-24"><div className="mx-auto max-w-5xl px-4">
    <Breadcrumb items={[{ label: 'India', href: '#/explore' }, { label: 'Uttar Pradesh', href: '#/explore/uttar-pradesh' }, { label: l.district, href: '#/' + mapPath({ ...l, id: '' }).replace(/\/$/, '') }, { label: l.name }]} />
    <Photo loc={l} className="h-64 rounded-3xl md:h-80" />
    <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div><StatusBadge loc={l} /><h1 className="mt-2 font-display text-3xl font-bold text-forest">{l.name}</h1><p className="text-ink/70">{l.district}, Uttar Pradesh</p></div>
      <div className="flex flex-wrap gap-2">
        <RouteLink href={'#/' + mapPath(l)} className="rounded-lg bg-forest px-4 py-2 text-sm font-medium text-white hover:bg-leaf">View on Map</RouteLink>
        {exact(l) ? <><a href={mapsView(l)} target="_blank" rel="noreferrer" className="rounded-lg border border-forest/30 px-4 py-2 text-sm font-medium text-forest hover:bg-forest/5">View on Google Maps</a><a href={directions(l)} target="_blank" rel="noreferrer" className="rounded-lg border border-forest/30 px-4 py-2 text-sm font-medium text-forest hover:bg-forest/5">Get Directions</a></> : <span className="rounded-lg bg-amber-50 px-4 py-2 text-xs text-amber-800">Exact navigation unavailable: approximate district record</span>}
        <button onClick={share} className="rounded-lg border border-forest/30 px-4 py-2 text-sm font-medium text-forest hover:bg-forest/5">{copied ? 'Link copied' : 'Share'}</button></div></div>
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <dl className="divide-y divide-forest/10 rounded-2xl bg-white ring-1 ring-forest/10">{facts.map(([k, v]) => <div key={k} className="flex justify-between gap-4 p-3 text-sm"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</dl>
        <div><h2 className="font-display text-lg font-semibold text-forest">Suggested tree species</h2><p className="mt-1 text-xs text-ink/60">Shortlist for site screening; confirm soil, water regime, native status and permissions before planting.</p><div className="mt-2 flex flex-wrap gap-2">{speciesFor(l).map((s) => <span key={s} className="rounded-full bg-lime/30 px-3 py-1 text-sm text-forest">{s}</span>)}</div></div>
        <div><h2 className="font-display text-lg font-semibold text-forest">Environmental importance</h2><p className="mt-1 text-sm text-ink/80">{l.importance}</p></div>
        <div><h2 className="font-display text-lg font-semibold text-forest">Access and maintenance</h2><p className="mt-1 text-sm text-ink/80">{fieldOrAwaiting(l.maintenance)}</p></div>
        <div><h2 className="font-display text-lg font-semibold text-forest">Remarks</h2><p className="mt-1 text-sm text-ink/80">{l.remarks}</p></div>
      </div>
      {!exact(l) ? (feat ? <MapContainer bounds={L.geoJSON(feat).getBounds()} scrollWheelZoom={false} className="h-80 rounded-2xl shadow ring-1 ring-forest/10 md:h-full md:min-h-[420px]"><TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" /><GeoJSON data={feat} style={{ color: '#14532D', weight: 3, fillColor: '#16A34A', fillOpacity: 0.15 }} />{l.lat != null && <TreeMarker loc={l} selected />}</MapContainer> : <div className="h-80 rounded-2xl bg-forest/5 md:min-h-[420px]" />) : <MapContainer center={[l.lat, l.lng]} zoom={15} scrollWheelZoom={false} className="h-80 rounded-2xl shadow ring-1 ring-forest/10 md:h-full md:min-h-[420px]">
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" /><TreeMarker loc={l} selected /></MapContainer>}
    </div></div></section>;
}
