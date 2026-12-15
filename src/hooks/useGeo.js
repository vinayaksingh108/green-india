import { useEffect, useState } from 'react';
import upDistricts from '../data/up-districts.json';

// UP is immediately usable on the district route. Load the national layer on demand.
const cache = {'/geo/up-districts.geojson':upDistricts};
export default function useGeo(url){
  const [result,setResult]=useState(null);
  useEffect(()=>{
    if(!url||cache[url])return;
    let active=true;
    const fetchFile=()=>fetch(url).then(r=>{if(!r.ok)throw Error();return r.json()});
    const request=url==='/geo/india-states.geojson'?
      import('../data/india-states.json').then(m=>m.default).catch(fetchFile):fetchFile();
    request.then(data=>{
      cache[url]=data;
      if(active)setResult({url,data});
    }).catch(()=>{if(active)setResult({url,data:null})});
    return ()=>{active=false};
  },[url]);
  return cache[url]||(result?.url===url?result?.data:null);
}
