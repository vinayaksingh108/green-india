import { ACTIVITY, PERMISSION, VERIFICATION, activityFor, permissionFor, verificationFor, fmt } from '../utils/geo';
import { LAND_USE, useFor } from '../utils/planting';
export const DEF = { q: '', cat: 'all', status: 'all', permission: 'all', verification: 'all', authority: 'all', season: 'all', species: 'all', sort: 'none' };
export const applyFilters = (locs, f) => {
  const r = locs.filter((l) => (!f.q || `${l.name} ${l.district} ${l.landCategory} ${l.village || ''}`.toLowerCase().includes(f.q.toLowerCase())) && (f.cat === 'all' || useFor(l) === f.cat) && (f.status === 'all' || activityFor(l) === f.status) && (f.permission === 'all' || permissionFor(l) === f.permission) && (f.verification === 'all' || verificationFor(l) === f.verification) && (f.authority === 'all' || (l.responsibleAuthority || 'awaiting') === f.authority) && (f.season === 'all' || (l.season || 'awaiting') === f.season) && (f.species === 'all' || (l.species || []).includes(f.species)));
  return f.sort === 'none' ? r : [...r].sort((a, b) => (f.sort === 'asc' ? a.areaHa - b.areaHa : b.areaHa - a.areaHa));
};
const COLS = ['id', 'name', 'district', 'lat', 'lng', 'areaHa', 'landCategory', 'landUse', 'capacity', 'status', 'activityStatus', 'permissionStatus', 'verificationStatus', 'responsibleAuthority', 'season', 'source', 'precision'];
export const downloadCsv = (rows) => {
  const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [[...COLS, 'species', 'data_note'].join(',')].concat(rows.map((l) => [...COLS.map((c) => q(l[c] ?? '')), q(l.species.join('; ')), q('Zone-level data; verify with Forest Dept before field use')].join(','))).join('\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'plantation-locations.csv' });
  a.click(); URL.revokeObjectURL(a.href);
};
const sel = 'rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm';
export default function SearchFilter({ locs, f, setF, shown }) {
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const cats = [...new Set(locs.map(useFor))];
  const authorities = [...new Set(locs.map((l) => l.responsibleAuthority || 'awaiting'))];
  const seasons = [...new Set(locs.map((l) => l.season || 'awaiting'))];
  const species = [...new Set(locs.flatMap((l) => l.species || []))];
  return <div className="mb-5 space-y-3">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input value={f.q} onChange={set('q')} placeholder="Search by location name" aria-label="Search locations" className={sel} />
      <select value={f.cat} onChange={set('cat')} aria-label="Planting habitat" className={sel}><option value="all">All planting habitats</option>{cats.map((c) => <option key={c} value={c}>{LAND_USE[c]?.label || c}</option>)}</select>
      <select value={f.status} onChange={set('status')} aria-label="Activity status" className={sel}><option value="all">All activity statuses</option>{Object.entries(ACTIVITY).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
      <select value={f.permission} onChange={set('permission')} aria-label="Permission status" className={sel}><option value="all">All permission statuses</option>{Object.entries(PERMISSION).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
      <select value={f.verification} onChange={set('verification')} aria-label="Verification status" className={sel}><option value="all">All verification statuses</option>{Object.entries(VERIFICATION).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select>
      <select value={f.authority} onChange={set('authority')} aria-label="Responsible authority" className={sel}><option value="all">All responsible authorities</option>{authorities.map((a) => <option key={a} value={a}>{a === 'awaiting' ? 'Information awaiting verification' : a}</option>)}</select>
      <select value={f.season} onChange={set('season')} aria-label="Plantation season" className={sel}><option value="all">All plantation seasons</option>{seasons.map((s) => <option key={s} value={s}>{s === 'awaiting' ? 'Information awaiting verification' : s}</option>)}</select>
      <select value={f.species} onChange={set('species')} aria-label="Tree species" className={sel}><option value="all">All tree species</option>{species.map((s) => <option key={s}>{s}</option>)}</select>
      <select value={f.sort} onChange={set('sort')} aria-label="Sort by land area" className={sel}><option value="none">Sort: default</option><option value="desc">Land area: high to low</option><option value="asc">Land area: low to high</option></select>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink/70">
      <span>{shown.length} of {locs.length} records · {fmt(shown.reduce((a, l) => a + l.areaHa, 0))} ha in planning records · map markers follow these filters</span>
      <span className="flex gap-2"><button onClick={() => setF(DEF)} className="rounded-lg px-3 py-1.5 hover:bg-black/5">Reset</button>
        <button onClick={() => downloadCsv(shown)} disabled={!shown.length} className="rounded-lg border border-forest/30 px-3 py-1.5 font-medium text-forest hover:bg-forest/5 disabled:opacity-40">Download CSV</button></span>
    </div></div>;
}
