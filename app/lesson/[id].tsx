import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C, PAD, R, S, T } from '@/constants/theme';
import { lang } from '@/constants/languages';
import { useApp } from '@/store/useAppStore';
import { buildQueue, KIND_LABEL, requeueMissed, type QueueItem } from '@/lib/lessonEngine';
import { speak } from '@/lib/speech';
import { variant } from '@/lib/phrase';
import { confirm } from '@/lib/confirm';
import { Button, Card, Empty, OtherWays, SpeakButtons, Why } from '@/components/ui';
import { LessonBar } from '@/components/LessonBar';
import { AnswerPad, DirectionChip, RomanToggle, StudySettings } from '@/components/study';
import type { Grade, LessonStep } from '@/lib/types';

type Phase = 'intro' | 'steps' | 'done';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { phrases, nativeLang, targetLang, fromLang, answerMode, showRomanization, completeLesson } = useApp();
  const phrase = phrases.find(p => p.id === id);
  const lesson = variant(phrase, targetLang).lesson;

  // Which way you practise follows the Translate swap: from your language = learn to SAY it;
  // from the language you're learning = learn to UNDERSTAND it.
  const sayIt = fromLang !== targetLang;

  const [phase, setPhase] = useState<Phase>('intro');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [pos, setPos] = useState(0);
  const [missed, setMissed] = useState(0);

  const initialQueue = useMemo(() => (lesson ? buildQueue(lesson) : []), [lesson]);
  useEffect(() => setQueue(initialQueue), [initialQueue]);

  // Wrong options for multiple choice come from the rest of this lesson, in the answer's language.
  const pool = useMemo(() => {
    if (!lesson) return [];
    return sayIt
      ? [...lesson.steps.map(st => st.answer), ...lesson.chunks.map(c => c.target)]
      : [...lesson.steps.map(st => st.prompt), ...lesson.chunks.map(c => c.native)];
  }, [lesson, sayIt]);

  const item = queue[pos];
  const step: LessonStep | undefined = item && lesson ? lesson.steps[item.stepIndex] : undefined;

  // Practising understanding: hear the line as it appears.
  useEffect(() => {
    if (phase === 'steps' && step && !sayIt) speak(step.answer, targetLang);
  }, [phase, pos, step, sayIt, targetLang]);

  const quit = () => {
    if (phase !== 'steps') return router.back();
    confirm('Quit this lesson?', "You'll start from the beginning next time.", 'Quit', () => router.back());
  };

  const header = (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      {phase === 'steps' && queue.length > 0
        ? <LessonBar onClose={quit} closeLabel="Quit lesson" progress={pos / queue.length} count={`${Math.min(pos + 1, queue.length)} / ${queue.length}`} />
        : <LessonBar onClose={quit} closeLabel="Close lesson" title="Lesson" />}
    </>
  );

  if (!phrase || !lesson) {
    return <View style={{ flex: 1 }}>{header}<Empty icon="alert-circle-outline" title="Lesson not found" body="Go back and try again." /></View>;
  }

  function next(g: Grade) {
    Haptics.selectionAsync().catch(() => {});
    let q = queue;
    if (g === 'missed') {
      q = requeueMissed(queue, pos);
      setQueue(q);
      setMissed(m => m + 1);
    }
    if (pos + 1 >= q.length) {
      completeLesson(phrase!.id);
      setPhase('done');
    } else {
      setPos(pos + 1);
    }
  }

  const back = () => (pos > 0 ? setPos(pos - 1) : setPhase('intro'));

  // ── Intro ──
  if (phase === 'intro') {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ScrollView contentContainerStyle={s.page}>
        <Text style={T.label}>{sayIt ? "TODAY YOU'LL LEARN TO SAY" : "TODAY YOU'LL LEARN TO UNDERSTAND"}</Text>
        <Text style={T.hero}>{sayIt ? phrase.native : lesson.target}</Text>
        {!sayIt && showRomanization && lesson.romanization ? <Text style={[T.sub, { color: C.textSoft }]}>{lesson.romanization}</Text> : null}
        <Text style={[T.body, { marginTop: 4 }]}>
          We'll build it from {lesson.chunks.length} small pieces. Getting it wrong is fine: trying is what makes it stick.
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
          {lesson.chunks.map((c, i) => (
            <View key={i} style={s.piece}><Text style={s.pieceText}>{sayIt ? c.native : c.target}</Text></View>
          ))}
        </View>
        <Card style={{ marginTop: 10 }}><StudySettings /></Card>
        <Button label="Start" icon="play" style={{ marginTop: 10 }} onPress={() => { setPos(0); setPhase('steps'); }} />
        <Text style={[T.small, { textAlign: 'center' }]}>About {Math.max(2, Math.round(initialQueue.length / 4))} minutes</Text>
        </ScrollView>
      </View>
    );
  }

  // ── Done ──
  if (phase === 'done' || !step || !item) {
    return (
      <View style={{ flex: 1 }}>
        {header}
        <ScrollView contentContainerStyle={[s.page, { alignItems: 'stretch' }]}>
        <Text style={{ fontSize: 56, textAlign: 'center' }}>🎉</Text>
        <Text style={[T.title, { textAlign: 'center' }]}>{sayIt ? 'You built it!' : 'You understand it!'}</Text>
        <Card style={{ gap: 8 }}>
          <Text style={T.label}>{sayIt ? 'YOU CAN NOW SAY' : 'YOU CAN NOW UNDERSTAND'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[T.big, { flex: 1 }]}>{lesson.target}</Text>
            <SpeakButtons text={lesson.target} lang={targetLang} />
          </View>
          {showRomanization && lesson.romanization ? <Text style={[T.body, { color: C.text }]}>{lesson.romanization}</Text> : null}
          <Text style={T.body}>{phrase.native}</Text>
        </Card>
        <Why text={lesson.overview} />
        <OtherWays items={lesson.alternatives} lang={targetLang} showRoman={showRomanization} />
        <Text style={[T.body, { textAlign: 'center' }]}>
          {missed === 0 ? 'No misses!' : `${missed} to tighten up.`} It's in your daily practice now. You'll see it again tomorrow, then less and less often.
        </Text>
        <Button label="Done" icon="checkmark" onPress={() => router.back()} />
        </ScrollView>
      </View>
    );
  }

  // ── A step ──
  const mode = answerMode === 'mixed'
    ? (!item.repeat && (step.kind === 'new' || step.kind === 'variation') ? 'choose' : 'type')
    : answerMode;
  const prompt = sayIt ? step.prompt : step.answer;
  const answer = sayIt ? step.answer : step.prompt;
  const answerLang = sayIt ? targetLang : nativeLang;

  return (
    <View style={{ flex: 1 }}>
      {header}
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <View style={s.topRow}>
          <Pressable onPress={back} style={s.back} accessibilityLabel="Back to the previous step" hitSlop={6}>
            <Ionicons name="chevron-back" size={20} color={C.text} />
            <Text style={s.backText}>Back</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 6, flexShrink: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <DirectionChip />
            <RomanToggle />
          </View>
        </View>

        <Text style={[T.label, { color: item.repeat ? C.learning : C.accent, marginTop: 6 }]}>
          {item.repeat ? 'AGAIN, FROM EARLIER' : KIND_LABEL[step.kind].toUpperCase()}
        </Text>
        <Text style={T.body}>{sayIt ? `How would you say this in ${lang(targetLang).name}?` : 'What does this mean?'}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={[T.hero, { flex: 1 }]}>{prompt}</Text>
          {!sayIt && <SpeakButtons text={prompt} lang={targetLang} />}
        </View>
        {!sayIt && showRomanization && step.romanization ? <Text style={[T.sub, { color: C.textSoft }]}>{step.romanization}</Text> : null}

        <AnswerPad
          key={`${pos}-${mode}-${sayIt}`}
          mode={mode}
          answer={answer}
          answerLang={answerLang}
          romanization={sayIt ? step.romanization : undefined}
          isMeaning={!sayIt}
          pool={pool}
          onDone={next}
          extra={!item.repeat ? (
            <>
              <Why text={step.why} />
              {step.hook ? <Text style={[T.body, { color: C.learning }]}>🧠 {step.hook}</Text> : null}
            </>
          ) : null}
        />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: PAD, paddingTop: S.lg, gap: S.sm, paddingBottom: S.xxl * 2 },
  piece: { backgroundColor: C.card, borderRadius: R.full, paddingHorizontal: 14, paddingVertical: 8 },
  pieceText: { color: C.text, fontSize: 16, fontWeight: '600' },
  track: { height: 4, backgroundColor: C.card },
  fill: { height: 4, backgroundColor: C.accent, borderRadius: 2 },
  headerBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginLeft: -6 },
  count: { color: C.text, fontSize: 16, fontWeight: '700', marginRight: 8 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44, paddingRight: 8 },
  backText: { color: C.text, fontSize: 16, fontWeight: '700' },
});
