/**
 * A square to draw a letter in with a finger (or the mouse), asked for on
 * 2026-12-22: "the drawing feature that teaches you how to write the
 * characters too".
 *
 * The letter can lie under the drawing, faint, to draw over; or be shown on
 * top afterwards, to compare a letter drawn from memory with the real one.
 * The pad itself does not judge the drawing: it hands the strokes to the
 * page, which compares them with the letter where it knows how the letter is
 * written (lib/strokes.ts). Learning the strokes one by one is StrokePad.
 */
import { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from './polyokeTheme';
import { UNIT, toPts } from '@/lib/strokes';
import { INK, InkLine, Point } from './Ink';

/** Points closer than this to the last one are passed over: fewer views, same line */
const MIN_STEP = 3;

/** How big a letter is drawn in a pad of this size: several letters side by side get less each */
function guideSize(size: number, guide: string): number {
  // Marks that sit on another letter take no room of their own
  const wide = Array.from(guide.replace(/[\p{M}\s]/gu, '')).length || 1;
  return Math.round(size * (wide <= 1 ? 0.62 : wide === 2 ? 0.42 : wide === 3 ? 0.3 : 0.22));
}

export default function DrawPad({ size, guide, show, answer, ink, onInk, onStrokes, clearKey = 0, locked = false }: {
  size: number;
  /** The letter */
  guide: string;
  /** 'under': faint, to draw over. 'over': on top of the drawing, to compare. 'none': hidden. */
  show: 'under' | 'over' | 'none';
  /** The letter as strokes (on the UNIT square): shown on top in place of the printed letter */
  answer?: number[][];
  /** The colour of the drawing */
  ink?: string;
  /** How much has been drawn so far, in pad widths: 0 when it is empty */
  onInk?: (amount: number) => void;
  /** Every stroke drawn so far, in the pad's own points */
  onStrokes?: (strokes: Point[][]) => void;
  /** Change it to wipe the pad */
  clearKey?: number;
  /** No more drawing */
  locked?: boolean;
}) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [live, setLive] = useState<Point[]>([]);
  const liveRef = useRef<Point[]>([]);
  const lengthRef = useRef(0);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const onInkRef = useRef(onInk);
  onInkRef.current = onInk;
  const onStrokesRef = useRef(onStrokes);
  onStrokesRef.current = onStrokes;
  const allRef = useRef<Point[][]>([]);
  const sizeRef = useRef(size);
  sizeRef.current = size;

  // A new clearKey wipes the pad (done while rendering, so no frame shows the old ink)
  const wiped = useRef(clearKey);
  if (wiped.current !== clearKey) {
    wiped.current = clearKey;
    liveRef.current = [];
    lengthRef.current = 0;
    allRef.current = [];
    if (strokes.length > 0) setStrokes([]);
    if (live.length > 0) setLive([]);
  }

  const responder = useMemo(() => {
    const inside = (v: number) => Math.min(sizeRef.current, Math.max(0, v));
    const at = (e: any): Point => ({ x: inside(e.nativeEvent.locationX), y: inside(e.nativeEvent.locationY) });
    const end = () => {
      const done = liveRef.current;
      liveRef.current = [];
      setLive([]);
      if (done.length === 0) return;
      allRef.current = [...allRef.current, done];
      setStrokes(allRef.current);
      onStrokesRef.current?.(allRef.current);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !lockedRef.current,
      onMoveShouldSetPanResponder: () => !lockedRef.current,
      // A page that scrolls must not take the finger away in the middle of a stroke
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => {
        liveRef.current = [at(e)];
        setLive(liveRef.current);
        lengthRef.current += INK;
        onInkRef.current?.(lengthRef.current / sizeRef.current);
      },
      onPanResponderMove: e => {
        const p = at(e);
        const last = liveRef.current[liveRef.current.length - 1];
        const step = last ? Math.hypot(p.x - last.x, p.y - last.y) : MIN_STEP;
        if (step < MIN_STEP) return;
        liveRef.current = [...liveRef.current, p];
        setLive(liveRef.current);
        lengthRef.current += step;
        onInkRef.current?.(lengthRef.current / sizeRef.current);
      },
      onPanResponderRelease: end,
      onPanResponderTerminate: end,
    });
  }, []);

  const color = ink ?? COLORS.textPrimary;
  const answerLines = useMemo(
    () => (answer ?? []).map(stroke => toPts(stroke).map(p => ({ x: (p.x * size) / UNIT, y: (p.y * size) / UNIT }))),
    [answer, size],
  );
  const letter = show === 'over' && answerLines.length > 0 ? (
    <View style={s.fill} pointerEvents="none" testID="draw-answer">
      {answerLines.map((points, i) => <InkLine key={i} points={points} color={COLORS.accentGreen} width={7} />)}
    </View>
  ) : (
    <View style={s.fill} pointerEvents="none">
      <Text
        style={[
          s.guide,
          { fontSize: guideSize(size, guide), lineHeight: Math.round(guideSize(size, guide) * 1.3) },
          show === 'over' ? s.guideOver : s.guideUnder,
        ]}
        testID="draw-guide"
      >
        {guide}
      </Text>
    </View>
  );

  return (
    <View
      style={[s.pad, { width: size, height: size }]}
      testID="draw-pad"
      {...responder.panHandlers}
    >
      {/* Lines to place the letter by, as in a writing book */}
      <View style={[s.rule, s.ruleAcross]} pointerEvents="none" />
      <View style={[s.rule, s.ruleDown]} pointerEvents="none" />
      {show === 'under' ? letter : null}
      <View style={s.fill} pointerEvents="none">
        {strokes.map((points, i) => <InkLine key={i} points={points} color={color} />)}
        {live.length > 0 ? <InkLine points={live} color={color} /> : null}
      </View>
      {show === 'over' ? letter : null}
    </View>
  );
}

const s = StyleSheet.create({
  pad: {
    alignSelf: 'center', overflow: 'hidden',
    backgroundColor: COLORS.bgSecondary, borderRadius: RADIUS.xl,
    borderWidth: 1.5, borderColor: COLORS.border,
    // The browser must not scroll the page or select text under the finger
    ...({ touchAction: 'none', userSelect: 'none', cursor: 'crosshair' } as object),
  },
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  rule: { position: 'absolute', backgroundColor: COLORS.border, opacity: 0.6 },
  ruleAcross: { left: 14, right: 14, top: '50%', height: 1 },
  ruleDown: { top: 14, bottom: 14, left: '50%', width: 1 },
  guide: { textAlign: 'center', fontWeight: '400' },
  guideUnder: { color: COLORS.textPrimary, opacity: 0.24 },
  guideOver: { color: COLORS.accentGreen, opacity: 0.85 },
});
