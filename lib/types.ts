export type Grade = 'missed' | 'almost' | 'got';

export interface WordRef {
  surface: string; // as it appeared
  lemma: string; // base form, used as identity
  meaning: string; // short meaning in the learner's language
  isNew?: boolean; // set on conversation turns: first time the learner met this word
}

/** Another common way to say the same thing in the learning language. */
export interface Alternative {
  text: string;
  romanization?: string;
  when?: string; // when people say it this way
}

export interface Turn {
  id: string;
  createdAt: number;
  original: string;
  originalLang: string;
  translation: string;
  translationLang: string;
  romanization?: string; // of the learning-language side
  words: WordRef[]; // learning-language words only
  note?: string; // "why it's said like this"
  alternatives?: Alternative[];
}

export interface Conversation {
  id: string;
  createdAt: number;
  title: string;
  turns: Turn[];
}

export type Source = { type: 'conversation' | 'phrase'; id: string };

export interface Word {
  key: string; // `${lang}:${lemma}`
  lang: string;
  lemma: string;
  meaning: string;
  seenCount: number;
  firstSeen: number;
  lastSeen: number;
  sources: Source[];
}

export type StepKind = 'new' | 'build' | 'recall' | 'variation' | 'final';

export interface LessonChunk {
  target: string;
  native: string;
  romanization?: string;
}

export interface LessonStep {
  kind: StepKind;
  prompt: string; // in the learner's language
  answer: string; // in the learning language
  romanization?: string;
  why?: string; // one short plain-language reason
  hook?: string; // optional memory hook
}

export interface Lesson {
  target: string; // the full phrase, naturally said
  romanization?: string;
  overview: string; // one or two sentences on why it's said like this
  chunks: LessonChunk[];
  steps: LessonStep[];
  words: WordRef[];
  alternatives?: Alternative[];
}

export interface PhraseList {
  id: string;
  title: string;
  emoji: string;
  createdAt: number;
}

/** A phrase in one learning language: the same "what I need to say" can be learnt in several. */
export interface PhraseVariant {
  target?: string; // filled when saved from a conversation or once a lesson is built
  lesson?: Lesson;
  lessonDoneAt?: number;
}

export interface Phrase {
  id: string;
  listId: string;
  native: string; // in the learner's own words
  createdAt: number;
  byLang: Record<string, PhraseVariant>; // keyed by learning-language code
}

/** How answers are given in lessons and practice. "mixed" = choose for new pieces, type for the rest. */
export type AnswerMode = 'mixed' | 'choose' | 'type' | 'say';

export interface Card {
  id: string;
  kind: 'phrase' | 'chunk' | 'word';
  refId: string; // phrase id, or word key
  prompt: string; // learner's language
  answer: string; // learning language
  romanization?: string;
  lang: string;
  due: number;
  interval: number; // days; 0 = learning step
  ease: number;
  reps: number;
  lapses: number;
}

export type WordStatus = 'new' | 'seen' | 'learning' | 'known';
