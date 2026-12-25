/**
 * Natural voices: words and lines said by Azure AI Speech, made once on the
 * server (supabase/functions/speech) and saved as small sound files that
 * every phone plays.
 *
 * This file only finds the sound file for a text: on this device if it was
 * played before, else in the server's storage, else it asks the server to
 * make it. lib/speech.ts plays it, and speaks with the phone's own voice
 * whenever there is no file (no connection, a language Azure is not set up
 * for, the day's allowance used up, the server not set up at all).
 */
import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** The same value as CLIPS_VERSION in supabase/functions/speech/index.ts */
const CLIPS_VERSION = 'v1';
const BUCKET = 'speech';
/** The same limits as the server's */
const MAX_TEXTS = 60;
const MAX_CHARS = 200;

/** The languages the server has a voice for (VOICES in the function) */
const LOCALES = new Set([
  'fr-FR', 'es-ES', 'es-MX', 'th-TH', 'ja-JP', 'ko-KR', 'zh-CN', 'pt-BR', 'pt-PT',
  'de-DE', 'it-IT', 'hi-IN', 'vi-VN', 'ru-RU', 'uk-UA', 'en-US', 'id-ID', 'tr-TR',
  'nl-NL', 'pl-PL', 'sv-SE',
  'ar-SA', 'ar-EG', 'ar-DZ', 'ar-MA', 'ar-TN', 'ar-LB', 'ar-SY', 'ar-AE',
]);

/** The server has no natural voices (not set up): not asked again until the app restarts */
let off = false;
/** The day's allowance is used up: nothing new is asked for until this time */
let limitedUntil = 0;
const LIMITED_MS = 15 * 60 * 1000;
/** Requests to the server that got no answer at all, in a row */
let unanswered = 0;

/** Whether words in this language can be said with a natural voice at all */
export function cloudSpeaks(locale: string): boolean {
  return !off && !!SUPABASE_URL && !!SUPABASE_ANON_KEY && LOCALES.has(locale);
}

/** Stop using natural voices until the app restarts (they are not working here) */
export function cloudOff() { off = true; }

/** The same tidying as on the server: both must arrive at the same path */
const tidy = (text: string) => (text ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();

async function clipPath(locale: string, text: string, slow: boolean): Promise<string> {
  const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);
  return `${CLIPS_VERSION}/${locale}/${slow ? 'slow' : 'say'}/${hash.toLowerCase()}.mp3`;
}

const publicUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;

/** Clips ready to play: path → an address the player can open at once */
const ready = new Map<string, string>();
/** Clips being fetched right now, so that nothing is fetched twice */
const fetching = new Map<string, Promise<string | null>>();

let folder: Directory | null = null;
function clipFile(path: string): File {
  if (!folder) {
    folder = new Directory(Paths.cache, 'speech');
    if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
  }
  return new File(folder, path.replace(/\//g, '_'));
}

/** Already on this device? (Phones keep the files; a browser keeps them while open.) */
function onDevice(path: string): string | null {
  const known = ready.get(path);
  if (known) return known;
  if (Platform.OS === 'web') return null;
  try {
    const file = clipFile(path);
    // An empty file is a download that was cut short
    if (file.exists && (file.size ?? 0) > 200) { ready.set(path, file.uri); return file.uri; }
  } catch {}
  return null;
}

/** Bring the clip from the server's storage. Null: it is not there (or no connection). */
async function download(path: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      const res = await fetch(publicUrl(path));
      if (!res.ok) return null;
      const blob = await res.blob();
      if (blob.size <= 200) return null;
      const uri = URL.createObjectURL(blob);
      ready.set(path, uri);
      return uri;
    }
    const file = await File.downloadFileAsync(publicUrl(path), clipFile(path), { idempotent: true });
    ready.set(path, file.uri);
    return file.uri;
  } catch {
    return null;
  }
}

/** Ask the server to make (or find) clips. One path or null for each text. */
async function request(locale: string, texts: string[], slow: boolean): Promise<(string | null)[]> {
  const none = texts.map(() => null);
  if (off || Date.now() < limitedUntil) return none;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/speech`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
      body: JSON.stringify({ locale, texts, slow }),
    });
    // Not deployed (404) or not set up (503): the phone's voice from here on
    if (res.status === 404 || res.status === 503) { off = true; return none; }
    unanswered = 0;
    if (!res.ok) return none;
    const data = await res.json().catch(() => null);
    if (data?.limited) limitedUntil = Date.now() + LIMITED_MS;
    const clips: unknown[] = Array.isArray(data?.clips) ? data.clips : [];
    return texts.map((_, i) => (typeof clips[i] === 'string' ? (clips[i] as string) : null));
  } catch {
    // No connection, or a browser that was refused: not asked again for a while,
    // so that every word does not wait on a server that is not answering
    if (++unanswered >= 3) { unanswered = 0; limitedUntil = Date.now() + LIMITED_MS; }
    return none;
  }
}

/**
 * The sound file for `text`, as an address the player can open. Null when it
 * cannot be had right now: the caller speaks with the phone's voice instead.
 */
export async function clipFor(rawText: string, locale: string, slow = false): Promise<string | null> {
  const text = tidy(rawText);
  if (!text || text.length > MAX_CHARS || !cloudSpeaks(locale)) return null;
  let path: string;
  try { path = await clipPath(locale, text, slow); } catch { return null; }
  const here = onDevice(path);
  if (here) return here;
  const running = fetching.get(path);
  if (running) return running;
  const job = (async () => {
    // Most clips were made for an earlier learner: straight from storage
    const saved = await download(path);
    if (saved) return saved;
    const [made] = await request(locale, [text], slow);
    const uri = made ? await download(made) : null;
    // Found again under the path worked out here, whatever the server called it
    if (uri) ready.set(path, uri);
    return uri;
  })().finally(() => fetching.delete(path));
  fetching.set(path, job);
  return job;
}

/**
 * Get the clips for a lesson ready before they are needed, so each word is
 * heard the moment its card opens. One request to the server for all of them;
 * nothing is waited for and nothing fails loudly.
 */
export async function prepareClips(rawTexts: string[], locale: string, slow = false): Promise<void> {
  if (!cloudSpeaks(locale)) return;
  try {
    const texts = [...new Set(rawTexts.map(tidy))].filter(text => text && text.length <= MAX_CHARS);
    const missing: string[] = [];
    for (const text of texts) {
      const path = await clipPath(locale, text, slow);
      if (!onDevice(path) && !fetching.has(path)) missing.push(text);
    }
    // The first one is said the moment the lesson opens: it is asked for on
    // its own (a second or so), not held up by the rest (several seconds when
    // nobody has heard them yet). clipFor shares this with the card that says it.
    const first = missing.shift();
    if (first) clipFor(first, locale, slow).catch(() => {});
    for (let from = 0; from < missing.length; from += MAX_TEXTS) {
      const batch = missing.slice(from, from + MAX_TEXTS);
      const paths = (await request(locale, batch, slow)).filter((path): path is string => !!path);
      // A few at a time: a lesson's worth is well under a megabyte
      const queue = paths.filter(path => !onDevice(path) && !fetching.has(path));
      const worker = async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
          const job = download(path).finally(() => fetching.delete(path!));
          fetching.set(path, job);
          await job;
        }
      };
      await Promise.all(Array.from({ length: Math.min(4, queue.length) }, worker));
    }
  } catch {}
}
