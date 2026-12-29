import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, ZoomControl } from 'react-leaflet';
import { Maximize, Minimize, LocateFixed, Search, MapPinned, ListFilter, MapPinPlus, ChevronLeft, ChevronRight, Layers, Info } from 'lucide-react';
import L from 'leaflet';
import useGeo from '../hooks/useGeo';
import { go } from '../hooks/useHash';
import useRecords from '../hooks/useRecords';
import { useLanguage } from '../hooks/useLanguage';
import { exact, validPoint, mapPath, slug, PERMISSION, verificationFor } from '../utils/geo';
import { Link, up, habitats } from '../components/Guide';
import TreeMarker from '../components/TreeMarker';
import LocationPopup from '../components/LocationPopup';
import LocationCard from '../components/LocationCard';
import SearchFilter, { DEF, applyFilters } from '../components/SearchFilter';
import { labelFor } from '../components/StatusBadge';
import names from '../data/districtNames.json';
import STATES from '../data/states.json';

const INDIA=L.latLngBounds([6,68],[37.6,97.5]);
const layers={
  street:{url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'},
  sat:{url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',attribution:'Imagery © Esri and contributors'}
};
const palette=['#dae1d6','#68a385','#17533c'];

export function Fit({bounds,point,reset}){
  const map=useMap();
  const box=bounds?.toBBoxString(),coords=point?.join();
  useEffect(()=>{
    let frame;
    const refit=()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        map.invalidateSize({pan:false});
        if(point)map.setView(point,15,{animate:false});
        else if(bounds)map.fitBounds(bounds,{paddingTopLeft:[18,45],paddingBottomRight:[18,22],animate:false});
      });
    };
    const observer=new ResizeObserver(refit);
    observer.observe(map.getContainer());
    refit();
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[map,box,coords,reset]);
  return null;
}

