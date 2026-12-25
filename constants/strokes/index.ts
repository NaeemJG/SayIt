/**
 * How each letter is written: its strokes, in order, each from its start to
 * its end. Asked for on 2026-12-22: "give more assistance and guidance to
 * help the user actually learn how to draw the character".
 *
 * One file per language: { s: { letter: [[x, y, x, y, ...], ...] }, p: {...} }
 * on a square of 200 x 200. A stroke of one point is a dot. `p` holds the
 * faint stand-in a mark is written on (a dash, or a ring), which is not
 * drawn by the learner.
 *
 * Where they come from (see CREDITS.md):
 *  - ja: KanjiVG, (c) Ujiie Ulrich Apel, CC BY-SA 3.0
 *  - zh: Make Me a Hanzi / Hanzi Writer data, Arphic Public License
 *  - ko: drawn by hand in the standard order
 *  - th, ar, hi: traced from the letters, with the order worked out by hand.
 *    Not yet checked by someone who grew up writing them.
 */
import ar from './ar.json';
import hi from './hi.json';
import ja from './ja.json';
import ko from './ko.json';
import th from './th.json';
import zh from './zh.json';
import { Pt, cloudOf, toPts } from '../../lib/strokes';

type StrokeFile = { s: Record<string, number[][]>; p?: Record<string, number[][]> };

const FILES: Record<string, StrokeFile> = { ar, hi, ja, ko, th, zh } as Record<string, StrokeFile>;

export type LetterStrokes = {
  /** The strokes, in the order they are written */
  strokes: number[][];
  /** What a mark sits on: shown, never drawn */
  rest: number[][];
};

export function strokesFor(code: string, letter: string): LetterStrokes | null {
  const file = FILES[code];
  const strokes = file?.s[letter];
  if (!strokes || strokes.length === 0) return null;
  return { strokes, rest: file.p?.[letter] ?? [] };
}

const clouds: Record<string, Record<string, Pt[]>> = {};
/** The other letters of the alphabet, each as a cloud of points: what a drawing must not look more like */
export function otherLetters(code: string, letter: string): Pt[][] {
  const file = FILES[code];
  if (!file) return [];
  if (!clouds[code]) {
    clouds[code] = {};
    for (const [key, strokes] of Object.entries(file.s)) clouds[code][key] = cloudOf(strokes.map(toPts));
  }
  return Object.entries(clouds[code]).filter(([key]) => key !== letter).map(([, cloud]) => cloud);
}
