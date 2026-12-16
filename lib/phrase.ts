import type { Phrase, PhraseVariant } from './types';

/** The phrase in one learning language (empty if it has not been learnt in that language yet). */
export function variant(p: Phrase | undefined, lang: string): PhraseVariant {
  return p?.byLang?.[lang] ?? {};
}
