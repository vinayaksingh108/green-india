import { Link,habitats } from './Guide';
import Photo from './Photo';
import {useLanguage} from '../hooks/useLanguage';
import {useFor} from '../utils/planting';
import {exact, mapPath} from '../utils/geo';
import names from '../data/districtNames.json';
export default function LocationCard({loc}){
  const {bi}=useLanguage();
  const land=habitats[useFor(loc)];
  return <Link className="result" to={mapPath(loc)}>
    <Photo loc={loc}/><span>{loc.nameHi?bi(loc.name,loc.nameHi):land?bi(loc.name,(names[loc.district]||loc.district)+' · '+land[1]):loc.name}
    <small>{loc.precision==='village-reference'?bi('Pond record · location to confirm','तालाब अभिलेख · स्थान की पुष्टि शेष'):exact(loc)?bi('Verified site','सत्यापित स्थान'):loc.precision==='community-point'?bi('Community-confirmed location','समुदाय द्वारा पुष्टि किया गया स्थान'):bi('District reference','ज़िला संदर्भ')}</small></span>
  </Link>;
}
