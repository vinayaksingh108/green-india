import {Mail,Handshake} from 'lucide-react';
import {Head,Link,mail} from '../components/Guide';
import {useLanguage} from '../hooks/useLanguage';

export default function About(){
  const {bi,t}=useLanguage();
  return <section className="wrap page">
    <div className="split story"><div className="prose">
      <Head label={bi('Our story','हमारी कहानी')} title={bi('About Green India','ग्रीन इंडिया के बारे में')}>{bi('Where can I plant a tree, which species belongs there, and whose permission do I need?','पेड़ कहाँ लगाएँ, कौन सी प्रजाति चुनें और किसकी अनुमति लें?')}</Head>
      <p>{bi('We started Green India to help people answer these questions before buying a sapling. Our first guide brings together district maps, local planning records and tree profiles across Uttar Pradesh.','हमने ग्रीन इंडिया शुरू किया ताकि लोग पौधा खरीदने से पहले इन प्रश्नों के उत्तर खोज सकें। पहली मार्गदर्शिका में उत्तर प्रदेश के ज़िला नक्शे, योजना अभिलेख और वृक्षों की जानकारी है।')}</p>
      <p>{bi('We hope to extend the guide across India, district by district. Community groups, local departments and residents can share corrections and project details for review.','हम ज़िलेवार यह मार्गदर्शिका पूरे भारत में फैलाना चाहते हैं। स्थानीय विभाग, संगठन और निवासी अपने सुधार और परियोजनाएँ समीक्षा के लिए भेज सकते हैं।')}</p>
      <Link className="text-link" to="transparency">{t('transparency')}</Link>
    </div><img src="/art/ghats.webp" alt="" width="1440" height="720"/></div>
    <div className="panel team prose">
      <h2>{bi('The student team','विद्यार्थी टीम')}</h2>
      <p>Samarth Sharma · Vanshiv Garg · Vinayak Singh</p>
      <p>{bi('Students at the Indian Institute of Information Technology, Una. Green India is independent and has no implied institutional or government endorsement.','भारतीय सूचना प्रौद्योगिकी संस्थान, ऊना के विद्यार्थियों की स्वतंत्र पहल। यह संस्थान या सरकार के समर्थन का दावा नहीं करती।')}</p>
      <div className="buttons"><Link className="btn primary" to="contact" icon={Handshake}>{bi('Work with us','हमसे जुड़ें')}</Link><a className="text-link" href={'mailto:'+mail}><Mail size={19}/>{mail}</a></div>
    </div>
  </section>;
}
