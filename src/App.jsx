import { useEffect, lazy, Suspense } from 'react';
import useHash from './hooks/useHash';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Initiatives from './pages/Initiatives';
import ImpactDashboard from './pages/ImpactDashboard';
import About from './pages/About';
import Contact from './pages/Contact';
import SpeciesLibrary from './pages/SpeciesLibrary';
import Recommend from './pages/Recommend';
import SuggestLocation from './pages/SuggestLocation';
import Transparency from './pages/Transparency';
import Nurseries from './pages/Nurseries';
import ErrorBoundary from './components/ErrorBoundary';
import { useLanguage } from './hooks/useLanguage';

const ExploreMap = lazy(() => import('./pages/ExploreMap'));
const LocationDetails = lazy(() => import('./pages/LocationDetails'));
const Assistant = lazy(() => import('./pages/Assistant'));
const Admin = lazy(() => import('./pages/Admin'));
const Monitoring = lazy(() => import('./pages/Monitoring'));

export default function App() {
  const seg = useHash();
  const page = seg[0] || 'home';
  const {t,bi}=useLanguage();
  useEffect(()=>{document.title=page==='home'?'Green India — Every Tree Starts With a Place':(page==='location'?bi('Record','अभिलेख'):t(page))+' · Green India'},[page,t]);
  useEffect(()=>{window.scrollTo(0,0)},[page, page==='location'?seg[1]:'']);
  const routes = {
    home: <Home />,
    explore: <ExploreMap seg={seg} />,
    location: <LocationDetails key={seg[1]} id={seg[1]} />,
    initiatives: <Initiatives />,
    dashboard: <ImpactDashboard />,
    about: <About />,
    contact: <Contact key={seg[1]} record={seg[1]} />,
    species: <SpeciesLibrary />,
    recommend: <Recommend />,
    suggest: <SuggestLocation key={seg[1]} district={seg[1]} />,
    transparency: <Transparency />,
    nurseries: <Nurseries />,
    assistant: <Assistant />,
    admin: <Admin />,
    monitoring: <Monitoring />,
  };
  const content=Object.hasOwn(routes,page)?routes[page]:<Home/>;
  return <>
    <Navbar page={page} />
    <main id="main" tabIndex={-1}>
      <ErrorBoundary key={page}><Suspense fallback={<div className="loading" role="status">{bi('Loading the guide…','मार्गदर्शिका खुल रही है…')}</div>}>{content}</Suspense></ErrorBoundary>
    </main>
    <Footer />
  </>;
}
