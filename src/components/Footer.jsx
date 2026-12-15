import { Mail } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Brand, Link, mail } from './Guide';
export default function Footer(){
  const {t,bi}=useLanguage();
  return <footer className="foot"><div className="wrap">
    <div className="foot-grid"><div><Brand/>
      <p>{bi('An independent student initiative at IIIT Una. Our first field guide covers Uttar Pradesh.','आईआईआईटी ऊना के विद्यार्थियों की स्वतंत्र पहल। हमारी पहली मार्गदर्शिका उत्तर प्रदेश के लिए है।')}</p>
      <a className="email" href={'mailto:'+mail}><Mail size={16}/>{mail}</a></div>
      {[[bi('Explore','खोजें'),'explore','species','recommend','nurseries'],[bi('Participate','भाग लें'),'suggest','assistant','monitoring','contact'],[bi('Project','परियोजना'),'about','initiatives','dashboard','transparency']].map(([title,...keys])=>
        <div key={title}><h2>{title}</h2>{keys.map(k=><Link key={k} to={k}>{t(k)}</Link>)}</div>)}
    </div>
    <div className="foot-note"><span>© Green India</span><span>{bi('Always confirm permission with the land manager before planting.','रोपण से पहले भूमि प्रबंधक से अनुमति की पुष्टि करें।')}</span><Link to="admin">{t('admin')}</Link></div>
  </div></footer>;
}
