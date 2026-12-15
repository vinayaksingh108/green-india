import L from 'leaflet';
import { Marker } from 'react-leaflet';
import { PERMISSION, permissionFor } from '../utils/geo';
const svg = (c) => `<svg viewBox="0 0 32 40"><path d="M16 1 4 17h6L3 29h11v9h4v-9h11L22 17h6z" fill="${c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const icon = (status, sel) => L.divIcon({ className: 'tree-icon' + (sel ? ' sel' : ''), html: svg(PERMISSION[status]?.color || '#64748B'),
  iconSize: sel ? [44, 54] : [30, 38], iconAnchor: sel ? [22, 54] : [15, 38] });
export default function TreeMarker({ loc, selected, onClick }) {
  return <Marker alt={loc.name} position={[loc.lat, loc.lng]} icon={icon(permissionFor(loc), selected)} zIndexOffset={selected ? 1000 : 0}
    eventHandlers={{ click: () => onClick && onClick(loc) }} title={loc.name} />;
}
