import {X,BookOpen} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Link } from './Guide';
import { exact } from '../utils/geo';
import StatusBadge from './StatusBadge';
export default function LocationPopup({loc,onClose}){
  const {bi}=useLanguage();
  return <aside className="map-popup" aria-live="polite">
    <button aria-label={bi('Close','बंद करें')} onClick={onClose}><X size={18}/></button>
    <h3>{loc.nameHi?bi(loc.name,loc.nameHi):loc.name}</h3>
    <p>{loc.precision==='village-reference'?bi('Village record · exact position not provided','गाँव का अभिलेख · सटीक स्थान उपलब्ध नहीं'):exact(loc)?bi('Site coordinates','स्थान के निर्देशांक'):loc.precision==='community-point'?bi('Community-confirmed coordinates','समुदाय द्वारा पुष्टि किए गए निर्देशांक'):bi('Approximate district reference','अनुमानित ज़िला संदर्भ')}</p>
    <StatusBadge loc={loc}/>
    <Link className="btn primary" to={'location/'+loc.id} icon={BookOpen}>{bi('View full record','पूरा अभिलेख देखें')}</Link>
  </aside>;
}
