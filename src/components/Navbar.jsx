import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Languages, Menu, X, MapPinPlus } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Brand, Link } from './Guide';

const primary = ['home', 'explore', 'species', 'assistant'];
const secondary = ['recommend', 'nurseries', 'initiatives', 'dashboard', 'monitoring', 'transparency', 'about', 'contact', 'admin'];
export default function Navbar({ page }) {
  const {t, lang, setLang, bi}=useLanguage();
  const [menu, setMenu]=useState('');
  const header=useRef(), more=useRef(), mobile=useRef();
  useEffect(()=>{setMenu('')},[page]);
  useEffect(()=>{
    if(!menu)return;
    const closeOutside=e=>{if(!header.current?.contains(e.target))setMenu('')};
    const escape=e=>{if(e.key==='Escape'){(menu==='more'?more:mobile).current?.focus();setMenu('')}};
    const resize=()=>setMenu('');
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('focusin',closeOutside);
    document.addEventListener('keydown',escape);
    const mq=matchMedia('(min-width: 1040px)');
    mq.addEventListener('change',resize);
    return ()=>{
      document.removeEventListener('pointerdown',closeOutside);
      document.removeEventListener('focusin',closeOutside);
      document.removeEventListener('keydown',escape);
      mq.removeEventListener('change',resize);
    };
  },[menu]);
  const item=k=><Link key={k} to={k==='home'?'':k} aria-current={k===page?'page':undefined} onClick={()=>setMenu('')}>{t(k)}</Link>;
  const toggle=k=>()=>setMenu(menu===k?'':k);
  return <header ref={header} className="mast">
    <a href="#main" className="skip" onClick={e=>{e.preventDefault(); document.getElementById('main').focus()}}>{bi('Skip to content','मुख्य सामग्री')}</a>
    <div className="wrap bar">
      <Brand />
      <nav className="desktop" aria-label={bi('Main','मुख्य')}>
        {primary.map(item)}
        <div className="more"><button ref={more} className={secondary.includes(page)?'selected':''} aria-expanded={menu==='more'} onClick={toggle('more')}>{t('more')}<ChevronDown size={16}/></button>
          {menu==='more' && <div className="dropdown">{secondary.map(item)}</div>}
        </div>
      </nav>
      <div className="actions"><button className="switch" aria-label="Switch language" onClick={()=>setLang(lang==='hi'?'en':'hi')}><Languages size={19}/>{bi('हिन्दी','English')}</button>
        <Link to="suggest" className="btn primary suggest" icon={MapPinPlus} onClick={()=>setMenu('')}>{t('suggest')}</Link>
        <button className="menu-toggle" ref={mobile} aria-label={bi('Menu','मेन्यू')} aria-expanded={menu==='mobile'} onClick={toggle('mobile')}>{menu==='mobile'?<X/>:<Menu/>}</button>
      </div>
    </div>
    {menu==='mobile' && <nav aria-label="Mobile" className="mobile-nav"><div className="wrap">{[...primary,'suggest',...secondary].map(item)}</div></nav>}
  </header>;
}
