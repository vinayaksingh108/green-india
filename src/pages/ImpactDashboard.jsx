import LOCS from '../data/plantationLocations.json';
import INIT from '../data/initiatives.json';
import names from '../data/districtNames.json';
import {fmt,slug} from '../utils/geo';
import {Head,Link,Metrics,up} from '../components/Guide';
import {useLanguage} from '../hooks/useLanguage';
export default function ImpactDashboard(){
  const {t,bi}=useLanguage();
  const groups=Object.entries(LOCS.filter(l=>Number.isFinite(l.areaHa)).reduce((g,l)=>({...g,[l.district]:(g[l.district]||0)+l.areaHa}),{})).sort((a,b)=>b[1]-a[1]);
  const statewide=INIT.find(i=>i.label==='Planted');
  return <section className="wrap page">
    <Head title={t('dashboard')} label={bi('Uttar Pradesh','उत्तर प्रदेश')}>{bi('What the planning guide covers and what regional programmes reported.','योजना मार्गदर्शिका का दायरा और क्षेत्रीय कार्यक्रमों की रिपोर्ट।')}</Head>
    <div className="panel soft"><Metrics total={Object.keys(names).length}/></div>
    <div className="split team">
      <div className="panel prose"><h2>{bi('Planning area by district','ज़िलेवार योजना क्षेत्र')}</h2>
        <p>{groups.length} {bi('districts with records','अभिलेख वाले ज़िले')} · {fmt(groups.reduce((sum,[,area])=>sum+area,0))} ha</p>
        <p className="hint">{bi('Reported areas may overlap. These figures do not measure approved or planted land.','क्षेत्रों में दोहराव संभव है। ये स्वीकृत या रोपित भूमि के आँकड़े नहीं हैं।')}</p>
        {groups.map(([d,area])=><Link key={d} className="area" to={up+'/'+slug(d)}><span className="between">{bi(d,names[d])}<b>{fmt(area)} ha</b></span><span style={{width:area/groups[0][1]*100+'%'}}/></Link>)}
      </div>
      <div className="stack">
        <img src="/art/forest.webp" className="round" width="720" height="480" alt=""/>
        {statewide&&<div className="panel prose">
          <h3>{statewide.title}</h3><p>{statewide.date} · {bi('Regional archive','क्षेत्रीय संग्रह')}</p>
          <dl className="facts"><div><dt>{bi('Target','लक्ष्य')}</dt><dd>{fmt(350000000)}</dd></div>
            <div><dt>{bi('Reported planted','रिपोर्ट में रोपित')}</dt><dd>{fmt(statewide.trees)}</dd></div>
          </dl><p className="hint">{bi('The state drive figures are separate from Green India activity and do not track tree survival.','राज्य कार्यक्रम के आँकड़े ग्रीन इंडिया की गतिविधियों से अलग हैं। इनसे पेड़ों के जीवित रहने की पुष्टि नहीं होती।')}</p>
          <Link to="initiatives" className="text-link">{t('initiatives')}</Link></div>}
      </div>
    </div>
  </section>;
}
