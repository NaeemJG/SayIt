import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { variant } from '@/lib/phrase';
import { plural } from '@/lib/format';
import { Button, Card, Group, Row, SectionLabel } from '@/components/ui';
import { LIST_ICONS, ListIcon } from '@/components/ListIcon';
import { CAN_SAY_DAYS } from '@/lib/srs';

export default function PhrasesScreen() {
  const { lists, phrases, cards, addList, targetLang } = useApp();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [emoji, setEmoji] = useState('⭐');

  const create = () => {
    const id = addList(title.trim(), emoji);
    setAdding(false);
    setTitle('');
    router.push(`/list/${id}`);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }} keyboardShouldPersistTaps="handled">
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
              left={<ListIcon emoji={l.emoji} />}
              title={l.title}
              subtitle={
                <View style={{ gap: 6 }}>
                  <Text style={T.small}>
                    {n === 0 ? 'Empty: tap to add phrases' : `${plural(n, 'phrase')} · ${studied} studied · ${canSay} you can say`}
                  </Text>
                  {n > 0 && <View style={s.bar}><View style={[s.fill, { width: `${(canSay / n) * 100}%` }]} /></View>}
                </View>
              } />
          );
        })}
      </Group>

      {adding ? (
        <Card style={{ gap: S.md }}>
          <Text style={T.sub}>New situation</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder="e.g. At the gym" placeholderTextColor={C.faint}
            style={s.input} autoFocus returnKeyType="done" onSubmitEditing={() => title.trim() && create()}
            accessibilityLabel="Name of the situation" />
          <Text style={T.label}>PICK AN ICON</Text>
          <View style={s.icons}>
            {LIST_ICONS.map(i => (
              <Pressable key={i.key} onPress={() => setEmoji(i.key)} hitSlop={4} style={[s.iconPick, i.key !== emoji && { opacity: 0.55 }]}
                accessibilityRole="button" accessibilityLabel={`${i.label} icon`} accessibilityState={{ selected: i.key === emoji }}>
                <ListIcon emoji={i.key} size={48} selected={i.key === emoji} />
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: S.sm }}>
            <Button label="Cancel" kind="secondary" style={{ flex: 1 }} onPress={() => { setAdding(false); setTitle(''); }} />
            <Button label="Create" style={{ flex: 1 }} disabled={!title.trim()} onPress={create} />
          </View>
        </Card>
      ) : (
        <Button label="New situation" icon="add-circle-outline" kind="ghost" onPress={() => setAdding(true)} />
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  bar: { height: 4, backgroundColor: C.cardRaised, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: C.known },
  input: {
    minHeight: 52, backgroundColor: C.cardRaised, borderRadius: R.md, color: C.text, fontSize: 17, paddingHorizontal: S.lg,
    borderWidth: 1, borderColor: C.border,
  },
  // Six to a row on a phone, each with room around it for a finger
  icons: { flexDirection: 'row', flexWrap: 'wrap', rowGap: S.md, justifyContent: 'space-between' },
  iconPick: { width: '16.6%', alignItems: 'center' },
});
