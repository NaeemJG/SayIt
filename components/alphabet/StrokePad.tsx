/**
 * Learning to write a letter, one stroke at a time (asked for on 2026-12-22:
 * "give more assistance and guidance to help the user actually learn how to
 * draw the character").
 *
 * The letter is first written out by itself. Then the learner writes it:
 * each stroke has a numbered dot where it starts, and a small dot that runs
 * along it to show the way. A stroke that is right snaps into a clean green
 * line; one that is not is wiped, with a word on what went wrong. Nobody gets
 * stuck: after two misses the stroke is shown, after four it is written for
 * them.
 *
 * With `outline` off the faint letter is gone and only the starting dots are
 * left: the step between drawing over a letter and writing it from memory.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS } from './polyokeTheme';
import { StrokeVerdict, UNIT, along, judgeStroke, lengthOf, toPts } from '@/lib/strokes';
import { DottedLine, INK, InkLine, Point } from './Ink';

/** Points closer than this to the last one are passed over: fewer views, same line */
const MIN_STEP = 3;
const START = 26;
/** The letter to draw over, and the stroke that is next */
const FAINT = '#2B323B';
const NEXT = '#4B5562';

/** What happened to the last stroke: null when it was right */
export type StrokeHint = Exclude<StrokeVerdict, 'ok'> | 'given' | null;

/** The dot that runs along the stroke to write, again and again */
function Runner({ points, units }: { points: Point[]; units: number }) {
  const at = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    at.setValue(0);
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(250),
      Animated.timing(at, {
        toValue: 1, duration: Math.max(650, units * 7), easing: Easing.inOut(Easing.quad),
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.delay(450),
    ]));
    loop.start();
    return () => loop.stop();
  }, [at, units]);
  if (points.length < 2) return null;
  const inputRange = points.map((_, i) => i / (points.length - 1));
  return (
    <Animated.View
      pointerEvents="none"
      style={[s.runner, {
        opacity: at.interpolate({ inputRange: [0, 0.06, 0.94, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateX: at.interpolate({ inputRange, outputRange: points.map(p => p.x - 7) }) },
          { translateY: at.interpolate({ inputRange, outputRange: points.map(p => p.y - 7) }) },
        ],
      }]}
    />
  );
}

