import { useEffect, useMemo, useState } from 'react';
import SPECIES from '../data/species.json';
import LOCS from '../data/plantationLocations.json';
import UP_DISTRICTS from '../data/up-districts.json';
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

const DISTRICTS = [...new Set(UP_DISTRICTS.features.map((f) => f.properties.district))].sort();
const norm = (value) => String(value || '').toLocaleLowerCase('en-IN').replace(/[?!.,;:()[\]{}]/g, ' ').replace(/\s+/g, ' ').trim();
const has = (q, words) => words.some((word) => q.includes(word));
const unique = (items) => [...new Set(items.filter(Boolean))];

function reply(text, sources = []) {
  return { text, sources: unique(sources) };
}

function findDistrict(q) {
  return DISTRICTS.find((district) => q.includes(norm(district)));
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
  const hi = lang === 'hi';
  const district = findDistrict(q);
  if (!raw) return reply(hi ? 'अपना प्रश्न लिखें।' : 'Write a question to begin.');

  if (has(q, ['hello', 'hi ', 'hey', 'namaste', 'नमस्ते', 'help', 'what can you do', 'क्या कर सकते'])) {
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
    return reply(hi ? 'आप Suggest a Location page से coordinates, land ownership, photographs और description भेज सकते हैं। Submission पहले moderation queue में जाती है: Submitted → Under Review → Authority Verification → Approved या Rejected। Suggestion plantation की अनुमति नहीं है।' : 'Use Suggest a Location to submit coordinates, land ownership, photographs and a description. Submissions enter moderation: Submitted → Under Review → Authority Verification → Approved or Rejected. A suggestion does not authorize planting.', ['Green India moderation workflow']);
  }

  if (has(q, ['monitor', 'survival', 'adopt', 'water reminder', 'maintenance log', 'report a planted tree', 'report planted tree', 'tree planted', 'plantation report', 'पेड़ की देखभाल', 'पेड़ लगाया'])) {
    return reply(hi ? 'Monitoring page पर authorized site के planted tree की date, species, condition और evidence report की जा सकती है। Reported, verified और surviving trees अलग रखे जाते हैं; submission अपने आप verified survival नहीं बनती।' : 'The Monitoring page accepts plantation date, species, condition and evidence for an authorized site. Reported, verified and surviving trees are kept separate; a submission does not automatically become verified survival.', ['Green India monitoring workflow']);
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

  if (has(q, ['which tree', 'what tree', 'suitable', 'recommend', 'species', 'plant in', 'grow in', 'best tree', 'कौन सा पेड़', 'उपयुक्त', 'वृक्ष'])) {
    return recommendation(q, district, hi);
  }

  if (district || has(q, ['where can i plant', 'where to plant', 'plantation site', 'location', 'district', 'कहां लग', 'स्थान'])) {
    const records = district ? LOCS.filter((location) => norm(location.district) === norm(district)) : [];
    const verified = district ? sites.filter((site) => norm(site.district) === norm(district)) : sites;
    if (district) {
      const recordText = records.length ? (hi ? `${district} में ${records.length} proposed district-level record(s) हैं; ये approximate planning references हैं, approved plots नहीं।` : `${district} has ${records.length} proposed district-level record(s); these are approximate planning references, not approved plots.`) : (hi ? `${district} के लिए अभी कोई public planning record नहीं मिला।` : `No public planning record is currently available for ${district}.`);
      const verifiedText = verified.length ? `Verified exact/public sites: ${verified.length}.` : (hi ? 'इस district में verified public site अभी प्रकाशित नहीं है।' : 'No verified public site is currently published for this district.');
      return reply(`${recordText} ${verifiedText} ${hi ? 'Map पर district खोलें और responsible authority से permission की पुष्टि करें।' : 'Open the district on the map and confirm permission with the responsible authority.'}`, unique([...records.map((record) => record.source), 'Green India verification policy']));
    }
    return reply(hi ? 'कृपया district, village, ward या site name बताएं। मैं public records और उनकी verification/permission limits अलग करके बताऊंगा।' : 'Please provide a district, village, ward or site name. I will separate public records from their verification and permission limits.');
  }

  if (has(q, ['team', 'contact', 'email', 'who are you', 'कौन हो', 'संपर्क'])) return reply(hi ? 'Green India Samarth Sharma, Vanshiv Garg और Vinayak Singh की student-led initiative है। Contact: vrikshsetu9@gmail.com. यह government authority नहीं है।' : 'Green India is a student-led initiative developed by Samarth Sharma, Vanshiv Garg and Vinayak Singh. Contact: vrikshsetu9@gmail.com. It is not a government authority.');

  return reply(hi ? 'मैं इस विषय को Green India के plantation context में समझ सकता हूँ, लेकिन इस exact प्रश्न का verified record नहीं मिला। आप district/location, permission, barren land, forest, riverside, park, tree species, nursery, event, verification, map navigation या monitoring के बारे में पूछ सकते हैं।' : 'I can help with this in the Green India plantation context, but I do not have a verified record for that exact question. Ask about a district or location, permission, barren land, forest, riverside, parks, tree species, nurseries, events, verification, map navigation or monitoring.');
}

export default function Assistant() {
  const { lang } = useLanguage();
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [sites, setSites] = useState([]);
  const [loadingSites, setLoadingSites] = useState(true);
  useEffect(() => { getPublishedSites().then(setSites).catch(() => setSites([])).finally(() => setLoadingSites(false)); }, []);
  const ask = (text = question) => {
    if (!text.trim()) return;
    setMessages((messagesBefore) => [...messagesBefore, { q: text, a: answerQuestion(text, sites, lang) }]);
    setQuestion('');
  };
  const status = useMemo(() => loadingSites ? 'Loading verified records…' : `${sites.length} verified site record${sites.length === 1 ? '' : 's'} loaded`, [loadingSites, sites.length]);
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto max-w-4xl px-4">
    <p className="text-sm font-semibold uppercase tracking-wide text-leaf">Green India knowledge assistant</p>
    <h1 className="mt-2 font-display text-4xl font-bold text-forest">{lang === 'hi' ? 'Green India सहायक' : 'Green India Assistant'}</h1>
    <p className="mt-3 max-w-3xl text-ink/70">{lang === 'hi' ? 'Locations, permissions, species, land types, verification और monitoring पर प्रश्न पूछें।' : 'Ask about locations, permissions, species, land types, verification and monitoring. Answers use the platform records and tree library, and never grant permission.'}</p>
    <div className="mt-5 flex flex-wrap gap-2 text-xs text-ink/60"><span className="rounded-full bg-white px-3 py-1 ring-1 ring-forest/10">{status}</span><span className="rounded-full bg-white px-3 py-1 ring-1 ring-forest/10">Rule-based verified fallback · no fabricated approvals</span></div>
    <div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-forest/10">
      {messages.length === 0 && <div><p className="text-sm font-semibold text-forest">Try a question</p><div className="mt-3 flex flex-wrap gap-2">{EXAMPLES.map((example) => <button key={example} onClick={() => ask(example)} className="rounded-full border border-forest/15 px-3 py-2 text-left text-sm text-forest hover:bg-lime/20">{example}</button>)}</div></div>}
      <div className="space-y-4">{messages.map((message, index) => <div key={`${message.q}-${index}`}><p className="text-sm font-semibold text-leaf">You: {message.q}</p><p className="mt-1 whitespace-pre-line rounded-xl bg-paper p-4 text-sm leading-6 text-ink">{message.a.text}</p>{message.a.sources.length > 0 && <p className="mt-1 text-xs text-ink/50">Sources: {message.a.sources.join(' · ')}</p>}</div>)}</div>
      <form onSubmit={(event) => { event.preventDefault(); ask(); }} className="mt-6 flex gap-2"><input value={question} onChange={(event) => setQuestion(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-forest/20 px-4 py-3 text-sm" placeholder={lang === 'hi' ? 'अपना प्रश्न लिखें…' : 'Ask any Green India question…'} /><button className="rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-leaf">Ask</button></form>
    </div>
    <p className="mt-4 text-xs text-ink/60">{lang === 'hi' ? 'स्रोत और limits हर उत्तर के साथ दिखाए जाते हैं। Ecological suitability को legal authorization न समझें।' : 'Sources and limitations are shown with each answer. Ecological suitability is not legal authorization.'}</p>
  </div></section>;
}
