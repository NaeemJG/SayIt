import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STARTER_LISTS } from '@/constants/languages';
import { newCard, schedule } from '@/lib/srs';
import type {
  AnswerMode, Card, Conversation, Grade, Lesson, Phrase, PhraseList, PhraseVariant, Source, Turn, Word, WordRef,
} from '@/lib/types';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const wordKey = (lang: string, lemma: string) => `${lang}:${lemma.trim().toLowerCase()}`;
// Local calendar day, so the streak rolls over at the learner's midnight.
const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dayKey(new Date());

interface State {
  nativeLang: string;
  targetLang: string;
  onboarded: boolean;
  /** The language you translate and practise FROM; the swap button flips it. */
  fromLang: string;
  answerMode: AnswerMode;
  /** Pronunciation in Latin letters for non-Latin scripts. */
  showRomanization: boolean;
  conversations: Conversation[];
  activeConversationId: string | null;
  words: Record<string, Word>;
  lists: PhraseList[];
  phrases: Phrase[];
  cards: Card[];
  practiceDays: string[];

  setLanguages: (nativeLang: string, targetLang: string) => void;
  setFromLang: (lang: string) => void;
  setAnswerMode: (mode: AnswerMode) => void;
  setShowRomanization: (on: boolean) => void;

  newConversation: () => string;
  /** Adds a turn, marks which words are new to the learner, and records every word. */
  addTurn: (turn: Omit<Turn, 'id' | 'createdAt'>) => Turn;
  deleteConversation: (id: string) => void;

  addList: (title: string, emoji: string) => string;
  deleteList: (id: string) => void;
  addPhrase: (listId: string, native: string, target?: string) => string;
  deletePhrase: (id: string) => void;
  setLesson: (phraseId: string, lesson: Lesson) => void;
  completeLesson: (phraseId: string) => void;

  addWordCard: (key: string) => void;
  gradeCard: (cardId: string, grade: Grade) => void;
  markPracticed: () => void;
  resetAll: () => void;
}

function withVariant(p: Phrase, lang: string, patch: PhraseVariant): Phrase {
  return { ...p, byLang: { ...p.byLang, [lang]: { ...p.byLang?.[lang], ...patch } } };
}

function starterLists(): PhraseList[] {
  return STARTER_LISTS.map((l, i) => ({ id: uid(), title: l.title, emoji: l.emoji, createdAt: Date.now() + i }));
}

function recordWords(
  words: Record<string, Word>,
  lang: string,
  refs: WordRef[],
  source: Source,
  countAsSeen: boolean,
): { words: Record<string, Word>; marked: WordRef[] } {
  const next = { ...words };
  const now = Date.now();
  const marked = refs.map(ref => {
    const key = wordKey(lang, ref.lemma);
    const existing = next[key];
    const hasSource = existing?.sources.some(s => s.type === source.type && s.id === source.id);
    if (existing) {
      next[key] = {
        ...existing,
        meaning: existing.meaning || ref.meaning,
        seenCount: existing.seenCount + (countAsSeen ? 1 : 0),
        lastSeen: now,
        sources: hasSource ? existing.sources : [...existing.sources, source],
      };
      return { ...ref, isNew: false };
    }
    next[key] = {
      key, lang, lemma: ref.lemma.trim().toLowerCase(), meaning: ref.meaning,
      seenCount: countAsSeen ? 1 : 0, firstSeen: now, lastSeen: now, sources: [source],
    };
    return { ...ref, isNew: true };
  });
  return { words: next, marked };
}

