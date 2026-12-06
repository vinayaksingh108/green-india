const URL = import.meta.env.VITE_SUPABASE_URL || 'https://sojemhxlzpuydsvjsdac.supabase.co';
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_eErOIjuc0HA9RS38egHeTQ_ldgfAymU';
const TOKEN_KEY = 'green-india-access-token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export async function signIn(email, password) {
  const r = await fetch(`${URL}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error_description || data.msg || 'Sign-in failed');
  localStorage.setItem(TOKEN_KEY, data.access_token); return data;
}
export function signOut() { localStorage.removeItem(TOKEN_KEY); }
export async function api(path, options = {}) { const token = getToken(); const r = await fetch(`${URL}/functions/v1/green-india-api${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(options.headers || {}) } }); const data = await r.json(); if (!r.ok) throw new Error(data.message || data.error || 'Request failed'); return data; }
