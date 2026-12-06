import { useState } from 'react';
import { submitPublicReport } from '../lib/submissions';

const EMPTY = { name: '', email: '', district: '', place: '', lat: '', lng: '', ownership: '', description: '', species: '' };

export default function SuggestLocation() {
  const [v, setV] = useState(EMPTY);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key) => (event) => setV((current) => ({ ...current, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!v.name || !v.email || !v.district || !v.place || !v.description) return setError('Please complete the required fields.');
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return setError('Please enter a valid email address.');
    if (v.lat && (Number(v.lat) < 6 || Number(v.lat) > 38)) return setError('Latitude must be within India.');
    if (v.lng && (Number(v.lng) < 68 || Number(v.lng) > 98)) return setError('Longitude must be within India.');
    setBusy(true);
    try {
      const result = await submitPublicReport('plantation_site', v);
      setDone(result);
    } catch (submissionError) {
      setError(submissionError.message || 'The report could not be submitted. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  const input = 'w-full rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm';
  if (done) return <section className="grid min-h-screen place-items-center bg-paper px-4 pt-24"><div className="max-w-lg rounded-2xl bg-white p-8 text-center ring-1 ring-forest/10"><p className="text-sm font-semibold uppercase tracking-wide text-leaf">Submitted for review</p><h1 className="mt-2 font-display text-3xl font-bold text-forest">Suggestion received</h1><p className="mt-3 text-sm text-ink/70">Your report is stored in Green India’s moderation queue and is not public or permission to plant. A reviewer must complete authority verification before publication.</p><p className="mt-4 rounded-xl bg-lime/15 p-3 text-left text-xs text-ink/70">Admin notification: {done.emailStatus === 'sent' ? 'email sent to the configured Green India inbox.' : 'record queued for email delivery and CSV/Excel export from Admin.'}</p><button onClick={() => { setDone(null); setV(EMPTY); }} className="mt-6 rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white">Suggest another location</button></div></section>;
  return <section className="min-h-screen bg-paper pb-20 pt-28"><div className="mx-auto max-w-4xl px-4"><p className="text-sm font-semibold uppercase tracking-wide text-leaf">Citizen input</p><h1 className="mt-2 font-display text-4xl font-bold text-forest">Suggest a Location</h1><p className="mt-3 max-w-2xl text-ink/70">Share a possible plantation location. Every report enters Submitted → Under review → Authority verification → Approved for publication or Rejected.</p><form onSubmit={submit} className="mt-8 grid gap-4 rounded-2xl bg-white p-6 ring-1 ring-forest/10 md:grid-cols-2"><label className="text-sm font-medium">Name<input className={input} value={v.name} onChange={set('name')} required /></label><label className="text-sm font-medium">Email<input type="email" className={input} value={v.email} onChange={set('email')} required /></label><label className="text-sm font-medium">District<input className={input} value={v.district} onChange={set('district')} required /></label><label className="text-sm font-medium">Village / ward / locality<input className={input} value={v.place} onChange={set('place')} required /></label><label className="text-sm font-medium">Latitude (optional)<input className={input} value={v.lat} onChange={set('lat')} inputMode="decimal" /></label><label className="text-sm font-medium">Longitude (optional)<input className={input} value={v.lng} onChange={set('lng')} inputMode="decimal" /></label><label className="text-sm font-medium">Land ownership, if known<input className={input} value={v.ownership} onChange={set('ownership')} /></label><label className="text-sm font-medium">Suggested species<input className={input} value={v.species} onChange={set('species')} placeholder="e.g. Neem, Arjun" /></label><label className="text-sm font-medium md:col-span-2">Description<textarea className={input} rows={5} value={v.description} onChange={set('description')} required /></label>{error && <p className="text-sm text-red-700 md:col-span-2" role="alert">{error}</p>}<p className="text-xs text-ink/60 md:col-span-2">Do not submit private documents or sensitive ecological locations. Your contact details are kept in the moderation record and are not displayed publicly.</p><button disabled={busy} className="w-fit rounded-full bg-forest px-6 py-3 font-semibold text-white hover:bg-leaf disabled:cursor-wait disabled:opacity-60">{busy ? 'Submitting…' : 'Submit for review'}</button></form></div></section>;
}
