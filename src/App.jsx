import { useEffect } from 'react';
import { motion } from 'framer-motion';
import useHash, { go } from './hooks/useHash';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ExploreMap from './pages/ExploreMap';
import LocationDetails from './pages/LocationDetails';
import Initiatives from './pages/Initiatives';
import ImpactDashboard from './pages/ImpactDashboard';
import About from './pages/About';
import Contact from './pages/Contact';
import SpeciesLibrary from './pages/SpeciesLibrary';
import Recommend from './pages/Recommend';
import SuggestLocation from './pages/SuggestLocation';
import Transparency from './pages/Transparency';
import Nurseries from './pages/Nurseries';
import Assistant from './pages/Assistant';
import Admin from './pages/Admin';
import Monitoring from './pages/Monitoring';

export default function App() {
  const seg = useHash();
  const page = seg[0] || 'home';
  useEffect(() => {
    const onInternalLink = (event) => {
      const link = event.target.closest?.('a[href^="#/"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      go(link.getAttribute('href').slice(2));
    };
    document.addEventListener('click', onInternalLink, true);
    return () => document.removeEventListener('click', onInternalLink, true);
  }, []);
  useEffect(() => window.scrollTo(0, 0), [page, page === 'location' ? seg[1] : '']);
  return <>
    <Navbar page={page} />
    <motion.main key={page === 'location' ? seg[1] : page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      {page === 'home' && <Home />}
      {page === 'explore' && <ExploreMap seg={seg} />}
      {page === 'location' && <LocationDetails id={seg[1]} />}
      {page === 'initiatives' && <Initiatives />}
      {page === 'dashboard' && <ImpactDashboard />}
      {page === 'about' && <About />}
      {page === 'contact' && <Contact />}
      {page === 'species' && <SpeciesLibrary />}
      {page === 'recommend' && <Recommend />}
      {page === 'suggest' && <SuggestLocation />}
      {page === 'transparency' && <Transparency />}
      {page === 'nurseries' && <Nurseries />}
      {page === 'assistant' && <Assistant />}
      {page === 'admin' && <Admin />}
      {page === 'monitoring' && <Monitoring />}
    </motion.main>
    <Footer />
  </>;
}
