// Supabase Edge Function: natural voices for everything Polysay says out loud.
// The same Azure voices and languages as Polyoke (this file comes from there).
//
// The app asks for a word or a line in a language; this function has Azure AI
// Speech say it (the key stays here, never in the app), saves the sound in the
// public storage bucket `speech` and answers with where it is. Every clip is
// made once, ever: the next learner, on any device, plays the saved file
// straight from storage without coming here at all.
//
// Request:  { locale: "fr-FR", texts: ["bonjour", ...], slow?: boolean }
// Answer:   { clips: ["v1/fr-FR/say/<hash>.mp3", null, ...] }   (null: not made)
//           plus "limited": true when today's allowance is used up
//
// What keeps the bill small and bounded:
//   - a clip is only made when it is not saved yet
//   - short texts only, in the languages the app teaches
//   - a daily allowance of new characters (SPEECH_DAILY_CHARS, default 200000,
//     about $3 at $15 per million). Past it nothing new is made until the next
//     day: saved clips keep playing and the app speaks the rest with the
//     phone's own voice.
//
// Set up once:
//   run supabase/speech.sql in the SQL editor
//   supabase secrets set AZURE_SPEECH_KEY=...  AZURE_SPEECH_REGION=westeurope
//   supabase functions deploy speech
//
// Azure's terms ask that listeners are told the voice is synthetic: the app's
// terms say so.

import { createClient } from 'jsr:@supabase/supabase-js@2';
import { callerAllowed, corsHeaders } from '../_shared/http.ts';

/**
 * Part of every clip's path. Change it when the voices or the pace change:
 * the app (lib/cloudSpeech.ts) has the same value and the old clips are
 * simply no longer asked for.
 */
const CLIPS_VERSION = 'v1';
const BUCKET = 'speech';
const MAX_TEXTS = 60;
const MAX_CHARS = 200;
const DEFAULT_DAILY_CHARS = 200_000;
/** Clips made at the same time */
const TOGETHER = 5;
/** A little under the voice's own pace: these are learners */
const PACE = '-10%';
const SLOW_PACE = '-40%';

/**
 * The voice for each language, first choice first. If Azure no longer knows
 * a name, the first standard voice it lists for the language is used.
 * Standard ("Neural") voices on purpose: they say a single word the same way
 * every time and take a speaking pace, which the HD voices do not promise.
 */
