import { useState } from 'react';
import { Sprout } from 'lucide-react';
import images from '../data/plantImages.json';
import { Plant } from './Guide';
import { useLanguage } from '../hooks/useLanguage';

export default function PlantPhoto({scientific, name, fallback}){
  const [failed,setFailed]=useState(false);
  const {bi}=useLanguage();
  const item=images[scientific];
  return <figure className="plant-photo">
    <div className="plant-photo-image">
      {item&&!failed?<img src={item.image} alt={item.imageLabel ? name + " (" + item.imageLabel + ")" : name} loading="lazy" onError={()=>setFailed(true)}/>:
        fallback?<Plant id={fallback}/>:<Sprout size={38} aria-label={bi('Photo unavailable','तस्वीर उपलब्ध नहीं')}/>}
    </div>
    {item&&!failed?<figcaption>
      {item.imageLabel && <>{item.imageLabel} · </>}<a href={item.page} target="_blank" rel="noreferrer">{item.author} · Wikimedia Commons</a>{' · '}
      {item.licenseUrl?<a href={item.licenseUrl} target="_blank" rel="noreferrer">{item.license}</a>:item.license}
    </figcaption>:<figcaption>{fallback?bi('Illustration','चित्र'):bi('Photo unavailable','तस्वीर उपलब्ध नहीं')}</figcaption>}
  </figure>;
}
