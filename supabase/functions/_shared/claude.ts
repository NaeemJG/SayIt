// Shared Claude helper for the edge functions (Deno).
// Secrets: supabase secrets set ANTHROPIC_API_KEY=...   (optional: CLAUDE_MODEL)
import Anthropic from 'npm:@anthropic-ai/sdk';
import { zodOutputFormat } from 'npm:@anthropic-ai/sdk/helpers/zod';
import type { z } from 'npm:zod';
import { json } from './http.ts';
export { callerAllowed, corsHeaders, json } from './http.ts';

const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });
// Haiku 5.5: fast and cheap, which suits a translator called on every sentence.
const MODEL = Deno.env.get('CLAUDE_MODEL') ?? 'claude-haiku-5-5';

export const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian', pt: 'Portuguese', nl: 'Dutch',
  th: 'Thai', ja: 'Japanese', ko: 'Korean', zh: 'Mandarin Chinese', vi: 'Vietnamese', id: 'Indonesian',
  tr: 'Turkish', ar: 'Arabic', hi: 'Hindi', ru: 'Russian', pl: 'Polish',
};
export const NON_LATIN = new Set(['th', 'ja', 'ko', 'zh', 'ar', 'hi', 'ru']);
export const nameOf = (code: string) => LANGUAGE_NAMES[code] ?? code;

export class RefusedError extends Error {}

/** One structured call: the response is validated against `schema`. */
export async function ask<S extends z.ZodTypeAny>(opts: {
  system: string;
  user: string | Anthropic.ContentBlockParam[];
  schema: S;
  effort: 'low' | 'medium' | 'high';
  maxTokens?: number;
}): Promise<z.infer<S>> {
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 8000,
    system: opts.system,
    messages: [{ role: 'user', content: opts.user }],
    output_config: { effort: opts.effort, format: zodOutputFormat(opts.schema) },
  });
  if (response.stop_reason === 'refusal') throw new RefusedError("Sorry, I can't help with that one.");
  if (!response.parsed_output) throw new Error('The answer came back incomplete. Please try again.');
  return response.parsed_output;
}

export function errorResponse(e: unknown): Response {
  if (e instanceof RefusedError) return json({ error: e.message }, 422);
  if (e instanceof Anthropic.RateLimitError) return json({ error: 'Busy right now. Try again in a moment.' }, 429);
  if (e instanceof Anthropic.APIError) return json({ error: `AI service error (${e.status}).` }, 502);
  console.error(e);
  return json({ error: e instanceof Error ? e.message : 'Unknown error' }, 500);
}
