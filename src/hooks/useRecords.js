import { useEffect, useState } from 'react';
import { getPublishedSites } from '../lib/supabase';
import plans from '../data/plantationLocations.json';

export default function useRecords(){
  const [result,setResult]=useState({records:plans,loading:true});
  useEffect(()=>{
    let active=true;
    getPublishedSites().then(rows=>{
      if(active)setResult({records:plans.concat(rows),loading:false});
    }).catch(()=>{
      if(active)setResult({records:plans,loading:false,failed:true});
    });
    return ()=>{active=false};
  },[]);
  return result;
}