export default function ExploreMap({seg}){
  const {bi,lang,t}=useLanguage();
  const india=seg[1]!=='uttar-pradesh';
  const states=useGeo(india?'/geo/india-states.geojson':null);
  const districts=useGeo(STATES[0].districtsFile);
  const feature=!india&&districts?.features.find(f=>slug(f.properties.district)===seg[2]);
  const district=feature?.properties?.district;
  const sites=!india&&(!!district||seg[2]==='records');
  const selectedId=district&&seg[3];
  const habitat=seg[2]==='records'&&Object.hasOwn(habitats,seg[3])?seg[3]:'all';
  const [f,setF]=useState({...DEF,cat:habitat});
  const [search,setSearch]=useState('');
  const [layer,setLayer]=useState('street');
  const [full,setFull]=useState(false);
  const [reset,recenter]=useState(0);
  const [info,setInfo]=useState('');
  const [filters,setFilters]=useState(false);
  const {records,loading,failed}=useRecords();
  const list=useRef(),mapBox=useRef();
  const districtPath=up+'/'+seg[2];
  const display=d=>bi(d,names[d]||d);
  const byName=useMemo(()=>records.reduce((all,l)=>{(all[l.district]??=[]).push(l);return all},Object.create(null)),[records]);
  const coverage=d=>!byName[d]?0:byName[d].some(l=>verificationFor(l)==='verified')?2:1;
  const locs=district?(byName[district]||[]):records;
  const selected=locs.find(l=>l.id===selectedId&&!l.sensitive);
  const q=search.trim().toLowerCase();
  const shown=applyFilters(locs,{...f,q});
  const results=Object.keys(names).filter(d=>(d+' '+names[d]).toLowerCase().includes(q));
  const title=india?bi('India','भारत'):district?display(district):bi('Uttar Pradesh','उत्तर प्रदेश');
  const bounds=useMemo(()=>india?INDIA:districts?L.geoJSON(feature||districts).getBounds():null,[india,feature,districts]);
  useEffect(()=>{
    setF({...DEF,cat:habitat});setSearch('');setFilters(false);setInfo('');
    if(list.current)list.current.scrollTop=0;
    window.scrollTo(0,0);
  },[seg[1],seg[2],habitat]);
  useEffect(()=>{
    if(selectedId)mapBox.current?.scrollIntoView({block:'nearest'});
  },[selectedId]);
  useEffect(()=>{
    if(!full)return;
    const close=e=>{if(e.key==='Escape')setFull(false)};
    document.body.style.overflow='hidden';
    window.addEventListener('keydown',close);
    return ()=>{document.body.style.overflow='';window.removeEventListener('keydown',close)};
  },[full]);
  const style=feature=>{
    const d=feature.properties.district;
    const current=d===district;
    const show=india?feature.properties.st_nm==='Uttar Pradesh':!sites&&(!q||results.includes(d));
    return {color:current?'#155333':sites?'#598166':'#fff',weight:current?3:1.3,fillColor:india?(show?palette[1]:palette[0]):palette[coverage(d)],fillOpacity:sites?(current ? .1 : .23):show?(layer==='sat' ? .54 : .91):.36};
  };
  const bind=(feature,path)=>{
    const d=feature.properties.district,state=feature.properties.st_nm;
    path.bindTooltip(d?display(d)+' · '+(byName[d]?.length||0)+' '+bi(byName[d]?.length===1?'record':'records','अभिलेख'):state,{sticky:true});
    path.on({
      mouseover:()=>path.setStyle({weight:2,color:'#835011'}),
      mouseout:()=>path.setStyle(style(feature)),
      click:()=>d?go(up+'/'+slug(d)):state==='Uttar Pradesh'?go(up):setInfo(bi('Only Uttar Pradesh is covered in this pilot.','यह पायलट अभी केवल उत्तर प्रदेश में है।'))
    });
  };
  const legend=sites?Object.entries(PERMISSION).map(([k,v])=>[v.color,labelFor(PERMISSION,k,bi)]):
    india?[[palette[1],bi('Pilot state','पायलट राज्य')]]: [
    [palette[1],bi('Records available','अभिलेख उपलब्ध')],[palette[0],bi('No records','कोई अभिलेख नहीं')],
    ...(records.some(l=>verificationFor(l)==='verified')?[[palette[2],bi('Verified records','सत्यापित अभिलेख')]]:[])];
  const resetFilters=()=>{setF(DEF);setSearch('');if(habitat!=='all')go(up+'/records')};
  const back=district?up:sites?up:'explore';
  const backLabel=back===up?bi('Back to Uttar Pradesh map','उत्तर प्रदेश मानचित्र पर वापस'):bi('Back to India map','भारत के मानचित्र पर वापस');
  const matches=sites?shown.length:results.length;
  const fullscreen=full?bi('Exit full screen','पूर्ण स्क्रीन से बाहर'):bi('Full screen','पूर्ण स्क्रीन');
  return <section className={'atlas wrap'+(full?' expanded':'')}>
    <div className="between map-title"><div>
      <nav aria-label={bi('Map path','मानचित्र पथ')}><Link to="explore">{bi('India','भारत')}</Link>{!india&&<><ChevronRight size={14}/><Link to={up}>{bi('Uttar Pradesh','उत्तर प्रदेश')}</Link></>}{district&&<><ChevronRight size={14}/>{title}</>}</nav>
      <h1>{title}</h1></div>
      {!india&&<Link className="btn secondary" to={back} icon={ChevronLeft}>{backLabel}</Link>}
    </div>
    <div className="atlas-grid">
      <div className="map-search">
        <div className="segmented">
          <Link to={up} aria-current={!sites&&!india?'page':undefined} icon={Layers}>{bi('Districts','ज़िले')}</Link>
          <Link to={up+'/records'} aria-current={sites?'page':undefined} icon={MapPinned}>{bi('Site records','स्थान अभिलेख')}</Link>
        </div>
        <form onSubmit={e=>{e.preventDefault();if(matches)go(sites?mapPath(shown[0]):up+'/'+slug(results[0]))}}>
          <label className="search"><Search size={18}/><input type="search" value={search} onChange={e=>{setSearch(e.target.value);if(selectedId)go(districtPath)}} placeholder={sites?bi('District, locality or site','ज़िला, इलाका या स्थान'):bi('Find a district · ज़िला खोजें','ज़िला खोजें · Find a district')} aria-label={bi('Search map','मानचित्र खोजें')}/></label>
        </form>
        <div className="between list-summary"><span role="status">{matches} {sites?bi(matches===1?'record':'records','अभिलेख'):bi(matches===1?'district':'districts',matches===1?'ज़िला':'ज़िले')}</span>
          {sites&&<button aria-expanded={filters} onClick={()=>setFilters(!filters)}><ListFilter size={16}/>{bi('Filters','फ़िल्टर')}</button>}</div>
        {sites&&f.cat!=='all'&&<button className="text-link" onClick={resetFilters}>{habitats[f.cat]?bi(...habitats[f.cat]):f.cat} ×</button>}
        {filters&&sites&&<SearchFilter locs={locs} shown={shown} f={f} setF={newF=>{setF(newF);if(selectedId)go(districtPath)}}/>}
      </div>
      <div className="district-list" ref={list}>
        {!matches&&<div className="no-results"><p>{bi('No matching records here.','यहाँ कोई मिलान नहीं है।')}</p><button className="text-link" onClick={resetFilters}>{bi('Clear search and filters','खोज और फ़िल्टर हटाएँ')}</button></div>}
        {sites?shown.map(l=><LocationCard key={l.id} loc={l}/>):results.map(d=><Link key={d} to={up+'/'+slug(d)} className="district-row">
          <i style={{background:palette[coverage(d)]}}/><span>{display(d)} <small>{bi(names[d],d)}</small></span><ChevronRight size={16}/>
        </Link>)}
        {sites&&<Link className="text-link suggest-link" to={'suggest/'+(district?slug(district):'')} icon={MapPinPlus}>{t('suggest')}</Link>}
      </div>
      <div className="map-pane" ref={mapBox}>
        <div className="map-canvas">
          <MapContainer bounds={bounds||INDIA} boundsOptions={{paddingTopLeft:[18,45],paddingBottomRight:[18,22]}} zoomSnap={.25} minZoom={2} zoomControl={false} className="map-view">
            <ZoomControl position="bottomright"/>
            <TileLayer updateWhenIdle keepBuffer={1} key={layer} {...layers[layer]}/>
            {(india?states:districts)&&<GeoJSON key={[india,sites,district,records.length,lang,layer,sites?'':q].join('-')} data={india?states:districts} style={style} onEachFeature={bind}/>}
            {sites&&shown.filter(l=>validPoint(l)&&!l.sensitive).map(l=><TreeMarker key={l.id} loc={l} selected={l===selected} onClick={()=>go(mapPath(l))}/>)}
            <Fit bounds={bounds} point={selected&&exact(selected)?[selected.lat,selected.lng]:null} reset={reset}/>
          </MapContainer>
          <div className="map-layers">{[['street',bi('Map','नक्शा')],['sat',bi('Satellite','उपग्रह')]].map(([id,text])=><button key={id} aria-pressed={layer===id} onClick={()=>setLayer(id)}>{text}</button>)}</div>
          <div className="map-buttons">
            <button title={fullscreen} aria-label={fullscreen} onClick={()=>setFull(!full)}>{full?<Minimize/>:<Maximize/>}</button>
            <button title={bi('Recenter','पुनः केंद्रित करें')} aria-label={bi('Recenter','पुनः केंद्रित करें')} onClick={()=>recenter(n=>n+1)}><LocateFixed/></button>
          </div>
          {info&&<button className="map-toast" onClick={()=>setInfo('')}>{info} ×</button>}
          {selected&&<LocationPopup loc={selected} onClose={()=>go(districtPath)}/>}
        </div>
        <div className="legend">{legend.map(([color,label])=><span key={color}><i style={{background:color}}/>{label}</span>)}</div>
      </div>
    </div>
    <div className="map-note"><Info size={17}/><p>{india?bi('Choose Uttar Pradesh or search for a district to start.','उत्तर प्रदेश चुनें या ज़िला खोजें।'):sites?bi('Tree colours show permission. Village and district records without coordinates have no pin. Confirm the exact plot and access before visiting.','पेड़ के रंग अनुमति दिखाते हैं। बिना निर्देशांक वाले गाँव और ज़िले के अभिलेखों का पिन नहीं है। जाने से पहले सही स्थान और पहुँच की पुष्टि करें।'):bi('District colours show record availability only. Always check permission for the specific plot.','रंग केवल अभिलेखों की उपलब्धता दिखाते हैं। भूखंड के लिए अनुमति की पुष्टि ज़रूर करें।')} {loading&&bi('Checking published sites…','प्रकाशित स्थान खोज रहे हैं…')}{failed&&bi('Live records unavailable. Showing the saved guide.','लाइव अभिलेख अनुपलब्ध हैं। सहेजी गई जानकारी दिखाई जा रही है।')}</p></div>
  </section>;
}
