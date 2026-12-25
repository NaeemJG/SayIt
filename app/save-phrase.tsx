import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, PAD, R, S, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { lang } from '@/constants/languages';
import { Button } from '@/components/ui';
import { ListIcon } from '@/components/ListIcon';

/** Add a phrase to a list. Opened from a conversation (prefilled) or from a list (listId given). */
export default function SavePhrase() {
  const params = useLocalSearchParams<{ native?: string; target?: string; listId?: string }>();
  const { lists, addPhrase, addList, targetLang } = useApp();
  const [native, setNative] = useState(params.native ?? '');
  const [listId, setListId] = useState(params.listId ?? lists[0]?.id ?? '');
  const target = params.target;

  function save() {
    let id = listId;
    if (!id) id = addList('My phrases', '⭐');
    const phraseId = addPhrase(id, native.trim(), target);
    router.back();
    router.push(`/list/${id}?open=${phraseId}`);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xxl }} keyboardShouldPersistTaps="handled">
      <Text style={T.title}>What do you need to say?</Text>
      <Text style={T.body}>Write it in your own words. You'll get a short lesson that builds it up step by step.</Text>
      <TextInput
        value={native}
        onChangeText={setNative}
        placeholder="e.g. Where is the train station?"
        placeholderTextColor={C.faint}
        style={s.input}
        multiline
        autoFocus={!params.native}
      />
      {target ? (
        <View style={s.target}>
          <Text style={T.label}>{lang(targetLang).name.toUpperCase()}</Text>
          <Text style={[T.sub, { marginTop: 4 }]}>{target}</Text>
        </View>
      ) : null}

      <Text style={[T.label, { marginTop: 6 }]}>PUT IT IN</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.sm }}>
        {lists.map(l => (
          <Pressable key={l.id} onPress={() => setListId(l.id)} style={[s.list, l.id === listId && s.listOn]}
            accessibilityRole="button" accessibilityState={{ selected: l.id === listId }}>
            <ListIcon emoji={l.emoji} size={30} />
            <Text style={[s.listText, l.id === listId && { color: C.accent }]}>{l.title}</Text>
          </Pressable>
        ))}
      </View>

      <Button label="Save and build lesson" icon="sparkles" disabled={!native.trim()} onPress={save} style={{ marginTop: 10 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  input: {
    minHeight: 90, backgroundColor: C.card, borderRadius: R.lg, color: C.text, fontSize: 20,
    padding: 16, borderWidth: 1, borderColor: C.border, textAlignVertical: 'top', lineHeight: 27,
  },
  target: { backgroundColor: C.card, borderRadius: R.md, padding: 14 },
  list: { minHeight: 48, paddingLeft: 8, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: R.full, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  listOn: { backgroundColor: C.accentSoft, borderColor: C.accent },
  listText: { fontSize: 16, fontWeight: '600', color: C.text },
});
