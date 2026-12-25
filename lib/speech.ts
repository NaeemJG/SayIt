/**
 * Speak a word or phrase out loud. (From Polyoke, with the same Azure voices.)
 *
 * With a natural voice when there is one: a sound file made once on the
 * server and shared by everyone (lib/cloudSpeech.ts). Otherwise, and whenever
 * that file cannot be had in time, with the device's own voice (no network,
 * no cost), the most natural one it has for the language.
 */
import { AppState, Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { clipFor, cloudOff, cloudSpeaks, prepareClips } from './cloudSpeech';
import { lang } from '@/constants/languages';

// Device voices are keyed by full locale; a bare 'th' can fall back to the
// system voice and read the word with the wrong accent.
const LOCALES: Record<string, string> = {
  th: 'th-TH', es: 'es-ES', ja: 'ja-JP', ko: 'ko-KR', fr: 'fr-FR',
  zh: 'zh-CN', pt: 'pt-BR', ar: 'ar-SA', de: 'de-DE', it: 'it-IT',
  hi: 'hi-IN', vi: 'vi-VN', ru: 'ru-RU', uk: 'uk-UA', en: 'en-US',
  id: 'id-ID', tr: 'tr-TR', nl: 'nl-NL', pl: 'pl-PL', sv: 'sv-SE',
};

/**
 * How the open song's language is spoken where the song comes from, when
 * that is known ('ar' → 'ar-DZ' for an Algerian song). One song is open at a
 * time, so one accent for each language is enough.
 */
const accents = new Map<string, string>();

/** Say this language with this country's voice from now on (null: the usual one) */
export function setSpeechAccent(languageCode: string, locale: string | null) {
  const code = (languageCode ?? '').toLowerCase().trim();
  if (locale) accents.set(code, locale);
  else accents.delete(code);
}

export function speechLocale(languageCode: string): string {
  const code = (languageCode ?? '').toLowerCase().trim();
  if (code.includes('-')) return code;
  return accents.get(code) ?? lang(code).locale ?? LOCALES[code] ?? code;
}

const pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export type DeviceVoice = { identifier: string; name: string; language: string; quality?: string };

/** The voices this device has; null until it has told us */
let voices: DeviceVoice[] | null = null;
let voicesLoading: Promise<void> | null = null;
let watchingVoices = false;
/** Voices that could not be used: not chosen again while the app is open */
const badVoices = new Set<string>();
/** The voice chosen for each language so far (undefined: the ordinary one) */
const chosen = new Map<string, string | undefined>();

function loadVoices(): Promise<void> {
  if (!voicesLoading) {
    voicesLoading = Speech.getAvailableVoicesAsync()
      .then(list => {
        if (list.length > 0) { voices = list; chosen.clear(); }
        else voicesLoading = null;
      })
      .catch(() => { voicesLoading = null; });
  }
  if (!watchingVoices && Platform.OS === 'ios') {
    watchingVoices = true;
    // A better voice is downloaded in the iPhone's Settings: look again on return
    AppState.addEventListener('change', state => {
      if (state === 'active' && voices) { voicesLoading = null; loadVoices(); }
    });
  }
  return voicesLoading;
}

/**
 * How much more natural than the device's ordinary voice this one is
 * (0: no better, so the ordinary voice stays).
 */
export function voiceRank(voice: DeviceVoice, os: string = Platform.OS): number {
  const id = voice.identifier ?? '';
  const name = voice.name ?? '';
  if (os === 'ios') {
    // Novelty and old synthesizer voices, and the owner's own recorded voice
    if (/eloquence|speech\.synthesis|personalvoice/i.test(id)) return 0;
    if (/\.premium\./i.test(id)) return 3;
    if (/\.enhanced\.|-premium$/i.test(id) || voice.quality === 'Enhanced') return 2;
    return 0;
  }
  if (os === 'web') {
    // Edge's "Online (Natural)" voices; Safari names its downloads "(Premium)"
    if (/\bnatural\b|\(premium\)/i.test(name)) return 3;
    // Chrome's own voices; Safari's "(Enhanced)"
    if (/^google\b|\(enhanced\)/i.test(name)) return 2;
    return 0;
  }
  // Android reports nearly every voice as enhanced, and the ones that really
  // are better need the network for every word: its ordinary voice stays
  return 0;
}

/**
 * The most natural voice for `locale` among `list`, or undefined when none
 * is better than the ordinary one. A voice of the same country wins over a
 * better one from elsewhere (Brazil and Portugal do not sound alike).
 */
export function bestVoice(
  list: DeviceVoice[], locale: string, os: string = Platform.OS, skip?: Set<string>,
): string | undefined {
  const [base, region] = locale.toLowerCase().split(/[-_]/);
  let best: string | undefined;
  let bestScore = 0;
  for (const voice of list) {
    if (skip?.has(voice.identifier)) continue;
    const [voiceBase, voiceRegion] = (voice.language ?? '').toLowerCase().split(/[-_]/);
    if (voiceBase !== base) continue;
    const sameCountry = !region || voiceRegion === region;
    // Another "zh" can be another language altogether (Hong Kong: Cantonese)
    if (!sameCountry && base === 'zh') continue;
    const rank = voiceRank(voice, os);
    if (rank === 0) continue;
    const score = rank + (sameCountry ? 10 : 0);
    if (score > bestScore) { best = voice.identifier; bestScore = score; }
  }
  return best;
}

function voiceFor(locale: string): string | undefined {
  if (!voices) return undefined;
  if (!chosen.has(locale)) chosen.set(locale, bestVoice(voices, locale, Platform.OS, badVoices));
  return chosen.get(locale);
}

let audioModeReady = false;

async function readyAudio() {
  // The first word waits a moment for the list of voices, so that it is not
  // the only one said in the ordinary voice; never long, and never again
  if (!voices) await Promise.race([loadVoices(), pause(350)]);
  if (audioModeReady) return;
  try {
    // Without this the iPhone mute switch silences speech
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false });
    audioModeReady = true;
  } catch {}
}

