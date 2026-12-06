const env = (name: string) => Deno.env.get(name) || '';
const origin = env('APP_ORIGIN') || '*';
const cors = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST,OPTIONS',
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, 'Content-Type': 'application/json' },
});

const clean = (value: unknown, max = 5000) => String(value ?? '').trim().slice(0, max);
const validEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

async function db(path: string, init: RequestInit = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const base = env('SUPABASE_URL');
  if (!key || !base) throw new Error('supabase_server_secrets_missing');
  const response = await fetch(`${base}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.body ? { Prefer: 'return=representation' } : {}),
      ...(init.headers || {}),
    },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`database_${response.status}:${text.slice(0, 240)}`);
  return text ? JSON.parse(text) : null;
}

function mailText(type: string, data: Record<string, string>) {
  const title = type === 'plantation_site' ? 'New plantation location suggestion' : 'New Green India contact message';
  return [
    'Green India website submission',
    '--------------------------------',
    title,
    '',
    ...Object.entries(data).map(([key, value]) => `${key}: ${value || 'Not provided'}`),
    '',
    'Review status: Submitted',
    'This report is not approval to plant. It requires human and authority review.',
  ].join('\n');
}

async function sendEmail(subject: string, body: string) {
  const apiKey = env('RESEND_API_KEY');
  const from = env('EMAIL_FROM');
  const to = env('EMAIL_TO') || 'vrikshsetu9@gmail.com';
  if (!apiKey || !from) return { status: 'queued', provider: 'gmail_outbox' };

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text: body }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) return { status: 'failed', provider: 'resend', error: String(result?.message || 'Email provider rejected the message').slice(0, 240) };
  return { status: 'sent', provider: 'resend', providerMessageId: result?.id || null };
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  try {
    const input = await request.json();
    if (clean(input.website, 200)) return json({ accepted: true, status: 'accepted' }, 202);

    const type = input.submission_type === 'contact_message' ? 'contact_message' : input.submission_type === 'plantation_site' ? 'plantation_site' : '';
    if (!type) return json({ error: 'invalid_submission_type' }, 400);

    const data: Record<string, string> = {
      name: clean(input.name, 160),
      email: clean(input.email, 254),
      topic: clean(input.topic, 120),
      subject: clean(input.subject, 240),
      message: clean(input.message, 10000),
      district: clean(input.district, 160),
      place: clean(input.place, 240),
      latitude: clean(input.lat, 40),
      longitude: clean(input.lng, 40),
      landOwnership: clean(input.ownership, 240),
      landCategory: clean(input.landCategory, 160),
      suggestedSpecies: clean(input.species, 500),
      description: clean(input.description, 10000),
    };

    if (!data.name || !validEmail(data.email)) return json({ error: 'name_and_valid_email_required' }, 400);
    if (type === 'plantation_site' && (!data.district || !data.place || !data.description)) return json({ error: 'district_place_and_description_required' }, 400);
    if (type === 'contact_message' && (!data.subject || data.message.length < 10)) return json({ error: 'subject_and_message_required' }, 400);

    const created = await db('submissions', {
      method: 'POST',
      body: JSON.stringify({
        submission_type: type,
        submitter_name: data.name,
        submitter_email: data.email,
        payload: data,
      }),
    });
    const submission = created?.[0];
    const subject = type === 'plantation_site'
      ? `Green India location suggestion — ${data.place || data.district}`
      : `Green India contact — ${data.subject}`;
    const body = mailText(type, data);
    const delivery = await sendEmail(subject, body);

    if (submission?.id) {
      const outbox = await db('email_outbox', {
        method: 'POST',
        body: JSON.stringify({
          recipient: env('EMAIL_TO') || 'vrikshsetu9@gmail.com',
          subject,
          body_text: body,
          related_submission_id: submission.id,
          provider: delivery.provider,
          delivery_status: delivery.status,
          provider_message_id: delivery.providerMessageId || null,
          failure_reason: delivery.error || null,
          sent_at: delivery.status === 'sent' ? new Date().toISOString() : null,
        }),
      });
      return json({ accepted: true, submissionId: submission.id, reviewStatus: submission.review_status, emailStatus: delivery.status, outboxId: outbox?.[0]?.id || null }, 201);
    }
    return json({ error: 'submission_not_created' }, 500);
  } catch (error) {
    console.error(error);
    return json({ error: 'submission_failed', message: 'The secure submission service is temporarily unavailable.' }, 500);
  }
});
