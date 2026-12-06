import { useLanguage } from '../hooks/useLanguage.jsx';
import RouteLink from './RouteLink';
export default function Footer() {
  const { t } = useLanguage();
  return <footer className="bg-forest text-white/80">
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
      <div><p className="font-display text-xl font-bold text-white">GREEN INDIA</p><p className="mt-2 text-sm">Mapping places where trees can grow, district by district.</p></div>
      <div><p className="font-semibold text-white">Explore</p><ul className="mt-2 space-y-1 text-sm">
        {[[t('explore'), 'explore'], ['Assistant', 'assistant'], ['Monitoring', 'monitoring'], ['Admin', 'admin'], [t('species'), 'species'], [t('recommend'), 'recommend'], [t('suggest'), 'suggest'], ['Nurseries', 'nurseries'], ['Transparency', 'transparency'], [t('initiatives'), 'initiatives'], [t('about'), 'about'], [t('contact'), 'contact']].map(([l, p]) => <li key={p}><RouteLink className="hover:text-lime" href={'#/' + p}>{l}</RouteLink></li>)}</ul></div>
      <div><p className="font-semibold text-white">Contact</p><p className="mt-2 text-sm">vrikshsetu9@gmail.com<br />IIIT Una · Uttar Pradesh pilot</p></div>
    </div>
    <p className="border-t border-white/10 py-4 text-center text-xs">© Green India · Data cited from NRSC, Forest Survey of India and UP Forest Dept. Verify with the Forest Dept before field use.</p>
  </footer>;
}
