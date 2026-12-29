import {useFor} from '../utils/planting';
export default function Photo({loc,className=''}){
  const key=useFor(loc);
  const path=key==='wetland'?'riverside':['park','forest','riverside','barren'].includes(key)?key:'barren';
  return <img className={className} loading="lazy" src={'/art/'+path+'.webp'} alt=""/>;
}
