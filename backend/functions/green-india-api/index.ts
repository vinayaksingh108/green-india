const cors = {
  'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const env = (name: string) => Deno.env.get(name) || '';
const base = () => env('SUPABASE_URL');
const serviceHeaders = () => ({ apikey: env('SUPABASE_SERVICE_ROLE_KEY'), Authorization: `Bearer ${env('SUPABASE_SERVICE_ROLE_KEY')}`, 'Content-Type': 'application/json' });
const csvCell = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;

async function db(path: string, init: RequestInit = {}) {
  const response = await fetch(`${base()}/rest/v1/${path}`, { ...init, headers: { ...serviceHeaders(), ...(init.headers || {}) } });
  const text = await response.text();
  if (!response.ok) throw new Error(`database_${response.status}:${text.slice(0, 240)}`);
  return text ? JSON.parse(text) : null;
}

async function userFrom(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const response = await fetch(`${base()}/auth/v1/user`, { headers: { apikey: env('SUPABASE_ANON_KEY'), Authorization: `Bearer ${token}` } });
  if (!response.ok) return null;
  return { token, ...(await response.json()) };
}

async function appUser(user: any) {
  const found = await db(`app_users?auth_user_id=eq.${encodeURIComponent(user.id)}&select=id,email,display_name&limit=1`);
  if (found?.[0]) return found[0];
  const created = await db('app_users', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ auth_user_id: user.id, email: user.email, display_name: user.user_metadata?.full_name || user.email }) });
  return created?.[0];
}

async function reviewer(user: any) {
  const rows = await db(`user_roles?user_id=eq.${encodeURIComponent(user.appId)}&role=in.(super_admin,reviewer)&select=role&limit=1`);
  return Boolean(rows?.length);
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const url = new URL(request.url);
  try {
    if (url.pathname === '/health') return json({ ok: true, service: 'green-india-api', database: Boolean(base()) });

    if (url.pathname === '/submissions' && request.method === 'POST') {
      const user = await userFrom(request);
      if (!user) return json({ error: 'authentication_required' }, 401);
      const owner = await appUser(user);
      const payload = await request.json();
      const created = await db('submissions', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ submission_type: payload.submission_type || 'plantation_site', submitter_user_id: owner.id, submitter_name: payload.submitter_name, submitter_email: payload.submitter_email || user.email, payload: payload.payload || payload }) });
      return json({ submission: created?.[0], status: 'submitted' }, 201);
    }

    if (url.pathname === '/monitoring' && request.method === 'POST') {
      const user = await userFrom(request);
      if (!user) return json({ error: 'authentication_required' }, 401);
      const owner = await appUser(user);
      const payload = await request.json();
      const created = await db('tree_monitoring', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ ...payload, reporter_user_id: owner.id, verification_status: 'community_submitted', survival_status: 'reported' }) });
      return json({ monitoring: created?.[0], status: 'reported' }, 201);
    }

    if (url.pathname === '/admin/queue' && request.method === 'GET') {
      const user = await userFrom(request);
      if (!user) return json({ error: 'authentication_required' }, 401);
      const owner = await appUser(user); owner.appId = owner.id;
      if (!await reviewer(owner)) return json({ error: 'reviewer_role_required' }, 403);
      return json({ submissions: await db('submissions?select=*&order=created_at.desc&limit=100'), extractions: await db('document_extractions?select=*&order=created_at.desc&limit=100') });
    }

    if (url.pathname === '/admin/submissions.csv' && request.method === 'GET') {
      const user = await userFrom(request);
      if (!user) return json({ error: 'authentication_required' }, 401);
      const owner = await appUser(user); owner.appId = owner.id;
      if (!await reviewer(owner)) return json({ error: 'reviewer_role_required' }, 403);
      const rows = await db('submissions?select=id,submission_type,submitter_name,submitter_email,review_status,payload,created_at,reviewed_at,decision_note&order=created_at.desc&limit=2000');
      const header = ['id', 'submission_type', 'submitter_name', 'submitter_email', 'review_status', 'created_at', 'reviewed_at', 'decision_note', 'payload'];
      const lines = [header.map(csvCell).join(','), ...(rows || []).map((row: any) => [row.id, row.submission_type, row.submitter_name, row.submitter_email, row.review_status, row.created_at, row.reviewed_at, row.decision_note, JSON.stringify(row.payload || {})].map(csvCell).join(','))];
      return new Response(`\ufeff${lines.join('\n')}`, { status: 200, headers: { ...cors, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="green-india-submissions.csv"' } });
    }

    if (url.pathname === '/admin/review' && request.method === 'POST') {
      const user = await userFrom(request);
      if (!user) return json({ error: 'authentication_required' }, 401);
      const owner = await appUser(user); owner.appId = owner.id;
      if (!await reviewer(owner)) return json({ error: 'reviewer_role_required' }, 403);
      const payload = await request.json();
      const updated = await db(`submissions?id=eq.${encodeURIComponent(payload.id)}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ review_status: payload.review_status, reviewed_by: owner.id, reviewed_at: new Date().toISOString(), decision_note: payload.decision_note || null }) });
      return json({ submission: updated?.[0] });
    }

    if (url.pathname === '/gmail/sync' || url.pathname === '/email/send') {
      return json({ error: 'gmail_oauth_not_configured', message: 'Configure Gmail OAuth secrets server-side before enabling mail ingestion or delivery.' }, 503);
    }

    return json({ error: 'not_found' }, 404);
  } catch (error) {
    console.error(error);
    return json({ error: 'server_error' }, 500);
  }
});
