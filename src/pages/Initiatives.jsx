import { useState } from 'react';
import { motion } from 'framer-motion';
import INIT from '../data/initiatives.json';
import Photo from '../components/Photo';
import { fmt } from '../utils/geo';
const TABS = ['all', 'completed', 'ongoing', 'upcoming'];
const CLS = { completed: 'bg-forest text-white', ongoing: 'bg-leaf text-white', upcoming: 'bg-amber-100 text-amber-800' };
export default function Initiatives() {
  const [tab, setTab] = useState('all');
  const list = INIT.filter((i) => tab === 'all' || i.status === tab);
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto max-w-7xl px-4">
    <h1 className="font-display text-4xl font-bold text-forest">Our Initiatives</h1>
    <p className="mt-2 max-w-2xl text-ink/70">Plantation drives across completed, ongoing and upcoming campaigns. Figures as reported from UP government statements in 2026.</p>
    <div className="my-6 flex flex-wrap gap-2" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize ${tab === t ? 'bg-forest text-white' : 'bg-white text-forest ring-1 ring-forest/15 hover:bg-forest/5'}`}>{t}</button>)}</div>
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((i, n) => <motion.article key={i.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.05 }} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-forest/10 transition hover:shadow-lg">
      <Photo loc={{}} className="h-36" />
      <div className="space-y-2 p-5">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${CLS[i.status]}`}>{i.status}</span>
        <h2 className="font-display text-lg font-semibold text-forest">{i.title}</h2>
        <p className="text-sm text-ink/70">{i.blurb}</p>
        <p className="text-xs text-ink/60">{i.location} · {i.date}</p>
        <p className="text-sm font-medium">{i.label}: {i.trees != null ? fmt(i.trees) : 'Not reported'}</p>
        <p className="text-xs text-ink/60">With: {i.partners.join(', ')}</p></div></motion.article>)}</div>
  </div></section>;
}
