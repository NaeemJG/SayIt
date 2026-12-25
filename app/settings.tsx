import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, R, T } from '@/constants/theme';
import { LANGUAGES, lang } from '@/constants/languages';
import { useApp } from '@/store/useAppStore';
import { Button } from '@/components/ui';

type Side = 'native' | 'target';

export default function Settings() {
  const store = useApp();
  const [native, setNative] = useState(store.nativeLang);
  const [target, setTarget] = useState(store.targetLang);
  // Which of the two is being chosen: the one that was tapped to get here, else "I speak" the first time in.
  const asked = useLocalSearchParams<{ side?: Side }>().side;
  const [side, setSide] = useState<Side>(asked === 'native' || asked === 'target' ? asked : store.onboarded ? 'target' : 'native');

  const current = side === 'native' ? native : target;

  const pick = (code: string) => {
    if (side === 'target') {
      // The language you speak can't also be the one you learn: that row is switched off.
      if (code !== native) setTarget(code);
      return;
    }
    if (code === native) return;
    // Your own language is what every tip and meaning is written in, so swapping the two is asked about first.
    if (code === target) {
      const was = native;
      const swapThem = () => { setNative(code); setTarget(was); };
      const title = `Do you speak ${lang(code).name}?`;
      const body = `Tips and meanings will be written in ${lang(code).name}, and you'll be learning ${lang(was).name}.`;
      if (Platform.OS === 'web') { if (window.confirm(`${title}\n\n${body}`)) swapThem(); }
      else Alert.alert(title, body, [{ text: 'Cancel', style: 'cancel' }, { text: `Yes, I speak ${lang(code).name}`, onPress: swapThem }]);
      return;
    }
    setNative(code);
    if (!store.onboarded) setSide('target'); // next: what are you learning?
  };

  const SideRow = ({ which, title, code }: { which: Side; title: string; code: string }) => {
    const on = side === which;
    const l = lang(code);
    return (
      <Pressable onPress={() => setSide(which)} style={[s.side, on && s.sideOn]}
        accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`${title}: ${l.name}`}>
        <Text style={s.sideTitle}>{title}</Text>
        <View style={s.sideValue}>
          <Text style={s.flag}>{l.flag}</Text>
          <Text style={s.sideName}>{l.name}</Text>
          <Ionicons name={on ? 'chevron-down' : 'chevron-forward'} size={20} color={on ? C.accent : C.faint} />
        </View>
      </Pressable>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={s.top}>
        <SideRow which="native" title="I speak (tips are written in this)" code={native} />
        <SideRow which="target" title="I'm learning" code={target} />
      </View>

      <Text style={s.listLabel}>{side === 'native' ? 'CHOOSE THE LANGUAGE YOU SPEAK' : 'CHOOSE THE LANGUAGE TO LEARN'}</Text>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}>
        <View style={s.list}>
          {LANGUAGES.map((l, i) => {
            const on = l.code === current;
            const other = l.code === (side === 'native' ? target : native);
            return (
              <Pressable key={l.code} onPress={() => pick(l.code)} disabled={side === 'target' && other}
                style={({ pressed }) => [s.row, i > 0 && s.rowLine, on && s.rowOn, pressed && !on && s.rowPressed, side === 'target' && other && { opacity: 0.5 }]}
                accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={l.name}>
                <Text style={s.flag}>{l.flag}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, on && { color: C.accent }]}>{l.name}</Text>
                  {l.native && l.native !== l.name ? <Text style={s.native}>{l.native}</Text> : null}
                </View>
                {other ? <Text style={s.tag}>{side === 'native' ? 'Learning' : 'You speak'}</Text> : null}
                {on ? <Ionicons name="checkmark-circle" size={26} color={C.accent} /> : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={s.footer}>
        <Button label="Save" icon="checkmark"
          onPress={() => { store.setLanguages(native, target); router.back(); }} />
        <Text style={[T.small, { textAlign: 'center' }]}>
          Your words, phrases and reviews are kept for the language you are learning.
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  top: { padding: 18, paddingBottom: 8, gap: 10 },
  side: {
    borderRadius: R.md, backgroundColor: C.card, borderWidth: 2, borderColor: C.border,
    paddingHorizontal: 16, paddingVertical: 10, gap: 2,
  },
  sideOn: { borderColor: C.accent },
  sideTitle: { fontSize: 14, fontWeight: '700', color: C.textSoft },
  sideValue: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
  sideName: { flex: 1, fontSize: 20, fontWeight: '700', color: C.text },
  listLabel: { ...T.label, paddingHorizontal: 22, paddingTop: 8, paddingBottom: 8 },
  list: { backgroundColor: C.card, borderRadius: R.lg, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingHorizontal: 16, paddingVertical: 10 },
  rowLine: { borderTopWidth: 1, borderTopColor: C.border },
  rowOn: { backgroundColor: C.cardRaised },
  rowPressed: { backgroundColor: C.cardRaised },
  flag: { fontSize: 26, width: 36, textAlign: 'center' },
  name: { fontSize: 18, fontWeight: '600', color: C.text },
  native: { fontSize: 15, color: C.textSoft, marginTop: 1 },
  tag: {
    fontSize: 13, fontWeight: '700', color: C.learning, borderWidth: 1, borderColor: C.learning,
    borderRadius: R.full, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden',
  },
  footer: { padding: 18, paddingTop: 10, gap: 10, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bg },
});
