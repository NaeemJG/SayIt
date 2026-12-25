/**
 * A line drawn on a pad, made of plain views: one short rounded bar between
 * each two points (so nothing has to be added to the app to draw).
 */
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

export type Point = { x: number; y: number };

/** The width of the pen */
export const INK = 9;

export const InkLine = memo(function InkLine({ points, color, width = INK }: {
  points: Point[]; color: string; width?: number;
}) {
  if (points.length === 0) return null;
  const round = { height: width, borderRadius: width / 2, backgroundColor: color };
  if (points.length === 1) {
    const p = points[0];
    return <View style={[s.bit, round, { width, left: p.x - width / 2, top: p.y - width / 2 }]} />;
  }
  return (
    <>
      {points.slice(1).map((q, i) => {
        const p = points[i];
        const length = Math.hypot(q.x - p.x, q.y - p.y);
        const angle = Math.atan2(q.y - p.y, q.x - p.x);
        return (
          <View
            key={i}
            style={[s.bit, round, {
              // Longer than the gap by the pen's width, so the round ends overlap into one line
              width: length + width,
              left: (p.x + q.x) / 2 - (length + width) / 2,
              top: (p.y + q.y) / 2 - width / 2,
              transform: [{ rotate: `${angle}rad` }],
            }]}
          />
        );
      })}
    </>
  );
});

/** A row of small dots: the stand-in a mark is written on */
export const DottedLine = memo(function DottedLine({ points, color, width = 4 }: {
  points: Point[]; color: string; width?: number;
}) {
  return (
    <>
      {points.map((p, i) => (
        <View
          key={i}
          style={[s.bit, {
            width, height: width, borderRadius: width / 2, backgroundColor: color,
            left: p.x - width / 2, top: p.y - width / 2,
          }]}
        />
      ))}
    </>
  );
});

const s = StyleSheet.create({
  bit: { position: 'absolute' },
});
