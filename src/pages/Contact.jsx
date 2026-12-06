import { useState } from 'react';
import STATES from '../data/states.json';
const TOPICS = [['general', 'General enquiry'], ['gov', 'Government collaboration'], ['location', 'Suggest a plantation location']];
const EMPTY = { topic: 'general', name: '', email: '', subject: '', message: '', place: '', lat: '', lng: '', landCategory: '' };
const Field = ({ id, label, err, children }) => <div><label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>{children}{err && <p role="alert" className="mt-1 text-xs text-red-600">{err}</p>}</div>;
const inp = 'w-full rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm';
export default function Contact() {
  const [v, setV] = useState(EMPTY), [err, setErr] = useState({}), [done, setDone] = useState(null);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault(); const x = {};
    if (!v.name.trim()) x.name = 'Please enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = 'Enter a valid email address.';
    if (!v.subject.trim()) x.subject = 'Add a subject.';
    if (v.message.trim().length < 10) x.message = 'Write at least 10 characters.';
    if (v.topic === 'location') {
      if (!v.place.trim()) x.place = 'Name the place.';
      if (v.lat === '' || isNaN(+v.lat) || +v.lat < 6 || +v.lat > 38) x.lat = 'Latitude between 6 and 38.';
      if (v.lng === '' || isNaN(+v.lng) || +v.lng < 68 || +v.lng > 98) x.lng = 'Longitude between 68 and 98.';
    }
    setErr(x); if (!Object.keys(x).length) setDone(v);
  };
  if (done) return <section className="grid min-h-screen place-items-center bg-paper px-4 pt-24"><div className="max-w-md rounded-2xl bg-white p-8 text-center ring-1 ring-forest/10">
    <h1 className="font-display text-2xl font-bold text-forest">Form checked (demo only)</h1>
    <p className="mt-2 text-sm text-ink/70">Nothing was sent: no backend is connected yet. {done.topic === 'location' && `This suggestion would be saved as “Proposed” until officially verified: ${done.place} (${done.lat}, ${done.lng}).`}</p>
    <button onClick={() => { setDone(null); setV(EMPTY); }} className="mt-5 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white">Back to form</button></div></section>;
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto grid max-w-5xl gap-10 px-4 md:grid-cols-3">
    <form onSubmit={submit} noValidate className="space-y-4 md:col-span-2">
      <h1 className="font-display text-4xl font-bold text-forest">Contact Us</h1>
      <Field id="topic" label="I would like to"><select id="topic" value={v.topic} onChange={set('topic')} className={inp}>{TOPICS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field id="name" label="Name" err={err.name}><input id="name" value={v.name} onChange={set('name')} className={inp} aria-invalid={!!err.name} /></Field>
        <Field id="email" label="Email" err={err.email}><input id="email" type="email" value={v.email} onChange={set('email')} className={inp} aria-invalid={!!err.email} /></Field></div>
      <Field id="subject" label="Subject" err={err.subject}><input id="subject" value={v.subject} onChange={set('subject')} className={inp} /></Field>
      {v.topic === 'location' && <div className="grid gap-4 rounded-xl bg-lime/15 p-4 sm:grid-cols-2">
        <Field id="place" label="Place name" err={err.place}><input id="place" value={v.place} onChange={set('place')} className={inp} /></Field>
        <Field id="cat" label="Land category"><input id="cat" value={v.landCategory} onChange={set('landCategory')} className={inp} /></Field>
        <Field id="lat" label="Latitude" err={err.lat}><input id="lat" value={v.lat} onChange={set('lat')} className={inp} /></Field>
        <Field id="lng" label="Longitude" err={err.lng}><input id="lng" value={v.lng} onChange={set('lng')} className={inp} /></Field>
        <p className="text-xs text-ink/60 sm:col-span-2">Suggested locations are marked Proposed until officially verified. Currently active: {STATES.map((s) => s.name).join(', ')}.</p></div>}
      <Field id="message" label="Message" err={err.message}><textarea id="message" rows={5} value={v.message} onChange={set('message')} className={inp} /></Field>
      <button className="rounded-full bg-forest px-6 py-3 font-semibold text-white hover:bg-leaf">Submit</button>
      <p className="text-xs text-ink/60">Demo form: validates in the browser only. Connect Firebase or an API to deliver messages.</p>
    </form>
    <aside className="rounded-2xl bg-white p-6 text-sm ring-1 ring-forest/10 md:mt-16"><h2 className="font-display text-lg font-semibold text-forest">Contact information</h2>
      <p className="mt-3">vrikshsetu9@gmail.com<br />Indian Institute of Information Technology, Una</p><p className="mt-3 text-xs text-ink/60">This static build validates locally. No message is transmitted until a secure backend is connected.</p></aside>
  </div></section>;
}
