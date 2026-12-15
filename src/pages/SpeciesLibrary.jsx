import {useState} from 'react';
import {Search, Sprout, Droplets, Ruler, MoveHorizontal} from 'lucide-react';
import SPECIES from '../data/species.json';
import {useLanguage} from '../hooks/useLanguage';
import {Head,Plant,Link,Empty} from '../components/Guide';

const terms={shade:'छाया',riverside:'नदी किनारे',biodiversity:'जैव विविधता',roadside:'सड़क किनारे',heritage:'विरासत',food:'फल',community:'सामुदायिक',park:'उद्यान',timber:'लकड़ी','erosion-control':'कटाव नियंत्रण',low:'कम',medium:'मध्यम',hot:'गर्म',dry:'शुष्क',tropical:'उष्णकटिबंधीय',loam:'दोमट',wet:'गीली',alluvial:'जलोढ़',sandy:'रेतीली'};
export const term=(v,bi)=>bi(v.charAt(0).toUpperCase()+v.slice(1).replace('-',' '),terms[v]||v);
export const options=(key,bi)=>[...new Set(SPECIES.flatMap(s=>s[key]))].map(v=><option key={v} value={v}>{term(v,bi)}</option>);

export function TreeProfile({tree:s,match=false}){
  const {bi}=useLanguage();
  const words=values=>values.map(v=>term(v,bi)).join(', ');
  const fields=[
    ['Origin','मूल',s.nativeStatus],['Climate','जलवायु',words(s.climate)],['Soil','मिट्टी',words(s.soil)],['Purpose','उद्देश्य',words(s.purpose)],
    ['Roots','जड़ें',s.roots],['Season','मौसम',s.season],['Care','देखभाल',s.maintenance],['Check first','सावधानियाँ',s.restrictions],['Sources','स्रोत',s.source]
  ];
  return <article className="tree panel">
    <div className="specimen"><Plant id={s.id}/></div>
    <div className="tree-data">
      <h2>{bi(s.commonName,s.hindiName)} <span>{bi(s.hindiName,s.commonName)}</span></h2><i>{s.scientificName}</i>
      <div className="tree-specs">{[[Droplets,bi('Water','पानी'),term(s.water,bi)],[Ruler,bi('Height','ऊँचाई'),s.height],[MoveHorizontal,bi('Spacing','दूरी'),s.spacing]].map(([Icon,label,value])=>
        <div key={label}><span><Icon size={16}/>{label}</span>{value}</div>)}</div>
      <p>{s.benefits}</p>
      {match&&<p><strong>{bi('Care','देखभाल')}</strong> · {s.maintenance}</p>}
      <details><summary>{bi('Growing guide & sources','रोपण विधि और स्रोत')}</summary>
        <dl className="facts">{fields.map(([title,hi,value])=><div key={title}><dt>{bi(title,hi)}</dt><dd>{value}</dd></div>)}</dl></details>
    </div>
  </article>;
}

export default function SpeciesLibrary(){
  const {t,bi}=useLanguage();
  const [q,setQ]=useState('');
  const [filters,set]=useState({});
  const rows=SPECIES.filter(s=>[s.commonName,s.hindiName,s.scientificName].join(' ').toLowerCase().includes(q.trim().toLowerCase())&&Object.entries(filters).every(([key,value])=>!value||s[key].includes(value)));
  const reset=()=>{setQ('');set({})};
  return <section className="wrap page">
    <Head label={bi('Botanical guide','वनस्पति मार्गदर्शिका')} title={t('species')} action={<Link className="btn primary" to="recommend" icon={Sprout}>{t('recommend')}</Link>}>
      {bi('Compare the trees of Uttar Pradesh by water needs, soil and space. Check local restrictions before planting.','पानी, मिट्टी और जगह के आधार पर उत्तर प्रदेश के पेड़ों की तुलना करें। रोपण से पहले स्थानीय प्रतिबंध जाँचें।')}
    </Head>
    <div className="library-tools">
      <label className="search"><Search size={19}/><input type="search" aria-label={bi('Search trees','वृक्ष खोजें')} placeholder={bi('Common, Hindi or scientific name','हिन्दी, अंग्रेज़ी या वैज्ञानिक नाम')} value={q} onChange={e=>setQ(e.target.value)}/></label>
      {[['purpose','All uses','सभी उपयोग'],['water','Water needs','पानी'],['soil','All soils','सभी मिट्टियाँ'],['climate','All climates','सभी जलवायु']].map(([key,en,hi])=>
        <select aria-label={bi(en,hi)} key={key} value={filters[key]||''} onChange={e=>set({...filters,[key]:e.target.value})}>
          <option value="">{bi(en,hi)}</option>{options(key,bi)}
        </select>)}
    </div>
    <div className="between found"><span role="status">{rows.length} {bi('species','प्रजातियाँ')}</span><button className="text-link" onClick={reset}>{bi('Clear filters','फ़िल्टर हटाएँ')}</button></div>
    <div className="trees">{rows.map(s=><TreeProfile key={s.id} tree={s}/>)}</div>
    {!rows.length&&<Empty title={bi('No matching species','कोई मिलान नहीं')} action={<button className="btn secondary" onClick={reset}>{bi('Show all trees','सभी वृक्ष देखें')}</button>}/>}
  </section>;
}
