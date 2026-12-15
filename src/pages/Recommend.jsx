import { useState } from 'react';
import SPECIES from '../data/species.json';
import { useLanguage } from '../hooks/useLanguage';
import { Head,Empty,Link } from '../components/Guide';
import { options,TreeProfile,term } from './SpeciesLibrary';

const defaults={water:'low',purpose:'shade',soil:'alluvial',space:'10',maintenance:'regular',infrastructure:'open'};
export default function Recommend(){
  const {bi,t}=useLanguage();
  const [v,setV]=useState(defaults);
  const fields=[
    ['purpose','Planting purpose','रोपण का उद्देश्य'],
    ['soil','Soil type','मिट्टी का प्रकार'],
    ['water','Water available','उपलब्ध पानी'],
    ['space','Space between trees','पेड़ों के बीच दूरी',[['6','6 m'],['8','8 m'],['10','10 m'],['15','15 m'],['20','20 m +']]],
    ['infrastructure','Surroundings','आसपास',[['open',bi('Open ground','खुली जगह')],['near',bi('Buildings, roads or utilities','भवन, सड़क या तार')]]],
    ['maintenance','Care during establishment','शुरुआती देखभाल',[['regular',bi('Regular care','नियमित')],['limited',bi('Occasional care','कभी-कभी')]]]
  ];
  const matches=SPECIES.filter(s=>s.soil.includes(v.soil)&&s.purpose.includes(v.purpose)&&parseInt(s.spacing,10)<=Number(v.space)
    &&(s.water==='low'||(v.water==='medium'&&v.maintenance==='regular')));
  return <section className="wrap page">
    <Head title={t('recommend')} label={bi('Tree finder','वृक्ष चयन')}>{bi('Choose the conditions on your plot to compare possible species. This guide cannot grant planting permission.','अपने भूखंड की परिस्थितियों के अनुसार प्रजातियाँ चुनें। यह मार्गदर्शन रोपण की अनुमति नहीं देता।')}</Head>
    <div className="split finder">
      <div className="panel form-grid">{fields.map(([key,en,hi,items])=><label key={key}>{bi(en,hi)}
        <select value={v[key]} onChange={e=>setV({...v,[key]:e.target.value})}>{items?items.map(([id,label])=><option key={id} value={id}>{label}</option>):options(key,bi)}</select>
      </label>)}<button className="text-link" onClick={()=>setV(defaults)}>{bi('Reset conditions','रीसेट')}</button></div>
      <div className="stack">
        <h2 role="status">{matches.length} {bi('potential matches','संभावित विकल्प')}</h2>
        <p>{term(v.purpose,bi)} · {term(v.soil,bi)} · {bi('Minimum spacing up to ','न्यूनतम दूरी अधिकतम ')}{v.space} m</p>
        {v.infrastructure==='near'&&<p className="notice">{bi('Check roots, canopy and utility clearances with the site manager before choosing a tree. Spacing alone cannot determine safe clearance.','जड़ों, शाखाओं और तारों से दूरी की जाँच स्थल प्रबंधक के साथ करें। केवल पेड़ों के बीच की दूरी पर्याप्त नहीं है।')}</p>}
        {v.maintenance==='limited'&&<p className="notice">{bi('Only low-water trees are shown. Arrange regular care for young saplings.','कम पानी वाले विकल्प दिख रहे हैं। पौधों के लिए नियमित देखभाल की व्यवस्था करें।')}</p>}
        {matches.map(s=><TreeProfile key={s.id} tree={s} match/>)}
        {!matches.length&&<Empty title={bi('No close match in this guide','इस मार्गदर्शिका में मेल नहीं मिला')} action={<Link className="btn secondary" to="species">{t('species')}</Link>}>{bi('Try a different purpose or ask a local nursery about your plot.','दूसरा उद्देश्य चुनें या स्थानीय पौधशाला से पूछें।')}</Empty>}
      </div>
    </div>
  </section>;
}
