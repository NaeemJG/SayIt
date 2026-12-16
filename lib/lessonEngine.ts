import type { Lesson, LessonStep } from './types';

export interface QueueItem {
  stepIndex: number;
  repeat: boolean; // a recycled step, brought back after a gap
}

/**
 * Turn a lesson's steps into the order they are asked in.
 * Every new or build step is asked again after 2 and then 5 more steps
 * (expanding gaps), so the pieces are recycled while the sentence grows.
 * The final step always comes last.
 */
export function buildQueue(lesson: Lesson): QueueItem[] {
  const steps = lesson.steps;
  const n = steps.length;
  const lastIndex = steps.findIndex(s => s.kind === 'final');
  const finalIndex = lastIndex >= 0 ? lastIndex : n - 1;
  const repeatsAfter = new Map<number, number[]>();
  const queue: QueueItem[] = [];

  for (let i = 0; i < n; i++) {
    if (i === finalIndex) continue;
    queue.push({ stepIndex: i, repeat: false });
    for (const j of repeatsAfter.get(i) ?? []) queue.push({ stepIndex: j, repeat: true });

    if (isRecyclable(steps[i])) {
      for (const gap of [2, 5]) {
        const at = i + gap;
        // Already recycled inside a bigger sentence in between? Then no bare repeat is needed.
        if (at >= finalIndex || reusedBetween(steps, i, at)) continue;
        repeatsAfter.set(at, [...(repeatsAfter.get(at) ?? []), i]);
      }
    }
  }
  queue.push({ stepIndex: finalIndex, repeat: false });
  return queue;
}

const norm = (s: string) => s.toLowerCase().replace(/[¿?¡!.,;:]/g, '').replace(/\s+/g, ' ').trim();

function reusedBetween(steps: LessonStep[], from: number, to: number) {
  const piece = norm(steps[from].answer);
  for (let k = from + 1; k <= to; k++) if (` ${norm(steps[k].answer)} `.includes(` ${piece} `)) return true;
  return false;
}

function isRecyclable(step: LessonStep) {
  return step.kind === 'new' || step.kind === 'build';
}

/** Missed steps come back two places later in the same lesson. */
export function requeueMissed(queue: QueueItem[], position: number): QueueItem[] {
  const item = queue[position];
  const copy = [...queue];
  const at = Math.min(position + 3, copy.length - 1); // never after the final step
  copy.splice(at, 0, { stepIndex: item.stepIndex, repeat: true });
  return copy;
}

export const KIND_LABEL: Record<LessonStep['kind'], string> = {
  new: 'New piece',
  build: 'Build it',
  recall: 'Remember?',
  variation: 'Swap it',
  final: 'The whole thing',
};
