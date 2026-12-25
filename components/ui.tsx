import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, R, S, T, TAP, glow } from '@/constants/theme';
import { speak } from '@/lib/speech';
import type { WordStatus } from '@/lib/types';

type IconName = keyof typeof Ionicons.glyphMap;

export function Button({
  label, onPress, icon, kind = 'primary', size = 'md', loading, disabled, style,
}: {
  label: string; onPress: () => void; icon?: IconName; kind?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm'; loading?: boolean; disabled?: boolean; style?: ViewStyle;
}) {
  const primary = kind === 'primary';
  const fg = primary ? C.accentInk : kind === 'ghost' ? C.accent : C.text;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        size === 'sm' && s.btnSm,
        primary && { backgroundColor: C.accent },
        kind === 'secondary' && { backgroundColor: C.cardRaised, borderWidth: 1, borderColor: C.border },
        // Still plainly a button: a blue outline on a soft blue tint
        kind === 'ghost' && { backgroundColor: C.accentSoft, borderWidth: 1, borderColor: C.accent + '66' },
        primary && !disabled && glow(C.accent),
        disabled && { opacity: 0.45 },
        pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={size === 'sm' ? 18 : 22} color={fg} /> : null}
      <Text style={[s.btnText, size === 'sm' && { fontSize: 15 }, { color: fg }]} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

/**
 * A button that is only an icon. `round`: on a soft tinted circle with a ring, in blue
 * (or coral with `danger`, for deleting): the look of every header button.
 */
export function IconButton({ icon, onPress, label, color, size = 24, round, danger }: {
  icon: IconName; onPress: () => void; label: string; color?: string; size?: number; round?: boolean; danger?: boolean;
}) {
  const tone = danger ? C.fresh : C.accent;
  const ink = color ?? (round ? tone : C.text);
  return (
    <Pressable accessibilityLabel={label} onPress={onPress} hitSlop={8}
      accessibilityRole="button"
      style={({ pressed }) => [s.iconBtn, round && { borderRadius: TAP / 2, backgroundColor: tone + '24', borderWidth: 1, borderColor: tone + '66' },
        pressed && { opacity: 0.6, transform: [{ scale: 0.92 }] }]}>
      <Ionicons name={icon} size={size} color={ink} />
    </Pressable>
  );
}

