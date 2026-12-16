import type { Card, Grade } from './types';

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
const LADDER = [1, 3, 7, 16, 35, 80, 180]; // days, scaled by ease after the first rungs

export const KNOWN_DAYS = 21; // interval at which a word counts as "known"
export const CAN_SAY_DAYS = 7; // interval at which a phrase counts as "you can say this"

export function newCard(partial: Omit<Card, 'due' | 'interval' | 'ease' | 'reps' | 'lapses'>, now = Date.now()): Card {
  return { ...partial, due: now, interval: 0, ease: 1, reps: 0, lapses: 0 };
}

/** Schedule the next review. Simple, predictable and forgiving. */
export function schedule(card: Card, grade: Grade, now = Date.now()): Card {
  if (grade === 'missed') {
    return {
      ...card,
      reps: 0,
      lapses: card.lapses + 1,
      interval: 0,
      ease: Math.max(0.7, card.ease - 0.15),
      due: now + 10 * MIN,
    };
  }
  if (grade === 'almost') {
    const interval = Math.max(1, Math.round(card.interval * 1.2));
    return { ...card, interval, ease: Math.max(0.7, card.ease - 0.05), due: now + interval * DAY };
  }
  const rung = LADDER[Math.min(card.reps, LADDER.length - 1)];
  const interval = Math.max(rung * card.ease, card.interval + 1);
  const rounded = Math.round(interval);
  return {
    ...card,
    reps: card.reps + 1,
    interval: rounded,
    ease: Math.min(1.6, card.ease + 0.05),
    due: now + rounded * DAY,
  };
}

export function isDue(card: Card, now = Date.now()) {
  return card.due <= now;
}

export function describeNext(card: Card, grade: Grade): string {
  const next = schedule(card, grade);
  if (next.interval === 0) return '10 min';
  return next.interval === 1 ? 'tomorrow' : `${next.interval} days`;
}
