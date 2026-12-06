import { motion } from 'framer-motion';
const blocks = [['Project background', 'Tree planting often stalls on one question: where? Green India maps candidate sites on real district boundaries so planners, officials and volunteers can start from a place, not a guess.'],
  ['Vision', 'A country where every viable patch of land is known, verified and put to work for trees.'],
  ['Mission', 'Identify, verify and publish plantation locations district by district, with clear status and official references.'],
  ['Why geographical mapping matters', 'Coordinates, land category and boundaries turn good intentions into plantable, checkable plans and prevent overlap or duplication.'],
  ['Government collaboration approach', 'Sites are proposed from research and local input, then reviewed with the relevant department. Nothing is shown as officially verified until the department confirms it.']];
export default function About() {
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto max-w-4xl px-4">
    <h1 className="font-display text-4xl font-bold text-forest">About Green India</h1>
    <div className="mt-8 space-y-4">{blocks.map(([t, d], i) => <motion.div key={t} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="rounded-2xl bg-white p-6 ring-1 ring-forest/10"><h2 className="font-display text-xl font-semibold text-forest">{t}</h2><p className="mt-2 text-ink/80">{d}</p></motion.div>)}</div>
    <h2 className="mb-3 mt-10 font-display text-2xl font-bold text-forest">Team</h2>
    <div className="grid gap-3 sm:grid-cols-3">{['Samarth Sharma', 'Vanshiv Garg', 'Vinayak Singh'].map((name) => <div key={name} className="rounded-xl bg-white p-4 ring-1 ring-forest/10"><p className="font-semibold text-forest">{name}</p><p className="mt-1 text-xs text-ink/60">Student-led Green India team · IIIT Una</p></div>)}</div>
    <p className="mt-4 text-sm text-ink/70">Green India is an independent student-led initiative developed at the Indian Institute of Information Technology, Una. Contact: <a className="text-leaf underline" href="mailto:vrikshsetu9@gmail.com">vrikshsetu9@gmail.com</a>.</p>
  </div></section>;
}
