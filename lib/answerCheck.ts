import type { Grade } from './types';

/** Lowercase, no punctuation, single spaces. */
export function clean(s: string): string {
  return s
    .toLowerCase()
    .replace(/[¿?¡!.,;:"'«»“”‘’()\-–—…。、！？]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Also without accents: está → esta, ü → u. */
export function bare(s: string): string {
  return clean(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function distance(a: string, b: string): number {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

const FILLER = new Set(['the', 'a', 'an', 'to', 'is', 'are', 'do', 'please', 'i', 'you', 'it']);
function contentWords(s: string) {
  return bare(s).split(' ').filter(w => w && !FILLER.has(w));
}

export interface Checked {
  grade: Grade;
  tip?: string;
}

/**
 * Check a typed answer. Kind to learners: accents and a small typo still count,
 * the pronunciation spelling (romaji, pinyin…) counts for non-Latin scripts,
 * and a meaning typed in your own language only has to get the important words.
 */
export function checkTyped(typed: string, answer: string, opts: { romanization?: string; meaning?: boolean } = {}): Checked {
  const t = clean(typed);
  if (!t) return { grade: 'missed' };
  const a = clean(answer);
  if (t === a) return { grade: 'got' };

  if (bare(t) === bare(answer)) return { grade: 'got', tip: 'Mind the accents.' };

  if (opts.romanization) {
    const squash = (s: string) => bare(s).replace(/\s/g, '');
    if (squash(t) === squash(opts.romanization)) return { grade: 'got' };
    if (distance(squash(t), squash(opts.romanization)) <= Math.max(1, Math.floor(squash(opts.romanization).length * 0.15))) {
      return { grade: 'almost', tip: 'Very close: check the spelling.' };
    }
  }

  const d = distance(bare(t), bare(answer));
  if (d <= Math.max(1, Math.floor(bare(answer).length * 0.15))) return { grade: 'almost', tip: 'Very close: check the spelling.' };

  if (opts.meaning) {
    // Meanings can be worded many ways: look at the important words.
    const want = new Set(contentWords(answer));
    const got = new Set(contentWords(typed));
    if (want.size > 0) {
      let hit = 0;
      for (const w of want) if (got.has(w) || [...got].some(g => distance(g, w) <= 1)) hit++;
      const share = hit / want.size;
      if (share >= 0.75) return { grade: 'got', tip: 'Same meaning.' };
      if (share >= 0.4) return { grade: 'almost', tip: 'Part of it.' };
    }
  }
  return { grade: 'missed' };
}

/** Pick up to `n` wrong options, preferring ones of a similar length so the right answer doesn't stand out. */
export function pickDistractors(answer: string, pool: string[], n = 3): string[] {
  const seen = new Set([bare(answer)]);
  const uniq: string[] = [];
  for (const p of pool) {
    const k = bare(p);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    uniq.push(p);
  }
  const len = answer.length;
  return uniq
    .map(p => ({ p, score: Math.abs(p.length - len) + Math.random() * 6 }))
    .sort((x, y) => x.score - y.score)
    .slice(0, n)
    .map(x => x.p);
}

export function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
