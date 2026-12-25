import { Platform } from 'react-native';
import { File } from 'expo-file-system';
import type { Alternative, Lesson, WordRef } from './types';
import { demoLesson, demoTranslate } from './demo';
import { deviceId } from './device';

const URL_BASE = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const ANON = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/** With no server configured the app runs on canned demo answers, so the UI can be tried. */
export const DEMO_MODE = !URL_BASE || !ANON;

export class ApiError extends Error {
  /** True when the server turned the call away because a daily limit was used up. */
  limited = false;
}

async function call<T>(name: string, body: BodyInit, json = true): Promise<T> {
  const res = await fetch(`${URL_BASE}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${ANON}`,
      'x-sayit-device': await deviceId(),
      ...(json ? { 'Content-Type': 'application/json' } : {}),
    },
    body,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    const err = new ApiError(data?.error ?? `The ${name} service is not responding (${res.status}).`);
    err.limited = res.status === 429;
    throw err;
  }
  return data as T;
}

const stripPunct = (w: string) => w.replace(/^[¿¡"'«(]+|[?!.,;:"'»)]+$/g, '');

export interface TranslateResult {
  detectedLang: string;
  translation: string;
  translationLang: string;
  romanization?: string; // of the learning-language side
  words: WordRef[]; // learning-language words
  note?: string;
  alternatives?: Alternative[];
}

/** `from`: the input language the learner picked with the swap button; a hint, detection still wins. */
export function translate(text: string, nativeLang: string, targetLang: string, from?: string): Promise<TranslateResult> {
  if (DEMO_MODE) return demoTranslate(text, nativeLang, targetLang);
  return call<TranslateResult>('translate', JSON.stringify({ text, nativeLang, targetLang, from })).then(r => ({
    ...r,
    // Chips show bare words: drop ¿ ¡ quotes and trailing punctuation.
    words: r.words.map(w => ({ ...w, surface: stripPunct(w.surface) })),
  }));
}

export function buildLesson(native: string, nativeLang: string, targetLang: string, target?: string): Promise<Lesson> {
  if (DEMO_MODE) return demoLesson(native, targetLang);
  return call('build-lesson', JSON.stringify({ native, target, nativeLang, targetLang }));
}

export interface TranscribeResult {
  text: string;
  language: string; // ISO 639-1 code
}

/** `expect`: the language we know is being spoken (live mode, when a person taps their own side). */
export async function transcribe(uri: string, nativeLang: string, targetLang: string, expect?: string): Promise<TranscribeResult> {
  if (DEMO_MODE) throw new ApiError('Speech needs the server. In demo mode, type instead.');
  const form = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    form.append('file', blob, 'speech.webm');
  } else {
    // Expo's fetch needs a real Blob; expo-file-system's File is one.
    form.append('file', new File(uri), 'speech.m4a');
  }
  form.append('languages', `${nativeLang},${targetLang}`);
  if (expect) form.append('expect', expect);
  return call('transcribe', form, false);
}

export type PhotoBlock = Omit<TranslateResult, 'detectedLang' | 'translation'> & {
  original: string;
  originalLang: string;
  translation: string;
};

/** Camera translate: `image` is a base64 JPEG. Returns each piece of text found, translated. */
export async function translatePhoto(image: string, nativeLang: string, targetLang: string): Promise<PhotoBlock[]> {
  if (DEMO_MODE) {
    await new Promise(r => setTimeout(r, 900));
    return [{
      original: 'Salida', originalLang: 'es', translation: 'Exit', translationLang: nativeLang,
      words: [{ surface: 'Salida', lemma: 'salida', meaning: 'exit' }],
      note: 'Demo mode: a real photo is read once the server is set up.',
    }];
  }
  const r = await call<{ blocks: PhotoBlock[] }>('translate-image', JSON.stringify({ image, nativeLang, targetLang }));
  return r.blocks.map(b => ({ ...b, words: b.words.map(w => ({ ...w, surface: stripPunct(w.surface) })) }));
}
