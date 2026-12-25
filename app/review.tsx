import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, PAD, S, T } from '@/constants/theme';
import { lang } from '@/constants/languages';
import { useApp } from '@/store/useAppStore';
import { describeNext, isDue } from '@/lib/srs';
import { speak } from '@/lib/speech';
import { Button, Card, SpeakButtons } from '@/components/ui';
import { LessonBar } from '@/components/LessonBar';
import { AnswerPad, DirectionChip, RomanToggle, StudySettings } from '@/components/study';
import type { Grade } from '@/lib/types';

const SESSION_MAX = 20;
const KIND_TEXT = { phrase: 'PHRASE', chunk: 'PIECE', word: 'WORD' } as const;

export default function ReviewScreen() {
  const { cards, gradeCard, nativeLang, targetLang, fromLang, answerMode, showRomanization } = useApp();
  const sayIt = fromLang !== targetLang;
  // Freeze the session at the start: only the language you're learning now, most overdue first.
  const [ids, setIds] = useState(() =>
    cards.filter(c => c.lang === targetLang && isDue(c)).sort((a, b) => a.due - b.due).slice(0, SESSION_MAX).map(c => c.id),
  );
  const [started, setStarted] = useState(false);
  const [pos, setPos] = useState(0);
  const [stats, setStats] = useState({ got: 0, almost: 0, missed: 0 });

  const card = cards.find(c => c.id === ids[pos]);
  const pool = useMemo(() => {
    const mine = cards.filter(c => c.lang === targetLang);
    return sayIt ? mine.map(c => c.answer) : mine.map(c => c.prompt);
  }, [cards, targetLang, sayIt]);

  useEffect(() => {
    if (started && card && !sayIt) speak(card.answer, card.lang);
  }, [started, pos, card, sayIt]);

  function grade(g: Grade) {
    if (!card) return;
    Haptics.selectionAsync().catch(() => {});
    gradeCard(card.id, g); // saved straight away, so quitting halfway loses nothing
    setStats(s => ({ ...s, [g]: s[g] + 1 }));
    if (g === 'missed') setIds(list => [...list, card.id]); // comes back at the end
    setPos(p => p + 1);
  }

  const running = started && !!ids[pos];
  const header = (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {running
        ? <LessonBar onClose={() => router.back()} closeLabel="Close practice" progress={pos / ids.length} count={`${pos + 1} / ${ids.length}`} />
        : <LessonBar onClose={() => router.back()} closeLabel="Close practice" title="Practice" />}
    </>
  );

  if (!started && ids.length > 0) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ScrollView contentContainerStyle={s.page}>
        <Text style={T.title}>{ids.length} to practise</Text>
        <Text style={T.body}>Each one is saved as you go, so you can stop any time.</Text>
        <Card><StudySettings /></Card>
        <Button label="Start" icon="play" onPress={() => setStarted(true)} />
        </ScrollView>
      </View>
    );
  }

  if (!card) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ScrollView contentContainerStyle={s.page}>
        <Text style={{ fontSize: 56, textAlign: 'center' }}>✅</Text>
        <Text style={[T.title, { textAlign: 'center' }]}>{ids.length === 0 ? 'Nothing due' : 'Practice done'}</Text>
        {ids.length > 0 && (
          <Text style={[T.body, { textAlign: 'center' }]}>
            {stats.got} got it · {stats.almost} almost · {stats.missed} missed
          </Text>
        )}
        <Text style={[T.body, { textAlign: 'center' }]}>
          Using these phrases out in the real world counts double. Try one today.
        </Text>
        <Button label="Done" icon="checkmark" onPress={() => router.back()} />
        </ScrollView>
      </View>
    );
  }

  const mode = answerMode === 'mixed' ? (card.reps <= 1 ? 'choose' : 'type') : answerMode;
  const prompt = sayIt ? card.prompt : card.answer;
  const answer = sayIt ? card.answer : card.prompt;

  return (
    <View style={{ flex: 1 }}>
      {header}
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <View style={s.topRow}>
          <Text style={[T.label, { color: C.accent }]}>{KIND_TEXT[card.kind]} · {pos + 1} of {ids.length}</Text>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end', flexShrink: 1 }}>
            <DirectionChip />
            <RomanToggle />
          </View>
        </View>
        <Text style={T.body}>{sayIt ? `How would you say this in ${lang(targetLang).name}?` : 'What does this mean?'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[T.hero, { flex: 1 }]}>{prompt}</Text>
          {!sayIt && <SpeakButtons text={prompt} lang={card.lang} />}
        </View>
        {!sayIt && showRomanization && card.romanization ? <Text style={[T.sub, { color: C.textSoft }]}>{card.romanization}</Text> : null}

        <AnswerPad
          key={`${pos}-${card.id}-${mode}-${sayIt}`}
          mode={mode}
          answer={answer}
          answerLang={sayIt ? card.lang : nativeLang}
          romanization={sayIt ? card.romanization : undefined}
          isMeaning={!sayIt}
          pool={pool}
          onDone={grade}
          gradeHint={g => describeNext(card, g)}
        />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: PAD, paddingTop: S.lg, gap: S.sm, paddingBottom: S.xxl * 2 },
  track: { height: 4, backgroundColor: C.card },
  fill: { height: 4, backgroundColor: C.accent, borderRadius: 2 },
  headerBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginLeft: -6 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
