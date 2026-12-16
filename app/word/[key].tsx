import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { variant } from '@/lib/phrase';
import { statusOf } from '@/lib/wordStatus';
import { friendlyDate } from '@/lib/format';
import { Button, Card, Empty, Group, Row, SectionLabel, SpeakButtons, STATUS_COLOR } from '@/components/ui';

export default function WordScreen() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const k = decodeURIComponent(key ?? '');
  const { words, cards, phrases, conversations, addWordCard } = useApp();
  const w = words[k];
  if (!w) return <Empty icon="help-circle-outline" title="Word not found" body="" />;
  const status = statusOf(w, cards, phrases);
  const hasCard = cards.some(c => c.kind === 'word' && c.refId === k);

  const places = w.sources.map((src, i) => {
    if (src.type === 'phrase') {
      const p = phrases.find(x => x.id === src.id);
      if (!p) return null;
      return (
        <Row key={i} onPress={() => router.push(`/list/${p.listId}`)}
          left={<Ionicons name="star" size={20} color={C.accent} />}
          title={p.native} subtitle={variant(p, w.lang).target} />
      );
    }
    const c = conversations.find(x => x.id === src.id);
    if (!c) return null;
    const turn = c.turns.find(t => t.words.some(x => x.lemma.toLowerCase() === w.lemma));
    return (
      <Row key={i} onPress={() => router.push(`/conversation/${c.id}`)}
        left={<Ionicons name="chatbubbles" size={20} color={C.learning} />}
        title={turn ? turn.original : c.title || 'Conversation'} subtitle={friendlyDate(turn?.createdAt ?? c.createdAt)} />
    );
  }).filter(Boolean);

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }}>
      <Card style={{ gap: S.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: S.sm }}>
          <Text style={[T.hero, { flex: 1 }]}>{w.lemma}</Text>
          <SpeakButtons text={w.lemma} lang={w.lang} />
        </View>
        {w.meaning.toLowerCase() !== w.lemma ? <Text style={[T.title, { color: C.textSoft }]}>{w.meaning}</Text> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, marginTop: S.xs }}>
          <Text style={[s.tag, { color: STATUS_COLOR[status], borderColor: STATUS_COLOR[status] }]}>{status.toUpperCase()}</Text>
          <Text style={T.small}>Seen {w.seenCount}× · first met {friendlyDate(w.firstSeen)}</Text>
        </View>
      </Card>

      {status !== 'known' && (
        <Button label={hasCard ? 'In your practice' : 'Add to practice'} icon={hasCard ? 'checkmark' : 'add'}
          kind={hasCard ? 'secondary' : 'primary'} disabled={hasCard} onPress={() => addWordCard(k)} />
      )}

      {places.length > 0 && (
        <>
          <SectionLabel>Where you met it</SectionLabel>
          <Group>{places}</Group>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tag: {
    fontSize: 11, fontWeight: '800', letterSpacing: 0.6, borderWidth: 1, borderRadius: R.full,
    paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden',
  },
});
