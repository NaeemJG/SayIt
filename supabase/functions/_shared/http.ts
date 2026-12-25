// Plain HTTP helpers with no SDK imports, so functions that don't call Claude (transcribe) stay light.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info, x-sayit-device',
};

/**
 * Gateway JWT checks are off (the app sends a publishable key, which is not a JWT), so check it here.
 * The key ships inside the app, so this only keeps out random callers, not a determined one.
 */
export function callerAllowed(req: Request): boolean {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return false;
  const publishable = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '';
  const anon = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  return (token.startsWith('sb_publishable_') && publishable.includes(token)) || (!!anon && token === anon);
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}
