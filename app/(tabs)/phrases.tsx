import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { variant } from '@/lib/phrase';
import { Button, Card, Group, Row, SectionLabel } from '@/components/ui';
import { CAN_SAY_DAYS } from '@/lib/srs';

const EMOJIS = ['🚉', '☕', '🛒', '👋', '🏠', '💼', '🏥', '🍽️', '🏋️', '❤️', '🎉', '⭐'];

export default function PhrasesScreen() {
  const { lists, phrases, cards, addList, targetLang } = useApp();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('⭐');

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }}>
      <Text style={T.body}>The things you say again and again, grouped by situation. Add a few, then practise a little every day.</Text>
      <Button label="Add something I need to say" icon="add" onPress={() => router.push('/save-phrase')} />

      <SectionLabel>Situations</SectionLabel>
      <Group>
        {lists.map(l => {
          const mine = phrases.filter(p => p.listId === l.id);
          const canSay = mine.filter(p => cards.some(c => c.kind === 'phrase' && c.refId === p.id && c.lang === targetLang && c.interval >= CAN_SAY_DAYS)).length;
          const studied = mine.filter(p => variant(p, targetLang).lessonDoneAt).length;
          const n = mine.length;
          return (
            <Row key={l.id} onPress={() => router.push(`/list/${l.id}`)}
              left={<View style={s.emojiBox}><Text style={{ fontSize: 24 }}>{l.emoji}</Text></View>}
              title={l.title}
              subtitle={
                <View style={{ gap: 6 }}>
                  <Text style={T.small}>
                    {n === 0 ? 'Empty: tap to add phrases' : `${n} ${n === 1 ? 'phrase' : 'phrases'} · ${studied} studied · ${canSay} you can say`}
                  </Text>
                  {n > 0 && <View style={s.bar}><View style={[s.fill, { width: `${(canSay / n) * 100}%` }]} /></View>}
                </View>
              } />
          );
        })}
      </Group>

      {adding ? (
        <Card style={{ gap: S.md }}>
          <TextInput value={title} onChangeText={setTitle} placeholder="Situation, e.g. At the gym" placeholderTextColor={C.faint}
            style={s.input} autoFocus />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
            {EMOJIS.map(e => (
              <Pressable key={e} onPress={() => setEmoji(e)} style={[s.emoji, e === emoji && { borderColor: C.accent }]}
                accessibilityLabel={`Icon ${e}`}>
                <Text style={{ fontSize: 22 }}>{e}</Text>
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            <Button label="Cancel" kind="secondary" style={{ flex: 1 }} onPress={() => setAdding(false)} />
            <Button label="Create" style={{ flex: 1 }} disabled={!title.trim()}
              onPress={() => { const id = addList(title.trim(), emoji); setAdding(false); setTitle(''); router.push(`/list/${id}`); }} />
          </View>
        </Card>
      ) : (
        <Button label="New situation" icon="add-circle-outline" kind="ghost" onPress={() => setAdding(true)} />
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  emojiBox: { width: 44, height: 44, borderRadius: R.md, backgroundColor: C.cardRaised, alignItems: 'center', justifyContent: 'center' },
  bar: { height: 4, backgroundColor: C.cardRaised, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: C.known },
  input: { minHeight: 50, backgroundColor: C.cardRaised, borderRadius: R.md, color: C.text, fontSize: 17, paddingHorizontal: 14 },
  emoji: { width: 44, height: 44, borderRadius: R.md, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', backgroundColor: C.cardRaised },
});