const initial = {
  nativeLang: 'en',
  targetLang: 'es',
  onboarded: false,
  fromLang: 'en',
  answerMode: 'mixed' as AnswerMode,
  showRomanization: true,
  conversations: [] as Conversation[],
  activeConversationId: null as string | null,
  words: {} as Record<string, Word>,
  lists: [] as PhraseList[],
  phrases: [] as Phrase[],
  cards: [] as Card[],
  practiceDays: [] as string[],
};

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      lists: starterLists(),

      setLanguages: (nativeLang, targetLang) => set({ nativeLang, targetLang, fromLang: nativeLang, onboarded: true }),
      setFromLang: fromLang => set({ fromLang }),
      setAnswerMode: answerMode => set({ answerMode }),
      setShowRomanization: showRomanization => set({ showRomanization }),

      newConversation: () => {
        const id = uid();
        const convo: Conversation = { id, createdAt: Date.now(), title: '', turns: [] };
        set(s => ({ conversations: [convo, ...s.conversations], activeConversationId: id }));
        return id;
      },

      addTurn: turnInput => {
        let convoId = get().activeConversationId;
        const exists = get().conversations.some(c => c.id === convoId);
        if (!convoId || !exists) convoId = get().newConversation();
        const { words, marked } = recordWords(
          get().words, get().targetLang, turnInput.words, { type: 'conversation', id: convoId }, true,
        );
        const turn: Turn = { ...turnInput, words: marked, id: uid(), createdAt: Date.now() };
        set(s => ({
          words,
          conversations: s.conversations.map(c =>
            c.id === convoId
              ? { ...c, title: c.title || turn.original.slice(0, 40), turns: [...c.turns, turn] }
              : c,
          ),
        }));
        return turn;
      },

      deleteConversation: id =>
        set(s => ({
          conversations: s.conversations.filter(c => c.id !== id),
          activeConversationId: s.activeConversationId === id ? null : s.activeConversationId,
        })),

      addList: (title, emoji) => {
        const id = uid();
        set(s => ({ lists: [...s.lists, { id, title, emoji, createdAt: Date.now() }] }));
        return id;
      },
      deleteList: id =>
        set(s => {
          const gone = new Set(s.phrases.filter(p => p.listId === id).map(p => p.id));
          return {
            lists: s.lists.filter(l => l.id !== id),
            phrases: s.phrases.filter(p => p.listId !== id),
            cards: s.cards.filter(c => !gone.has(c.refId)),
          };
        }),

      addPhrase: (listId, native, target) => {
        const id = uid();
        const byLang = target ? { [get().targetLang]: { target } } : {};
        set(s => ({ phrases: [...s.phrases, { id, listId, native, createdAt: Date.now(), byLang }] }));
        return id;
      },
      deletePhrase: id =>
        set(s => ({
          phrases: s.phrases.filter(p => p.id !== id),
          cards: s.cards.filter(c => c.refId !== id),
        })),

      setLesson: (phraseId, lesson) => {
        const { words } = recordWords(get().words, get().targetLang, lesson.words, { type: 'phrase', id: phraseId }, false);
        set(s => ({
          words,
          phrases: s.phrases.map(p => (p.id === phraseId ? withVariant(p, s.targetLang, { lesson, target: lesson.target }) : p)),
        }));
      },

      completeLesson: phraseId => {
        const s = get();
        const phrase = s.phrases.find(p => p.id === phraseId);
        const lang = s.targetLang;
        const lesson = phrase?.byLang?.[lang]?.lesson;
        if (!phrase || !lesson) return;
        const already = new Set(s.cards.filter(c => c.refId === phraseId && c.lang === lang).map(c => c.answer));
        const fresh: Card[] = [];
        const make = (kind: Card['kind'], prompt: string, answer: string, romanization?: string) => {
          if (already.has(answer)) return;
          already.add(answer);
          // The lesson itself was the first successful recall, so start on the "tomorrow" rung.
          fresh.push(schedule(newCard({ id: uid(), kind, refId: phraseId, prompt, answer, romanization, lang }), 'got'));
        };
        make('phrase', phrase.native, lesson.target, lesson.romanization);
        for (const ch of lesson.chunks) make('chunk', ch.native, ch.target, ch.romanization);
        set(st => ({
          cards: [...st.cards, ...fresh],
          phrases: st.phrases.map(p => (p.id === phraseId ? withVariant(p, lang, { lessonDoneAt: Date.now() }) : p)),
        }));
        get().markPracticed();
      },

      addWordCard: key => {
        const s = get();
        const w = s.words[key];
        if (!w || s.cards.some(c => c.kind === 'word' && c.refId === key)) return;
        set(st => ({
          cards: [...st.cards, newCard({ id: uid(), kind: 'word', refId: key, prompt: w.meaning, answer: w.lemma, lang: w.lang })],
        }));
      },

      gradeCard: (cardId, grade) => {
        set(s => ({ cards: s.cards.map(c => (c.id === cardId ? schedule(c, grade) : c)) }));
        get().markPracticed();
      },

      markPracticed: () =>
        set(s => (s.practiceDays.includes(today()) ? s : { practiceDays: [...s.practiceDays, today()].slice(-400) })),

      resetAll: () => set({ ...initial, lists: starterLists() }),
    }),
    {
      name: 'sayit-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      // v1 kept one target/lesson per phrase; v2 keeps one per learning language.
      migrate: (old, version) => {
        const st = old as Record<string, unknown> & { phrases?: Array<Record<string, unknown>>; targetLang?: string; nativeLang?: string };
        if (version < 2 && Array.isArray(st.phrases)) {
          const lang = st.targetLang ?? 'es';
          st.phrases = st.phrases.map(p => {
            const { target, lesson, lessonDoneAt, ...rest } = p;
            const v = { target, lesson, lessonDoneAt } as PhraseVariant;
            return { ...rest, byLang: target || lesson ? { [lang]: v } : {} };
          });
          st.fromLang = st.nativeLang ?? 'en';
        }
        return st as unknown as State;
      },
      partialize: s => {
        const { setLanguages, setFromLang, setAnswerMode, setShowRomanization, newConversation, addTurn, deleteConversation, addList, deleteList,
          addPhrase, deletePhrase, setLesson, completeLesson, addWordCard, gradeCard, markPracticed, resetAll,
          ...data } = s;
        return data;
      },
    },
  ),
);

export function streak(days: string[]): number {
  const set = new Set(days);
  let count = 0;
  const d = new Date();
  // Today not practised yet doesn't break the streak.
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (set.has(dayKey(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}
