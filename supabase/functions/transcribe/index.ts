// POST multipart { file: audio, languages: "en,es", expect?: "es" } → { text, language }
// `expect` is set when we know who is talking (live mode); otherwise Whisper detects the language.
// Speech-to-text with automatic language detection.
// Claude does not take audio, so this uses Whisper, which also reports the language it heard.
// Provider: Groq (whisper-large-v3-turbo, free tier) when GROQ_API_KEY is set, otherwise OpenAI (whisper-1).
// Both speak the same OpenAI-style API, so switching is just which key is set.
// Secret: supabase secrets set GROQ_API_KEY=...   (or OPENAI_API_KEY=...)
import { callerAllowed, corsHeaders, json } from '../_shared/http.ts';
import { overLimit } from '../_shared/limits.ts';

const PROVIDERS = [
  { env: 'GROQ_API_KEY', url: 'https://api.groq.com/openai/v1/audio/transcriptions', model: 'whisper-large-v3-turbo' },
  { env: 'OPENAI_API_KEY', url: 'https://api.openai.com/v1/audio/transcriptions', model: 'whisper-1' },
];

// Whisper reports the language as an English name ("spanish"); some providers give a code ("es").
const NAME_TO_CODE: Record<string, string> = {
  english: 'en', spanish: 'es', french: 'fr', german: 'de', italian: 'it', portuguese: 'pt', dutch: 'nl',
  thai: 'th', japanese: 'ja', korean: 'ko', chinese: 'zh', mandarin: 'zh', vietnamese: 'vi', indonesian: 'id',
  turkish: 'tr', arabic: 'ar', hindi: 'hi', russian: 'ru', polish: 'pl',
};

function toCode(raw: unknown): string {
  const s = String(raw ?? '').trim().toLowerCase();
  return NAME_TO_CODE[s] ?? s.slice(0, 2);
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!callerAllowed(req)) return json({ error: 'Not allowed.' }, 401);
  const limited = await overLimit(req, 'transcribe');
  if (limited) return limited;
  const provider = PROVIDERS.find(p => Deno.env.get(p.env));
  if (!provider) return json({ error: 'Speech-to-text is not set up on the server (GROQ_API_KEY).' }, 500);

  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) return json({ error: 'No audio received.' }, 400);
    if (file.size > 10 * 1024 * 1024) return json({ error: 'Recording is too long.' }, 400);
    const pair = String(form.get('languages') ?? '').split(',').filter(Boolean);
    const expect = String(form.get('expect') ?? '');

    const upstream = new FormData();
    upstream.append('file', file, file.name || 'speech.m4a');
    upstream.append('model', provider.model);
    upstream.append('response_format', 'verbose_json');
    if (/^[a-z]{2}$/.test(expect)) upstream.append('language', expect);

    const res = await fetch(provider.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${Deno.env.get(provider.env)}` },
      body: upstream,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      console.error(provider.env, res.status, data);
      return json({ error: data?.error?.message ?? 'Transcription failed.' }, 502);
    }

    let language = /^[a-z]{2}$/.test(expect) ? expect : toCode(data.language);
    // If it heard something outside the pair, fall back to the pair's first language and let translate decide.
    if (pair.length && !pair.includes(language)) language = pair[0];
    return json({ text: String(data.text ?? '').trim(), language });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not read the recording.' }, 400);
  }
});
