import { MapPinned, Trees, FileText, Leaf, Sprout } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import RouteLink from './RouteLink';
import LOCS from '../data/plantationLocations.json';
import ponds from '../data/pondReferences.json';
import SPECIES from '../data/species.json';
import REFERENCE from '../data/upSpeciesReference.json';
import EXTRA from '../data/extraTrees.json';

export const mail = 'vrikshsetu9@gmail.com';
export const up = 'explore/uttar-pradesh';
export const habitats = {
  wetland: ['Ponds and wetlands', 'तालाब और आर्द्रभूमि'],
  riverside: ['Riverbanks', 'नदी किनारे'],
  forest: ['Forest edges', 'वन क्षेत्र की सीमा'],
  park: ['Urban parks', 'शहरी उद्यान'],
  barren: ['Barren land', 'बंजर भूमि'],
  degraded: ['Degraded land', 'क्षरित भूमि'],
};
export function Link({to, icon:Icon, children, className='', ...props}) {
  return <RouteLink href={'#/'+to} className={className} {...props}>
    {Icon && <Icon size={19} aria-hidden />}{children}
  </RouteLink>;
}
export function Brand() {
  return <Link to="" className="brand"><img src="/banyan.svg" width="52" height="47" alt="" />Green India</Link>;
}
export function Kicker({children}) {
  return <p className="kicker"><Sprout size={19} aria-hidden />{children}</p>;
}
export function Head({label, title, children, action}) {
  return <div className="page-head"><div>{label && <Kicker>{label}</Kicker>}<h1>{title}</h1>
    {children && <p className="intro">{children}</p>}</div>{action}</div>;
}
export function Metrics({total}) {
  const {bi}=useLanguage();
  const stats = [
    [MapPinned, total, bi('Districts mapped','ज़िले मानचित्र पर'), up],
    [FileText, LOCS.length + ponds.length, bi('Map records','मानचित्र अभिलेख'), up+'/records'],
    [Trees, SPECIES.length + REFERENCE.length + EXTRA.length, bi('Tree entries','वृक्ष प्रविष्टियाँ'), 'species'],
    [Leaf, new Set(LOCS.map(l=>l.landUse).filter(Boolean)).size, bi('Landscape types','भूभाग के प्रकार'), 'dashboard'],
  ];
  return <div className="metrics">{stats.map(([Icon,count,label,path])=>
    <Link key={path} to={path}><Icon aria-hidden/><span><strong>{count}</strong>{label}</span></Link>)}</div>;
}
export function Plant({id, className=''}) {
  return <img alt="" aria-hidden="true" width="300" height="285" loading="lazy" src={'/art/'+id+'.webp'} className={'plant '+className} />;
}
export function Empty({title,children,action}) {
  return <div className="empty"><Sprout size={28} aria-hidden/><h2>{title}</h2><p>{children}</p>{action}</div>;
}
