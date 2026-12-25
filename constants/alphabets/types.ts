/**
 * The letters of a language, in the order they are taught (asked for on
 * 2026-12-22: "alphabet learning for each language to help users learn how
 * to read each language").
 *
 * The sounds are written for an English reader, in the style of the
 * pronunciation shown under the lyrics (lib/romanization.ts): lowercase,
 * plain letters, so a letter learned here reads the same way in a song.
 * A language written in Latin letters teaches the letters and pairs of
 * letters that do not sound the way English says them.
 *
 * This is written by hand and kept in the app: it costs nothing to open and
 * works without a connection.
 */

export interface Letter {
  /** As shown. A mark that sits on another letter is shown on a dash ("-ี"). */
  g: string;
  /** Its sound, as an English speaker would write it */
  say: string;
  /** A few words that tell it from another letter with the same sound, or how to say it */
  tip?: string;
  /** What the voice is given to say (when missing: the letter itself) */
  speak?: string;
  /** A word with this letter in it: the word, how it is said, what it means */
  eg?: Word;
  /** Its other shapes (Arabic letters change shape when they are joined) */
  forms?: string;
  /** Not drawn by the learner: a pair of letters, or a vowel in two parts */
  noWrite?: boolean;
}

/** A word to read: the word, how it is said, what it means */
export type Word = [word: string, say: string, meaning: string];

export interface LetterGroup {
  /** Kept in the learner's progress: never change it once it is out */
  id: string;
  /** A heading over the first group of a part of the course ("Hiragana") */
  section?: string;
  letters: Letter[];
  /** Words made of the letters learned up to this group */
  words?: Word[];
}

export interface Alphabet {
  /** The song language (constants/languages.ts) */
  code: string;
  /** What is learned: "Thai letters", "Hiragana and katakana" */
  name: string;
  /** A sentence or two on how the writing works */
  about: string;
  /** The learner draws the letters (not for Latin letters, which they can write) */
  write: boolean;
  /** A letter can be said on its own by the voice, so it can be asked by ear */
  hear: boolean;
  groups: LetterGroup[];
}

export const L = (g: string, say: string, more: Partial<Letter> = {}): Letter => ({ g, say, ...more });

/**
 * A row of letters from two lists divided by spaces: the letters, and their
 * sounds. `more` adds what each one needs besides.
 */
export function row(glyphs: string, says: string, more?: (g: string, index: number) => Partial<Letter>): Letter[] {
  const g = glyphs.trim().split(/\s+/);
  const s = says.trim().split(/\s+/);
  if (g.length !== s.length) throw new Error(`alphabet row: ${g.length} letters, ${s.length} sounds: ${glyphs}`);
  return g.map((glyph, i) => ({ g: glyph, say: s[i], ...(more ? more(glyph, i) : {}) }));
}

/** What tells one letter from every other in its alphabet */
export const letterKey = (letter: Letter) => letter.g;

/** How a letter's sound is shown as an answer: two letters with the same sound and tip cannot be told apart */
export const soundKey = (letter: Letter) => `${letter.say}|${letter.tip ?? ''}`;
