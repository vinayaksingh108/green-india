import districts from '../data/districtNames.json';
import { useLanguage } from '../hooks/useLanguage';
import { habitats } from './Guide';
import { labelFor } from './StatusBadge';
import { ACTIVITY, PERMISSION, VERIFICATION, activityFor, permissionFor, verificationFor } from '../utils/geo';
import { useFor } from '../utils/planting';
export const DEF = { q: '', cat: 'all', status: 'all', permission: 'all', verification: 'all', authority: 'all', season: 'all', species: 'all', sort: 'none' };
export const applyFilters = (locs, f) => {
  const r = locs.filter((l) => (!f.q || `${l.name} ${l.district} ${districts[l.district]} ${l.block} ${l.ward} ${l.nameHi||""} ${l.khasra||""} ${l.responsibleAuthority||""} ${l.landCategory} ${l.village || ''}`.toLowerCase().includes(f.q.toLowerCase())) && (f.cat === 'all' || useFor(l) === f.cat) && (f.status === 'all' || activityFor(l) === f.status) && (f.permission === 'all' || permissionFor(l) === f.permission) && (f.verification === 'all' || verificationFor(l) === f.verification) && (f.authority === 'all' || (l.responsibleAuthority || 'awaiting') === f.authority) && (f.season === 'all' || (l.season || 'awaiting') === f.season) && (f.species === 'all' || (l.species || []).includes(f.species)));
  return f.sort === 'none' ? r : [...r].sort((a, b) => (f.sort === 'asc' ? a.areaHa - b.areaHa : b.areaHa - a.areaHa));
};
const COLS = ['id', 'name', 'district', 'lat', 'lng', 'areaHa', 'landCategory', 'landUse', 'capacity', 'status', 'activityStatus', 'permissionStatus', 'verificationStatus', 'responsibleAuthority', 'season', 'source', 'precision'];
export const downloadCsv = (rows) => {
  const q = v => '"' + String(v).replace(/^[=+@-]/, char => "'" + char).replace(/"/g, '""') + '"';
  const csv = [[...COLS, 'species', 'data_note'].join(',')].concat(rows.map((l) => [...COLS.map((c) => q(l[c] ?? '')), q((l.species||[]).join('; ')), q('Confirm access and permission before planting')].join(','))).join('\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'plantation-locations.csv' });
  a.click(); URL.revokeObjectURL(a.href);
};
export default function SearchFilter({locs,f,setF,shown}){
  const {bi}=useLanguage();
  const unique=values=>[...new Set(values)].sort().map(v=>[v,v==='awaiting'?bi('Awaiting verification','पुष्टि शेष'):v]);
  const statuses=group=>Object.keys(group).map(k=>[k,labelFor(group,k,bi)]);
  const fields=[
    ['cat',bi('Landscape','भूभाग'),[...new Set(locs.map(useFor))].map(k=>[k,habitats[k]?bi(...habitats[k]):bi('Other','अन्य')])],
    ['species',bi('Tree species','वृक्ष प्रजाति'),unique(locs.flatMap(l=>l.species||[]))],
    ['permission',bi('Permission','अनुमति'),statuses(PERMISSION)],
    ['verification',bi('Verification','सत्यापन'),statuses(VERIFICATION)],
    ['status',bi('Activity','गतिविधि'),statuses(ACTIVITY)],
    ['season',bi('Season','मौसम'),unique(locs.map(l=>l.season||'awaiting'))],
    ['authority',bi('Authority','प्राधिकरण'),unique(locs.map(l=>l.responsibleAuthority||'awaiting'))],
    ['sort',bi('Area','क्षेत्रफल'),[['desc',bi('Largest first','बड़े पहले')],['asc',bi('Smallest first','छोटे पहले')]]]
  ];
  return <div className="form-grid filters">
    {fields.map(([key,title,values])=><label key={key}>{title}<select value={f[key]} onChange={e=>setF({...f,[key]:e.target.value})}>
      <option value={DEF[key]}>{key==='sort'?bi('Default','मूल क्रम'):bi('All','सभी')}</option>
      {values.map(([value,label])=><option key={value} value={value}>{label}</option>)}
    </select></label>)}
    <button className="text-link" onClick={()=>setF(DEF)}>{bi('Reset','रीसेट')}</button>
    <button className="text-link" disabled={!shown.length} onClick={()=>downloadCsv(shown)}>{bi('Download CSV','CSV डाउनलोड')}</button>
  </div>;
}
