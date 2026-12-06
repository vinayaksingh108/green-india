import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import useGeo from '../hooks/useGeo';
import { go } from '../hooks/useHash';
import { exact, slug, STATUS } from '../utils/geo';
import STATES from '../data/states.json';
import LOCS from '../data/plantationLocations.json';
import Breadcrumb from '../components/Breadcrumb';
import RouteLink from '../components/RouteLink';
import TreeMarker from '../components/TreeMarker';
import LocationPopup from '../components/LocationPopup';
import LocationCard from '../components/LocationCard';
import MapSearch from '../components/MapSearch';
import SearchFilter, { DEF, applyFilters } from '../components/SearchFilter';
import { getPublishedSites } from '../lib/supabase';

const INDIA = L.latLngBounds([6, 68], [37.6, 97.5]);
const LAYERS = {
  street: { url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '© OpenStreetMap contributors' },
  sat: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: 'Imagery © Esri' },
};

// Smoothly zooms to a bounds (state/district) or a point (selected location).
function Fit({ bounds, point }) {
  const map = useMap();
  useEffect(() => {
    // Leaflet can measure a container before the route transition finishes.
    // Recalculate its size before fitting so a newly opened map is painted immediately.
    const frame = window.requestAnimationFrame(() => map.invalidateSize({ pan: false }));
    if (point) map.flyTo(point, 15, { duration: 1.2 });
    else if (bounds) map.flyToBounds(bounds, { padding: [24, 24], duration: 1.2 });
    return () => window.cancelAnimationFrame(frame);
  }, [bounds && bounds.toBBoxString(), point && point.join()]); // eslint-disable-line
  return null;
}

