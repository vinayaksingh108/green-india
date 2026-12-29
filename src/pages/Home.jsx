import { Map, Sprout, MapPin, ShieldCheck, MapPinPlus, Search, Handshake, BookOpen } from 'lucide-react';
import { Link, Metrics, habitats, up, Kicker } from '../components/Guide';
import { useLanguage } from '../hooks/useLanguage';
import districts from '../data/districtNames.json';
import { slug } from '../utils/geo';

export default function Home(){
  const {t,bi,lang}=useLanguage();
  const count=Object.keys(districts).length;
  const landscapes=[
    ['riverside','Ganga plains','गंगा का मैदान'],
    ['barren','Bundelkhand','बुंदेलखंड'],
    ['forest','Terai','तराई'],
    ['park','Lucknow','लखनऊ']
  ];
  return <>
    <section className="hero">
      <picture>
        <source media="(max-width:700px)" srcSet="/art/ghats-small.webp"/>
        <img fetchPriority="high" src="/art/ghats.webp" width="1440" height="720" alt={bi('Illustration of a banyan tree and sarus cranes by the ghats of the Ganga','गंगा के घाटों पर बरगद और सारस का चित्र')}/>
      </picture>
      <div className="wrap"><div className="hero-copy">
        <div className="state-line"><span/>{bi('Uttar Pradesh','उत्तर प्रदेश')} <i/> {bi('उत्तर प्रदेश','Uttar Pradesh')}</div>
        <h1>{bi('Every Tree Starts','हर पेड़ की शुरुआत')}<br/>{bi('With a ','होती है एक ')}<em>{bi('Place.','जगह से।')}
          <svg viewBox="0 0 220 15" preserveAspectRatio="none" aria-hidden><path fill="currentColor" d="M1 12Q95 -9 219 7Q162 4 127 7Q56 8 4 15ZM96 10Q156 3 207 10Q148 7 96 10"/></svg>
        </em></h1>
        <p>{bi('Explore potential sites across Uttar Pradesh, find trees suited to your land and check planting permissions.','उत्तर प्रदेश में रोपण के संभावित स्थान तलाशें, अपनी भूमि के लिए उपयुक्त पेड़ चुनें और रोपण से पहले अनुमति की जाँच करें।')}</p>
        <div className="buttons"><Link to={up} icon={Map} className="btn primary">{bi('Explore Plantation Map','रोपण मानचित्र देखें')}</Link>
          <Link to="recommend" icon={Sprout} className="btn secondary">{t('recommend')}</Link></div>
      </div></div>
      <Link className="geotag" to={up+'/varanasi'} icon={MapPin}>{bi('Varanasi','वाराणसी')} <span>·</span> {bi('वाराणसी','Varanasi')}</Link>
    </section>
    <div className="stat-band"><div className="wrap"><Metrics total={count}/></div></div>
    <section className="wrap block-space">
      <div className="between"><h2>{bi('Explore by landscape','भूभाग के अनुसार खोजें')}</h2>
        <Link className="text-link" to={up+'/records'} icon={Map}>{bi('View all records','सभी अभिलेख')}</Link></div>
      <div className="landscapes">{landscapes.map(([id,en,hi])=><Link key={id} to={up+'/records/'+id}>
        <img src={'/art/'+id+'.webp'} alt="" loading="lazy" width="720" height="480"/>
        <div><h3>{bi(...habitats[id])}</h3><span>{lang==='hi'?en:hi}</span></div>
      </Link>)}</div>
    </section>
    <section className="wrap block-space pond-feature">
      <Kicker>{bi('Gautam Buddha Nagar','गौतम बुद्ध नगर')}</Kicker>
      <h2>{bi('Ponds and their surroundings','तालाब और उनके आसपास')}</h2>
      <p>{bi('Explore 13 pond references shared by Volunteers137 from Noida and Greater Noida authority letters. Exact locations and planting permissions require confirmation.','Volunteers137 द्वारा साझा नोएडा और ग्रेटर नोएडा प्राधिकरण के पत्रों में दर्ज 13 तालाब देखें। सटीक स्थान और रोपण अनुमति की पुष्टि आवश्यक है।')}</p>
      <div className="buttons"><Link className="btn primary" to={up+'/records/wetland'} icon={Map}>{bi('Explore pond records','तालाब अभिलेख देखें')}</Link><Link className="text-link" to={up+'/gautam-buddha-nagar'}>{bi('Open district','ज़िला देखें')}</Link></div>
    </section>
    <section className="soft"><div className="wrap block-space">
      <Kicker>{bi('Field guide','क्षेत्र मार्गदर्शिका')}</Kicker>
      <h2>{bi('Before you plant','रोपण से पहले')}</h2>
      <div className="steps">{[
        [Search,bi('Start with your district','अपने ज़िले से शुरू करें'),bi('Find local planning records. A district reference can help narrow your search, but it can’t identify an approved plot.','स्थानीय अभिलेख खोजें। पूरे ज़िले का संदर्भ किसी भूखंड पर रोपण की अनुमति नहीं है।'),up,t('explore')],
        [BookOpen,bi('Choose a tree','पेड़ चुनें'),bi('Compare water needs, mature height and root spread with the space you have.','पानी की ज़रूरत, ऊँचाई और जड़ों का फैलाव अपनी जगह के अनुसार मिलाएँ।'),'species',t('species')],
        [ShieldCheck,bi('Confirm permission','अनुमति की पुष्टि करें'),bi('Check with the land manager and agree on who will water and care for the sapling.','भूमि प्रबंधक से अनुमति लें और तय करें कि पौधे को पानी और देखभाल कौन देगा।'),'transparency',t('transparency')]
      ].map(([Icon,title,text,path,action])=><div key={path}><Icon/><h3>{title}</h3><p>{text}</p><Link className="text-link" to={path}>{action}</Link></div>)}</div>
      <div className="quick-links">{['Agra','Ayodhya','Lucknow','Prayagraj','Varanasi','Jhansi','Lakhimpur Kheri'].map(d=><Link key={d} to={up+'/'+slug(d)}>{bi(d,districts[d])}</Link>)}</div>
    </div></section>
    <section className="wrap block-space between callout"><div>
      <Kicker>{bi('Green India · IIIT Una','ग्रीन इंडिया · आईआईआईटी ऊना')}</Kicker>
      <h2>{bi('Know a place worth exploring?','कोई जगह सुझाना चाहते हैं?')}</h2>
      <p>{bi('Help our student team improve the guide. We welcome local observations, NGO projects and official updates from public departments.','हमारी विद्यार्थी टीम को स्थानीय जानकारी, संस्था की परियोजनाएँ और सरकारी विभागों के आधिकारिक अपडेट भेजें।')}</p>
      <Link to="about" className="text-link">{bi('Meet the team','टीम से मिलें')}</Link>
    </div><div className="buttons">
      <Link className="btn primary" to="suggest" icon={MapPinPlus}>{t('suggest')}</Link>
      <Link className="btn secondary" to="contact" icon={Handshake}>{t('contact')}</Link>
    </div></section>
  </>;
}
