import {Head,Link,Plant} from '../components/Guide';
import {useLanguage} from '../hooks/useLanguage';
export default function Transparency(){
  const {bi,t}=useLanguage();
  const sections=[
    ['Sources','स्रोत','Our planning layer draws on the NRSC / DoLR Wastelands Atlas of India 2010 and landscape proposals. The atlas uses 2005–06 observations. Older classifications may differ from present land use. Each record lists its source.','योजनाएँ 2010 के बंजर भूमि एटलस और क्षेत्रीय प्रस्तावों पर आधारित हैं। 2005–06 के सर्वेक्षण से आज की भूमि का उपयोग अलग हो सकता है। हर अभिलेख में स्रोत देखें।'],
    ['Review','समीक्षा','Citizen reports enter a private queue. Official verification requires a reviewer to check the original source, the responsible authority and the location. The team checks restrictions separately.','नागरिक सुझाव निजी समीक्षा में जाते हैं। सत्यापन के लिए मूल स्रोत, ज़िम्मेदार प्राधिकरण और स्थान की जाँच आवश्यक है। प्रतिबंध अलग जाँचे जाते हैं।'],
    ['Permission','अनुमति','A verified record can still describe a restricted site. Check ownership, written conditions and public access with the land manager before a visit.','सत्यापित अभिलेख में भी प्रतिबंध हो सकते हैं। जाने से पहले स्वामित्व, लिखित शर्तों और पहुँच की जाँच करें।'],
    ['Maps & illustrations','मानचित्र और चित्र','District polygons help with navigation. Boundaries in this edition lack confirmed licence and revision metadata. Streets use OpenStreetMap data (ODbL), satellite imagery is attributed to Esri. Landscape and tree illustrations are artistic interpretations.','ज़िले की सीमाएँ रास्ता खोजने में मदद करती हैं। सीमाओं के लाइसेंस और संस्करण की पुष्टि शेष है। सड़कें OpenStreetMap (ODbL) और उपग्रह चित्र Esri से हैं। भूभाग व पेड़ों के चित्र कलात्मक हैं।'],
    ['Tree selection','वृक्ष चयन','We compare the library’s soil, water, purpose and spacing entries with your answers. Ask a local specialist about native habitat, power lines, drainage and the care a sapling will need.','हम मिट्टी, पानी, उद्देश्य और दूरी के आधार पर मिलान करते हैं। स्थानीय विशेषज्ञ से प्राकृतिक आवास, बिजली के तारों, जल निकासी और पौधे की देखभाल पर बात करें।'],
    ['Corrections','सुधार','Use the report link on a record or contact the team with a public source and the district name. Keep personal documents and sensitive ecological coordinates private.','अभिलेख के रिपोर्ट लिंक से या संपर्क पृष्ठ से सार्वजनिक स्रोत और ज़िले का नाम भेजें। निजी दस्तावेज़ और संवेदनशील निर्देशांक साझा न करें।']
  ];
  return <section className="wrap page ask">
    <Plant id="amla"/>
    <Head label={bi('Transparency','पारदर्शिता')} title={t('transparency')}>{bi('Green India is an independent student project. We cannot grant government permission or confirm land ownership.','ग्रीन इंडिया विद्यार्थियों की स्वतंत्र परियोजना है। हम सरकारी अनुमति नहीं दे सकते और भूमि का स्वामित्व प्रमाणित नहीं कर सकते।')}</Head>
    <div className="panel chapters">{sections.map(([title,hi,en,hindi])=><section key={title}><h3>{bi(title,hi)}</h3><p>{bi(en,hindi)}</p></section>)}</div>
    <Link className="btn primary" to="contact">{t('contact')}</Link>
  </section>;
}
