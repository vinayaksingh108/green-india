import {useState} from 'react';
import {Search, Sprout, Droplets, Ruler, MoveHorizontal} from 'lucide-react';
import SPECIES from '../data/species.json';
import REFERENCE from '../data/upSpeciesReference.json';
import EXTRA from '../data/extraTrees.json';
import CROPS from '../data/cropCatalog.json';
import {useLanguage} from '../hooks/useLanguage';
import {Head,Link,Empty} from '../components/Guide';
import PlantPhoto from '../components/PlantPhoto';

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
    <PlantPhoto scientific={s.scientificName} name={bi(s.commonName,s.hindiName)} fallback={s.id}/>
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

const seasons={kharif:['Kharif · monsoon','खरीफ · वर्षा'],rabi:['Rabi · winter','रबी · सर्दी'],zaid:['Zaid · summer','ज़ायद · गर्मी'],variable:['Varies by region','क्षेत्र के अनुसार']};
const groups={Cereal:'अनाज',Pulse:'दलहन',Oilseed:'तिलहन',Commercial:'व्यावसायिक',Vegetable:'सब्ज़ी','Fruit crop':'फल फसल',Spice:'मसाला',Fodder:'चारा'};
const sources={
  act:'https://upload.indiacode.nic.in/showfile?actid=AC_UP_88_464_00005_00005_1633600001989&filename=english_45_of_1976.pdf&type=actfile',
  trees:'https://www.greentribunal.gov.in/sites/default/files/news_updates/Reply%20by%20DFO%2C%20Gorakhpur%2C%20UP%20%20in%20EA%20No%2040%20OF%202024%20IN%20OA%20NO.%20486%20of%202024%20%28Suddu%20Vs.%20MoEF%26CC%20%26%20Ors..%29.pdf',
  rabi:'https://www.icar.gov.in/sites/default/files/2022-09/Rabi-Agro-Advisory-2021-22_0.pdf',
  calendar:'https://www.icar.gov.in/sites/default/files/Circulars/India_BRICS_Agriculture_Report.pdf'
};
function Entry({row,bi,type}){
  const [name,hi,scientific]=row;
  return <article className="catalog-entry"><PlantPhoto scientific={scientific} name={bi(name,hi)}/><div><h3>{bi(name,hi)} <span>{bi(hi,name)}</span></h3><p><i>{scientific}</i></p><small>{type==='act'?bi('Historical UP schedule','उत्तर प्रदेश की ऐतिहासिक अनुसूची'):bi('Regional reference','क्षेत्रीय संदर्भ')}</small></div></article>;
}
export default function SpeciesLibrary(){
  const {t,bi}=useLanguage();
  const [mode,setMode]=useState('trees'),[q,setQ]=useState(''),[filters,setFilters]=useState({}),[season,setSeason]=useState(''),[category,setCategory]=useState('');
  const search=q.trim().toLocaleLowerCase();
  const textMatch=items=>items.join(' ').toLocaleLowerCase().includes(search);
  const rows=SPECIES.filter(s=>textMatch([s.commonName,s.hindiName,s.scientificName])&&Object.entries(filters).every(([key,value])=>!value||s[key].includes(value)));
  const filtered=Object.values(filters).some(Boolean);
  const refs=filtered?[]:REFERENCE.filter(textMatch), extra=filtered?[]:EXTRA.filter(textMatch);
  const crops=CROPS.filter(c=>textMatch([c.name,c.hi,c.scientific,c.category])&&(!season||c.seasons.includes(season))&&(!category||c.category===category));
  const reset=()=>{setQ('');setFilters({});setSeason('');setCategory('')};
  const changeMode=next=>{setMode(next);reset()};
  const total=mode==='trees'?rows.length+refs.length+extra.length:crops.length;
  return <section className="wrap page">
    <Head label={bi('Plant guide · Uttar Pradesh','पौधा मार्गदर्शिका · उत्तर प्रदेश')} title={t('species')} action={<Link className="btn primary" to="recommend" icon={Sprout}>{t('recommend')}</Link>}>
      {bi('Explore trees and agricultural crops by name. Check the soil, water and local conditions before choosing what to grow.','नाम से वृक्ष और कृषि फसलें खोजें। उगाने से पहले मिट्टी, पानी और स्थानीय परिस्थितियों की जाँच करें।')}
    </Head>
    <div className="tabs" aria-label={bi('Plant category','पौधे की श्रेणी')}>
      <button aria-pressed={mode==='trees'} onClick={()=>changeMode('trees')}>{bi('Trees','वृक्ष')} · {SPECIES.length+REFERENCE.length+EXTRA.length}</button>
      <button aria-pressed={mode==='crops'} onClick={()=>changeMode('crops')}>{bi('Crops','फसलें')} · {CROPS.length}</button>
    </div>
    <div className="library-tools">
      <label className="search"><Search size={19}/><input type="search" aria-label={bi('Search plants','पौधे खोजें')} placeholder={bi('Common, Hindi or scientific name','हिन्दी, अंग्रेज़ी या वैज्ञानिक नाम')} value={q} onChange={e=>setQ(e.target.value)}/></label>
      {mode==='trees'? [['purpose','All uses','सभी उपयोग'],['water','Water needs','पानी'],['soil','All soils','सभी मिट्टियाँ'],['climate','All climates','सभी जलवायु']].map(([key,en,hi])=>
        <select aria-label={bi(en,hi)} key={key} value={filters[key]||''} onChange={e=>setFilters({...filters,[key]:e.target.value})}><option value="">{bi(en,hi)}</option>{options(key,bi)}</select>):
        <><select aria-label={bi('Season','मौसम')} value={season} onChange={e=>setSeason(e.target.value)}><option value="">{bi('All seasons','सभी मौसम')}</option>{Object.entries(seasons).map(([k,v])=><option key={k} value={k}>{bi(...v)}</option>)}</select>
        <select aria-label={bi('Crop type','फसल प्रकार')} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{bi('All crop types','सभी फसलें')}</option>{Object.entries(groups).map(([en,hi])=><option key={en} value={en}>{bi(en,hi)}</option>)}</select></>}
    </div>
    <div className="between found"><span role="status">{total} {bi(total===1?'entry':'entries','प्रविष्टियाँ')}</span><button className="text-link" onClick={reset}>{bi('Clear filters','फ़िल्टर हटाएँ')}</button></div>
    {mode==='trees'?<>
      {filtered&&<p className="notice">{bi('Soil, water, climate and use filters apply to the detailed profiles. Other entries are hidden because their growing requirements have not been reviewed.','मिट्टी, पानी, जलवायु और उपयोग के फ़िल्टर केवल विस्तृत जानकारी पर लागू हैं। जिनकी आवश्यकताओं की जाँच नहीं हुई वे छिपे हैं।')}</p>}
      <div className="trees">{rows.map(s=><TreeProfile key={s.id} tree={s}/>)}</div>
      {refs.length>0&&<section className="block-space"><h2>{bi('More trees in the UP reference','उत्तर प्रदेश के संदर्भ में अन्य वृक्ष')}</h2><p className="hint catalog-note">{bi('Names and botanical spellings below follow a historical UP tree schedule. They may have changed. Confirm the species, native range and local suitability before planting.','नीचे दिए नाम उत्तर प्रदेश की ऐतिहासिक वृक्ष अनुसूची के अनुसार हैं। नाम बदल सकते हैं। रोपण से पहले पहचान, स्थानीय उत्पत्ति और उपयुक्तता की पुष्टि करें।')}</p><div className="catalog-grid">{refs.map(row=><Entry key={row[0]} row={row} bi={bi} type="act"/>)}</div><a className="text-link catalog-source" target="_blank" rel="noreferrer" href={sources.act}>{bi('Read the UP tree schedule','उत्तर प्रदेश वृक्ष अनुसूची पढ़ें')}</a></section>}
      {extra.length>0&&<section className="block-space"><h2>{bi('More regional trees','अन्य क्षेत्रीय वृक्ष')}</h2><p className="hint catalog-note">{bi('Names are listed in a UP Forest Department filing. Confirm botanical identity and site suitability with a local expert.','नाम उत्तर प्रदेश वन विभाग के दस्तावेज़ में दर्ज हैं। पहचान और स्थानीय उपयुक्तता की पुष्टि विशेषज्ञ से करें।')}</p><div className="catalog-grid">{extra.map(row=><Entry key={row[0]} row={row} bi={bi} type="regional"/>)}</div><a className="text-link catalog-source" href={sources.trees} target="_blank" rel="noreferrer">{bi('Read the Forest Department filing','वन विभाग का दस्तावेज़ पढ़ें')}</a></section>}
    </>:<>
      <p className="notice">{bi('Indicative Indian growing seasons. Timing, varieties and water needs vary by district and farm. Use the latest advice from your local Krishi Vigyan Kendra. Growing crops requires the landholder’s permission.','भारत के सामान्य मौसम दिए हैं। समय, किस्म और पानी की आवश्यकता ज़िले और खेत के अनुसार बदलती है। स्थानीय कृषि विज्ञान केंद्र की नवीनतम सलाह लें। खेती के लिए भूमि स्वामी की अनुमति आवश्यक है।')}</p>
      <div className="catalog-grid crops">{crops.map(c=><article key={c.name} className="catalog-entry"><PlantPhoto scientific={c.scientific} name={bi(c.name,c.hi)}/><div><h3>{bi(c.name,c.hi)} <span>{bi(c.hi,c.name)}</span></h3><p><i>{c.scientific}</i></p><small>{bi(c.category,groups[c.category])} · {c.seasons.map(k=>bi(...seasons[k])).join(' / ')}</small></div></article>)}</div>
      <div className="catalog-sources"><a className="text-link" target="_blank" rel="noreferrer" href={sources.rabi}>{bi('ICAR UP rabi advisory','ICAR उत्तर प्रदेश रबी सलाह')}</a><a className="text-link" target="_blank" rel="noreferrer" href={sources.calendar}>{bi('ICAR seasonal crop calendar','ICAR फसल मौसम कैलेंडर')}</a></div>
    </>}
    {!total&&<Empty title={bi('No matching entries','कोई मिलान नहीं')} action={<button className="btn secondary" onClick={reset}>{bi('Clear filters','फ़िल्टर हटाएँ')}</button>}/>}
  </section>;
}