/** 🔊 normal and 🐢 slow. */
export function SpeakButtons({ text, lang }: { text: string; lang: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      <IconButton icon="volume-high" label="Listen" color={C.accent} onPress={() => speak(text, lang)} />
      <IconButton icon="hourglass-outline" label="Listen slowly" color={C.accent} onPress={() => speak(text, lang, true)} />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export const STATUS_COLOR: Record<WordStatus, string> = {
  new: C.fresh, seen: C.textSoft, learning: C.learning, known: C.known,
};
const STATUS_LABEL: Record<WordStatus, string> = { new: 'NEW', seen: 'seen', learning: 'learning', known: 'known' };

export function WordChip({ surface, meaning, status, seen, onPress }: {
  surface: string; meaning: string; status: WordStatus; seen?: number; onPress?: () => void;
}) {
  const color = STATUS_COLOR[status];
  return (
    <Pressable onPress={onPress} style={[s.chip, { borderColor: color }]} hitSlop={4}>
      <Text style={[s.chipWord, { color: C.text }]}>{surface}</Text>
      <Text style={s.chipMeaning}>{meaning}</Text>
      <Text style={[s.chipStatus, { color }]}>
        {STATUS_LABEL[status]}{status === 'seen' && seen ? ` ${seen}×` : ''}
      </Text>
    </Pressable>
  );
}

/** Other common ways to say the same thing: each can be heard, and saved when `onSave` is given. */
export function OtherWays({ items, lang, showRoman, onSave }: {
  items?: { text: string; romanization?: string; when?: string }[]; lang: string; showRoman?: boolean;
  onSave?: (text: string) => void;
}) {
  if (!items?.length) return null;
  return (
    <View style={{ gap: S.sm }}>
      <Text style={T.label}>OTHER WAYS PEOPLE SAY IT</Text>
      {items.map(a => (
        <View key={a.text} style={s.way}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text style={[T.sub, { color: C.text }]} selectable>{a.text}</Text>
            {showRoman && a.romanization ? <Text style={T.small}>{a.romanization}</Text> : null}
            {a.when ? <Text style={T.small}>{a.when}</Text> : null}
          </View>
          <IconButton icon="volume-high" label={`Listen to ${a.text}`} color={C.accent} onPress={() => speak(a.text, lang)} />
          {onSave ? <IconButton icon="star-outline" label={`Save ${a.text}`} color={C.accent} onPress={() => onSave(a.text)} /> : null}
        </View>
      ))}
    </View>
  );
}

export function Why({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <View style={s.why}>
      <Ionicons name="bulb-outline" size={20} color={C.accent} style={{ marginTop: 2 }} />
      <Text style={[T.body, { flex: 1, color: C.text }]}>{text}</Text>
    </View>
  );
}

/** A heading above a group, with Polyoke's little coloured bar. */
export function SectionLabel({ children, style, color = C.known }: { children: string; style?: ViewStyle; color?: string }) {
  return (
    <View style={[s.section, style]}>
      <View style={[s.sectionBar, { backgroundColor: color }]} />
      <Text style={s.sectionText} accessibilityRole="header">{children}</Text>
    </View>
  );
}

/** A card holding rows separated by thin lines: cleaner than a stack of separate boxes. */
export function Group({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={[s.group, style]}>
      {items.map((child, i) => (
        <View key={i}>
          {i > 0 && <View style={s.groupLine} />}
          {child}
        </View>
      ))}
    </View>
  );
}

/** One row in a Group: something on the left, a title and subtitle, and something on the right. */
export function Row({ left, title, subtitle, right, onPress, chevron = !!onPress, accessibilityLabel }: {
  left?: React.ReactNode; title: string; subtitle?: React.ReactNode; right?: React.ReactNode;
  onPress?: () => void; chevron?: boolean; accessibilityLabel?: string;
}) {
  const body = (
    <>
      {left}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={T.sub}>{title}</Text>
        {typeof subtitle === 'string' ? <Text style={T.small}>{subtitle}</Text> : subtitle}
      </View>
      {right}
      {chevron && <Ionicons name="chevron-forward" size={20} color={C.faint} />}
    </>
  );
  if (!onPress) return <View style={s.row}>{body}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [s.row, pressed && { backgroundColor: C.cardRaised }]}>
      {body}
    </Pressable>
  );
}

export function Empty({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={{ alignItems: 'center', padding: 32, gap: 10 }}>
      <Ionicons name={icon} size={44} color={C.faint} />
      <Text style={[T.sub, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[T.body, { textAlign: 'center' }]}>{body}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  btn: {
    minHeight: 54, borderRadius: R.md, paddingHorizontal: 22, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  btnSm: { minHeight: 42, paddingHorizontal: 14, gap: 6, borderRadius: R.sm },
  btnText: { fontSize: 18, fontWeight: '700', flexShrink: 1 },
  iconBtn: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: S.lg + 2, borderWidth: 1, borderColor: C.border },
  group: { backgroundColor: C.card, borderRadius: R.lg, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  section: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: S.md, marginBottom: 2 },
  sectionBar: { width: 4, height: 18, borderRadius: 2 },
  sectionText: { flex: 1, fontSize: 18, lineHeight: 24, fontWeight: '800', letterSpacing: -0.2, color: C.text },
  groupLine: { position: 'absolute', top: 0, left: S.lg, right: 0, height: 1, backgroundColor: C.line, zIndex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 60, paddingVertical: S.md, paddingHorizontal: S.lg },
  chip: {
    borderWidth: 1.5, borderRadius: R.md, paddingVertical: 6, paddingHorizontal: 10,
    minHeight: 44, backgroundColor: C.cardRaised, maxWidth: '100%',
  },
  chipWord: { fontSize: 17, lineHeight: 22, fontWeight: '700' },
  chipMeaning: { fontSize: 14, lineHeight: 18, color: C.textSoft },
  chipStatus: { fontSize: 11, fontWeight: '800', marginTop: 2, letterSpacing: 0.5 },
  way: {
    flexDirection: 'row', alignItems: 'center', gap: S.xs, minHeight: 56, paddingVertical: S.sm, paddingLeft: S.md, paddingRight: S.xs,
    backgroundColor: C.cardRaised, borderRadius: R.md, borderWidth: 1, borderColor: C.border,
  },
  why: {
    flexDirection: 'row', gap: S.sm, backgroundColor: C.accentSoft, borderRadius: R.md, padding: S.md,
    borderWidth: 1, borderColor: C.accent + '40',
  },
});