// ── Natural voice: playing a sound file ─────────────────────────────────────

/**
 * How long a word may wait for its sound file before the device's voice says
 * it instead. A file already on the phone plays at once; one from storage
 * takes a fraction of a second; only a text nobody has heard before (the
 * server has to make it) comes near this.
 */
const CLIP_WAIT_MS = 2500;

/**
 * Players for the sound files, kept and reused (a word tapped again plays at
 * once), with keepAudioSessionActive for the reason given in lib/sounds.ts:
 * an ordinary player switches the iPhone's audio off as it finishes, which
 * faded out whatever was said next. Oldest first; only so many are kept.
 */
const clipPlayers = new Map<string, AudioPlayer>();
const MAX_CLIP_PLAYERS = 16;
/** The file being played, and who wants to know how it goes */
let playingClip: AudioPlayer | null = null;
let clipEvents: { heard: () => void; over: () => void } | null = null;
/** Files that were started and never heard, in a row */
let clipFailures = 0;

/** Twice in a row is not chance: the device's voice until the app restarts */
function clipFailed() {
  if (++clipFailures >= 2) cloudOff();
}

function stopClip() {
  const player = playingClip;
  playingClip = null;
  clipEvents = null;
  try { player?.pause(); } catch {}
}

/** Play the sound file at `uri` from its start. False: it could not even be started. */
function playClip(uri: string, events: { heard: () => void; over: () => void }): boolean {
  try {
    stopClip();
    let player = clipPlayers.get(uri);
    const again = !!player;
    if (player) {
      clipPlayers.delete(uri);
    } else {
      const made = createAudioPlayer({ uri }, { keepAudioSessionActive: true, updateInterval: 100 });
      made.addListener('playbackStatusUpdate', status => {
        if (playingClip !== made || !clipEvents) return;
        if (status.playing) clipEvents.heard();
        if (status.didJustFinish) {
          const told = clipEvents;
          playingClip = null;
          clipEvents = null;
          told.over();
        }
      });
      for (const [oldUri, old] of clipPlayers) {
        if (clipPlayers.size < MAX_CLIP_PLAYERS) break;
        clipPlayers.delete(oldUri);
        try { old.remove(); } catch {}
      }
      player = made;
    }
    clipPlayers.set(uri, player);
    const mine = player;
    playingClip = mine;
    clipEvents = events;
    // Played before: back to its start first
    Promise.resolve(again ? mine.seekTo(0) : null)
      .catch(() => {})
      .then(() => { if (playingClip === mine) mine.play(); })
      .catch(() => {});
    return true;
  } catch (e) {
    console.warn('[SPEECH] clip failed:', e);
    return false;
  }
}

