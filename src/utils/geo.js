export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const fmt = (n) => Number(n).toLocaleString('en-IN');
export const STATUS = {
  verified: { label: 'Officially Verified', color: '#16A34A', cls: 'bg-green-100 text-green-800' },
  proposed: { label: 'Proposed', color: '#EAB308', cls: 'bg-yellow-100 text-yellow-800' },
  review: { label: 'Under Review', color: '#2563EB', cls: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Plantation Completed', color: '#14532D', cls: 'bg-emerald-900 text-white' },
};
export const VERIFICATION = {
  verified: { label: 'Officially verified', color: '#16A34A', cls: 'bg-green-100 text-green-800' },
  'under-review': { label: 'Under verification', color: '#2563EB', cls: 'bg-blue-100 text-blue-800' },
  community: { label: 'Community submitted', color: '#7C3AED', cls: 'bg-violet-100 text-violet-800' },
  unverified: { label: 'Unverified', color: '#64748B', cls: 'bg-slate-100 text-slate-700' },
};
export const PERMISSION = {
  permitted: { label: 'Permitted under conditions', color: '#16A34A', cls: 'bg-green-100 text-green-800' },
  'prior-permission': { label: 'Prior permission required', color: '#EAB308', cls: 'bg-yellow-100 text-yellow-900' },
  restricted: { label: 'Restricted / prohibited', color: '#DC2626', cls: 'bg-red-100 text-red-800' },
  unverified: { label: 'Permission not verified', color: '#64748B', cls: 'bg-slate-100 text-slate-700' },
};
export const ACTIVITY = {
  proposed: { label: 'Proposed', color: '#EAB308', cls: 'bg-yellow-100 text-yellow-900' },
  upcoming: { label: 'Upcoming', color: '#0284C7', cls: 'bg-sky-100 text-sky-800' },
  'in-progress': { label: 'In progress', color: '#2563EB', cls: 'bg-blue-100 text-blue-800' },
  completed: { label: 'Completed', color: '#14532D', cls: 'bg-emerald-900 text-white' },
};
export const validPoint = l => Number.isFinite(l.lat) && Number.isFinite(l.lng) && l.lat>=6 && l.lat<=38 && l.lng>=68 && l.lng<=98;
export const exact = l => validPoint(l) && l.precision==='exact' && verificationFor(l)==='verified' && !l.sensitive;
export const mapsView = (l) => exact(l) ? `https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}` : null;
export const directions = (l) => exact(l) ? `https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lng}` : null;
export const verificationFor = l => ({officially_verified:'verified', under_verification:'under-review', community_submitted:'community'}[l.verificationStatus] || (VERIFICATION[l.verificationStatus]?l.verificationStatus:l.status==='verified'?'verified':'unverified'));
export const permissionFor = l => l.permissionStatus==='prior_permission_required'?'prior-permission':PERMISSION[l.permissionStatus]?l.permissionStatus:'unverified';
export const activityFor = l => l.activityStatus==='in_progress'?'in-progress':ACTIVITY[l.activityStatus]?l.activityStatus:ACTIVITY[l.status]?l.status:'proposed';
export const fieldOrAwaiting = (value) => value || 'Information awaiting verification.';
export const mapPath = (l) => `explore/${l.state || 'uttar-pradesh'}/${slug(l.district)}/${l.id}`;
