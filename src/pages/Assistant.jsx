import { useEffect, useState } from 'react';
import SPECIES from '../data/species.json';
import { getPublishedSites } from '../lib/supabase';

const EXAMPLES = ['Which trees are suitable for Lucknow?', 'Is permission required to plant on municipal land?', 'Where can I find a verified plantation site?', 'Which tree is suitable for a riverside?'];

function answerQuestion(question, sites, lang) {
  const q = question.toLowerCase();
  const hi = lang === 'hi';
  if (!question.trim()) return hi ? 'अपना प्रश्न लिखें।' : 'Write a question to begin.';
  if (q.includes('permission') || q.includes('municipal') || q.includes('नगर') || q.includes('अनुमति')) return hi ? 'Green India अनुमति प्रदान नहीं करता। नगर निकाय, वन विभाग या भूमि-मालिक से लिखित अनुमति और रखरखाव की जिम्मेदारी की पुष्टि करें।' : 'Green India cannot grant permission. Confirm written approval, land ownership and maintenance responsibility with the relevant municipality, Forest Department or land manager.';
  if (q.includes('riverside') || q.includes('river') || q.includes('नदी')) { const s = SPECIES.find((x) => x.id === 'arjun'); return hi ? `${s.commonName} (${s.hindiName}) एक सामान्य पारिस्थितिक उम्मीदवार हो सकता है: ${s.restrictions} यह अनुमति नहीं है।` : `${s.commonName} (${s.scientificName}) can be an ecological candidate for broad river-bank sites: ${s.restrictions} This is not permission to plant.`; }
  if (q.includes('site') || q.includes('location') || q.includes('कहां') || q.includes('स्थान')) return sites.length ? (hi ? `${sites.length} आधिकारिक रूप से सत्यापित साइट उपलब्ध हैं। मानचित्र पर Plantation sites मोड खोलें।` : `${sites.length} officially verified site${sites.length === 1 ? '' : 's'} available. Open Plantation sites on the map.`) : (hi ? 'अभी कोई आधिकारिक रूप से सत्यापित सार्वजनिक plantation site उपलब्ध नहीं है। district-level records को अनुमति न समझें।' : 'There are no officially verified public plantation sites available yet. District-level records must not be treated as planting permission.');
  if (q.includes('nursery') || q.includes('नर्सरी')) return hi ? 'अभी कोई verified nursery record प्रकाशित नहीं है। स्थानीय Forest या Horticulture Department से संपर्क करें।' : 'No verified nursery record is published yet. Contact the local Forest or Horticulture Department for current availability.';
  const match = SPECIES.find((s) => [s.commonName, s.hindiName, s.scientificName, ...s.purpose].join(' ').toLowerCase().includes(q));
  if (match) return hi ? `${match.commonName} (${match.hindiName}) — ${match.benefits} मिट्टी: ${match.soil.join(', ')}। ${match.restrictions}` : `${match.commonName} (${match.scientificName}) — ${match.benefits} Soil: ${match.soil.join(', ')}. ${match.restrictions}`;
  return hi ? 'मुझे इस प्रश्न का सत्यापित उत्तर नहीं मिला। मानचित्र या species library देखें, या vrikshsetu9@gmail.com पर संपर्क करें।' : 'I could not find a verified answer. Check the map or species library, or contact vrikshsetu9@gmail.com.';
}

export default function Assistant() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [sites, setSites] = useState([]);
  const [lang, setLang] = useState(() => localStorage.getItem('green-india-language') || 'en');
  useEffect(() => { getPublishedSites().then(setSites).catch(() => setSites([])); }, []);
  const ask = (text = question) => { if (!text.trim()) return; setMessages((m) => [...m, { q: text, a: answerQuestion(text, sites, lang) }]); setQuestion(''); };
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto max-w-4xl px-4"><p className="text-sm font-semibold uppercase tracking-wide text-leaf">Verified information guide</p><h1 className="mt-2 font-display text-4xl font-bold text-forest">{lang === 'hi' ? 'Green India सहायक' : 'Green India Assistant'}</h1><p className="mt-3 max-w-2xl text-ink/70">{lang === 'hi' ? 'सत्यापित records और tree library से उत्तर खोजें। यह अनुमति नहीं देता।' : 'Ask about trees, locations and permissions. Answers use platform records and the tree library; this assistant cannot grant permission.'}</p><div className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-forest/10">{messages.length === 0 && <div><p className="text-sm font-semibold text-forest">Try a question</p><div className="mt-3 flex flex-wrap gap-2">{EXAMPLES.map((e) => <button key={e} onClick={() => ask(e)} className="rounded-full border border-forest/15 px-3 py-2 text-left text-sm text-forest hover:bg-lime/20">{e}</button>)}</div></div>}<div className="space-y-4">{messages.map((m, i) => <div key={`${m.q}-${i}`}><p className="text-sm font-semibold text-leaf">You: {m.q}</p><p className="mt-1 rounded-xl bg-paper p-4 text-sm leading-6 text-ink">{m.a}</p></div>)}</div><form onSubmit={(e) => { e.preventDefault(); ask(); }} className="mt-6 flex gap-2"><input value={question} onChange={(e) => setQuestion(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-forest/20 px-4 py-3 text-sm" placeholder="Ask a question…" /><button className="rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-leaf">Ask</button></form></div><p className="mt-4 text-xs text-ink/60">Sources: Green India species library and published Green India records. Ecological suitability is separate from legal authorization. Missing information is awaiting verification.</p></div></section>;
}
