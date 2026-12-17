import React, { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { statusOf } from '@/lib/wordStatus';
import { Empty, STATUS_COLOR } from '@/components/ui';
import type { WordStatus } from '@/lib/types';

type Filter = 'all' | WordStatus;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'new', label: 'New' }, { key: 'seen', label: 'Seen' }, { key: 'learning', label: 'Learning' },
  { key: 'known', label: 'Known' }, { key: 'all', label: 'All' },
];

export default function WordsScreen() {
  const { words, cards, phrases, targetLang } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const list = Object.values(words)
      .filter(w => w.lang === targetLang)
      .map(w => ({ w, status: statusOf(w, cards, phrases) }));
    const counts = { all: list.length, new: 0, seen: 0, learning: 0, known: 0 } as Record<Filter, number>;
    list.forEach(r => counts[r.status]++);
    const needle = q.trim().toLowerCase();
    const shown = list
      .filter(r => filter === 'all' || r.status === filter)
      .filter(r => !needle || r.w.lemma.includes(needle) || r.w.meaning.toLowerCase().includes(needle))
      .sort((a, b) => b.w.lastSeen - a.w.lastSeen);
    return { shown, counts };
  }, [words, cards, phrases, targetLang, filter, q]);

  const last = rows.shown.length - 1;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: PAD, paddingTop: S.sm, gap: S.md }}>
        <View style={s.searchBox}>
          <Ionicons name="search" size={18} color={C.faint} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search words" placeholderTextColor={C.faint} style={s.search}
            accessibilityLabel="Search words" />
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0, height: 62 }}
        contentContainerStyle={{ paddingHorizontal: PAD, alignItems: 'center', gap: S.sm }}>
        {FILTERS.map(f => {
          const on = f.key === filter;
          return (
            <Pressable key={f.key} onPress={() => setFilter(f.key)} style={[s.filter, on && s.filterOn]}
              accessibilityRole="button" accessibilityState={{ selected: on }}>
              {f.key !== 'all' && <View style={[s.dot, { backgroundColor: STATUS_COLOR[f.key] }]} />}
              <Text style={[s.filterText, on && { color: C.accent }]}>{f.label}</Text>
              <Text style={[s.filterCount, on && { color: C.accent }]}>{rows.counts[f.key]}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <FlatList
        data={rows.shown}
        keyExtractor={r => r.w.key}
        contentContainerStyle={{ paddingHorizontal: PAD, paddingBottom: S.xxl }}
        ListEmptyComponent={<Empty icon="library-outline" title="No words yet" body="Words from your conversations and phrases collect here." />}
        renderItem={({ item: { w, status }, index }) => (
          <Pressable onPress={() => router.push(`/word/${encodeURIComponent(w.key)}`)}
            style={({ pressed }) => [s.row, index === 0 && s.first, index === last && s.lastRow, pressed && { backgroundColor: C.cardRaised }]}>
            <View style={[s.rowInner, index > 0 && s.line]}>
              <View style={[s.dot, { backgroundColor: STATUS_COLOR[status] }]} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={T.sub}>{w.lemma}</Text>
                <Text style={T.small} numberOfLines={1}>{w.meaning}</Text>
              </View>
              <Text style={[s.status, { color: STATUS_COLOR[status] }]}>{status}{w.seenCount > 1 ? ` · ${w.seenCount}×` : ''}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 46, backgroundColor: C.card,
    borderRadius: R.full, paddingHorizontal: S.lg,
  },
  search: { flex: 1, color: C.text, fontSize: 16, minHeight: 44, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  filter: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: 14,
    borderRadius: R.full, backgroundColor: C.card, borderWidth: 1, borderColor: C.border,
  },
  filterOn: { backgroundColor: C.accentSoft, borderColor: C.accent },
  filterText: { fontSize: 14, fontWeight: '700', color: C.text },
  filterCount: { fontSize: 13, fontWeight: '700', color: C.faint },
  row: { backgroundColor: C.card, paddingLeft: S.lg, borderLeftWidth: 1, borderRightWidth: 1, borderColor: C.border },
  first: { borderTopLeftRadius: R.lg, borderTopRightRadius: R.lg, borderTopWidth: 1 },
  lastRow: { borderBottomLeftRadius: R.lg, borderBottomRightRadius: R.lg, borderBottomWidth: 1 },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 60, paddingVertical: S.sm, paddingRight: S.lg },
  line: { borderTopWidth: 1, borderTopColor: C.line },
  dot: { width: 8, height: 8, borderRadius: 4 },
  status: { fontSize: 13, fontWeight: '700' },
});
