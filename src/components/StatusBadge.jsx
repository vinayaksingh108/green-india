import { ACTIVITY, PERMISSION, VERIFICATION, activityFor, permissionFor, verificationFor } from '../utils/geo';
export default function StatusBadge({ loc }) {
  const items = [[VERIFICATION[verificationFor(loc)], 'Verification'], [PERMISSION[permissionFor(loc)], 'Permission'], [ACTIVITY[activityFor(loc)], 'Activity']];
  return <div className="flex flex-wrap gap-1.5">{items.map(([s, label]) => <span key={label} title={label} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${s.cls}`}>
    <i className="h-1.5 w-1.5 rounded-full" style={{ background: s.color, outline: '1px solid #fff' }} />{s.label}</span>)}</div>;
}
