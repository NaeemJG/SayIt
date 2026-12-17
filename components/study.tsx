import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, R, T, TAP } from '@/constants/theme';
import { lang } from '@/constants/languages';
import { useApp } from '@/store/useAppStore';
import { checkTyped, pickDistractors, shuffle } from '@/lib/answerCheck';
import { speak } from '@/lib/speech';
import { Button, Card, SpeakButtons } from './ui';
import type { AnswerMode, Grade } from '@/lib/types';

// ───────────────────────── Settings chips ─────────────────────────

/** "Pronunciation on/off": only for languages written in another script. On by default. */
export function RomanToggle() {
  const { targetLang, showRomanization, setShowRomanization } = useApp();
  if (!lang(targetLang).romanize) return null;
  return (
    <Pressable onPress={() => setShowRomanization(!showRomanization)} style={[s.chip, showRomanization && s.chipOn]}
      accessibilityRole="switch" accessibilityState={{ checked: showRomanization }} accessibilityLabel="Show pronunciation">
      <Ionicons name="text" size={16} color={showRomanization ? C.accent : C.text} />
      <Text style={[s.chipText, showRomanization && { color: C.accent }]}>
        Pronunciation {showRomanization ? 'on' : 'off'}
      </Text>
    </Pressable>
  );
}

/** "English → Spanish ⇄": which way you practise. Shared with Translate's swap button. */
export function DirectionChip() {
  const { nativeLang, targetLang, fromLang, setFromLang } = useApp();
  const from = fromLang === targetLang ? targetLang : nativeLang;
  const to = from === nativeLang ? targetLang : nativeLang;
  return (
    <Pressable onPress={() => { Haptics.selectionAsync().catch(() => {}); setFromLang(to); }} style={s.chip}
      accessibilityLabel={`Practising ${lang(from).name} to ${lang(to).name}. Tap to swap`}>
      <Text style={s.chipText}>{lang(from).flag} {lang(from).name}</Text>
      <Ionicons name="arrow-forward" size={14} color={C.text} />
      <Text style={s.chipText}>{lang(to).flag} {lang(to).name}</Text>
      <Ionicons name="swap-horizontal" size={18} color={C.accent} />
    </Pressable>
  );
}

const MODES: { mode: AnswerMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { mode: 'mixed', label: 'Mixed', icon: 'shuffle' },
  { mode: 'choose', label: 'Choose', icon: 'list' },
  { mode: 'type', label: 'Type', icon: 'create-outline' },
  { mode: 'say', label: 'Say', icon: 'mic-outline' },
];