const VOICES: Record<string, string[]> = {
  'fr-FR': ['fr-FR-DeniseNeural'],
  'es-ES': ['es-ES-ElviraNeural'],
  'es-MX': ['es-MX-DaliaNeural'],
  'th-TH': ['th-TH-PremwadeeNeural'],
  'ja-JP': ['ja-JP-NanamiNeural'],
  'ko-KR': ['ko-KR-SunHiNeural'],
  'zh-CN': ['zh-CN-XiaoxiaoNeural'],
  'pt-BR': ['pt-BR-FranciscaNeural'],
  'pt-PT': ['pt-PT-RaquelNeural'],
  'de-DE': ['de-DE-KatjaNeural'],
  'it-IT': ['it-IT-ElsaNeural', 'it-IT-IsabellaNeural'],
  'hi-IN': ['hi-IN-AnanyaNeural', 'hi-IN-SwaraNeural'],
  'vi-VN': ['vi-VN-HoaiMyNeural'],
  'ru-RU': ['ru-RU-SvetlanaNeural'],
  'uk-UA': ['uk-UA-PolinaNeural'],
  'en-US': ['en-US-AvaNeural', 'en-US-JennyNeural'],
  'id-ID': ['id-ID-GadisNeural'],
  'tr-TR': ['tr-TR-EmelNeural'],
  'nl-NL': ['nl-NL-FennaNeural', 'nl-NL-ColetteNeural'],
  'pl-PL': ['pl-PL-AgnieszkaNeural', 'pl-PL-ZofiaNeural'],
  'sv-SE': ['sv-SE-SofieNeural'],
  // Arabic by country (Polysay asks for ar-SA)
  'ar-SA': ['ar-SA-ZariyahNeural'],
  'ar-EG': ['ar-EG-SalmaNeural'],
  'ar-DZ': ['ar-DZ-AminaNeural'],
  'ar-MA': ['ar-MA-MounaNeural'],
  'ar-TN': ['ar-TN-ReemNeural'],
  'ar-LB': ['ar-LB-LaylaNeural'],
  'ar-SY': ['ar-SY-AmanyNeural'],
  'ar-AE': ['ar-AE-FatimaNeural'],
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/** The same tidying as in the app: both must arrive at the same path */
const tidy = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ').trim();

async function sha256(text: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

async function clipPath(locale: string, text: string, slow: boolean): Promise<string> {
  return `${CLIPS_VERSION}/${locale}/${slow ? 'slow' : 'say'}/${await sha256(text)}.mp3`;
}

const xml = (text: string) => text
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// ── Azure ────────────────────────────────────────────────────────────────────

/** The voice that worked for each language since this function last started */
const voiceInUse = new Map<string, string>();
let listed: Promise<{ ShortName?: string; Locale?: string; VoiceType?: string; Status?: string }[]> | null = null;

/** Azure's own list: only asked for when a first-choice voice is refused */
function listVoices(key: string, region: string) {
  if (!listed) {
    listed = fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/voices/list`, {
      headers: { 'Ocp-Apim-Subscription-Key': key },
    }).then(res => (res.ok ? res.json() : [])).catch(() => []);
  }
  return listed;
}

async function say(
  key: string, region: string, voice: string, locale: string, text: string, slow: boolean,
): Promise<{ audio?: Uint8Array; status: number }> {
  const ssml =
    `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${locale}">` +
    `<voice name="${voice}"><prosody rate="${slow ? SLOW_PACE : PACE}">${xml(text)}</prosody></voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'sayit-speech',
    },
    body: ssml,
  });
  if (!res.ok) { await res.body?.cancel(); return { status: res.status }; }
  const audio = new Uint8Array(await res.arrayBuffer());
  // An empty answer is not a clip
  return audio.length > 200 ? { audio, status: 200 } : { status: 204 };
}

/** Say `text`, with the language's first voice that Azure accepts */
async function synthesize(
  key: string, region: string, locale: string, text: string, slow: boolean,
): Promise<{ audio?: Uint8Array; status: number }> {
  const known = voiceInUse.get(locale);
  const names = known ? [known] : [...VOICES[locale]];
  let last = { status: 0 } as { audio?: Uint8Array; status: number };
  for (let i = 0; i < names.length; i++) {
    last = await say(key, region, names[i], locale, text, slow);
    if (last.audio) { voiceInUse.set(locale, names[i]); return last; }
    // Only "bad request" can mean an unknown voice; anything else is not the voice's fault
    if (last.status !== 400) return last;
    if (i === names.length - 1 && !known && names.length === VOICES[locale].length) {
      const all = await listVoices(key, region);
      const other = all.find(v =>
        v.Locale === locale && v.VoiceType === 'Neural' && (v.Status ?? 'GA') === 'GA' &&
        !!v.ShortName && !/[:]|Multilingual/i.test(v.ShortName) && !names.includes(v.ShortName));
      if (other?.ShortName) names.push(other.ShortName);
    }
  }
  return last;
}

// ── The request ──────────────────────────────────────────────────────────────

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!callerAllowed(req)) return json({ error: 'Not allowed.' }, 401);

  const key = Deno.env.get('AZURE_SPEECH_KEY');
  const region = (Deno.env.get('AZURE_SPEECH_REGION') ?? '').trim().toLowerCase();
  // The app reads this as "no natural voices here" and uses the phone's voice
  if (!key || !/^[a-z0-9]+$/.test(region)) return json({ error: 'not-configured' }, 503);

  let body: { locale?: unknown; texts?: unknown; slow?: unknown };
  try { body = await req.json(); } catch { return json({ error: 'Invalid JSON body' }, 400); }

  const locale = String(body.locale ?? '');
  if (!VOICES[locale]) return json({ error: 'unsupported-locale' }, 400);
  if (!Array.isArray(body.texts) || body.texts.length === 0 || body.texts.length > MAX_TEXTS) {
    return json({ error: `texts: 1 to ${MAX_TEXTS} strings` }, 400);
  }
  const slow = body.slow === true;
  // Too long, empty or not text at all: left out, the rest are still made
  const texts = body.texts.map(raw => {
    const text = typeof raw === 'string' ? tidy(raw) : '';
    // deno-lint-ignore no-control-regex
    return text && text.length <= MAX_CHARS && !/[\u0000-\u001f]/.test(text) ? text : '';
  });
  const paths = await Promise.all(texts.map(text => (text ? clipPath(locale, text, slow) : null)));

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const wanted = [...new Set(paths.filter((p): p is string => !!p))];
  const { data: saved, error: readError } = await db.from('speech_clips').select('key').in('key', wanted);
  // No table yet (speech.sql not run): the same answer as no key
  if (readError) return json({ error: 'not-configured', detail: readError.message }, 503);
  const have = new Set((saved ?? []).map(row => row.key as string));

  // What still has to be made, once each
  const todo = new Map<string, string>();
  paths.forEach((path, i) => { if (path && !have.has(path)) todo.set(path, texts[i]); });

  let limited = false;
  if (todo.size > 0) {
    const allowance = Number(Deno.env.get('SPEECH_DAILY_CHARS')) || DEFAULT_DAILY_CHARS;
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: used, error: sumError } = await db.rpc('speech_chars_since', { since });
    const asking = [...todo.values()].reduce((sum, text) => sum + text.length, 0);
    // Not being able to count is treated as "over": never spend blind
    if (sumError || Number(used ?? 0) + asking > allowance) { limited = true; todo.clear(); }
  }

  const made = new Set<string>();
  let refused = 0;
  const jobs = [...todo.entries()];
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [path, text] = job;
      try {
        const result = await synthesize(key, region, locale, text, slow);
        if (!result.audio) {
          if (result.status === 401 || result.status === 429) refused++;
          console.warn(`[speech] ${locale}: Azure answered ${result.status}`);
          // A wrong key or a hit limit will not get better within this request
          if (refused >= 3) jobs.length = 0;
          continue;
        }
        const { error: saveError } = await db.storage.from(BUCKET).upload(path, result.audio, {
          contentType: 'audio/mpeg', cacheControl: '31536000', upsert: true,
        });
        if (saveError) { console.warn('[speech] not saved:', saveError.message); continue; }
        await db.from('speech_clips').upsert({ key: path, locale, chars: text.length });
        made.add(path);
      } catch (e) {
        console.warn('[speech] failed:', (e as Error).message);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(TOGETHER, jobs.length) }, worker));

  return json({
    clips: paths.map(path => (path && (have.has(path) || made.has(path)) ? path : null)),
    ...(limited ? { limited: true } : {}),
  });
});