export default function StrokePad({ size, strokes, rest, outline, playKey = 0, demoFirst = false, onStep, onDone }: {
  size: number;
  /** The strokes of the letter in order, each [x, y, x, y, ...] on the UNIT square */
  strokes: number[][];
  /** What a mark sits on: shown, never drawn */
  rest?: number[][];
  /** The faint letter to draw over */
  outline: boolean;
  /** Change it to have the letter written out again */
  playKey?: number;
  /** The letter is written out once before the learner starts */
  demoFirst?: boolean;
  onStep?: (done: number, hint: StrokeHint) => void;
  onDone?: () => void;
}) {
  const k = size / UNIT;
  const shapes = useMemo(() => strokes.map(stroke => {
    const unit = toPts(stroke);
    const px = (p: Point) => ({ x: p.x * k, y: p.y * k });
    return {
      unit,
      units: lengthOf(unit),
      /** As kept: few points, for a line that stands still */
      line: unit.map(px),
      /** Evenly spread: for a line that grows and a dot that runs along it */
      even: unit.length < 2 ? unit.map(px) : along(unit, 5).map(px),
    };
  }), [strokes, k]);
  const restDots = useMemo(
    () => (rest ?? []).map(line => along(toPts(line), 9).map(p => ({ x: p.x * k, y: p.y * k }))),
    [rest, k],
  );

  const [done, setDone] = useState(0);
  const [misses, setMisses] = useState(0);
  const [live, setLive] = useState<Point[]>([]);
  const [bad, setBad] = useState<Point[] | null>(null);
  /** The letter writing itself: stroke `i`, up to its point `n` */
  const [demo, setDemo] = useState<{ i: number; n: number } | null>(demoFirst ? { i: 0, n: 1 } : null);

  const liveRef = useRef<Point[]>([]);
  const now = useRef({ done, misses, demo: !!demo, shapes, k, size, onStep, onDone });
  now.current = { done, misses, demo: !!demo, shapes, k, size, onStep, onDone };
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (run: () => void, after: number) => { timers.current.push(setTimeout(run, after)); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  // The letter writes itself: at the start, and whenever it is asked for again
  const demoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (playKey === 0 && !demoFirst) return;
    if (demoTimer.current) clearTimeout(demoTimer.current);
    let i = 0;
    let n = 1;
    setDemo({ i, n });
    const tick = () => {
      const points = now.current.shapes[i]?.even ?? [];
      if (n < points.length) {
        n += 1;
        setDemo({ i, n });
        demoTimer.current = setTimeout(tick, 20);
      } else if (i + 1 < now.current.shapes.length) {
        i += 1;
        n = 1;
        demoTimer.current = setTimeout(() => { setDemo({ i, n }); tick(); }, 280);
      } else {
        demoTimer.current = setTimeout(() => setDemo(null), 650);
      }
    };
    demoTimer.current = setTimeout(tick, 400);
    return () => { if (demoTimer.current) clearTimeout(demoTimer.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playKey]);

  const responder = useMemo(() => {
    const inside = (v: number) => Math.min(now.current.size, Math.max(0, v));
    const at = (e: any): Point => ({ x: inside(e.nativeEvent.locationX), y: inside(e.nativeEvent.locationY) });
    const open = () => !now.current.demo && now.current.done < now.current.shapes.length;

    const pass = (hint: StrokeHint) => {
      const next = now.current.done + 1;
      setDone(next);
      setMisses(0);
      now.current.onStep?.(next, hint);
      if (next >= now.current.shapes.length) now.current.onDone?.();
    };
    const end = () => {
      const ink = liveRef.current;
      liveRef.current = [];
      setLive([]);
      const state = now.current;
      const shape = state.shapes[state.done];
      if (ink.length === 0 || !shape) return;
      const drawn = ink.map(p => ({ x: p.x / state.k, y: p.y / state.k }));
      const verdict = judgeStroke(drawn, shape.unit, 1 + 0.25 * Math.min(4, state.misses));
      if (verdict === 'ok') {
        Haptics.selectionAsync().catch(() => {});
        pass(null);
        return;
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setBad(ink);
      later(() => setBad(null), 450);
      if (state.misses + 1 >= 4) {
        // Four tries: it is written for them, and the lesson goes on
        later(() => pass('given'), 450);
        return;
      }
      setMisses(state.misses + 1);
      state.onStep?.(state.done, verdict);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: open,
      onMoveShouldSetPanResponder: open,
      // A page that scrolls must not take the finger away in the middle of a stroke
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => {
        liveRef.current = [at(e)];
        setLive(liveRef.current);
      },
      onPanResponderMove: e => {
        const p = at(e);
        const last = liveRef.current[liveRef.current.length - 1];
        if (last && Math.hypot(p.x - last.x, p.y - last.y) < MIN_STEP) return;
        liveRef.current = [...liveRef.current, p];
        setLive(liveRef.current);
      },
      onPanResponderRelease: end,
      onPanResponderTerminate: end,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = shapes.length;
  const current = !demo && done < total ? shapes[done] : null;
  /** Without the outline, the stroke is still shown after two misses */
  const showNext = outline || misses >= 2;
  const numbered = demo ? shapes[demo.i] : current;
  const number = demo ? demo.i + 1 : done + 1;
  const start = numbered?.line[0];

  return (
    <View
      style={[s.pad, { width: size, height: size }]}
      testID="stroke-pad"
      {...responder.panHandlers}
    >
      {/* Lines to place the letter by, as in a writing book */}
      <View style={[s.rule, s.ruleAcross]} pointerEvents="none" />
      <View style={[s.rule, s.ruleDown]} pointerEvents="none" />
      <View style={s.fill} pointerEvents="none">
        {restDots.map((points, i) => <DottedLine key={`r${i}`} points={points} color={NEXT} />)}
        {outline || demo
          ? shapes.map((shape, i) => <InkLine key={`o${i}`} points={shape.line} color={FAINT} width={INK + 5} />)
          : null}
        {current && showNext ? <InkLine points={current.line} color={NEXT} width={INK + 5} /> : null}

        {demo ? (
          <>
            {shapes.slice(0, demo.i).map((shape, i) => <InkLine key={`d${i}`} points={shape.line} color={COLORS.textPrimary} />)}
            <InkLine points={shapes[demo.i].even.slice(0, Math.max(1, demo.n))} color={COLORS.textPrimary} />
          </>
        ) : (
          <>
            {shapes.slice(0, done).map((shape, i) => <InkLine key={`g${i}`} points={shape.line} color={COLORS.accentGreen} />)}
            {bad ? <InkLine points={bad} color={COLORS.accentCoral} /> : null}
            {live.length > 0 ? <InkLine points={live} color={COLORS.textPrimary} /> : null}
          </>
        )}

        {start ? (
          <View
            style={[s.start, { left: start.x - START / 2, top: start.y - START / 2 }, demo && s.startDemo]}
            testID="stroke-start"
          >
            <Text style={s.startText}>{number}</Text>
          </View>
        ) : null}
        {current && showNext && live.length === 0 ? (
          <Runner key={`${done}-${misses}`} points={current.even} units={current.units} />
        ) : null}
      </View>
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
  fill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  rule: { position: 'absolute', backgroundColor: COLORS.border, opacity: 0.6 },
  ruleAcross: { left: 14, right: 14, top: '50%', height: 1 },
  ruleDown: { top: 14, bottom: 14, left: '50%', width: 1 },
  start: {
    position: 'absolute', width: START, height: START, borderRadius: START / 2,
    alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.accent,
  },
  startDemo: { backgroundColor: COLORS.textSecondary },
  startText: { fontSize: 14, fontWeight: '800', color: COLORS.onAccent },
  runner: {
    position: 'absolute', left: 0, top: 0, width: 14, height: 14, borderRadius: 7,
    backgroundColor: COLORS.accent,
  },
});
