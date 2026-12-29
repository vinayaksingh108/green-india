import { useEffect, useState } from 'react';
import { getPublishedSites } from '../lib/supabase';
import plans from '../data/plantationLocations.json';
import ponds from '../data/pondReferences.json';
const localRecords = [...plans, ...ponds];

export default function useRecords(){
  const [result,setResult]=useState({records:localRecords,loading:true});
  useEffect(()=>{
    let active=true;
    getPublishedSites().then(rows=>{
      if(active)setResult({records:localRecords.concat(rows),loading:false});
    }).catch(()=>{
      if(active)setResult({records:localRecords,loading:false,failed:true});
    });
    return ()=>{active=false};
  },[]);
  return result;
}
