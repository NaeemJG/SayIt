import { Alphabet, Letter } from './types';
import { THAI } from './th';
import { JAPANESE } from './ja';
import { KOREAN } from './ko';
import { ARABIC } from './ar';
import { HINDI } from './hi';
import { CHINESE } from './zh';
import { RUSSIAN } from './ru';
import { SPANISH, FRENCH, PORTUGUESE, GERMAN, ITALIAN, VIETNAMESE } from './latin';

export * from './types';

/** From Polyoke, plus Russian. Not every Polysay language has one yet (nl, id, tr, pl). */
export const ALPHABETS: Record<string, Alphabet> = {
  th: THAI, es: SPANISH, ja: JAPANESE, ko: KOREAN, fr: FRENCH, zh: CHINESE,
  pt: PORTUGUESE, ar: ARABIC, de: GERMAN, it: ITALIAN, hi: HINDI, vi: VIETNAMESE, ru: RUSSIAN,
};

export function alphabetFor(languageCode: string | undefined | null): Alphabet | null {
  return ALPHABETS[(languageCode ?? '').toLowerCase().split('-')[0]] ?? null;
}

export const lettersOf = (alphabet: Alphabet): Letter[] => alphabet.groups.flatMap(group => group.letters);
