import { motion } from 'framer-motion';
import LOCS from '../data/plantationLocations.json';
import STATES from '../data/states.json';
import INIT from '../data/initiatives.json';
import { ACTIVITY, activityFor, fmt } from '../utils/geo';
const Bar = ({ label, value, max, color = '#16A34A', suffix = '' }) => <div className="text-sm">
  <div className="mb-1 flex justify-between"><span>{label}</span><span className="font-medium">{fmt(value)}{suffix}</span></div>
  <div className="h-2.5 overflow-hidden rounded-full bg-forest/10"><motion.div initial={{ width: 0 }} whileInView={{ width: `${(value / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="h-full rounded-full" style={{ background: color }} /></div></div>;
export default function ImpactDashboard() {
  const area = LOCS.reduce((a, l) => a + l.areaHa, 0);
  const planted = INIT.filter((i) => i.label === 'Planted').reduce((a, i) => a + i.trees, 0), target = 350000000;
  const byDist = Object.entries(LOCS.reduce((m, l) => ({ ...m, [l.district]: (m[l.district] || 0) + l.areaHa }), {}));
  const cards = [['States covered', STATES.length], ['Districts in planning layer', byDist.length], ['Records identified', LOCS.length], ['Area in records (ha)', fmt(area)], ['Actual trees planted', fmt(planted)], ['Completed initiatives', INIT.filter((i) => i.status === 'completed').length]];
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto max-w-7xl px-4">
    <h1 className="font-display text-4xl font-bold text-forest">Impact Dashboard</h1>
    <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">Areas are planning envelopes, not approved plots or trees planted. Confirm land status, ecological constraints, capacity and permissions before field use.</p>
    <div className="my-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">{cards.map(([k, v]) => <div key={k} className="rounded-2xl bg-white p-4 ring-1 ring-forest/10"><p className="font-display text-3xl font-bold text-leaf">{v}</p><p className="text-xs text-ink/70">{k}</p></div>)}</div>
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-forest/10"><h2 className="font-display text-lg font-semibold text-forest">Locations by plantation activity</h2>
        {Object.entries(ACTIVITY).map(([k, s]) => <Bar key={k} label={s.label} value={LOCS.filter((l) => activityFor(l) === k).length} max={LOCS.length} color={s.color} />)}</div>
      <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-forest/10"><h2 className="font-display text-lg font-semibold text-forest">Planning area by district (ha)</h2>
        {byDist.map(([d, v]) => <Bar key={d} label={d} value={v} max={Math.max(...byDist.map((x) => x[1]))} />)}</div>
      <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-forest/10"><h2 className="font-display text-lg font-semibold text-forest">Planted vs. target (Mahayagya 2026)</h2>
        <Bar label="Saplings planted, 12 Jul 2026" value={planted} max={planted} color="#14532D" /><Bar label="Statewide target" value={target} max={planted} color="#A3E635" />
        <p className="text-xs text-ink/60">Single-day count reported by the UP government.</p></div>
    </div></div></section>;
}
