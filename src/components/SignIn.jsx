import {useState} from 'react';
import {LogIn} from 'lucide-react';
import {signIn} from '../lib/auth';
import {useLanguage} from '../hooks/useLanguage';
export default function SignIn({onSuccess}){
  const {bi}=useLanguage();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const login=async e=>{
    e.preventDefault();
    setBusy(true);setError('');
    const fields=new FormData(e.currentTarget);
    try{await signIn(fields.get('email'),fields.get('password'));await onSuccess()}
    catch{setError(bi('Sign-in failed. Check your details or try again later.','प्रवेश विफल। जानकारी जाँचें या फिर प्रयास करें।'))}
    finally{setBusy(false)}
  };
  return <form onSubmit={login} className="panel stack">
    <label>{bi('Email','ईमेल')}<input type="email" name="email" autoComplete="username" required/></label>
    <label>{bi('Password','पासवर्ड')}<input type="password" name="password" autoComplete="current-password" required/></label>
    {error&&<p role="alert">{error}</p>}
    <button disabled={busy} className="btn primary"><LogIn size={18}/>{busy?bi('Signing in…','प्रवेश जारी…'):bi('Sign in','प्रवेश करें')}</button>
  </form>;
}
