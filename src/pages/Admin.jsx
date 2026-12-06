import { useEffect, useState } from 'react';
import { api, downloadApiFile, getToken, signIn, signOut } from '../lib/auth';

export default function Admin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [queue, setQueue] = useState(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const load = () => api('/admin/queue').then(setQueue).catch((errorValue) => setError(errorValue.message));
  useEffect(() => { if (getToken()) load(); }, []);
  const login = async (event) => { event.preventDefault(); setError(''); try { await signIn(email, password); await load(); } catch (errorValue) { setError(errorValue.message); } };
  const downloadCsv = async () => {
    setDownloading(true);
    setError('');
    try {
      const blob = await downloadApiFile('/admin/submissions.csv');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'green-india-submissions.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (errorValue) {
      setError(errorValue.message);
    } finally {
      setDownloading(false);
    }
  };
  if (!getToken() || !queue) return <section className="min-h-screen bg-paper px-4 pb-20 pt-28"><div className="mx-auto max-w-md rounded-2xl bg-white p-6 ring-1 ring-forest/10"><p className="text-sm font-semibold uppercase tracking-wide text-leaf">Restricted area</p><h1 className="mt-2 font-display text-3xl font-bold text-forest">Admin dashboard</h1><p className="mt-2 text-sm text-ink/70">Sign in with a Supabase account that has the reviewer or super admin role.</p><form onSubmit={login} className="mt-6 space-y-3"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" className="w-full rounded-lg border border-forest/20 px-3 py-2" /><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="w-full rounded-lg border border-forest/20 px-3 py-2" /><button className="w-full rounded-lg bg-forest px-4 py-2 font-semibold text-white">Sign in</button></form>{error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}</div></section>;
  return <section className="min-h-screen bg-paper px-4 pb-20 pt-28"><div className="mx-auto max-w-6xl"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wide text-leaf">Moderation</p><h1 className="mt-2 font-display text-4xl font-bold text-forest">Admin dashboard</h1><p className="mt-2 text-sm text-ink/70">Website reports are stored here until a reviewer verifies them.</p></div><div className="flex gap-2"><button onClick={downloadCsv} disabled={downloading} className="rounded-lg bg-forest px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">{downloading ? 'Preparing…' : 'Download Excel / CSV'}</button><button onClick={() => { signOut(); setQueue(null); }} className="rounded-lg border border-forest/20 px-3 py-2 text-sm text-forest">Sign out</button></div></div>{error && <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>}<div className="mt-8 grid gap-5 md:grid-cols-3"><div className="rounded-2xl bg-white p-5 ring-1 ring-forest/10"><p className="text-sm text-ink/60">Submissions</p><p className="mt-2 text-3xl font-bold text-forest">{queue.submissions?.length || 0}</p></div><div className="rounded-2xl bg-white p-5 ring-1 ring-forest/10"><p className="text-sm text-ink/60">Document extractions</p><p className="mt-2 text-3xl font-bold text-forest">{queue.extractions?.length || 0}</p></div><div className="rounded-2xl bg-white p-5 ring-1 ring-forest/10"><p className="text-sm text-ink/60">Policy</p><p className="mt-2 text-sm text-ink/70">Nothing becomes public without reviewer approval.</p></div></div><div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-forest/10"><h2 className="font-display text-2xl font-bold text-forest">Moderation queue</h2>{queue.submissions?.length ? <div className="mt-4 space-y-3">{queue.submissions.map((submission) => <div key={submission.id} className="rounded-xl border border-forest/10 p-4"><div className="flex flex-wrap items-baseline justify-between gap-2"><p className="font-semibold text-forest">{submission.submission_type}</p><p className="text-xs text-ink/60">{submission.review_status} · {new Date(submission.created_at).toLocaleString()}</p></div><p className="mt-1 text-sm text-ink/70">{submission.submitter_name || 'No name'} · {submission.submitter_email || 'No email'}</p></div>)}</div> : <p className="mt-3 text-sm text-ink/60">No pending submissions.</p>}</div></div></section>;
}
