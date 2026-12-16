import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { PAD, S, T } from '@/constants/theme';
import { friendlyDate, plural } from '@/lib/format';
import { useApp, wordKey } from '@/store/useAppStore';
import { statusOf } from '@/lib/wordStatus';
import { TurnCard } from '@/components/TurnCard';
import { Button, Empty } from '@/components/ui';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { conversations, words, cards, phrases, targetLang, addWordCard, deleteConversation } = useApp();
  const c = conversations.find(x => x.id === id);
  if (!c) return <Empty icon="chatbubbles-outline" title="Conversation not found" body="" />;

  // Words from this conversation that aren't being studied yet.
  const unstudied = [...new Set(c.turns.flatMap(t => t.words.map(w => wordKey(targetLang, w.lemma))))]
    .filter(k => {
      const st = statusOf(words[k], cards, phrases);
      return (st === 'new' || st === 'seen') && !cards.some(card => card.kind === 'word' && card.refId === k);
    });

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }}>
      <Text style={T.small}>{friendlyDate(c.createdAt)} · {plural(c.turns.length, 'line')}</Text>
      {unstudied.length > 0 && (
        <Button label={`Study ${plural(unstudied.length, 'new word')}`} icon="school"
          onPress={() => { unstudied.forEach(addWordCard); router.push('/review'); }} />
      )}
      {c.turns.map(t => <TurnCard key={t.id} turn={t} />)}
      <Button label="Delete conversation" kind="ghost" icon="trash-outline"
        onPress={() => { deleteConversation(c.id); router.back(); }} />
    </ScrollView>
  );
}
