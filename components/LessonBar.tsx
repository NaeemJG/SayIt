import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, PAD, S, TAP } from '@/constants/theme';

/**
 * The top of a lesson or practice, drawn by the app instead of the system header
 * (which puts its own grey capsule behind the buttons): a round blue close button,
 * a thick progress bar that fills blue to green, and how far along you are.
 */
export function LessonBar({ onClose, closeLabel, back, progress, count, title }: {
  onClose: () => void;
  closeLabel: string;
  back?: boolean; // an arrow instead of a cross: this goes back, nothing is lost
  progress?: number; // 0 to 1; leave out when there is nothing to count
  count?: string; // e.g. "3 / 14"
  title?: string; // shown when there is no progress bar
}) {
  const top = useSafeAreaInsets().top;
  const pct = Math.max(0, Math.min(1, progress ?? 0));
  return (
    <View style={[s.bar, { paddingTop: top + S.sm }]}>
      <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button" accessibilityLabel={closeLabel}
        style={({ pressed }) => [s.close, pressed && { opacity: 0.7, transform: [{ scale: 0.94 }] }]}>
        <Ionicons name={back ? 'chevron-back' : 'close'} size={24} color={C.accent} />
      </Pressable>
      {progress === undefined ? (
        <Text style={s.title} numberOfLines={1}>{title ?? ''}</Text>
      ) : (
        <View style={s.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}>
          {/* Always a little filled, so the bar reads as a bar from the first step */}
          <LinearGradient colors={[C.accent, C.known]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[s.fill, { width: `${Math.max(6, pct * 100)}%` }]} />
        </View>
      )}
      {count ? <View style={s.count}><Text style={s.countText}>{count}</Text></View> : null}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingHorizontal: PAD, paddingBottom: S.sm, backgroundColor: C.bg },
  close: {
    width: TAP, height: TAP, borderRadius: TAP / 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.accentSoft, borderWidth: 1, borderColor: C.accent + '66',
  },
  title: { flex: 1, fontSize: 19, fontWeight: '800', color: C.text },
  track: { flex: 1, height: 12, borderRadius: 6, backgroundColor: C.accentSoft, borderWidth: 1, borderColor: C.accent + '40', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 6 },
  count: {
    minWidth: 58, height: 32, paddingHorizontal: S.sm, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.accentSoft, borderWidth: 1, borderColor: C.accent + '66',
  },
  countText: { color: C.accent, fontSize: 14, fontWeight: '800' },
});
