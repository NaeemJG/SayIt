/**
 * Writing down what you say as you say it, with the phone's own speech recognition
 * (expo-speech-recognition, as in Polyoke). The recognizer is a native part of the app:
 * it is in TestFlight, App Store and Play builds and missing in Expo Go and on the web.
 * There `canDictate()` is false and the mic records and sends the sound to the server instead.
 */
import { stopSpeaking } from './speech';

interface Subscription { remove: () => void }
interface Recognizer {
  isRecognitionAvailable: () => boolean;
  requestPermissionsAsync: () => Promise<{ granted: boolean }>;
  addListener: (event: string, listener: (event: any) => void) => Subscription;
  start: (options: Record<string, unknown>) => void;
  stop: () => void;
  abort: () => void;
}

let recognizerRef: Recognizer | null | undefined;
function recognizer(): Recognizer | null {
  if (recognizerRef === undefined) {
    try {
      // Loaded here, not at the top: where the native part is missing, importing it throws
      recognizerRef = require('expo-speech-recognition').ExpoSpeechRecognitionModule ?? null;
    } catch {
      recognizerRef = null;
    }
  }
  return recognizerRef ?? null;
}

/** Can this phone, in this build, write down speech as it is spoken? */
export function canDictate(): boolean {
  try {
    return !!recognizer()?.isRecognitionAvailable();
  } catch {
    return false;
  }
}

export type DictationEnd =
  | { text: string; problem?: undefined }
  // unavailable / language: use the recorder instead. denied: the microphone was not allowed.
  | { text?: undefined; problem: 'unavailable' | 'language' | 'denied' | 'failed' };

let current: { stop: () => void; cancel: () => void } | null = null;

/** Stop listening: `dictate` then ends with everything that was heard. */
export function stopDictation() { current?.stop(); }
/** Stop listening and throw away what was heard. */
export function cancelDictation() { current?.cancel(); }

const MAX_MS = 60_000;

/**
 * Listen until `stopDictation()` (or a minute). `onHeard` gets everything heard so far,
 * again and again as it grows. Never throws.
 */
export async function dictate(locale: string, onHeard: (text: string) => void, onStart?: () => void): Promise<DictationEnd> {
  cancelDictation();
  const speech = recognizer();
  if (!speech || !canDictate()) return { problem: 'unavailable' };
  try {
    const permission = await speech.requestPermissionsAsync();
    if (!permission.granted) return { problem: 'denied' };
  } catch {
    return { problem: 'failed' };
  }
  // The app's own voice must not be what the microphone hears
  stopSpeaking();

  return new Promise<DictationEnd>(resolve => {
    // Some phones report a long sentence in finished pieces, others as one growing text:
    // finished pieces are kept, and the piece still being heard is shown after them.
    const pieces: string[] = [];
    let latest = '';
    let problem: DictationEnd['problem'] | null = null;
    let done = false;
    const subscriptions: Subscription[] = [];
    const all = () => [...pieces, latest].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();

    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      for (const subscription of subscriptions) { try { subscription.remove(); } catch {} }
      if (current === session) current = null;
      const text = all();
      resolve(text ? { text } : problem ? { problem } : { text: '' });
    };
    const session = {
      stop: () => { try { speech.stop(); } catch { finish(); } setTimeout(finish, 1500); },
      cancel: () => { pieces.length = 0; latest = ''; try { speech.abort(); } catch {} finish(); },
    };
    current = session;
    const timer = setTimeout(session.stop, MAX_MS);

    subscriptions.push(
      speech.addListener('start', () => onStart?.()),
      speech.addListener('result', event => {
        const text = String(event?.results?.[0]?.transcript ?? '').trim();
        if (!text) return;
        if (event?.isFinal) { pieces.push(text); latest = ''; } else latest = text;
        onHeard(all());
      }),
      speech.addListener('error', event => {
        const code = String(event?.error);
        problem = code === 'not-allowed' ? 'denied'
          : code === 'language-not-supported' ? 'language'
            : code === 'service-not-allowed' ? 'unavailable'
              : code === 'no-speech' || code === 'speech-timeout' || code === 'aborted' ? null : 'failed';
      }),
      speech.addListener('end', finish),
    );

    try {
      speech.start({ lang: locale, interimResults: true, continuous: true, addsPunctuation: true });
    } catch {
      problem = 'failed';
      finish();
    }
  });
}
