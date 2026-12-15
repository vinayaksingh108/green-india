import React from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';
import { LanguageProvider } from './hooks/useLanguage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
// Old tabs may request a chunk removed by a new deployment. Only switch builds
// when the entry script actually changed, and at most once per build.
window.addEventListener('vite:preloadError',async()=>{
  const entry=document.querySelector('script[type="module"][src]')?.getAttribute('src');
  const route=window.location.href;
  try{
    const res=await fetch(window.location.pathname,{cache:'no-store'});
    if(!res.ok||route!==window.location.href)return;
    const markup=await res.text();
    const next=markup.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/)?.[1];
    if(!entry||!next||next===entry||route!==window.location.href||sessionStorage.getItem('green-india-retry')===next)return;
    sessionStorage.setItem('green-india-retry',next);
    window.location.reload();
  }catch{ /* Offline visitors retain the manual retry action. */ }
});

createRoot(document.getElementById('root')).render(<ErrorBoundary><LanguageProvider><App /></LanguageProvider></ErrorBoundary>);
