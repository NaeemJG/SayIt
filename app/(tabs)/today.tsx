import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { streak, useApp } from '@/store/useAppStore';
import { CAN_SAY_DAYS, isDue } from '@/lib/srs';
import { statusOf } from '@/lib/wordStatus';
import { variant } from '@/lib/phrase';
import { Button, Card, Group, Row, SectionLabel } from '@/components/ui';
import { ListIcon } from '@/components/ListIcon';
import { alphabetFor, lettersOf } from '@/constants/alphabets';
import { alphabetProgress, useAlphabetStore } from '@/store/useAlphabetStore';

const WEEK = 7 * 24 * 60 * 60 * 1000;

export default function TodayScreen() {
  const { cards, phrases, lists, words, practiceDays, targetLang, addWordCard } = useApp();
  const due = cards.filter(c => c.lang === targetLang && isDue(c));
  const canSay = cards.filter(c => c.lang === targetLang && c.kind === 'phrase' && c.interval >= CAN_SAY_DAYS).length;
  const days = streak(practiceDays);
  const alphabet = alphabetFor(targetLang);
  const letterLangs = useAlphabetStore(st => st.langs);
  const lettersAll = alphabet ? lettersOf(alphabet).length : 0;
  const lettersMet = Object.keys(alphabetProgress(letterLangs, targetLang).strength).length;
  const nextLessons = phrases.filter(p => !variant(p, targetLang).lessonDoneAt).slice(0, 2);
  const freshWords = Object.values(words)
    .filter(w => w.lang === targetLang && Date.now() - w.firstSeen < WEEK && statusOf(w, cards, phrases) !== 'learning'
      && statusOf(w, cards, phrases) !== 'known' && w.sources.some(s => s.type === 'conversation'))
    .sort((a, b) => b.seenCount - a.seenCount)
    .slice(0, 8);

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }}>
      <View style={{ flexDirection: 'row', gap: S.md }}>
        <Card style={s.stat}>
          <Text style={s.statNum}>🔥 {days}</Text>
          <Text style={T.small}>day streak</Text>
        </Card>
        <Card style={s.stat}>
          <Text style={[s.statNum, { color: C.known }]}>{canSay}</Text>
          <Text style={T.small}>things you can say without the app</Text>
        </Card>
      </View>

      <Card style={{ gap: S.sm }}>
        <Text style={T.title}>{due.length > 0 ? `${due.length} to practise` : 'All caught up ✨'}</Text>
        <Text style={T.body}>
          {due.length > 0
            ? 'A few minutes: choose, type or say each one.'
            : 'Nothing is due. Learn a new phrase below, or come back tomorrow.'}
        </Text>
        {due.length > 0 && <Button label="Start practice" icon="flame" style={{ marginTop: S.sm }} onPress={() => router.push('/review')} />}
      </Card>

      {alphabet && (
        <Pressable onPress={() => router.push('/alphabet')} accessibilityRole="button" accessibilityLabel="Learn to read and write"
          style={({ pressed }) => [s.letters, pressed && { backgroundColor: C.cardRaised }]}>
          <View style={s.lettersIcon}><Text style={s.lettersGlyph}>{alphabet.groups[0].letters[0].g}</Text></View>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text style={T.sub}>Learn to read and write</Text>
            <Text style={T.small}>
              {lettersMet === 0 ? alphabet.name : `${alphabet.name} · ${lettersMet} of ${lettersAll} letters`}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={C.faint} />
        </Pressable>
      )}

      <SectionLabel>Next new phrases</SectionLabel>
      {nextLessons.length === 0 ? (
        <Card style={{ gap: S.md }}>
          <Text style={T.body}>Add things you need to say in My Phrases and they'll show up here, one or two a day.</Text>
          <Button label="Add a phrase" kind="secondary" icon="add" onPress={() => router.push('/save-phrase')} />
        </Card>
      ) : (
        <Group>
          {nextLessons.map(p => {
            const list = lists.find(l => l.id === p.listId);
            return (
              <Row key={p.id} onPress={() => router.push(`/list/${p.listId}?open=${p.id}`)} chevron={false}
                left={<ListIcon emoji={list?.emoji} size={40} />}
                title={p.native} subtitle={list?.title}
                right={<Ionicons name="play-circle" size={34} color={C.accent} />} />
            );
          })}
        </Group>
      )}

      {freshWords.length > 0 && (
        <>
          <SectionLabel>Words you met this week</SectionLabel>
          <Group>
            {freshWords.map(w => (
              <Row key={w.key} onPress={() => router.push(`/word/${encodeURIComponent(w.key)}`)} chevron={false}
                title={w.lemma} subtitle={`${w.meaning} · seen ${w.seenCount}×`}
                right={
                  <Pressable style={s.add} onPress={() => addWordCard(w.key)} hitSlop={6} accessibilityLabel={`Practise ${w.lemma}`}>
                    <Ionicons name="add" size={18} color={C.accent} />
                    <Text style={s.addText}>Practise</Text>
                  </Pressable>
                } />
            ))}
          </Group>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  stat: { flex: 1, gap: S.xs },
  letters: {
    flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.card, borderRadius: R.lg,
    borderWidth: 1, borderColor: C.border, padding: S.md,
  },
  lettersIcon: {
    width: 52, height: 52, borderRadius: R.md, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.learning + '22', borderWidth: 1, borderColor: C.learning + '66',
  },
  lettersGlyph: { fontSize: 26, lineHeight: 38, color: C.learning, fontWeight: '700' },
  statNum: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: C.text },
  add: {
    flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: R.full, paddingHorizontal: 12, minHeight: 40,
    backgroundColor: C.accentSoft,
  },
  addText: { color: C.accent, fontWeight: '800', fontSize: 14 },
});