export default function ExploreMap({ seg }) {
  const st = STATES.find((s) => s.slug === seg[1]);
  const dSlug = st ? seg[2] : null;
  const locId = dSlug ? seg[3] : null;
  const states = useGeo('/geo/india-states.geojson');
  const dists = useGeo(st && st.districtsFile);
  const dFeat = dists && dists.features.find((f) => slug(f.properties.district) === dSlug);
  const [verifiedLocs, setVerifiedLocs] = useState([]);
  useEffect(() => { getPublishedSites().then(setVerifiedLocs).catch(() => setVerifiedLocs([])); }, []);
  const allLocs = useMemo(() => [...LOCS, ...verifiedLocs], [verifiedLocs]);
  const locs = useMemo(() => allLocs.filter((l) => slug(l.district) === dSlug), [allLocs, dSlug]);
  const sel = locs.find((l) => l.id === locId);
  const [f, setF] = useState(DEF);
  useEffect(() => setF(DEF), [dSlug]);
  const shown = useMemo(() => applyFilters(locs, f), [locs, f]); // one list drives markers AND cards
  const withData = useMemo(() => new Set(allLocs.map((l) => slug(l.district))), [allLocs]);
  const level = !st ? 0 : dFeat ? 2 : 1;
  const [layer, setLayer] = useState('street');
  const [mode, setMode] = useState(level === 2 ? 'sites' : 'coverage');
  const [toast, setToast] = useState('');
  const mapRef = useRef(null);

  const bounds = useMemo(() => level === 0 ? INDIA : level === 1 ? (dists ? L.geoJSON(dists).getBounds() : null) : L.geoJSON(dFeat).getBounds(), [level, dists, dFeat]);
  useEffect(() => { if (locId && mapRef.current) mapRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [locId]);
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2500); };

  const stateStyle = (f) => ({ color: '#fff', weight: 1, fillColor: STATES.some((s) => s.name === f.properties.st_nm) ? '#16A34A' : '#CBD5CC', fillOpacity: 0.95 });
  const onState = (f, l) => {
    const on = STATES.find((s) => s.name === f.properties.st_nm);
    l.bindTooltip(f.properties.st_nm + (on ? ' · Click to explore' : ' · Coming soon'), { sticky: true });
    l.on({ mouseover: (e) => e.target.setStyle({ fillColor: on ? '#A3E635' : '#94A39A', weight: 2 }), mouseout: (e) => e.target.setStyle(stateStyle(f)),
      click: () => (on ? go('explore/' + on.slug) : flash(f.properties.st_nm + ' is coming soon')) });
  };
  const distStyle = (f) => {
    const k = slug(f.properties.district), has = withData.has(k), me = k === dSlug;
    return { color: me ? '#14532D' : '#fff', weight: me ? 3 : 1, fillColor: level === 2 ? '#D5DDD6' : coverageColor[coverage(f.properties.district)], fillOpacity: level === 2 ? (me ? 0.1 : 0.2) : 0.9 };
  };
  const onDist = (f, l) => {
    const k = slug(f.properties.district), has = withData.has(k);
    l.bindTooltip(f.properties.district + (has ? ' · Records available' : ' · No records yet'), { sticky: true });
    l.on({ mouseover: (e) => e.target.setStyle({ fillColor: has ? '#A3E635' : '#B6C2B8', weight: 2 }), mouseout: (e) => e.target.setStyle(distStyle(f)),
      click: () => go(`explore/${st.slug}/${k}`) });
  };

  const crumbs = [{ label: 'India', href: '#/explore' }, st && { label: st.name, href: '#/explore/' + st.slug }, dFeat && { label: dFeat.properties.district }];
  const districtNames = [...new Set(allLocs.map((l) => l.district))];
  const coverage = (name) => districtNames.includes(name) ? 'under-review' : 'no-info';
  const coverageColor = { 'under-review': '#2563EB', contacted: '#EAB308', 'no-info': '#CBD5CC' };

  return <section className="min-h-screen bg-paper pb-16 pt-24">
    <div className="mx-auto max-w-7xl px-4">
      <Breadcrumb items={crumbs} />
      {(level === 1 || level === 2) && <button onClick={() => go(level === 2 ? 'explore/' + st.slug : 'explore')} className="mb-3 inline-flex items-center gap-1 rounded-full border border-forest/20 bg-white px-3 py-1.5 text-sm font-semibold text-forest shadow-sm hover:bg-lime/20">
        ← {level === 2 ? 'Back to Uttar Pradesh map' : 'Back to India map'}
      </button>}
      <h1 className="mb-1 font-display text-3xl font-bold text-forest">{level === 0 ? 'Explore India' : level === 1 ? st.name : dFeat.properties.district}</h1>
      <p className="mb-4 text-sm text-ink/70">{level === 0 ? 'Select Uttar Pradesh to begin. Other states are coming soon.' : level === 1 ? 'Green districts have plantation records. Select any district to zoom in.' : 'Each tree marks a district-level zone record at an approximate position. Exact site markers will replace it once verified.'}</p>
      <MapSearch />
      <div ref={mapRef} className="relative h-[72vh] min-h-[480px] scroll-mt-20 overflow-hidden rounded-3xl shadow-xl ring-1 ring-forest/10">
        <MapContainer bounds={INDIA} className="h-full w-full" style={{ background: '#E6F0E8' }} zoomSnap={0.25} minZoom={4}>
          <TileLayer key={layer} {...LAYERS[layer]} />
          {level === 0 && states && <GeoJSON key="states" data={states} style={stateStyle} onEachFeature={onState} />}
          {level > 0 && dists && <GeoJSON key={'d' + level + dSlug} data={dists} style={distStyle} onEachFeature={onDist} />}
          {level === 2 && mode === 'sites' && locs.filter((l) => l.lat != null && (shown.includes(l) || l.id === locId)).map((l) => <TreeMarker key={l.id} loc={l} selected={l.id === locId} onClick={() => go(`explore/${st.slug}/${dSlug}/${l.id}`)} />)}
          <Fit bounds={bounds} point={sel && exact(sel) ? [sel.lat, sel.lng] : null} />
        </MapContainer>
        <div className="absolute left-3 top-3 z-[1000] flex flex-wrap gap-1 rounded-xl bg-white/95 p-1 text-xs font-medium shadow">
          <button onClick={() => setMode('coverage')} className={`rounded-lg px-3 py-2 ${mode === 'coverage' ? 'bg-forest text-white' : 'text-forest'}`}>District coverage</button>
          <button onClick={() => setMode('sites')} className={`rounded-lg px-3 py-2 ${mode === 'sites' ? 'bg-forest text-white' : 'text-forest'}`}>Plantation sites</button>
          <button aria-label="Toggle full-screen map" onClick={() => mapRef.current?.requestFullscreen?.()} className="rounded-lg px-3 py-2 text-forest hover:bg-forest/10">Full screen</button>
        </div>
        <div className="pointer-events-none absolute left-3 top-16 z-[1000] max-w-xs rounded-lg bg-white/90 px-3 py-2 text-xs text-ink/70 shadow">{mode === 'coverage' ? 'District colour shows information availability only; it never means planting permission.' : 'Markers represent proposed records. Exact Google Maps navigation appears only for exact verified coordinates.'}</div>
        {level === 2 && <div className="absolute bottom-6 right-3 z-[1000] flex overflow-hidden rounded-lg bg-white text-xs font-medium shadow max-md:hidden">
          {[['street', 'Map'], ['sat', 'Satellite']].map(([k, l]) => <button key={k} onClick={() => setLayer(k)} className={`px-3 py-2 ${layer === k ? 'bg-forest text-white' : 'text-forest'}`}>{l}</button>)}</div>}
        {level === 1 && mode === 'coverage' && <div className="absolute bottom-6 left-3 z-[1000] rounded-xl bg-white/95 p-3 text-xs shadow backdrop-blur"><p className="mb-1 font-semibold text-forest">Coverage legend</p><p className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-blue-600" />Records under review</p><p className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-yellow-500" />Authorities contacted</p><p className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-slate-300" />No information available</p></div>}
        {level === 2 && mode === 'sites' && <div className="absolute bottom-6 left-3 z-[1000] rounded-xl bg-white/90 p-3 text-xs shadow backdrop-blur">
          {Object.values(STATUS).map((s) => <p key={s.label} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.label}</p>)}</div>}
        {toast && <div role="status" className="absolute left-1/2 top-14 z-[1000] -translate-x-1/2 rounded-full bg-forest px-4 py-2 text-sm text-white shadow-lg">{toast}</div>}
          {((level === 0 && !states) || (level > 0 && !dists)) && <div className="absolute inset-0 z-[900] grid place-items-center bg-paper/60"><p className="rounded-xl bg-white px-4 py-3 text-sm text-ink shadow">Loading map data…</p></div>}
        {sel && <LocationPopup loc={sel} onClose={() => go(`explore/${st.slug}/${dSlug}`)} />}
      </div>

      {level === 1 && <div className="mt-5 flex flex-wrap items-center gap-2 text-sm"><span className="text-ink/60">Districts with records:</span>
        {districtNames.map((n) => <RouteLink key={n} href={`#/explore/${st.slug}/${slug(n)}`} className="rounded-full bg-lime/30 px-3 py-1 font-medium text-forest hover:bg-lime/60">{n}</RouteLink>)}</div>}

      {level === 2 && <div className="mt-12">
        <h2 className="font-display text-2xl font-bold text-forest">Plantation locations in {dFeat.properties.district}</h2>
        <SearchFilter locs={locs} f={f} setF={setF} shown={shown} />
        {shown.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((l) => <LocationCard key={l.id} loc={l} />)}</div>
          : <p className="rounded-2xl bg-white p-8 text-center text-ink/70 ring-1 ring-forest/10">{locs.length ? 'No locations match these filters.' : 'No plantation records for this district yet.'} <RouteLink className="font-medium text-leaf underline" href={'#/explore/' + st.slug}>Back to {st.name}</RouteLink></p>}
      </div>}
    </div></section>;
}
