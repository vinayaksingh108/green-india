import { motion } from 'framer-motion';
import LOCS from '../data/plantationLocations.json';
import STATES from '../data/states.json';
import LocationCard from '../components/LocationCard';
import RouteLink from '../components/RouteLink';
import { fmt } from '../utils/geo';

const fade = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6, delay: i * 0.1 } });
const steps = [['Explore India', 'Start from the political map of India.'], ['Select a State and District', 'Zoom into Uttar Pradesh, then choose a district.'], ['Discover Plantation Locations', 'Tree markers show each potential site.'], ['Explore Site Details', 'Open land, species and verification details.']];

export default function Home() {
  const stats = [['States covered', STATES.length], ['Districts in planning layer', new Set(LOCS.map((l) => l.district)).size], ['Area in planning records (ha)', fmt(LOCS.reduce((a, l) => a + l.areaHa, 0))], ['Planting habitats', new Set(LOCS.map((l) => l.landUse || 'degraded')).size]];
  const featured = ['zone-lucknow', 'zone-varanasi', 'zone-prayagraj'].map((id) => LOCS.find((l) => l.id === id));
  return <>
    <section className="relative overflow-hidden bg-gradient-to-br from-forest via-[#166534] to-[#0d3a1f] pb-28 pt-40 text-white">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lime/20 blur-3xl" />
      <svg className="absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden><defs><pattern id="c" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M0 40q20-30 40 0t40 0M0 70q20-30 40 0t40 0" fill="none" stroke="#fff" /></pattern></defs><rect width="100%" height="100%" fill="url(#c)" /></svg>
      <div className="relative mx-auto max-w-7xl px-4">
        <motion.p {...fade()} className="mb-4 inline-block rounded-full bg-white/10 px-3 py-1 text-sm text-lime">Tree plantation mapping platform</motion.p>
        <motion.h1 {...fade(1)} className="max-w-3xl font-display text-5xl font-bold leading-tight md:text-7xl">Every Tree Starts With a Place.</motion.h1>
        <motion.p {...fade(2)} className="mt-6 max-w-xl text-lg text-white/80">Green India identifies and maps potential plantation sites across India, from state to district to individual plots, so planting begins where it matters.</motion.p>
        <motion.div {...fade(3)} className="mt-8 flex flex-wrap gap-3">
          <RouteLink href="#/explore" className="rounded-full bg-lime px-6 py-3 font-semibold text-forest shadow-lg hover:bg-white">Explore Plantation Map</RouteLink>
          <RouteLink href="#/recommend" className="rounded-full border border-white/40 px-6 py-3 font-semibold hover:bg-white/10">Find Suitable Trees</RouteLink><RouteLink href="#/suggest" className="rounded-full border border-white/40 px-6 py-3 font-semibold hover:bg-white/10">Suggest a Location</RouteLink></motion.div>
      </div></section>

    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 md:grid-cols-2">
      <motion.div {...fade()}><h2 className="font-display text-3xl font-bold text-forest">About the project</h2>
        <p className="mt-4 text-ink/80">Potential plantation locations are identified through geographical research and information from government officials and local authorities. Each site is placed on real district boundaries and carries a clear verification status, so nothing is presented as approved before it is.</p></motion.div>
      <motion.ol {...fade(1)} className="grid gap-3 sm:grid-cols-2">{steps.map(([t, d], i) => <li key={t} className="rounded-2xl bg-white p-4 ring-1 ring-forest/10"><span className="font-display text-2xl text-leaf">0{i + 1}</span><p className="font-semibold text-forest">{t}</p><p className="text-sm text-ink/70">{d}</p></li>)}</motion.ol>
    </section>

    <section className="bg-forest py-14 text-white"><div className="mx-auto max-w-7xl px-4">
      <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">{stats.map(([k, v]) => <div key={k}><p className="font-display text-4xl font-bold text-lime">{v}</p><p className="text-sm text-white/80">{k}</p></div>)}</div>
      <p className="mt-6 text-center text-xs text-white/60">Records combine satellite-derived potential zones and proposed UP habitat-planning layers. Markers are approximate; verify ownership, ecology and permissions before field use.</p></div></section>

    <section className="mx-auto max-w-7xl px-4 py-20">
      <h2 className="font-display text-3xl font-bold text-forest">Featured locations</h2><p className="mb-6 text-sm text-ink/60">Source: NRSC / DoLR Wastelands Atlas 2010</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((l) => <LocationCard key={l.id} loc={l} />)}</div></section>
    <section className="bg-sage/30 py-16"><div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-2"><div><p className="text-sm font-semibold uppercase tracking-wide text-leaf">Verification first</p><h2 className="mt-2 font-display text-3xl font-bold text-forest">A map marker is not permission.</h2><p className="mt-3 text-ink/80">We keep ecological suitability, permission status, verification status and plantation activity separate. Missing authority information is shown openly instead of being inferred.</p></div><div className="rounded-2xl bg-white p-6 ring-1 ring-forest/10"><h3 className="font-display text-xl font-semibold text-forest">Collaborate with Green India</h3><p className="mt-2 text-sm text-ink/70">Government departments, NGOs and communities can share corrections and future records for human review.</p><RouteLink href="#/transparency" className="mt-4 inline-block text-sm font-semibold text-leaf underline">Read our transparency commitments</RouteLink></div></div></section>
  </>;
}
