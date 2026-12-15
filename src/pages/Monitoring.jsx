import { useState } from 'react';
import { api,getToken,signOut } from '../lib/auth';
import { Head,Link } from '../components/Guide';
import SignIn from '../components/SignIn';
import { useLanguage } from '../hooks/useLanguage';

export default function Monitoring(){
  const {bi,t}=useLanguage();
  const [signed,setSigned]=useState(!!getToken());
  const [status,setStatus]=useState('');
  async function submit(e){
    e.preventDefault();
    const fields=new FormData(e.currentTarget);
    setStatus('busy');
    try{await api('/monitoring',{method:'POST',body:JSON.stringify(Object.fromEntries(fields))});setStatus('done')}
    catch{setStatus('error')}
  }
  return <section className="wrap page login">
    <Head label={bi('Tree survival','वृक्ष जीवन')} title={t('monitoring')}>{bi('Sign in to report a planted tree at an authorised site. Survival must be checked separately.','अधिकृत स्थल पर लगाए पेड़ की रिपोर्ट के लिए प्रवेश करें। जीवित रहने का सत्यापन अलग होगा।')}</Head>
    {!signed?<SignIn onSuccess={()=>setSigned(true)}/>:<>
      {status==='done'?<p role="status" className="notice">{bi('Report received for verification.','रिपोर्ट सत्यापन के लिए प्राप्त।')}</p>:<form onSubmit={submit} className="panel stack">
        <label>{bi('Authorised site ID','अधिकृत स्थान आईडी')}<input name="site_id" required/></label>
        <label>{bi('Planting date','रोपण तिथि')}<input type="date" name="planted_on" required max={new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})}/></label>
        <label>{bi('Tree condition','पेड़ की स्थिति')}<textarea rows={4} name="condition_note" required/></label>
        {status==='error'&&<p role="alert">{bi('Submission failed. Check your site ID and sign-in.','रिपोर्ट नहीं भेजी गई। स्थल आईडी और खाते की जाँच करें।')}</p>}
        <button className="btn primary" disabled={status==='busy'}>{bi('Submit report','रिपोर्ट भेजें')}</button>
      </form>}
      <button className="text-link" onClick={()=>{signOut();setSigned(false);setStatus('')}}>{bi('Sign out','बाहर निकलें')}</button>
    </>}
    <Link className="text-link" to="contact">{t('contact')}</Link>
  </section>;
}
