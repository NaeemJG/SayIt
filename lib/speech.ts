/** Speak text with the phone's own voices: free and offline. */
import * as Speech from 'expo-speech';
import { setAudioModeAsync } from 'expo-audio';
import { lang } from '@/constants/languages';

let ready = false;

export async function speak(text: string, languageCode: string, slow = false) {
  const phrase = text.trim();
  if (!phrase) return;
  try {
    if (!ready) {
      // Without this the iPhone mute switch silences speech.
      await setAudioModeAsync({ playsInSilentMode: true });
      ready = true;
    }
  } catch {}
  Speech.stop();
  Speech.speak(phrase, { language: lang(languageCode).locale, rate: slow ? 0.55 : 0.9 });
}

/** Speak and resolve when the phone has finished (or after a safety timeout). Used by live mode. */
export async function speakAndWait(text: string, languageCode: string): Promise<void> {
  const phrase = text.trim();
  if (!phrase) return;
  await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => {});
  Speech.stop();
  await new Promise<void>(resolve => {
    const done = () => { clearTimeout(timer); resolve(); };
    // Roughly 1 s per 12 characters, plus slack, in case the voice never reports back.
    const timer = setTimeout(resolve, 3000 + phrase.length * 90);
    Speech.speak(phrase, {
      language: lang(languageCode).locale, rate: 0.9, onDone: done, onStopped: done, onError: done,
    });
  });
}

export function stopSpeaking() {
  Speech.stop();
}

/**
 * Whether the phone has a voice for this language, so a letter can be asked by ear.
 * When the phone won't say (no list yet), assume it can.
 */
export async function canSpeak(languageCode: string): Promise<boolean> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (voices.length === 0) return true;
    const want = lang(languageCode).locale.split('-')[0].toLowerCase();
    return voices.some(v => v.language.toLowerCase().startsWith(want));
  } catch {
    return true;
  }
}
