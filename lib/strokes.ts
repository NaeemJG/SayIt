/**
 * Checking a letter drawn by hand against the way it is written.
 *
 * The strokes of a letter are kept in constants/strokes, on a square of
 * UNIT x UNIT. A stroke the learner draws is compared with the one that
 * comes next: where it starts, where it ends, and the line in between.
 * A letter drawn from memory is compared as a whole, wherever and however
 * big it was drawn.
 */

export type Pt = { x: number; y: number };
export const UNIT = 200;

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** [x, y, x, y, ...] to points */
export function toPts(flat: number[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push({ x: flat[i], y: flat[i + 1] });
  return out;
}

export function lengthOf(pts: Pt[]): number {
  let sum = 0;
  for (let i = 1; i < pts.length; i++) sum += dist(pts[i - 1], pts[i]);
  return sum;
}

/** `n` points spread evenly along the line */
export function resample(pts: Pt[], n: number): Pt[] {
  if (pts.length === 0) return [];
  const total = lengthOf(pts);
  if (pts.length === 1 || total === 0 || n < 2) return Array.from({ length: Math.max(1, n) }, () => pts[0]);
  const out: Pt[] = [pts[0]];
  const gap = total / (n - 1);
  let walked = 0;
  let next = gap;
  for (let i = 1; i < pts.length && out.length < n - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const step = dist(a, b);
    while (step > 0 && walked + step >= next && out.length < n - 1) {
      const f = (next - walked) / step;
      out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
      next += gap;
    }
    walked += step;
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Points about `every` apart along the line: for drawing it and for moving along it */
export function along(pts: Pt[], every: number): Pt[] {
  const total = lengthOf(pts);
  return resample(pts, Math.max(2, Math.round(total / every) + 1));
}

const middle = (pts: Pt[]): Pt => ({
  x: pts.reduce((sum, p) => sum + p.x, 0) / pts.length,
  y: pts.reduce((sum, p) => sum + p.y, 0) / pts.length,
});

/** A stroke this short is a dot or a tick: only where it is counts */
const SMALL = 26;
const STEPS = 28;

/**
 * How far apart two lines are, going along both at once (either may run
 * ahead for a while, so a corner cut short or a line gone over twice does
 * not throw the rest off). The mean distance, in units.
 */
function apart(a: Pt[], b: Pt[]): number {
  const n = a.length;
  const m = b.length;
  let prev = new Array<number>(m).fill(Infinity);
  let prevSteps = new Array<number>(m).fill(0);
  for (let i = 0; i < n; i++) {
    const row = new Array<number>(m).fill(Infinity);
    const rowSteps = new Array<number>(m).fill(0);
    for (let j = 0; j < m; j++) {
      const d = dist(a[i], b[j]);
      if (i === 0 && j === 0) { row[j] = d; rowSteps[j] = 1; continue; }
      let best = Infinity;
      let steps = 0;
      if (i > 0 && prev[j] < best) { best = prev[j]; steps = prevSteps[j]; }
      if (j > 0 && row[j - 1] < best) { best = row[j - 1]; steps = rowSteps[j - 1]; }
      if (i > 0 && j > 0 && prev[j - 1] <= best) { best = prev[j - 1]; steps = prevSteps[j - 1]; }
      row[j] = best + d;
      rowSteps[j] = steps + 1;
    }
    prev = row;
    prevSteps = rowSteps;
  }
  return prev[m - 1] / prevSteps[m - 1];
}

export type StrokeVerdict =
  | 'ok'
  /** Started in the wrong place */
  | 'start'
  /** The right line, drawn from its end */
  | 'reverse'
  /** Stopped before the end */
  | 'short'
  /** Not the line */
  | 'shape';

/**
 * Is `drawn` the stroke `target`? Both on the UNIT square. `slack` loosens
 * the check (1 = as strict as it gets): it grows with each miss.
 */
export function judgeStroke(drawn: Pt[], target: Pt[], slack = 1): StrokeVerdict {
  if (drawn.length === 0) return 'shape';
  const targetLength = lengthOf(target);
  const drawnLength = lengthOf(drawn);

  if (target.length === 1 || targetLength < SMALL) {
    const near = dist(middle(drawn), middle(target)) <= 30 * slack;
    return near && drawnLength <= 70 * slack ? 'ok' : near ? 'shape' : 'start';
  }

  const a = resample(drawn, STEPS);
  const b = resample(target, STEPS);
  const startOff = dist(a[0], b[0]);
  const endOff = dist(a[STEPS - 1], b[STEPS - 1]);
  const forward = apart(a, b);
  const backward = apart(a, [...b].reverse());
  const close = 15 * slack;

  if (forward <= close && startOff <= 36 * slack && endOff <= 46 * slack) return 'ok';
  // A ring starts and ends in one place: only the way round tells them apart
  if (backward <= close && backward < forward) return 'reverse';
  if (startOff > 36 * slack) return 'start';
  if (drawnLength < targetLength * 0.6 && forward <= close * 1.6) return 'short';
  return 'shape';
}

type Box = { left: number; top: number; width: number; height: number };
function boxOf(pts: Pt[]): Box {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const p of pts) {
    left = Math.min(left, p.x); right = Math.max(right, p.x);
    top = Math.min(top, p.y); bottom = Math.max(bottom, p.y);
  }
  return { left, top, width: right - left, height: bottom - top };
}

/** A letter as a cloud of points, a few units apart: what a drawing is compared with */
export function cloudOf(strokes: Pt[][]): Pt[] {
  return strokes.flatMap(stroke => (stroke.length < 2 ? stroke : along(stroke, 6)));
}

/** The mean distance from each point of `from` to the nearest point of `to` */
function meanGap(from: Pt[], to: Pt[]): number {
  let sum = 0;
  for (const p of from) {
    let best = Infinity;
    for (const q of to) {
      const d = (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y);
      if (d < best) best = d;
    }
    sum += Math.sqrt(best);
  }
  return sum / from.length;
}

/**
 * How far a drawing is from a letter, as a share of the letter's size
 * (0: the same). The drawing is first moved and sized to sit where the letter
 * sits, so writing small, wide or in a corner is fine.
 */
function farFrom(have: Pt[], want: Pt[]): number {
  const wantBox = boxOf(want);
  const haveBox = boxOf(have);
  const wantSize = Math.max(wantBox.width, wantBox.height);
  const haveSize = Math.max(haveBox.width, haveBox.height);
  if (wantSize === 0 || haveSize === 0) return Infinity;
  let sx = wantSize / haveSize;
  let sy = sx;
  // Both have a real width and a real height: each is fitted on its own
  if (Math.min(wantBox.width, wantBox.height) > wantSize * 0.3 && Math.min(haveBox.width, haveBox.height) > haveSize * 0.3) {
    sx = wantBox.width / haveBox.width;
    sy = wantBox.height / haveBox.height;
  }
  const moved = have.map(p => ({
    x: wantBox.left + wantBox.width / 2 + (p.x - haveBox.left - haveBox.width / 2) * sx,
    y: wantBox.top + wantBox.height / 2 + (p.y - haveBox.top - haveBox.height / 2) * sy,
  }));
  return (meanGap(want, moved) + meanGap(moved, want)) / 2 / wantSize;
}

/** A drawing further from the letter than this is not the letter */
const FAR = 0.07;
/** ...and it has to be the letter it is closest to, or all but */
const NEAR_BEST = 1.15;

/**
 * Is the whole drawing the letter? Two things are asked: is it close to the
 * letter, and is it closer to this letter than to the other letters of the
 * alphabet (`others`)? The second is what tells look-alikes apart.
 *
 * Tried on every letter of the six alphabets (2026-12-22) with copies
 * squashed, moved and shaken like a finger does: the letter itself is
 * accepted about 9 times in 10, another letter about 1 time in 100. So it can
 * say "right" on its own; when it does not, the learner still compares.
 */
export function judgeDrawing(drawn: Pt[][], target: Pt[][], others: Pt[][] = []): boolean {
  const have = cloudOf(drawn.filter(stroke => stroke.length > 0));
  const want = cloudOf(target);
  if (want.length === 0 || have.length === 0) return false;

  // A dot or a tick has no shape to compare: something small is right
  const wantBox = boxOf(want);
  if (Math.max(wantBox.width, wantBox.height) < SMALL) {
    const haveBox = boxOf(have);
    return Math.max(haveBox.width, haveBox.height) <= 60;
  }

  const mine = farFrom(have, want);
  if (mine > FAR) return false;
  for (const other of others) {
    const box = boxOf(other);
    if (Math.max(box.width, box.height) < SMALL) continue;
    if (farFrom(have, other) * NEAR_BEST < mine) return false;
  }
  return true;
}
