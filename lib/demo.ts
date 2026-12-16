// Canned answers so the app can be explored before the server is set up.
// Spanish only; other languages get a placeholder.
import type { Lesson } from './types';
import type { TranslateResult } from './api';

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

const PAIRS: Array<{ en: string; es: string; words: [string, string, string][]; note: string }> = [
  {
    en: 'Where is the train station?',
    es: '¿Dónde está la estación de tren?',
    words: [['Dónde', 'dónde', 'where'], ['está', 'estar', 'is (located)'], ['la', 'la', 'the'], ['estación', 'estación', 'station'], ['de', 'de', 'of'], ['tren', 'tren', 'train']],
    note: 'Spanish says "the station of train". For where something is, use "está".',
  },
  {
    en: 'A coffee with oat milk, please.',
    es: 'Un café con leche de avena, por favor.',
    words: [['Un', 'un', 'a'], ['café', 'café', 'coffee'], ['con', 'con', 'with'], ['leche', 'leche', 'milk'], ['de', 'de', 'of'], ['avena', 'avena', 'oat'], ['por', 'por', 'for'], ['favor', 'favor', 'favour']],
    note: '"Oat milk" becomes "milk of oat": the main thing comes first in Spanish.',
  },
  {
    en: 'The bill, please.',
    es: 'La cuenta, por favor.',
    words: [['La', 'la', 'the'], ['cuenta', 'cuenta', 'bill'], ['por', 'por', 'for'], ['favor', 'favor', 'favour']],
    note: '"Por favor" is literally "for favour". It\'s the everyday "please".',
  },
];

export async function demoTranslate(text: string, nativeLang: string, targetLang: string): Promise<TranslateResult> {
  await wait(600);
  const clean = (s: string) => s.toLowerCase().replace(/[¿?¡!.,]/g, '').trim();
  const hit = PAIRS.find(p => clean(p.en) === clean(text) || clean(p.es) === clean(text)) ?? PAIRS[0];
  const spokeTarget = clean(hit.es) === clean(text);
  const words = hit.words.map(([surface, lemma, meaning]) => ({ surface, lemma, meaning }));
  if (targetLang !== 'es') {
    return { detectedLang: nativeLang, translation: '(demo mode only knows Spanish)', translationLang: targetLang, words: [], note: 'Connect the server to translate for real.' };
  }
  return spokeTarget
    ? { detectedLang: 'es', translation: hit.en, translationLang: nativeLang, words, note: hit.note }
    : { detectedLang: nativeLang, translation: hit.es, translationLang: 'es', words, note: hit.note };
}

export async function demoLesson(native: string, targetLang: string): Promise<Lesson> {
  await wait(900);
  if (targetLang !== 'es') throw new Error('Demo lessons are Spanish only. Connect the server for other languages.');
  return {
    target: '¿Dónde está la estación de tren?',
    overview: 'Spanish builds this as "where is the station of train". "Está" is the "is" for locations.',
    chunks: [
      { native: 'where', target: 'dónde' },
      { native: 'where is', target: 'dónde está' },
      { native: 'the station', target: 'la estación' },
      { native: 'train', target: 'tren' },
    ],
    steps: [
      { kind: 'new', prompt: 'train', answer: 'tren', why: 'Almost the same word as in English: you already know it.', hook: '"tren" sounds like "train" said quickly.' },
      { kind: 'new', prompt: 'the station', answer: 'la estación', why: 'Words ending in -tion in English often end in -ción in Spanish. Station → estación.' },
      { kind: 'new', prompt: 'where', answer: 'dónde', why: 'The accent on "ó" is just where you push: DÓN-de.' },
      { kind: 'build', prompt: 'where is', answer: 'dónde está', why: 'For where something is, Spanish uses "está", never "es".' },
      { kind: 'build', prompt: 'Where is the station?', answer: '¿Dónde está la estación?', why: 'Same order as English. The upside-down ¿ just warns you a question is coming.' },
      { kind: 'build', prompt: 'the train station', answer: 'la estación de tren', why: 'Spanish says "the station of train". The main thing comes first, then what kind.' },
      { kind: 'variation', prompt: 'Where is the train?', answer: '¿Dónde está el tren?', why: '"Tren" takes "el", not "la". Just learn them together: el tren.' },
      { kind: 'variation', prompt: 'Where is the bathroom?', answer: '¿Dónde está el baño?', why: 'Swap one word and the same pattern gets you anywhere.' },
      { kind: 'final', prompt: native || 'Where is the train station?', answer: '¿Dónde está la estación de tren?', why: 'You built the whole sentence from four small pieces.' },
    ],
    words: [
      { surface: 'dónde', lemma: 'dónde', meaning: 'where' },
      { surface: 'está', lemma: 'estar', meaning: 'is (located)' },
      { surface: 'estación', lemma: 'estación', meaning: 'station' },
      { surface: 'tren', lemma: 'tren', meaning: 'train' },
    ],
  };
}
