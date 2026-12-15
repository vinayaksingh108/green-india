import { ACTIVITY, PERMISSION, VERIFICATION, permissionFor, verificationFor, activityFor } from '../utils/geo';
import { useLanguage } from '../hooks/useLanguage';
const hindi={
  permitted:'शर्तों के साथ अनुमति', 'prior-permission':'पूर्व अनुमति आवश्यक',restricted:'प्रतिबंधित',unverified:'अपुष्ट',verified:'आधिकारिक पुष्टि','under-review':'जाँच जारी',community:'नागरिक सुझाव',proposed:'प्रस्तावित',upcoming:'आगामी','in-progress':'प्रगति पर',completed:'पूर्ण'
};
export function labelFor(group,key,bi){
  return bi(group[key].label,group===PERMISSION&&key==='unverified'?'अनुमति अपुष्ट':hindi[key]);
}
export default function StatusBadge({loc}){
  const {bi}=useLanguage();
  return <dl className="status-lines">{[
    [bi('Permission','अनुमति'),PERMISSION,permissionFor(loc)],
    [bi('Verification','सत्यापन'),VERIFICATION,verificationFor(loc)],
    [bi('Activity','गतिविधि'),ACTIVITY,activityFor(loc)]
  ].map(([title,group,k])=><div key={title}><dt>{title}</dt><dd><i style={{background:group[k].color}}/>{labelFor(group,k,bi)}</dd></div>)}</dl>;
}
