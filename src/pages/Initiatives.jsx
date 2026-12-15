import { useState } from 'react';
import INIT from '../data/initiatives.json';
import {fmt} from '../utils/geo';
import {Head,Link,Empty} from '../components/Guide';
import {useLanguage} from '../hooks/useLanguage';

export default function Initiatives(){
  const [tab,setTab]=useState('all');
  const {bi,t}=useLanguage();
  const tabs={all:bi('All','सभी'),completed:bi('Completed','पूर्ण'),ongoing:bi('Ongoing','जारी'),upcoming:bi('Upcoming','आगामी')};
  const rows=INIT.filter(i=>tab==='all'||i.status===tab);
  return <section className="wrap page">
    <Head label={bi('Uttar Pradesh · 2026 archive','उत्तर प्रदेश · 2026 संग्रह')} title={bi('Plantation initiatives','वृक्षारोपण पहल')} action={<Link className="btn secondary" to="contact">{bi('Share a project','परियोजना भेजें')}</Link>}>
      {bi('Regional programmes as recorded in the project archive. Figures and status reflect the reporting period. Green India has no role in organising these drives.','परियोजना संग्रह के क्षेत्रीय कार्यक्रम। आँकड़े और स्थिति रिपोर्ट की अवधि के हैं। ग्रीन इंडिया इन कार्यक्रमों का आयोजक नहीं है।')}
    </Head>
    <div className="tabs">{Object.entries(tabs).map(([k,label])=><button aria-pressed={k===tab} key={k} onClick={()=>setTab(k)}>{label}</button>)}</div>
    <div className="stack">{rows.map(i=><article key={i.id} className="panel programme">
      <div><p className="hint">{i.date} · {tabs[i.status]}</p><h3>{i.title}</h3><p>{i.location}</p></div>
      <div><p>{i.blurb}</p><p className="hint">{i.partners.join(' · ')}</p></div>
      <div><strong>{fmt(i.trees)}</strong><p className="hint">{i.label==='Planted'?bi('Reported planted','रिपोर्ट में रोपित'):bi('Target','लक्ष्य')}</p></div>
    </article>)}</div>
    {!rows.length&&<Empty title={bi('No drives listed here','यहाँ कोई कार्यक्रम सूचीबद्ध नहीं है')} action={<Link to="contact" className="btn secondary">{t('contact')}</Link>}/>}
  </section>;
}
