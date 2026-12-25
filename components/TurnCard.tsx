import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, T } from '@/constants/theme';
import { lang } from '@/constants/languages';
import { Card, OtherWays, SpeakButtons, WordChip, Why } from './ui';
import { useApp, wordKey } from '@/store/useAppStore';
import { statusOf } from '@/lib/wordStatus';
import { variant } from '@/lib/phrase';
import type { Turn } from '@/lib/types';

/**
 * One line of a conversation: what was said, the translation, and its words.
 * `hideOriginal`: the original is already on screen (the Translate box).
 * `draft`: shown while typing, not saved yet, so its words have not been counted.
 */
export function TurnCard({ turn, showSave = true, hideOriginal = false, draft = false }: {
  turn: Turn; showSave?: boolean; hideOriginal?: boolean; draft?: boolean;
}) {
  const { words, cards, phrases, targetLang, showRomanization } = useApp();
  const roman = showRomanization ? turn.romanization : undefined;
  const learningSide = turn.translationLang === targetLang ? turn.translation : turn.original;
  const nativeSide = turn.translationLang === targetLang ? turn.original : turn.translation;
  const saved = phrases.some(p => variant(p, targetLang).target === learningSide);

  return (
    <Card style={{ gap: 12 }}>
      {hideOriginal ? (
        <>
          {roman && turn.translationLang !== targetLang ? (
            <Text style={[T.body, { color: C.text, fontStyle: 'italic' }]}>{roman}</Text>
          ) : null}
          <Text style={T.label}>{lang(turn.translationLang).flag}  {lang(turn.translationLang).name.toUpperCase()}</Text>
        </>
      ) : (
        <>
          <Text style={T.label}>{lang(turn.originalLang).flag}  {lang(turn.originalLang).name.toUpperCase()}</Text>
          <Text style={[T.body, { fontSize: 18 }]}>{turn.original}</Text>
          {roman && turn.translationLang !== targetLang ? (
            <Text style={[T.body, { color: C.text, fontStyle: 'italic' }]}>{roman}</Text>
          ) : null}
          <View style={{ height: 1, backgroundColor: C.border }} />
        </>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={T.big} selectable>{turn.translation}</Text>
          {roman && turn.translationLang === targetLang ? (
            <Text style={[T.body, { color: C.text }]}>{roman}</Text>
          ) : null}
        </View>
        <SpeakButtons text={turn.translation} lang={turn.translationLang} />
      </View>

      {turn.words.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {turn.words.map((w, i) => {
            const key = wordKey(targetLang, w.lemma);
            const word = words[key];
            // "NEW" only on the turn where the word was first met; later turns say "seen".
            const raw = statusOf(word, cards, phrases);
            // A draft has not been counted yet: a word never met before is new.
            const status = draft ? (word ? (raw === 'new' ? 'seen' : raw) : 'new')
              : raw === 'new' && !w.isNew ? 'seen' : raw;
            return (
              <WordChip key={`${w.lemma}-${i}`} surface={w.surface} meaning={w.meaning} status={status}
                seen={word?.seenCount} onPress={word ? () => router.push(`/word/${encodeURIComponent(key)}`) : undefined} />
            );
          })}
        </View>
      )}

      <Why text={turn.note} />

      <OtherWays items={turn.alternatives} lang={targetLang} showRoman={showRomanization}
        onSave={showSave ? text => router.push({ pathname: '/save-phrase', params: { native: nativeSide, target: text } }) : undefined} />

      {showSave && (
        <Pressable
          disabled={saved}
          onPress={() => router.push({ pathname: '/save-phrase', params: { native: nativeSide, target: learningSide } })}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}
        >
          <Ionicons name={saved ? 'star' : 'star-outline'} size={22} color={C.accent} />
          <Text style={{ color: C.accent, fontSize: 17, fontWeight: '700' }}>
            {saved ? 'In your phrases' : 'Save to my phrases'}
          </Text>
        </Pressable>
      )}
    </Card>
  );
}
