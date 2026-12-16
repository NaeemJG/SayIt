import type { Card, Phrase, Word, WordStatus } from './types';
import { KNOWN_DAYS } from './srs';

/**
 * new      → met once, never studied
 * seen     → met more than once, never studied
 * learning → part of a phrase you study, or a word card
 * known    → its card (or a phrase containing it) has a gap of three weeks or more
 */
export function statusOf(word: Word | undefined, cards: Card[], phrases: Phrase[]): WordStatus {
  if (!word) return 'new';
  const phraseIds = new Set(word.sources.filter(s => s.type === 'phrase').map(s => s.id));
  const related = cards.filter(
    c => (c.kind === 'word' && c.refId === word.key) || (c.kind === 'phrase' && phraseIds.has(c.refId)),
  );
  if (related.some(c => c.interval >= KNOWN_DAYS)) return 'known';
  const inStudiedPhrase = phrases.some(p => phraseIds.has(p.id) && Object.values(p.byLang ?? {}).some(v => v.lesson));
  if (related.length > 0 || inStudiedPhrase) return 'learning';
  return word.seenCount > 1 ? 'seen' : 'new';
}