/** How you answer: Mixed (choose new pieces, type the rest), Choose, Type, or Say it out loud. */
export function ModePicker() {
  const { answerMode, setAnswerMode } = useApp();
  return (
    <View style={s.seg} accessibilityRole="radiogroup">
      {MODES.map(m => {
        const on = m.mode === answerMode;
        return (
          <Pressable key={m.mode} onPress={() => setAnswerMode(m.mode)} style={[s.segBtn, on && s.segOn]}
            accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={`Answer by ${m.label}`}>
            <Ionicons name={m.icon} size={18} color={on ? C.accent : C.text} />
            <Text style={[s.segText, on && { color: C.accent }]}>{m.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** All study settings in one block, for the start of a lesson or practice. */
export function StudySettings() {
  return (
    <View style={{ gap: 10 }}>
      <Text style={T.label}>PRACTISE</Text>
      <View style={s.row}><DirectionChip /><RomanToggle /></View>
      <Text style={[T.label, { marginTop: 4 }]}>ANSWER BY</Text>
      <ModePicker />
    </View>
  );
}

// ───────────────────────── Answer pad ─────────────────────────

const GRADE_TEXT: Record<Grade, { t: string; c: string; icon: keyof typeof Ionicons.glyphMap }> = {
  got: { t: 'Got it!', c: C.known, icon: 'checkmark-circle' },
  almost: { t: 'Almost', c: C.accent, icon: 'ellipse-outline' },
  missed: { t: 'Not quite', c: C.fresh, icon: 'close-circle' },
};

/**
 * Ask for one answer and show how it went. Modes:
 *   choose: tap the right one of up to four;  type: write it (forgiving);  say: say it, check, grade yourself.
 * After answering it shows the answer (with sound and pronunciation), then `extra` (why / memory hook).
 * Give it a `key` per question so it starts fresh.
 */
export function AnswerPad({
  mode, answer, answerLang, romanization, isMeaning, pool, extra, onDone, gradeHint,
}: {
  mode: Exclude<AnswerMode, 'mixed'>;
  answer: string;
  answerLang: string;
  romanization?: string; // pronunciation of the answer (non-Latin scripts)
  isMeaning: boolean; // the answer is in your own language (practising understanding)
  pool: string[]; // other answers of the same kind, for wrong options
  extra?: React.ReactNode;
  onDone: (g: Grade) => void;
  gradeHint?: (g: Grade) => string; // e.g. "see again tomorrow"
}) {
  const { showRomanization } = useApp();
  const [shown, setShown] = useState(false);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [tip, setTip] = useState<string | undefined>();
  const [typed, setTyped] = useState('');
  const [picked, setPicked] = useState<string | null>(null);

  const options = useMemo(() => shuffle([answer, ...pickDistractors(answer, pool, 3)]), [answer, pool]);
  const name = lang(answerLang).name;
  const roman = showRomanization ? romanization : undefined;

  function finish(g: Grade | null, t?: string) {
    setGrade(g);
    setTip(t);
    setShown(true);
    if (!isMeaning) speak(answer, answerLang);
    if (g === 'got') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else if (g) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  }

  // ── Asking ──
  if (!shown) {
    if (mode === 'choose') {
      return (
        <View style={{ gap: 10, marginTop: 12 }}>
          {options.map(o => (
            <Pressable key={o} onPress={() => { setPicked(o); finish(o === answer ? 'got' : 'missed'); }}
              style={({ pressed }) => [s.option, pressed && { borderColor: C.accent }]} accessibilityRole="button">
              <Text style={s.optionText}>{o}</Text>
            </Pressable>
          ))}
        </View>
      );
    }
    if (mode === 'type') {
      const check = () => {
        const r = checkTyped(typed, answer, { romanization, meaning: isMeaning });
        finish(r.grade, r.tip);
      };
      return (
        <View style={{ gap: 12, marginTop: 12 }}>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={romanization ? `Type it in ${name}, or how it sounds` : `Type it in ${name}`}
            placeholderTextColor={C.faint}
            style={s.input}
            submitBehavior="blurAndSubmit"
            returnKeyType="done"
            onSubmitEditing={() => typed.trim() && check()}
            accessibilityLabel={`Your answer in ${name}`}
          />
          <Button label="Check" icon="checkmark" onPress={check} disabled={!typed.trim()} />
          <Pressable onPress={() => finish('missed')} style={s.link}>
            <Text style={s.linkText}>I don't know, show me</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={{ gap: 12, marginTop: 24 }}>
        <Text style={[T.body, { textAlign: 'center', color: C.text }]}>🗣️  Say it out loud first</Text>
        <Button label="Check" icon="eye" onPress={() => finish(null)} />
      </View>
    );
  }

  // ── Answered ──
  const g = grade ? GRADE_TEXT[grade] : null;
  return (
    <View style={{ gap: 14, marginTop: 12 }}>
      {mode === 'choose' && (
        <View style={{ gap: 8 }}>
          {options.map(o => {
            const right = o === answer;
            const wrongPick = o === picked && !right;
            if (!right && !wrongPick) return null;
            return (
              <View key={o} style={[s.option, { borderColor: right ? C.known : C.fresh }]}>
                <Ionicons name={right ? 'checkmark-circle' : 'close-circle'} size={22} color={right ? C.known : C.fresh} />
                <Text style={[s.optionText, { flex: 1 }]}>{o}</Text>
              </View>
            );
          })}
        </View>
      )}
      {mode === 'type' && typed.trim() !== '' && (
        <Text style={[s.typed, { color: g?.c ?? C.text }]}>You wrote: {typed.trim()}</Text>
      )}

      {g && (
        <View style={s.verdict}>
          <Ionicons name={g.icon} size={26} color={g.c} />
          <Text style={[T.title, { color: g.c }]}>{g.t}</Text>
          {tip ? <Text style={[T.body, { color: C.text, flex: 1 }]}>{tip}</Text> : null}
        </View>
      )}

      <Card style={{ gap: 6, borderColor: C.accent }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[T.big, { flex: 1, fontSize: 28 }]} selectable>{answer}</Text>
          {!isMeaning && <SpeakButtons text={answer} lang={answerLang} />}
        </View>
        {roman ? <Text style={[T.sub, { color: C.textSoft }]}>{roman}</Text> : null}
      </Card>

      {extra}

      {grade === null ? (
        <>
          <Text style={[T.label, { textAlign: 'center', marginTop: 6 }]}>HOW DID YOU DO?</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['missed', 'almost', 'got'] as Grade[]).map(x => (
              <View key={x} style={{ flex: 1, gap: 4 }}>
                <Button label={x === 'got' ? 'Got it' : x === 'almost' ? 'Almost' : 'Missed'}
                  kind={x === 'got' ? 'primary' : 'secondary'} style={{ paddingHorizontal: 8 }} onPress={() => onDone(x)} />
                {gradeHint ? <Text style={[T.small, { textAlign: 'center' }]}>{gradeHint(x)}</Text> : null}
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <Button label="Continue" icon="arrow-forward" onPress={() => onDone(grade)} />
          {mode === 'type' && grade !== 'got' && typed.trim() !== '' && (
            <Pressable onPress={() => onDone('got')} style={s.link}>
              <Text style={s.linkText}>I was right, count it</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14,
    borderRadius: R.full, backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
  },
  chipOn: { backgroundColor: C.accentSoft, borderColor: C.accent },
  chipText: { fontSize: 15, fontWeight: '700', color: C.text },
  seg: { flexDirection: 'row', backgroundColor: C.card, borderRadius: R.md, borderWidth: 1, borderColor: C.border, padding: 4, gap: 4 },
  segBtn: { flex: 1, minHeight: TAP, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center', gap: 2 },
  segOn: { backgroundColor: C.accentSoft, borderWidth: 1, borderColor: C.accent },
  segText: { fontSize: 13, fontWeight: '700', color: C.text },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 16, paddingVertical: 12,
    borderRadius: R.md, backgroundColor: C.card, borderWidth: 2, borderColor: C.border,
  },
  optionText: { fontSize: 19, fontWeight: '600', color: C.text },
  input: {
    minHeight: 60, backgroundColor: C.card, borderRadius: R.md, borderWidth: 2, borderColor: C.border,
    paddingHorizontal: 16, fontSize: 22, color: C.text,
  },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  linkText: { color: C.accent, fontSize: 16, fontWeight: '700' },
  typed: { fontSize: 18, fontWeight: '600' },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
});
