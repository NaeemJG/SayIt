import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * How far the learner is in each language's letters (app/alphabet): the groups
 * finished, and how well each letter is known. From Polyoke's store of the same name.
 *
 * A letter's strength goes up with a right answer and down with a wrong one.
 * The weakest letters come back first in the next lesson and in practice.
 * Kept on this device.
 */

/** A letter answered right this many times more than wrong is known well */
export const MAX_STRENGTH = 5;
export const STRONG = 4;

export interface AlphabetProgress {
  /** Ids of the groups finished (constants/alphabets) */
  done: string[];
  /** Letter → 0..MAX_STRENGTH. A letter that is in here has been met. */
  strength: Record<string, number>;
}

const EMPTY: AlphabetProgress = { done: [], strength: {} };

interface AlphabetState {
  /** Language code → progress */
  langs: Record<string, AlphabetProgress>;
  /** A lesson reached its end: the group counts as learned and its letters as met */
  finishGroup: (code: string, groupId: string, letters: string[]) => void;
  /** An answer on a letter */
  answer: (code: string, letter: string, right: boolean) => void;
  reset: (code: string) => void;
}

export const useAlphabetStore = create<AlphabetState>()(
  persist(
    (set, get) => ({
      langs: {},

      finishGroup: (code, groupId, letters) => {
        const before = get().langs[code] ?? EMPTY;
        const strength = { ...before.strength };
        for (const letter of letters) strength[letter] = Math.max(1, strength[letter] ?? 0);
        const done = before.done.includes(groupId) ? before.done : [...before.done, groupId];
        set({ langs: { ...get().langs, [code]: { done, strength } } });
      },

      answer: (code, letter, right) => {
        const before = get().langs[code] ?? EMPTY;
        const now = before.strength[letter] ?? 0;
        const next = Math.min(MAX_STRENGTH, Math.max(0, now + (right ? 1 : -1)));
        set({ langs: { ...get().langs, [code]: { done: before.done, strength: { ...before.strength, [letter]: next } } } });
      },

      reset: code => {
        const langs = { ...get().langs };
        delete langs[code];
        set({ langs });
      },
    }),
    { name: 'sayit-alphabet-v1', storage: createJSONStorage(() => AsyncStorage), partialize: s => ({ langs: s.langs }) },
  ),
);

export const alphabetProgress = (langs: Record<string, AlphabetProgress>, code: string): AlphabetProgress => langs[code] ?? EMPTY;
