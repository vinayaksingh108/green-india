import { Head,Plant,Link } from '../components/Guide';
import { useLanguage } from '../hooks/useLanguage';
export default function Nurseries(){
  const {bi,t}=useLanguage();
  return <section className="wrap page ask">
    <Plant id="jamun"/><Head label={bi('Sourcing saplings','पौधे प्राप्त करें')} title={t('nurseries')}>{bi('We have no verified nursery listings for Uttar Pradesh yet.','उत्तर प्रदेश में अभी कोई सत्यापित पौधशाला सूचीबद्ध नहीं है।')}</Head>
    <div className="panel prose">
      <h2>{bi('Before making a trip','जाने से पहले')}</h2>
      <p>{bi('Ask your district forest or horticulture office for a nearby nursery. Confirm the species, stock, price, collection rules and opening hours directly with the nursery.','ज़िला वन या उद्यान विभाग से पास की पौधशाला के बारे में पूछें। पौधशाला से प्रजाति, उपलब्धता, मूल्य, वितरण नियम और समय की पुष्टि करें।')}</p>
      <p>{bi('Know a nursery? Send its name, district and a public contact or official listing for review.','किसी पौधशाला का नाम, ज़िला और सार्वजनिक संपर्क या आधिकारिक सूची समीक्षा के लिए भेजें।')}</p>
      <div className="buttons"><Link className="btn primary" to="contact">{bi('Suggest a nursery','पौधशाला सुझाएँ')}</Link><Link className="btn secondary" to="species">{t('species')}</Link></div>
    </div>
  </section>;
}
