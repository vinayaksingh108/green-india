import { useEffect } from 'react';
import useHash from './hooks/useHash';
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
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const seg = useHash();
  const page = seg[0] || 'home';
  useEffect(() => { window.scrollTo(0, 0); }, [page, page === 'location' ? seg[1] : '']);
  const content = {
    home: <Home />,
    explore: <ErrorBoundary key={seg.join('/')}><ExploreMap seg={seg} /></ErrorBoundary>,
    location: <LocationDetails id={seg[1]} />,
    initiatives: <Initiatives />,
    dashboard: <ImpactDashboard />,
    about: <About />,
    contact: <Contact />,
    species: <SpeciesLibrary />,
    recommend: <Recommend />,
    suggest: <SuggestLocation />,
    transparency: <Transparency />,
    nurseries: <Nurseries />,
    assistant: <Assistant />,
    admin: <Admin />,
    monitoring: <Monitoring />,
  }[page] || <Home />;
  return <>
    <Navbar page={page} />
      <main>
      {content}
      </main>
    <Footer />
  </>;
}
