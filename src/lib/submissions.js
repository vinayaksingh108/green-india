import { publicRelay } from './supabase';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://sojemhxlzpuydsvjsdac.supabase.co';
const PUBLIC_SUBMISSIONS_URL = import.meta.env.VITE_PUBLIC_SUBMISSIONS_URL || (publicRelay ? '/api/public-report' : `${SUPABASE_URL}/functions/v1/green-india-public`);

export async function submitPublicReport(submissionType, fields) {
  const response = await fetch(PUBLIC_SUBMISSIONS_URL, {
    method: 'POST',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ submission_type: submissionType, ...fields }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || 'The report could not be submitted.');
  return data;
}
