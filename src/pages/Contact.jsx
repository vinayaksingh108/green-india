import { useState } from 'react';
import { Mail, Send, LockKeyhole, CheckCircle2 } from 'lucide-react';
import { Head, Link, mail } from '../components/Guide';
import { useLanguage } from '../hooks/useLanguage';
import { submitPublicReport } from '../lib/submissions';
import { slug,validPoint } from '../utils/geo';
import names from '../data/districtNames.json';

export default function Contact({suggest=false,district,record}){
  const {t,bi}=useLanguage();
  const [topic,setTopic]=useState(suggest?'location':record?'correction':'general');
  const [done,setDone]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [draft,setDraft]=useState(null);
  const location=topic==='location';
  const topics=[['general','General enquiry','सामान्य पूछताछ'],['location','Suggest a location','स्थान सुझाएँ'],['correction','Report a correction','सुधार भेजें'],['gov','Government collaboration','सरकारी सहयोग'],['ngo','NGO or volunteer project','संस्था या स्वयंसेवी परियोजना']];
  async function submit(e){
    e.preventDefault();
    if(busy)return;
    setError('');
    const values=Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,v.trim()]));
    if(!values.name||!/^\S+@\S+\.\S+$/.test(values.email))return setError(bi('Enter your name and a valid email address.','नाम और सही ईमेल पता लिखें।'));
    if(location){
      if(!values.district||!values.place||!values.description)return setError(bi('Enter the district, place and description.','ज़िला, स्थान और विवरण लिखें।'));
      if((values.lat||values.lng)&&!validPoint({lat:Number(values.lat),lng:Number(values.lng)}))return setError(bi('Enter both coordinates within India, or leave both blank.','भारत के भीतर दोनों निर्देशांक लिखें या दोनों खाली छोड़ें।'));
    }else if(!values.subject||values.message.length<10)return setError(bi('Enter a subject and at least 10 characters in your message.','विषय और कम से कम 10 अक्षरों का संदेश लिखें।'));
    setDraft({values,location});
    setBusy(true);
    try{
      const result=await submitPublicReport(location?'plantation_site':'contact_message',{...values,topic});
      if(!result.accepted||!result.submissionId)throw Error();
      setDone(result.submissionId);
      window.scrollTo(0,0);
    }catch{
      setError(bi('We couldn’t confirm receipt. Please try again or email the team.','प्राप्ति की पुष्टि नहीं हुई। दोबारा प्रयास करें या टीम को ईमेल भेजें।'));
    }finally{setBusy(false)}
  }
  const emailLink=draft && 'mailto:'+mail+'?subject='+encodeURIComponent(draft.location?'Green India location suggestion':('Green India contact: '+(draft.values.subject||'')))+'&body='+encodeURIComponent(Object.entries(draft.values).map(([k,v])=>k+': '+v).join('\n'));
  const input=(name,en,hi,props={})=><label>{bi(en,hi)}{props.required?' *':''}<input name={name} maxLength={240} {...props}/></label>;
  return <section className="wrap page contribution">
    <div className="form-aside">
      <Head label={bi('Get involved','जुड़ें')} title={t(suggest?'suggest':'contact')}>{suggest?bi('Tell us about a place you know. We review each suggestion before seeking confirmation from the responsible authority.','अपनी परिचित जगह के बारे में बताएँ। हम हर सुझाव की समीक्षा के बाद संबंधित अधिकारी से पुष्टि माँगते हैं।'):bi('Send a question, share a project or help our student team correct a record.','प्रश्न भेजें, अपनी परियोजना बताएँ या किसी अभिलेख को सुधारने में हमारी मदद करें।')}</Head>
      <a className="email text-link" href={'mailto:'+mail}><Mail size={18}/>{mail}</a>
      <img src={'/art/'+(location?'riverside':'park')+'.webp'} alt="" width="720" height="480"/>
      <Link className="text-link" to="transparency">{t('transparency')}</Link>
    </div>
    {done?<div className="panel prose" role="status"><CheckCircle2 size={36}/><h2>{bi('Received for review','समीक्षा के लिए प्राप्त')}</h2>
      <p>{bi('Keep this reference for follow-up.','इस संदर्भ को सुरक्षित रखें।')}</p><code>{done}</code>
      {draft&&<p>{bi('Open your email app to send a copy directly to the Green India inbox.','ग्रीन इंडिया को सीधे प्रति भेजने के लिए अपना ईमेल ऐप खोलें।')}</p>}
      {draft&&<a className="btn secondary" href={emailLink}><Mail size={18}/>{bi('Send a copy by email','ईमेल से प्रति भेजें')}</a>}
      {location&&<p>{bi('Please wait for official permission before planting.','रोपण से पहले आधिकारिक अनुमति लें।')}</p>}
      <button className="btn primary" onClick={()=>setDone(null)}>{bi('Send another','फिर से भेजें')}</button>
    </div>:<form className="panel form-grid" onSubmit={submit}>
      {!suggest&&<label className="wide">{bi('What can we help with?','हम कैसे मदद करें?')}<select disabled={busy} value={topic} onChange={e=>{setTopic(e.target.value);setError('')}}>
        {topics.map(([k,en,hi])=><option value={k} key={k}>{bi(en,hi)}</option>)}
      </select></label>}
      <p className="hint wide">{bi('Fields marked * are required.','* वाले फ़ील्ड आवश्यक हैं।')}</p>
      {input('name','Your name','आपका नाम',{required:true,autoComplete:'name',maxLength:160})}
      {input('email','Email address','ईमेल पता',{required:true,type:'email',autoComplete:'email',maxLength:254})}
      {location?<><label>{bi('District','ज़िला')} *<select name="district" required defaultValue={Object.keys(names).find(d=>slug(d)===district)||''}><option value="">{bi('Select district','ज़िला चुनें')}</option>
        {Object.entries(names).map(([d,hi])=><option key={d} value={d}>{bi(d,hi)}</option>)}
      </select></label>
      {input('place','Village, ward or locality','गाँव, वार्ड या इलाका',{required:true})}
      {input('landCategory','Land type','भूमि का प्रकार',{maxLength:160})}
      {input('ownership','Land ownership','भूमि स्वामित्व')}
      {input('lat','Latitude','अक्षांश',{type:'number',step:'any',min:6,max:38,inputMode:'decimal'})}
      {input('lng','Longitude','देशांतर',{type:'number',step:'any',min:68,max:98,inputMode:'decimal'})}
      <div className="wide">{input('species','Suggested species','सुझाई गई प्रजातियाँ',{placeholder:bi('e.g. Neem, Arjun','जैसे नीम, अर्जुन'),maxLength:500})}</div>
      </>:<div className="wide">{input('subject','Subject','विषय',{required:true,defaultValue:record?'Correction · '+record.slice(0,200):''})}</div>}
      <label className="wide">{location?bi('Describe the location','स्थान का वर्णन करें'):bi('Message','संदेश')} *
        <textarea key={location} name={location?'description':'message'} rows={5} minLength={location?1:10} maxLength={10000} required/>
      </label>
      <p className="wide hint privacy"><LockKeyhole size={17}/>{bi('Contact details stay private. Please leave out sensitive locations and confidential information.','संपर्क जानकारी निजी रहेगी। संवेदनशील स्थान या गोपनीय जानकारी न भेजें।')} {location&&bi('A suggestion does not grant permission.','सुझाव से रोपण की अनुमति नहीं मिलती।')}</p>
      {error&&<p className="wide" role="alert">{error} {draft&&<a className="text-link" href={emailLink}>{bi('Email the team instead','टीम को ईमेल भेजें')}</a>}</p>}
      <button className="btn primary wide" disabled={busy}><Send size={18}/>{busy?bi('Sending…','भेज रहे हैं…'):location?bi('Submit for review','समीक्षा के लिए भेजें'):bi('Send message','संदेश भेजें')}</button>
    </form>}
  </section>;
}
