const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://sojemhxlzpuydsvjsdac.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_eErOIjuc0HA9RS38egHeTQ_ldgfAymU';

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

// Keep the two public requests on the Green India domain on Vercel.
// Other project configurations, local development and static hosting use Supabase directly.
export const publicRelay = SUPABASE_URL === 'https://sojemhxlzpuydsvjsdac.supabase.co'
  && window.location.hostname.endsWith('.vercel.app');

async function request(path, options = {}) {
  const url = publicRelay && path.startsWith('plantation_sites?')
    ? path.replace('plantation_sites?', '/api/published-sites?')
    : `${SUPABASE_URL}/rest/v1/${path}`;
  const response = await fetch(url, {
    credentials: 'omit',
    cache: 'no-store',
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json', Prefer: 'return=representation' } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) throw new Error(`Supabase request failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}

export async function getPublishedSites() {
  if (!supabaseConfigured) return [];
  const rows = await request('plantation_sites?select=id,site_name,district_id,district:districts(name),address,location,is_approximate,permission_status,verification_status,activity_status,season,source_document_id&published_at=not.is.null&withdrawn_at=is.null&verification_status=eq.officially_verified');
  return (rows || []).map((row) => {
    const point = typeof row.location === 'string' ? row.location.match(/POINT\(([-\d.]+)\s+([-\d.]+)\)/i) : null;
    const coords = row.location?.type === 'Point' ? row.location.coordinates : point ? [Number(point[1]),Number(point[2])] : null;
    const precise = row.is_approximate === false && coords?.length >= 2;
    return {
      id: `verified-${row.id}`,
      name: row.site_name,
      district: row.district?.name || '',
      description: row.address || 'Officially verified plantation site.',
      lat: precise ? coords[1] : null,
      lng: precise ? coords[0] : null,
      permissionStatus: row.permission_status,
      verificationStatus: row.verification_status,
      activityStatus: row.activity_status,
      season: row.season || null,
      source: row.source_document_id ? 'Verified source document' : 'Source awaiting verification',
      precision: precise ? 'exact' : 'district',
    };
  });
}

