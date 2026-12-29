import { useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import { Copy, Map, Flag, Navigation, MapPin } from 'lucide-react';
import useGeo from '../hooks/useGeo';
import useRecords from '../hooks/useRecords';
import { useLanguage } from '../hooks/useLanguage';
import { directions, exact, fmt, mapPath, mapsView, slug, validPoint } from '../utils/geo';
import { Link, Head, Empty, up } from '../components/Guide';
import StatusBadge from '../components/StatusBadge';
import TreeMarker from '../components/TreeMarker';
import { Fit } from './ExploreMap';

export default function LocationDetails({id}){
  const {bi,t}=useLanguage();
  const {records,loading,failed}=useRecords();
  const l=records.find(x=>x.id===id&&!x.sensitive);
  const [notice,setNotice]=useState('');
  const districts=useGeo('/geo/up-districts.geojson');
  const district=districts?.features.find(f=>f.properties.district===l?.district);
  if(!l)return <div className="wrap page"><Empty title={loading?bi('Loading…','खुल रहा है…'):failed?bi('Records unavailable','अभिलेख अनुपलब्ध'):bi('Record unavailable','अभिलेख उपलब्ध नहीं है')} action={<Link className="btn primary" to={up}>{t('explore')}</Link>}/></div>;
  const precise=exact(l);
  const point=precise?[l.lat,l.lng]:null;
  const bounds=district&&L.geoJSON(district).getBounds();
  const copy=async value=>{
    try{await navigator.clipboard.writeText(value);setNotice(bi('Copied to clipboard','कॉपी हो गया'))}
    catch{setNotice(value)}
  };
  const fields=[
    ['District','ज़िला',l.district],['Tehsil / block','तहसील / ब्लॉक',l.block],['Village / ward','गाँव / वार्ड',l.village],
    ['Khasra','खसरा',l.khasra],['Work circle','वर्क सर्किल',l.workCircle],['Pond area','तालाब का क्षेत्रफल',l.pondAreaHa!=null?l.pondAreaHa+' ha':l.reportedArea?l.reportedArea+' (unit not specified in letter)':null],
    ['Precision','सटीकता',l.precision==='village-reference'?bi('Village reference; no exact coordinates provided','गाँव का संदर्भ; सटीक निर्देशांक उपलब्ध नहीं'):precise?point.join(', '):l.precision==='community-point'?bi('Community-confirmed coordinates','समुदाय द्वारा पुष्टि किए गए निर्देशांक')+': '+l.lat+', '+l.lng:bi('District only','केवल ज़िला')],
    ['Land category','भूमि श्रेणी',l.landCategory],['Planning area','योजना क्षेत्र',l.areaHa!=null?fmt(l.areaHa)+' ha':null],
    ['Ownership','स्वामित्व',l.landOwnership],['Authority','प्राधिकरण',l.responsibleAuthority],['Approvals','स्वीकृतियाँ',l.permissionNotes],
    ['Permitted species','अनुमत प्रजातियाँ',l.permittedSpecies?.join(', ')],['Restrictions','प्रतिबंध',l.restrictions],
    ['Season','मौसम',l.season],['Maintenance','देखभाल',l.maintenance],['Last verified','अंतिम सत्यापन',l.lastVerified],['Source','स्रोत',l.source]
  ];
  return <section className="wrap page">
    <Link className="text-link" to={up+'/'+slug(l.district)}>{bi('Back to district','ज़िले पर वापस')}</Link>
    <Head title={l.nameHi?bi(l.name,l.nameHi):l.name} action={<Link to={mapPath(l)} icon={Map} className="btn primary">{t('explore')}</Link>}>{l.descriptionHi?bi(l.description,l.descriptionHi):l.description}</Head>
    <div className="split">
      <article className="panel prose">
        <h2>{bi('Access & permission','पहुँच और अनुमति')}</h2>
        <StatusBadge loc={l}/>
        <p className="notice">{l.accessRestrictions|| (l.precision==='village-reference'?bi('No exact coordinates or planting permission were provided. Confirm the specific plot and approval with the responsible authority.','सटीक निर्देशांक या रोपण अनुमति नहीं दी गई है। संबंधित प्राधिकरण से भूमि और अनुमति की पुष्टि करें।'):l.precision==='community-point'?bi('Coordinates were confirmed by the submitter. Plantation permission and access require authority confirmation.','निर्देशांक की पुष्टि सुझावकर्ता ने की है। रोपण अनुमति और पहुँच की पुष्टि संबंधित प्राधिकरण से आवश्यक है।'):precise?bi('Confirm access conditions and any required approvals before visiting.','जाने से पहले पहुँच की शर्तें व आवश्यक अनुमति जाँचें।'):bi('This record covers a district. Directions are unavailable until an exact site is verified.','यह ज़िला संदर्भ है। सही स्थान का सत्यापन होने तक रास्ता उपलब्ध नहीं है।'))}</p>
        {(point||bounds)&&<MapContainer key={id} center={point||bounds.getCenter()} zoom={8} zoomSnap={.25} scrollWheelZoom={false} className="detail-map">
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors"/>
          {district&&!point&&<GeoJSON data={district} style={{color:'#17533c',weight:2}}/>}
          {validPoint(l)&&<TreeMarker loc={l} selected/>}<Fit point={point} bounds={bounds}/>
        </MapContainer>}
        <div className="buttons">{precise&&<>
          <a href={mapsView(l)} target="_blank" rel="noreferrer" className="btn primary"><MapPin size={18}/> {bi('View on Google Maps','Google Maps पर देखें')}</a>
          <a href={directions(l)} target="_blank" rel="noreferrer" className="btn secondary"><Navigation size={18}/>{bi('Get Directions','रास्ता देखें')}</a>
          <button className="text-link" onClick={()=>copy(point.join(', '))}>{bi('Copy coordinates','निर्देशांक कॉपी करें')}</button>
        </>}
        <button className="text-link" onClick={()=>copy(window.location.href)}><Copy size={17}/>{bi('Copy share link','लिंक कॉपी करें')}</button></div>
        {notice&&<p role="status">{notice}</p>}
        {l.species?.length>0&&<><h3>{bi('Species to assess','विचारणीय प्रजातियाँ')}</h3><p>{l.species.join(' · ')}</p><Link to="species" className="text-link">{t('species')}</Link></>}
        {l.recommendation&&<><h3>{bi('Planting assessment','रोपण का आकलन')}</h3><p>{bi(l.recommendation,l.recommendationHi)}</p><a className="text-link" href="https://moef.gov.in/uploads/2024/04/NPCA-guidelines-2024-Wetlands.pdf" target="_blank" rel="noreferrer">{bi('National wetland guidelines','राष्ट्रीय आर्द्रभूमि दिशानिर्देश')}</a></>}
        {l.context&&<><h3>{bi('Current status','वर्तमान स्थिति')}</h3><p>{l.context}</p><a href={l.contextUrl} target="_blank" rel="noreferrer" className="text-link">{bi('Read the 2026 report','2026 की रिपोर्ट पढ़ें')}</a></>}
        {l.importance&&<><h3>{bi('Ecology','पारिस्थितिकी')}</h3><p>{l.importance}</p></>}
        {l.remarks&&<><h3>{bi('Field notes','क्षेत्रीय टिप्पणी')}</h3><p>{l.remarks}</p></>}
      </article>
      <div className="panel prose">
        <h2>{bi('Record details','अभिलेख विवरण')}</h2>
        <dl className="facts">{fields.map(([key,hi,value])=><div key={key}><dt>{bi(key,hi)}</dt><dd>{value||bi('Information awaiting verification.','जानकारी का सत्यापन शेष है।')}</dd></div>)}</dl>
        {l.sourceUrl&&<p><a className="text-link" target="_blank" rel="noreferrer" href={l.sourceUrl}>{bi('Read the original authority letter','मूल प्राधिकरण पत्र पढ़ें')}</a>{l.sourceNote&&<span className="hint">{l.sourceNote}</span>}</p>}
        <Link className="text-link" to={'contact/'+id} icon={Flag}>{bi('Report incorrect information','गलत जानकारी की रिपोर्ट करें')}</Link>
      </div>
    </div>
  </section>;
}
