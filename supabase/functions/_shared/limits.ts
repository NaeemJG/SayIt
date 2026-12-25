// Daily usage limits, counted in the database (supabase/usage_limits.sql).
// Plain fetch, no SDK, so functions that don't call Claude (transcribe) stay light.
import { json } from './http.ts';

type Limit = { device: number; ip: number; all: number; what: string };

/**
 * Calls allowed per UTC day. `device` is generous for one real learner; `ip`
 * leaves room for a household or a classroom on one network; `all` is the
 * ceiling on what one day can cost however the key is used. At today's prices
 * the four `all` ceilings together come to roughly $5 a day. Raise them here
 * (and redeploy) as real users arrive.
 */
export const LIMITS: Record<string, Limit> = {
  'translate': { device: 500, ip: 2000, all: 10000, what: 'translations' },
  'transcribe': { device: 300, ip: 1200, all: 5000, what: 'speaking' },
  'translate-image': { device: 40, ip: 150, all: 500, what: 'photo translations' },
  'build-lesson': { device: 25, ip: 100, all: 400, what: 'new lessons' },
};

const DEVICE_ID = /^[A-Za-z0-9_-]{16,64}$/;

/** The id the app makes once and keeps (lib/api.ts). Calls without one share a single small allowance. */
function deviceOf(req: Request): string {
  const id = req.headers.get('x-sayit-device') ?? '';
  return DEVICE_ID.test(id) ? id : 'none';
}

function ipOf(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return (forwarded || req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || 'unknown').slice(0, 100);
}

/**
 * Counts this call and returns a 429 response when it goes over a limit, or
 * null when it may go ahead. If the count itself fails (the table is not there
 * yet, the database is briefly down), the call goes ahead and the error is logged:
 * the limits guard the bill, and a database hiccup shouldn't break the app.
 */
export async function overLimit(req: Request, fn: string): Promise<Response | null> {
  const limit = LIMITS[fn];
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!limit || !url || !key) {
    console.error(`usage limits: not configured for ${fn}`);
    return null;
  }
  try {
    const res = await fetch(`${url}/rest/v1/rpc/sayit_count_call`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_fn: fn, p_device: deviceOf(req), p_ip: ipOf(req),
        p_device_limit: limit.device, p_ip_limit: limit.ip, p_all_limit: limit.all,
      }),
    });
    if (!res.ok) {
      console.error(`usage limits: count failed (${res.status})`, await res.text().catch(() => ''));
      return null;
    }
    const over = (await res.json()) as 'device' | 'ip' | 'all' | null;
    if (!over) return null;
    const error = over === 'all'
      ? 'Polysay is very busy today. Please try again tomorrow.'
      : over === 'ip'
        ? `This network has used today's ${limit.what}. They come back tomorrow.`
        : `You've used today's ${limit.what}. They come back tomorrow.`;
    return json({ error, limit: over }, 429);
  } catch (e) {
    console.error('usage limits: count failed', e);
    return null;
  }
}
