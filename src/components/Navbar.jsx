import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage.jsx';
import RouteLink from './RouteLink';
export default function Navbar({ page }) {
  const [open, setOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const links = [[t('home'), ''], [t('initiatives'), 'initiatives'], [t('dashboard'), 'dashboard'], [t('about'), 'about'], [t('contact'), 'contact']];
  const cls = (p) => `rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-forest/10 ${page === (p || 'home') ? 'text-leaf' : 'text-forest'}`;
  return <header className="fixed inset-x-0 top-0 z-[2000] border-b border-forest/10 bg-paper/80 backdrop-blur-lg">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
      <RouteLink href="#/" className="flex items-center gap-2 font-display text-xl font-bold text-forest">
        <svg viewBox="0 0 32 40" className="h-7 w-6"><path d="M16 1 4 17h6L3 29h11v9h4v-9h11L22 17h6z" fill="#16A34A" /></svg>GREEN INDIA</RouteLink>
      <nav className="hidden items-center gap-1 md:flex">
        {links.slice(0, 1).map(([l, p]) => <RouteLink key={l} href={'#/' + p} className={cls(p)}>{l}</RouteLink>)}
        <RouteLink href="#/explore" className={cls('explore')}>{t('explore')}</RouteLink>
        <RouteLink href="#/species" className={cls('species')}>{t('species')}</RouteLink>
        <RouteLink href="#/suggest" className={cls('suggest')}>{t('suggest')}</RouteLink>
        <RouteLink href="#/assistant" className={cls('assistant')}>Assistant</RouteLink>
        {links.slice(1).map(([l, p]) => <RouteLink key={l} href={'#/' + p} className={cls(p)}>{l}</RouteLink>)}
      </nav>
      <div className="hidden items-center gap-2 md:flex"><button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} className="rounded-full border border-forest/20 px-3 py-1 text-xs font-semibold text-forest" aria-label="Switch language">{lang === 'en' ? 'हिन्दी' : 'English'}</button><RouteLink href="#/explore" className="rounded-full bg-forest px-5 py-2 text-sm font-semibold text-white shadow hover:bg-leaf">{t('explore')}</RouteLink></div>
      <button className="p-2 text-forest md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
    </div>
    {open && <div className="grid gap-1 border-t border-forest/10 bg-paper p-3 md:hidden" onClick={() => setOpen(false)}>
      <RouteLink href="#/" className={cls('')}>{t('home')}</RouteLink><RouteLink href="#/explore" className={cls('explore')}>{t('explore')}</RouteLink><RouteLink href="#/species" className={cls('species')}>{t('species')}</RouteLink><RouteLink href="#/suggest" className={cls('suggest')}>{t('suggest')}</RouteLink><RouteLink href="#/assistant" className={cls('assistant')}>Assistant</RouteLink><button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-forest">{lang === 'en' ? 'हिन्दी' : 'English'}</button>
      {links.slice(1).map(([l, p]) => <RouteLink key={l} href={'#/' + p} className={cls(p)}>{l}</RouteLink>)}</div>}
  </header>;
}
