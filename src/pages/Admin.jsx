import SignIn from '../components/SignIn';
import { Head } from '../components/Guide';
import { useLanguage } from '../hooks/useLanguage';
import { useEffect, useState } from 'react';
import { api, downloadApiFile, getToken, signOut } from '../lib/auth';

export default function Admin() {
  const {bi}=useLanguage();
  const [search,setSearch]=useState('');
  const [queue, setQueue] = useState(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const load = () => api('/admin/queue').then(setQueue).catch((errorValue) => setError(errorValue.message));
  useEffect(() => { if (getToken()) load(); }, []);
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
  const logout=()=>{signOut();setQueue(null);setError('');setSearch('')};
  const rows=queue?.submissions?.filter(x=>JSON.stringify(x).toLowerCase().includes(search.trim().toLowerCase()))||[];
  const signed=!!getToken();
  return <section className={'wrap page '+(!queue?'login':'')}>
    <Head label={bi('Restricted access','सीमित पहुँच')} title={bi('Admin dashboard','प्रशासन डैशबोर्ड')}>
      {bi('Only reviewers and administrators can access private submissions.','निजी सुझाव केवल समीक्षक और प्रशासक देख सकते हैं।')}
    </Head>
    {error&&<p className="notice" role="alert">{error}</p>}
    {!signed?<SignIn onSuccess={load}/>:<div className="stack">
      <div className="buttons">
        {queue&&<button className="btn primary" onClick={downloadCsv} disabled={downloading}>{downloading?bi('Preparing…','तैयार हो रहा है…'):bi('Download Excel / CSV','CSV डाउनलोड')}</button>}
        <button className="btn secondary" onClick={()=>{setError('');load()}}>{bi('Refresh','फिर देखें')}</button>
        <button className="text-link" onClick={logout}>{bi('Sign out','बाहर निकलें')}</button>
      </div>
      {queue&&<div className="panel prose">
        <h2>{bi('Moderation queue','समीक्षा सूची')}</h2>
        <p>{bi('Latest submissions','नवीन सुझाव')} · {queue.submissions?.length||0}   {bi('Document extractions','दस्तावेज़')} · {queue.extractions?.length||0}</p>
        <label>{bi('Search records','अभिलेख खोजें')}<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
        {rows.map(r=><details key={r.id}><summary>{r.submission_type.replaceAll('_',' ')} · {r.review_status} · {new Date(r.created_at).toLocaleString()}</summary>
          <p>{r.submitter_name} · {r.submitter_email}</p>
          <dl className="facts">{Object.entries(r.payload||{}).filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>
        </details>)}
        {!rows.length&&<p>{bi('No matching submissions.','मिलान नहीं मिला।')}</p>}
      </div>}
    </div>}
  </section>;
}
