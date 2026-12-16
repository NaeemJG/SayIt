import React from 'react';
import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import { PAD, S } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { friendlyDate, plural } from '@/lib/format';
import { Empty, Group, Row } from '@/components/ui';

export default function History() {
  const all = useApp(s => s.conversations);
  const conversations = all.filter(c => c.turns.length > 0);
  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }}>
      {conversations.length === 0 && <Empty icon="time-outline" title="No conversations yet" body="Your translations are saved here." />}
      {conversations.length > 0 && (
        <Group>
          {conversations.map(c => {
            const newWords = c.turns.flatMap(t => t.words).filter(w => w.isNew).length;
            return (
              <Row key={c.id} onPress={() => router.push(`/conversation/${c.id}`)}
                title={c.title || 'Conversation'}
                subtitle={`${friendlyDate(c.createdAt)} · ${plural(c.turns.length, 'line')} · ${plural(newWords, 'new word')}`} />
            );
          })}
        </Group>
      )}
    </ScrollView>
  );
}
