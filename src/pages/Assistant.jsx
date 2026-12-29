import { Send, MessageCircle, Map } from 'lucide-react';
import { Head, Link, Plant, up } from '../components/Guide';
import { slug } from '../utils/geo';
import { useEffect, useState } from 'react';
import SPECIES from '../data/species.json';
import plans from '../data/plantationLocations.json';
import ponds from '../data/pondReferences.json';
const LOCS=[...plans,...ponds];
import UP_DISTRICTS from '../data/districtNames.json';
import { useLanguage } from '../hooks/useLanguage.jsx';
import { getPublishedSites } from '../lib/supabase';

const EXAMPLES = [
  'Where can I plant trees in Ayodhya?',
  'Can I plant on barren government land?',
  'Which trees suit Lucknow with low water?',
  'What is suitable for a riverside or canal?',
  'How are Green India records verified?',
  'How do I report a planted tree?',
  'Where can I find a government nursery?',
  'How do I get directions to an exact site?',
];

const DISTRICTS = Object.keys(UP_DISTRICTS).sort((a,b)=>b.length-a.length);
const norm = (value) => String(value || '').toLocaleLowerCase('en-IN').replace(/[?!.,;:()[\]{}]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (q, words) => words.some((word) => q.includes(word));
const unique = (items) => [...new Set(items.filter(Boolean))];

function reply(text, sources = []) {
  return { text, sources: unique(sources) };
}

function findDistrict(q) {
  return DISTRICTS.find((district) => q.includes(norm(district)) || q.includes(norm(UP_DISTRICTS[district])));
}

function findSpecies(q) {
  return SPECIES.find((species) => [species.commonName, species.hindiName, species.scientificName, species.id].some((value) => q.includes(norm(value))));
}

function rankSpecies(q) {
  const purpose = has(q, ['river', 'riverside', 'canal', 'riparian', 'नदी', 'नहर']) ? 'riverside'
    : has(q, ['park', 'campus', 'garden', 'urban', 'पार्क', 'उद्यान']) ? 'park'
      : has(q, ['food', 'fruit', 'community', 'फल', 'खाद्य']) ? 'food'
        : has(q, ['road', 'roadside', 'highway', 'utility', 'सड़क', 'राजमार्ग']) ? 'roadside'
          : has(q, ['biodiversity', 'habitat', 'wildlife', 'जैव विविधता']) ? 'biodiversity' : null;
  const water = has(q, ['low water', 'less water', 'dry', 'drought', 'कम पानी', 'सूखा']) ? 'low'
    : has(q, ['wet', 'waterlogged', 'flood', 'high water', 'गीली', 'बाढ़']) ? 'medium' : null;
  const soil = has(q, ['sandy', 'sand', 'रेतीली']) ? 'sandy'
    : has(q, ['alluvial', 'जलोढ़']) ? 'alluvial'
      : has(q, ['loam', 'दोमट']) ? 'loam'
        : has(q, ['wet soil', 'floodplain', 'नम मिट्टी']) ? 'wet' : null;
  const smallSpace = has(q, ['small space', 'narrow', 'small park', 'कम जगह', 'छोटी जगह']);
  return SPECIES.map((species) => {
    let score = 0;
    if (purpose && species.purpose.includes(purpose)) score += 6;
    if (water && species.water === water) score += 4;
    if (soil && species.soil.includes(soil)) score += 3;
    if (smallSpace && Number.parseInt(species.height, 10) > 15) score -= 3;
    if (has(q, ['native', 'स्थानीय', 'देशी']) && /native/i.test(species.nativeStatus)) score += 2;
    return { species, score };
  }).sort((a, b) => b.score - a.score || a.species.commonName.localeCompare(b.species.commonName)).slice(0, 3).map((item) => item.species);
}

function speciesProfile(species, hi) {
  if (hi) return `${species.commonName} (${species.hindiName}) — ${species.benefits} मिट्टी: ${species.soil.join(', ')}। पानी: ${species.water}। ऊंचाई: ${species.height}। मौसम: ${species.season}। दूरी: ${species.spacing}। देखभाल: ${species.maintenance}। सावधानी: ${species.restrictions}`;
  return `${species.commonName} (${species.scientificName}) — ${species.benefits} Soil: ${species.soil.join(', ')}. Water: ${species.water}. Mature height: ${species.height}. Season: ${species.season}. Spacing: ${species.spacing}. Maintenance: ${species.maintenance} Limitation: ${species.restrictions}`;
}

function recommendation(q, district, hi) {
  const candidates = rankSpecies(q);
  const location = district ? (hi ? `${district} के लिए सामान्य ecological shortlist:` : `For ${district}, a general ecological shortlist is:`) : (hi ? 'सामान्य ecological shortlist:' : 'A general ecological shortlist is:');
  const list = candidates.map((species) => `${species.commonName} (${species.hindiName}) — ${species.benefits} Season: ${species.season}.`).join(' ');
  const caveat = hi ? 'यह ecological suitability है, सरकारी अनुमति या site approval नहीं। मिट्टी, पानी, utilities, land ownership और maintenance जिम्मेदारी की पुष्टि करें।' : 'This is ecological suitability, not government permission or site approval. Confirm soil, water, utilities, land ownership and maintenance responsibility before planting.';
  return reply(`${location} ${list} ${caveat}`, unique(candidates.map((species) => species.source)));
}

function answerQuestion(question, sites, lang) {
  const raw = question.trim();
  const q = norm(raw);
  const hi = lang === 'hi'||/[\u0900-\u097F]/.test(raw);
  const district = findDistrict(q);
  if (!raw) return reply(hi ? 'अपना प्रश्न लिखें।' : 'Write a question to begin.');

  if (has(q, ['hello', 'hey', 'namaste', 'नमस्ते', 'help', 'what can you do', 'क्या कर सकते'])) {
    return reply(hi ? 'मैं Green India के map records, permissions, barren land, forest, riverside, parks, tree species, nurseries, verification, events, Google Maps navigation और tree monitoring पर मदद कर सकता हूँ।' : 'I can help with Green India map records, permissions, barren land, forests, riversides, parks, tree species, nurseries, events, verification, Google Maps navigation and tree monitoring. Ask a specific question and I will separate ecological guidance from legal permission.');
  }

  if (has(q, ['permission', 'permit', 'approval', 'allowed', 'legal', 'authorization', 'अनुमति', 'स्वीकृति', 'कानूनी'])) {
    const land = has(q, ['forest', 'protected', 'wildlife', 'वन', 'संरक्षित']) ? (hi ? 'वन या protected area में Forest Department तथा लागू protected-area authority की लिखित अनुमति चाहिए।' : 'In a forest or protected area, obtain written approval from the Forest Department and the applicable protected-area authority.')
      : has(q, ['park', 'municipal', 'नगर', 'पार्क']) ? (hi ? 'नगर निगम, नगर पालिका या park manager से लिखित अनुमति, utilities clearance और maintenance responsibility की पुष्टि करें।' : 'For a park or municipal land, confirm written approval from the municipality or park manager, utility clearance and maintenance responsibility.')
        : has(q, ['road', 'highway', 'expressway', 'सड़क', 'राजमार्ग']) ? (hi ? 'Road, highway या expressway land पर संबंधित road authority की written approval, safety setback और utility clearance चाहिए।' : 'For road, highway or expressway land, obtain written approval from the responsible road authority and confirm safety setbacks and utility clearance.')
          : has(q, ['river', 'riverside', 'canal', 'नदी', 'नहर']) ? (hi ? 'Riverbank या canal पर land manager, Irrigation/Forest authority और flood-safety conditions की लिखित पुष्टि करें। active channel में plantation न करें।' : 'For a riverbank or canal, confirm the land manager, Irrigation/Forest authority and flood-safety conditions in writing. Do not plant in the active channel.')
            : (hi ? 'Green India अनुमति नहीं देता। land ownership, responsible authority, written approval और maintenance responsibility की पुष्टि करें।' : 'Green India cannot grant permission. Confirm land ownership, the responsible authority, written approval and maintenance responsibility.');
    return reply(`${land} ${hi ? 'Map marker या species recommendation को permission न समझें।' : 'A map marker or species recommendation must not be treated as permission.'}`, ['Green India verification policy']);
  }

  if (has(q, ['barren', 'wasteland', 'degraded', 'scrub', 'ravine', 'बंजर', 'बंजर भूमि', 'खराब भूमि'])) {
    const shortlist = recommendation(`${q} low water dry`, district, hi);
    const intro = hi ? 'बंजर या degraded land में पहले ownership, soil salinity, water availability, drainage और authority approval की जांच करें। Atlas zone पूरे district को exact approved plot नहीं दिखाता।' : 'For barren or degraded land, first check ownership, soil salinity, water availability, drainage and authority approval. An atlas zone is not an exact approved plot for the whole district.';
    return reply(`${intro} ${shortlist.text}`, [...shortlist.sources, 'NRSC / DoLR Wastelands Atlas records']);
  }

  if (has(q, ['forest', 'protected area', 'wildlife', 'वन', 'जंगल', 'अभयारण्य'])) {
    return reply(hi ? 'Forest या protected area में नागरिक अपने आप plantation शुरू न करें। Forest Department से लिखित site approval, permitted species, season और maintenance plan लें। sensitive ecological locations public map पर expose नहीं किए जाते।' : 'Do not start planting independently in a forest or protected area. Obtain written site approval, permitted species, season and a maintenance plan from the Forest Department. Sensitive ecological locations are not exposed publicly.', ['Green India transparency policy']);
  }

  if (has(q, ['riverside', 'river bank', 'riverbank', 'canal', 'wetland', 'floodplain', 'नदी किनारे', 'नदी', 'नहर'])) {
    const shortlist = recommendation(`${q} riverside`, district, hi);
    return reply(`${hi ? 'Broad riverbank sites में' : 'For broad riverbank sites,'} ${shortlist.text} ${hi ? 'active channel, flood conveyance और public access को obstruct न करें।' : 'Do not obstruct the active channel, flood conveyance or public access.'}`, [...shortlist.sources, 'Green India species library']);
  }

  if (has(q, ['park', 'garden', 'campus', 'urban', 'पार्क', 'बगीचा', 'परिसर'])) {
    const shortlist = recommendation(`${q} park`, district, hi);
    return reply(`${hi ? 'Park, campus या urban site के लिए' : 'For a park, campus or urban site,'} ${shortlist.text} ${hi ? 'walls, drains, paths, overhead lines और visibility clearances रखें।' : 'Keep clearance from walls, drains, paths, overhead lines and visibility zones.'}`, [...shortlist.sources, 'Green India species library']);
  }

  if (has(q, ['nursery', 'sapling', 'plant nursery', 'नर्सरी', 'पौधा'])) {
    return reply(hi ? 'अभी Green India पर verified government, horticulture, NGO या private nursery record प्रकाशित नहीं है। उपलब्धता और species list के लिए अपने District Forest या Horticulture Department से संपर्क करें।' : 'Green India does not currently publish a verified government, horticulture, NGO or private nursery record. Contact your District Forest or Horticulture Department for current sapling availability and species lists.', ['Green India nursery records']);
  }

  if (has(q, ['event', 'drive', 'plantation drive', 'campaign', 'कार्यक्रम', 'अभियान'])) {
    return reply(hi ? 'अभी verified public plantation event calendar उपलब्ध नहीं है। किसी drive को publish करने से पहले organiser, date, location, registration और authority approval की human review जरूरी है।' : 'A verified public plantation-event calendar is not available yet. Before publishing a drive, Green India requires human review of the organiser, date, location, registration details and authority approval.', ['Green India events policy']);
  }

  if (has(q, ['suggest', 'submit', 'report location', 'citizen', 'ngo', 'volunteer', 'सरकार को भेज', 'स्थान सुझ', 'एनजीओ'])) {
    return reply(hi ? 'आप Suggest a Location page से coordinates, land ownership और description भेज सकते हैं। Submission पहले moderation queue में जाती है: Submitted → Under Review → Authority Verification → Approved या Rejected। Suggestion plantation की अनुमति नहीं है।' : 'Use Suggest a Location to submit coordinates, land ownership, photographs and a description. Submissions enter moderation: Submitted → Under Review → Authority Verification → Approved or Rejected. A suggestion does not authorize planting.', ['Green India moderation workflow']);
  }

  if (has(q, ['monitor', 'survival', 'adopt', 'water reminder', 'maintenance log', 'report a planted tree', 'report planted tree', 'tree planted', 'plantation report', 'पेड़ की देखभाल', 'पेड़ लगाया'])) {
    return reply(hi ? 'Monitoring page पर authorized site के planted tree की date और condition report की जा सकती है। Reported, verified और surviving trees अलग रखे जाते हैं; submission अपने आप verified survival नहीं बनती।' : 'The Monitoring page accepts plantation date and condition notes for an authorized site. Reported, verified and surviving trees are kept separate; a submission does not automatically become verified survival.', ['Green India monitoring workflow']);
  }

  if (has(q, ['google maps', 'directions', 'navigate', 'latitude', 'longitude', 'coordinates', 'गूगल मैप', 'दिशा'])) {
    return reply(hi ? 'Exact Google Maps navigation केवल validated exact coordinates वाले records पर उपलब्ध है। Approximate district-level marker के लिए exact directions disabled हैं, ताकि district centre को plantation site न समझा जाए।' : 'Google Maps navigation is enabled only for records with validated exact coordinates. Exact directions are disabled for approximate district-level records so a district centre is never presented as a plantation site.', ['Google Maps navigation policy']);
  }

  if (has(q, ['verify', 'verified', 'source', 'official', 'trust', 'data collected', 'सत्यापित', 'स्रोत', 'विश्वसनीय'])) {
    return reply(hi ? 'Green India records follow source review, duplicate detection, geographic validation, permission verification, administrative approval and public publication. Official replies are not published as verified until a reviewer checks the original evidence. Green India स्वतंत्र student-led initiative है, government authority नहीं।' : 'Green India records follow source review, duplicate detection, geographic validation, permission verification, administrative approval and public publication. Official replies are not published as verified until a reviewer checks the original evidence. Green India is an independent student-led initiative, not a government authority.', ['Green India transparency policy']);
  }

  if (has(q, ['map layer', 'gis', 'boundary', 'district boundary', 'satellite', 'परत', 'सीमा', 'मानचित्र'])) {
    return reply(hi ? 'Map में India → Uttar Pradesh → district hierarchy, district boundaries, street/satellite view, proposed records और filters हैं। Boundary या river/road feature plantation permission नहीं दर्शाता।' : 'The map supports the India → Uttar Pradesh → district hierarchy, district boundaries, street/satellite views, proposed records and filters. A boundary or geographic feature never means plantation permission.', ['Green India map policy']);
  }

  const species = findSpecies(q);
  if (species) return reply(speciesProfile(species, hi), [species.source]);

  if (!has(q,['where','कहाँ','कहां']) && has(q, ['which tree', 'what tree', 'suitable', 'recommend', 'species', 'plant in', 'grow in', 'best tree', 'कौन से पेड़','कौन सा पेड़', 'उपयुक्त', 'वृक्ष'])) {
    return recommendation(q, district, hi);
  }

  if (district || has(q, ['where can i plant', 'where to plant', 'plantation site', 'location', 'district', 'कहां लग', 'स्थान'])) {
    const records = district ? LOCS.filter((location) => norm(location.district) === norm(district)) : [];
    const verified = district ? (sites||[]).filter((site) => norm(site.district) === norm(district)) : sites;
    if (district) {
      const recordText = records.length ? (hi ? `${UP_DISTRICTS[district]} में ${records.length} ज़िला संदर्भ हैं। भूखंड की पुष्टि शेष है।` : `${district} has ${records.length} local ${records.length===1?'record':'records'}. Village and district references may lack exact coordinates. Confirm permissions and access.`) : (hi ? `${district} के लिए अभी कोई public planning record नहीं मिला।` : `No public planning record is currently available for ${district}.`);
      const verifiedText = !sites ? (hi?'प्रकाशित अभिलेख की पुष्टि नहीं हुई।':'Published records could not be checked.') : verified.length ? `Published verified records: ${verified.length}.` : (hi ? 'इस ज़िले में अभी कोई सत्यापित स्थान प्रकाशित नहीं है।' : 'No verified public site is currently published for this district.');
      return reply(`${recordText} ${verifiedText} ${hi ? 'मानचित्र पर ज़िला खोलें और संबंधित अधिकारी से अनुमति की पुष्टि करें।' : 'Open the district on the map and confirm permission with the responsible authority.'}`, unique([...records.map((record) => record.source), 'Green India verification policy']));
    }
    return reply(hi ? 'कृपया district, village, ward या site name बताएं। मैं public records और उनकी verification/permission limits अलग करके बताऊंगा।' : 'Please provide a district, village, ward or site name. I will separate public records from their verification and permission limits.');
  }

  if (has(q, ['team', 'contact', 'email', 'who are you', 'कौन हो', 'संपर्क'])) return reply(hi ? 'Green India Samarth Sharma, Vanshiv Garg और Vinayak Singh की student-led initiative है। Contact: vrikshsetu9@gmail.com. यह government authority नहीं है।' : 'Green India is a student-led initiative developed by Samarth Sharma, Vanshiv Garg and Vinayak Singh. Contact: vrikshsetu9@gmail.com. It is not a government authority.');

  return reply(hi ? 'मैं इस विषय को Green India के plantation context में समझ सकता हूँ, लेकिन इस exact प्रश्न का verified record नहीं मिला। आप district/location, permission, barren land, forest, riverside, park, tree species, nursery, event, verification, map navigation या monitoring के बारे में पूछ सकते हैं।' : 'I can help with this in the Green India plantation context, but I do not have a verified record for that exact question. Ask about a district or location, permission, barren land, forest, riverside, parks, tree species, nurseries, events, verification, map navigation or monitoring.');
}

export default function Assistant(){
  const {lang,bi,t}=useLanguage();
  const [question,setQuestion]=useState('');
  const [messages,setMessages]=useState([]);
  const [sites,setSites]=useState(undefined);
  useEffect(()=>{getPublishedSites().then(setSites).catch(()=>setSites(null))},[]);
  const ask=text=>{
    const q=text.trim();
    if(!q)return;
    setMessages(old=>[{q,d:findDistrict(norm(q)),...answerQuestion(q,sites,lang)},...old]);
    setQuestion('');
  };
  const examples=bi(EXAMPLES,['अयोध्या में कहाँ पेड़ लगा सकते हैं?','सरकारी भूमि पर अनुमति कैसे लें?','लखनऊ में कम पानी के लिए कौन से पेड़ उपयुक्त हैं?','नदी के पास क्या लगाएँ?','अभिलेख कैसे सत्यापित होते हैं?','पेड़ लगाया है, रिपोर्ट कैसे करूँ?','पौधशाला कहाँ है?','Google Maps पर दिशा कैसे देखें?']);
  return <section className="wrap page ask">
    <Plant id="peepal"/>
    <Head label={bi('Field guide · Q&A','क्षेत्र मार्गदर्शिका · प्रश्न उत्तर')} title={bi('Green India Assistant','ग्रीन इंडिया सहायक')}>
      {bi('Ask in Hindi or English. This guide searches our records and uses rules to explain planting conditions, trees and permissions.','हिन्दी या अंग्रेज़ी में पूछें। यह सहायक अभिलेखों और तय नियमों से वृक्षों, अनुमति और रोपण की जानकारी देता है।')}
    </Head>
    <form className="ask-box" onSubmit={e=>{e.preventDefault();ask(question)}}>
      <MessageCircle size={22}/><input aria-label={bi('Your question','आपका प्रश्न')} placeholder={bi('What would you like to know?','आप क्या जानना चाहेंगे?')} maxLength={750} value={question} onChange={e=>setQuestion(e.target.value)}/>
      <button className="btn primary"><Send size={17}/>{bi('Ask','पूछें')}</button>
    </form>
    {sites===null&&<p className="notice">{bi('Published sites unavailable. Local guide only.','प्रकाशित स्थल अनुपलब्ध हैं। केवल स्थानीय मार्गदर्शिका।')}</p>}
    <div className="answers" aria-live="polite">
      {messages.map((message,i)=><article className="panel prose" key={messages.length-i}>
        <h2>{message.q}</h2><p>{message.text}</p>
        {!!message.sources.length&&<p className="hint">{bi('Sources','स्रोत')} · {message.sources.join(' · ')}</p>}
        <div className="buttons">{message.d&&<Link className="text-link" icon={Map} to={up+'/'+slug(message.d)}>{bi(message.d,UP_DISTRICTS[message.d])}</Link>}
          <Link to="recommend" className="text-link">{t('recommend')}</Link><Link to="transparency" className="text-link">{t('transparency')}</Link></div>
      </article>)}
    </div>
    <div className="between found"><h3>{bi('Try a question','ये प्रश्न पूछें')}</h3>
      {!!messages.length&&<button className="text-link" onClick={()=>setMessages([])}>{bi('Clear answers','उत्तर हटाएँ')}</button>}</div>
    <div className="examples">{examples.map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
  </section>;
}
