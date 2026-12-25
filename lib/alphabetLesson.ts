/**
 * An alphabet lesson: the steps that teach one group of letters, with enough
 * repeats that they stay (asked for on 2026-12-22: "structure where it has
 * enough repetition like duolingo to where they'll actually learn the
 * alphabet").
 *
 * Every new letter is met, drawn, and asked for right away; then asked again
 * the other way round, by ear, in a matching game, inside real words, drawn
 * from memory, and once more at the end: six to eight times in its own
 * lesson. Letters of earlier lessons come back in each new one, the weakest
 * first. No imports from the app: this runs as it is in a test.
 */
import type { Alphabet, Letter, Word } from '../constants/alphabets/types';

export type AlphabetStep = (
  /** A new letter: what it looks like, how it sounds, a word with it */
  | { kind: 'meet'; letter: Letter }
  /** Draw over the letter */
  | { kind: 'trace'; letter: Letter }
  /** The letter is shown: which sound is it? */
  | { kind: 'sound'; letter: Letter; options: Letter[] }
  /** The sound is shown (or only heard): which letter is it? */
  | { kind: 'letter'; letter: Letter; options: Letter[]; hear?: boolean }
  /** Draw the letter from memory, then compare */
  | { kind: 'write'; letter: Letter }
  /** A word made of letters learned so far: how is it said? */
  | { kind: 'read'; word: Word; options: Word[] }
  /** Letters and their sounds, to pair */
  | { kind: 'match'; letters: Letter[] }
) & {
  /** Asked again straight after a miss */
  retry?: boolean;
  /** Missed twice: back at the end of the lesson */
  fix?: boolean;
};

export type AlphabetQuestion = Extract<AlphabetStep, { kind: 'sound' | 'letter' | 'write' | 'read' }>;

export const isAlphabetQuestion = (step: AlphabetStep): step is AlphabetQuestion =>
  step.kind === 'sound' || step.kind === 'letter' || step.kind === 'write' || step.kind === 'read';

/** How many answers a question offers */
const OPTIONS = 4;
/** Pairs in the matching game */
const PAIRS = 5;
/** Words read in a lesson */
const WORDS = 4;
/** Letters of earlier lessons that come back in a new one */
const OLD_LETTERS = 3;
/** Letters drawn from memory in a lesson */
const FROM_MEMORY = 2;
/** Letters in a practice round */
export const PRACTICE_LETTERS = 8;

type Random = () => number;

