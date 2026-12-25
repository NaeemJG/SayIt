import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { buildLesson } from '@/lib/api';
import { Button, Empty, Group, IconButton } from '@/components/ui';
import { ListIcon } from '@/components/ListIcon';
import { CAN_SAY_DAYS } from '@/lib/srs';
import type { Phrase } from '@/lib/types';
import { variant } from '@/lib/phrase';

function confirm(title: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(title)) onYes();
    return;
  }
  Alert.alert(title, undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: onYes }]);
}

export default function ListScreen() {
  const { id, open } = useLocalSearchParams<{ id: string; open?: string }>();
  const nav = useNavigation();
  const { lists, phrases, cards, nativeLang, targetLang, setLesson, deletePhrase, deleteList } = useApp();
  const list = lists.find(l => l.id === id);
  const mine = phrases.filter(p => p.listId === id);
  const [building, setBuilding] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!list) return;
    nav.setOptions({
      title: '', // the name sits on the page, beside its icon
      headerRight: () => (
        <IconButton round danger icon="trash-outline" label="Delete list"
          onPress={() => confirm(`Delete "${list.title}" and its phrases?`, () => { deleteList(list.id); router.back(); })} />
      ),
    });
  }, [list, nav, deleteList]);

  useEffect(() => {
    const p = phrases.find(x => x.id === open);
    if (p && !variant(p, targetLang).lesson) start(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function start(p: Phrase) {
    if (variant(p, targetLang).lesson) return router.push(`/lesson/${p.id}`);
    setError(null);
    setBuilding(p.id);
    try {
      const lesson = await buildLesson(p.native, nativeLang, targetLang, variant(p, targetLang).target);
      setLesson(p.id, lesson);
      router.push(`/lesson/${p.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build the lesson.');
    } finally {
      setBuilding(null);
    }
  }

  if (!list) return <Empty icon="alert-circle-outline" title="List not found" body="It may have been deleted." />;

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }}>
      <View style={s.head}>
        <ListIcon emoji={list.emoji} size={56} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={T.title}>{list.title}</Text>
          <Text style={T.small}>{mine.length === 0 ? 'No phrases yet' : `${mine.length} ${mine.length === 1 ? 'phrase' : 'phrases'}`}</Text>
        </View>
      </View>
      <Button label="Add a phrase" icon="add" onPress={() => router.push({ pathname: '/save-phrase', params: { listId: list.id } })} />
      {building && (
        <View style={s.notice}>
          <ActivityIndicator color={C.accent} />
          <Text style={[T.body, { color: C.text, flex: 1 }]}>Building your lesson… this takes about 20 seconds.</Text>
        </View>
      )}
      {error && <Text style={{ color: C.danger, fontSize: 16 }}>{error}</Text>}
      {mine.length === 0 ? (
        <Empty icon="chatbubble-ellipses-outline" title="What do you say here?"
          body="Add the things you always end up translating in this situation." />
      ) : (
        <Group>
          {mine.map(p => {
            const v = variant(p, targetLang);
            const card = cards.find(c => c.kind === 'phrase' && c.refId === p.id && c.lang === targetLang);
            const canSay = card && card.interval >= CAN_SAY_DAYS;
            const badge = canSay ? { t: 'You can say this', c: C.known }
              : v.lessonDoneAt ? { t: 'Practising', c: C.learning }
              : v.lesson ? { t: 'Lesson ready', c: C.accent }
              : { t: 'Not started', c: C.faint };
            return (
              <Pressable key={p.id} onPress={() => start(p)} accessibilityLabel={`Open lesson: ${p.native}`}
                style={({ pressed }) => [s.row, pressed && { backgroundColor: C.cardRaised }]}>
                <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                  <Text style={T.sub}>{p.native}</Text>
                  {v.target ? <Text style={[T.body, { color: C.textSoft }]}>{v.target}</Text> : null}
                  <Text style={[s.badge, { color: badge.c }]}>{badge.t.toUpperCase()}</Text>
                </View>
                {building === p.id ? (
                  <ActivityIndicator color={C.accent} />
                ) : (
                  <Ionicons name={v.lessonDoneAt ? 'refresh-circle' : 'play-circle'} size={34} color={C.accent} />
                )}
                <IconButton round danger icon="trash-outline" label="Delete phrase" size={20}
                  onPress={() => confirm('Delete this phrase?', () => deletePhrase(p.id))} />
              </Pressable>
            );
          })}
        </Group>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: S.md, marginBottom: S.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingVertical: S.md, paddingLeft: S.lg, paddingRight: S.xs },
  badge: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, marginTop: 2 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: S.md, backgroundColor: C.accentSoft, borderRadius: R.md, padding: S.md },
});