/** What is being said right now, and a way to tell everyone waiting that it is over */
let current: { phrase: string; done: Promise<void>; finish: () => void } | null = null;
/** Goes up with every request, so a waiting request knows when a newer one came */
let asked = 0;

/**
 * The longest saying `phrase` should take. A voice that never reports back
 * (a device without a voice for the language) must not hold a lesson up.
 */
function longestMs(phrase: string, slow: boolean): number {
  // One written sign is a whole syllable in Thai, Chinese, Japanese, Korean
  const dense = /[\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/.test(phrase);
  // Generous: a voice can take a second to start, and waiting a little too
  // long is better than moving on while it is still speaking
  const ms = 2500 + phrase.length * (dense ? 400 : 140);
  return slow ? ms * 2 : ms;
}

/**
 * A breath between two things said one after the other. Without it the
 * second began in the instant the first ended, while the phone was still
 * letting go of the sound: its start or its end could be swallowed.
 */
const BREATH_MS = 300;
/** When the last thing said came to its end */
let endedAt = 0;

/** Start saying `phrase` now. The promise ends when it has been said (or stopped). */
function begin(phrase: string, languageCode: string, slow: boolean): Promise<void> {
  let finish = () => {};
  const done = new Promise<void>(resolve => { finish = resolve; });
  const mine = { phrase, done, finish };
  current = mine;
  let guard: ReturnType<typeof setTimeout> | null = null;
  const end = () => {
    if (guard) clearTimeout(guard);
    if (current === mine) { current = null; endedAt = Date.now(); }
    finish();
  };
  const locale = speechLocale(languageCode);
  const natural = cloudSpeaks(locale);
  /** The chosen voice that has not made a sound yet, if one was asked for */
  let silent: string | undefined;
  /** The sound file that was started and has not been heard yet */
  let clipSilent = false;
  const distrust = (voice: string) => { badVoices.add(voice); chosen.clear(); };
  guard = setTimeout(() => {
    // Asked for by name and never heard: the ordinary voice from now on
    if (silent && current === mine) distrust(silent);
    if (clipSilent && current === mine) { clipFailed(); stopClip(); }
    end();
  }, longestMs(phrase, slow) + (natural ? CLIP_WAIT_MS : 0));

  /**
   * Say it with `voice`, or with the device's ordinary voice. `suspect` is
   * the voice that just failed: it is only given up once the ordinary voice
   * has proved that the fault was the voice and not the device.
   */
  const say = (voice?: string, suspect?: string) => {
    // Only the latest try is listened to: stopping one must not end the next
    let live = true;
    const over = () => { const was = live; live = false; return was; };
    const failed = () => {
      if (!over()) return;
      silent = undefined;
      // A voice that cannot be used (removed in Settings, no connection for
      // it): say it with the ordinary voice instead of staying silent
      if (voice && current === mine) say(undefined, voice);
      else end();
    };
    silent = voice;
    try {
      Speech.speak(phrase, {
        language: locale,
        voice,
        rate: slow ? 0.5 : 0.85,
        pitch: 1.0,
        onStart: () => {
          if (!live) return;
          silent = undefined;
          if (suspect) distrust(suspect);
        },
        onDone: () => { if (over()) end(); },
        onStopped: () => { if (over()) end(); },
        onError: failed,
      });
    } catch (e) {
      console.warn('[SPEECH] speak failed:', e);
      failed();
    }
  };
  if (!natural) { say(voiceFor(locale)); return done; }

  // The natural voice, unless its file is not here in time
  let waiting = true;
  const tooLong = setTimeout(() => {
    if (!waiting) return;
    waiting = false;
    // The file keeps coming in the background and is there for the next time
    if (current === mine) say(voiceFor(locale));
  }, CLIP_WAIT_MS);
  clipFor(phrase, locale, slow).catch(() => null).then(uri => {
    if (!waiting) return;
    waiting = false;
    clearTimeout(tooLong);
    // Cut off, or something newer is being said, while the file was on its way
    if (current !== mine) return;
    if (!uri) { say(voiceFor(locale)); return; }
    clipSilent = true;
    const started = playClip(uri, {
      heard: () => { clipSilent = false; clipFailures = 0; },
      over: () => { clipSilent = false; clipFailures = 0; end(); },
    });
    if (!started) { clipSilent = false; clipFailed(); say(voiceFor(locale)); }
  });
  return done;
}

/** Cut off whatever is being said, without touching what is waiting */
function cut() {
  stopClip();
  try { Speech.stop(); } catch {}
  current?.finish();
  current = null;
}

/**
 * Speak `text` in the given language, now: anything being said is cut off
 * (the learner tapped something and wants to hear that). `slow` roughly
 * halves the pace. The promise ends when it has been said.
 */
export async function speakText(text: string, languageCode: string, slow = false): Promise<void> {
  const phrase = (text ?? '').trim();
  if (!phrase) return;
  const mine = ++asked;
  await readyAudio();
  if (mine !== asked) return;
  cut();
  return begin(phrase, languageCode, slow);
}

/**
 * Speak `text` once whatever is being said has been said to the end. Used
 * where the app speaks by itself (a new card, the answer to a question), so
 * that one sentence never cuts off another. If several are asked for while
 * one is playing, only the latest is said next.
 */
export async function speakNext(text: string, languageCode: string, slow = false): Promise<void> {
  const phrase = (text ?? '').trim();
  if (!phrase) return;
  // Already being said (the answer was the whole line, and now its card opens)
  if (current?.phrase === phrase) return current.done;
  const mine = ++asked;
  await readyAudio();
  for (;;) {
    if (current) await current.done;
    if (mine !== asked) return;
    // Also when the last one ended just before this was asked for
    const since = Date.now() - endedAt;
    if (since >= BREATH_MS || since < 0) break;
    await pause(BREATH_MS - since);
    if (mine !== asked) return;
  }
  return begin(phrase, languageCode, slow);
}

/** Ends when nothing is being said any more (at once when it is quiet) */
export async function speechDone(): Promise<void> {
  while (current) await current.done;
}

export function stopSpeaking() {
  asked++;
  cut();
}

/**
 * Whether this device has a voice for the language. Unknown (voice list not
 * available yet, e.g. on web) counts as yes so the button still shows.
 */
export async function canSpeak(languageCode: string): Promise<boolean> {
  // A natural voice needs nothing from the device
  if (cloudSpeaks(speechLocale(languageCode))) return true;
  try {
    // A browser with no voices never answers: do not wait for it for ever
    if (!voices) await Promise.race([loadVoices(), pause(3000)]);
    if (!voices) return true;
    const base = speechLocale(languageCode).split('-')[0].toLowerCase();
    return voices.some(v => (v.language ?? '').toLowerCase().split(/[-_]/)[0] === base);
  } catch {
    return true;
  }
}

/**
 * Get the natural voice ready for everything a lesson is about to say, so
 * that each word is heard the moment its card opens. Nothing waits for this.
 */
export function prepareSpeech(texts: string[], languageCode: string) {
  prepareClips(texts, speechLocale(languageCode)).catch(() => {});
}

/** Say it now, cutting off anything being said. Nothing waits for it. */
export function speak(text: string, languageCode: string, slow = false) {
  speakText(text, languageCode, slow).catch(() => {});
}

/** Say it and wait until it has been said. Used by live mode, which listens again afterwards. */
export async function speakAndWait(text: string, languageCode: string): Promise<void> {
  // The phone plays through the loud speaker only once recording is off
  await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
  await speakText(text, languageCode);
}