function shuffled<T>(list: readonly T[], random: Random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const canDraw = (alphabet: Alphabet, letter: Letter) => alphabet.write && !letter.noWrite;

/**
 * The answers offered with a letter: itself and others that cannot be taken
 * for it. Thai has four letters for "s" and Arabic two for "h": a letter
 * with the same sound is never offered beside it, since both would be right.
 * The letters of the lesson come first (they are the ones to tell apart),
 * then the ones learned before, then any other.
 */
function optionsFor(letter: Letter, pools: Letter[][], random: Random, uniqueSounds: boolean): Letter[] {
  const picked: Letter[] = [];
  const letters = new Set([letter.g]);
  const sounds = new Set([letter.say]);
  for (const pool of pools) {
    for (const other of shuffled(pool, random)) {
      if (picked.length >= OPTIONS - 1) break;
      if (letters.has(other.g) || other.say === letter.say) continue;
      if (uniqueSounds && sounds.has(other.say)) continue;
      letters.add(other.g);
      sounds.add(other.say);
      picked.push(other);
    }
  }
  return shuffled([letter, ...picked], random);
}

function wordOptions(word: Word, pools: Word[][], random: Random): Word[] {
  const picked: Word[] = [];
  const says = new Set([word[1]]);
  for (const pool of pools) {
    for (const other of shuffled(pool, random)) {
      if (picked.length >= OPTIONS - 1) break;
      if (says.has(other[1])) continue;
      says.add(other[1]);
      picked.push(other);
    }
  }
  return shuffled([word, ...picked], random);
}

/** Letters for the matching game: no two with the same sound, or a pair could not be told from another */
function pairs(first: Letter[], more: Letter[], random: Random): Letter[] {
  const out: Letter[] = [];
  const sounds = new Set<string>();
  for (const letter of [...shuffled(first, random), ...shuffled(more, random)]) {
    if (out.length >= PAIRS) break;
    if (sounds.has(letter.say) || out.some(other => other.g === letter.g)) continue;
    sounds.add(letter.say);
    out.push(letter);
  }
  return out;
}

export interface AlphabetLessonInput {
  alphabet: Alphabet;
  /** Which group of the alphabet is taught */
  group: number;
  /** Letters the learner has met in other lessons, the weakest first */
  seen: Letter[];
  /** The voice can say a letter on its own: some questions are asked by ear */
  hear: boolean;
  random?: Random;
}

export function buildAlphabetLesson({ alphabet, group, seen, hear, random = Math.random }: AlphabetLessonInput): AlphabetStep[] {
  const taught = alphabet.groups[group];
  if (!taught) return [];
  const fresh = taught.letters;
  const here = new Set(fresh.map(letter => letter.g));
  const before = seen.filter(letter => !here.has(letter.g));
  const everything = alphabet.groups.flatMap(each => each.letters);
  const pools = [fresh, before, everything];
  const byEar = hear && alphabet.hear;

  const sound = (letter: Letter): AlphabetStep => ({ kind: 'sound', letter, options: optionsFor(letter, pools, random, true) });
  const which = (letter: Letter, listen = false): AlphabetStep =>
    ({ kind: 'letter', letter, options: optionsFor(letter, pools, random, false), ...(listen ? { hear: true } : {}) });

  const steps: AlphabetStep[] = [];

  // 1. Each new letter: met, drawn, asked for. After every second one, the
  //    letters so far the other way round, so the first is not forgotten
  //    while the last is learned.
  let checked = 0;
  fresh.forEach((letter, index) => {
    steps.push({ kind: 'meet', letter });
    if (canDraw(alphabet, letter)) steps.push({ kind: 'trace', letter });
    steps.push(sound(letter));
    const last = index === fresh.length - 1;
    if (index % 2 === 1 || last) {
      for (const recent of shuffled(fresh.slice(checked, index + 1), random)) steps.push(which(recent));
      if (checked > 0) steps.push(sound(fresh[Math.floor(random() * checked)]));
      checked = index + 1;
    }
  });

  // 2. All of them mixed: by ear where the voice can say a letter alone
  for (const letter of shuffled(fresh, random)) steps.push(byEar ? which(letter, true) : sound(letter));

  // 3. Paired with their sounds
  const game = pairs(fresh, before, random);
  if (game.length >= 3) steps.push({ kind: 'match', letters: game });

  // 4. Real words made of them
  const words = taught.words ?? [];
  const otherWords = alphabet.groups.flatMap(each => (each === taught ? [] : each.words ?? []));
  for (const word of shuffled(words, random).slice(0, WORDS)) {
    steps.push({ kind: 'read', word, options: wordOptions(word, [words, otherWords], random) });
  }

  // 5. Letters of earlier lessons, the weakest first
  for (const letter of before.slice(0, OLD_LETTERS)) steps.push(sound(letter));

  // 6. From memory, by hand
  const drawn = shuffled(fresh.filter(letter => canDraw(alphabet, letter)), random).slice(0, FROM_MEMORY);
  for (const letter of drawn) steps.push({ kind: 'write', letter });

  // 7. Every new letter once more
  for (const letter of shuffled(fresh, random)) steps.push(which(letter));

  return steps;
}

export interface AlphabetPracticeInput {
  alphabet: Alphabet;
  /** The letters to practise, the weakest first */
  letters: Letter[];
  /** Words of the groups the learner has finished */
  words: Word[];
  hear: boolean;
  random?: Random;
}

/** A round on letters already met: no new ones */
export function buildAlphabetPractice({ alphabet, letters, words, hear, random = Math.random }: AlphabetPracticeInput): AlphabetStep[] {
  const round = letters.slice(0, PRACTICE_LETTERS);
  if (round.length === 0) return [];
  const everything = alphabet.groups.flatMap(each => each.letters);
  const pools = [round, letters, everything];
  const byEar = hear && alphabet.hear;
  const steps: AlphabetStep[] = [];

  for (const letter of shuffled(round, random)) {
    steps.push({ kind: 'sound', letter, options: optionsFor(letter, pools, random, true) });
  }
  const game = pairs(round, letters, random);
  if (game.length >= 3) steps.push({ kind: 'match', letters: game });
  shuffled(round, random).forEach((letter, index) => {
    steps.push({
      kind: 'letter', letter, options: optionsFor(letter, pools, random, false),
      ...(byEar && index % 2 === 0 ? { hear: true } : {}),
    });
  });
  for (const word of shuffled(words, random).slice(0, WORDS)) {
    steps.push({ kind: 'read', word, options: wordOptions(word, [words], random) });
  }
  const drawn = shuffled(round.filter(letter => canDraw(alphabet, letter)), random).slice(0, FROM_MEMORY);
  for (const letter of drawn) steps.push({ kind: 'write', letter });
  return steps;
}

/**
 * Where a missed question goes: straight back once ("when you get something
 * wrong you should have to retry it one more time before moving on"), and
 * missed again, to the end of the lesson. A question missed there is let go.
 */
export function requeueAlphabetMiss(steps: AlphabetStep[], position: number): AlphabetStep[] {
  const step = steps[position];
  if (!step || !isAlphabetQuestion(step) || step.fix) return steps;
  const next = [...steps];
  if (!step.retry) next.splice(position + 1, 0, { ...step, retry: true });
  else next.push({ ...step, retry: false, fix: true });
  return next;
}
