import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ScrollViewInstance, TextInputInstance } from 'react-native';
import { router, useFocusEffect, useNavigation } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { C, PAD, R, S, T, TAP } from '@/constants/theme';
import { lang } from '@/constants/languages';
import { useApp } from '@/store/useAppStore';
import { DEMO_MODE, transcribe, translate, type TranslateResult } from '@/lib/api';
import { useRecorder } from '@/lib/useRecorder';
import { canDictate, cancelDictation, dictate, stopDictation } from '@/lib/listen';
import { TurnCard } from '@/components/TurnCard';
import { Empty, IconButton } from '@/components/ui';
import { RomanToggle } from '@/components/study';
import type { Turn } from '@/lib/types';

const TYPE_PAUSE_MS = 650; // translate once you stop typing for this long

/**
 * Translate, the way Google Translate's app works: one big box you type or speak into, and the translation
 * underneath, updating as you type. A translation is saved to the conversation (and its words counted) when
 * you're done with it: Return, closing the keyboard, clearing the box, the mic, or leaving the screen.
 */
const ROLE = { native: 'You speak', target: 'Learning' };

export default function TranslateScreen() {
  const nav = useNavigation();
  const { nativeLang, targetLang, onboarded, conversations, activeConversationId, addTurn, newConversation,
    fromLang, setFromLang: setFrom } = useApp();
  const convo = conversations.find(c => c.id === activeConversationId);

  const [text, setText] = useState('');
  // The language you type in. The swap button flips it, and lessons follow it too.
  const from = fromLang === targetLang ? targetLang : nativeLang;
  const [result, setResult] = useState<{ forText: string; r: TranslateResult } | null>(null);
  const [saved, setSavedState] = useState<Turn | null>(null);
  const [pending, setPending] = useState(false);
  const [focused, setFocused] = useState(false);
  const [mic, setMic] = useState<'listening' | 'hearing' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rec = useRecorder();
  const dictating = useRef(false); // the phone's own recognizer is listening
  useEffect(() => () => cancelDictation(), []);
  const input = useRef<TextInputInstance>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const reqId = useRef(0);
  const focusedRef = useRef(false);
  const savedRef = useRef<Turn | null>(null);
  const skipTypingFor = useRef<string | null>(null); // text already translated (from the mic or a swap)
  const runAfterSwap = useRef<string | null>(null);
  const swappedText = useRef<string | null>(null); // a swap only flips the same sentence: don't count its words again

  const to = from === nativeLang ? targetLang : nativeLang;
  const setSaved = (t: Turn | null) => { savedRef.current = t; setSavedState(t); };

  useEffect(() => { if (!onboarded) router.push('/settings'); }, [onboarded]);

  // ── Saving ──
  const save = useCallback((forText: string, r: TranslateResult) => {
    if (savedRef.current?.original === forText || swappedText.current === forText) return;
    setSaved(addTurn({
      original: forText, originalLang: r.detectedLang, translation: r.translation,
      translationLang: r.translationLang, romanization: r.romanization, words: r.words, note: r.note, alternatives: r.alternatives,
    }));
  }, [addTurn]);

  // ── Translating ──
  const run = useCallback(async (t: string, opts: { saveAfter?: boolean } = {}) => {
    const clean = t.trim();
    if (!clean) return;
    const id = ++reqId.current;
    setPending(true);
    setError(null);
    try {
      const r = await translate(clean, nativeLang, targetLang, from);
      if (id !== reqId.current) return; // a newer request has started
      setResult({ forText: clean, r });
      // You spoke or typed the other language: flip the direction to match, like Google does.
      if (r.detectedLang !== from && (r.detectedLang === nativeLang || r.detectedLang === targetLang)) setFrom(r.detectedLang);
      if (opts.saveAfter || !focusedRef.current) save(clean, r);
    } catch (e) {
      if (id === reqId.current) setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      if (id === reqId.current) setPending(false);
    }
  }, [nativeLang, targetLang, from, save]);

  // Translate as you type, once you pause.
  useEffect(() => {
    const clean = text.trim();
    if (!clean) { reqId.current++; setResult(null); setPending(false); return; }
    if (skipTypingFor.current === clean) return;
    const t = setTimeout(() => run(clean), TYPE_PAUSE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  /** Done with this text: keep it in the conversation. */
  function saveNow() {
    const clean = text.trim();
    if (!clean) return;
    if (result && result.forText === clean) save(clean, result.r);
    else run(clean, { saveAfter: true });
  }

  function clear() {
    reqId.current++;
    skipTypingFor.current = null;
    swappedText.current = null;
    setText(''); setResult(null); setSaved(null); setPending(false); setError(null);
  }

  // Latest versions for callbacks that outlive a render (header button, leaving the tab).
  const live = useRef({ saveNow, clear });
  live.current = { saveNow, clear };
  useFocusEffect(useCallback(() => () => live.current.saveNow(), []));

  useEffect(() => {
    nav.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <IconButton round icon="add" label="New conversation"
            onPress={() => { live.current.saveNow(); live.current.clear(); newConversation(); }} />
          <IconButton round icon="time-outline" label="Conversation history" onPress={() => router.push('/history')} />
        </View>
      ),
    });
  }, [nav, newConversation]);

  function onChange(t: string) {
    setText(t);
    skipTypingFor.current = null;
    swappedText.current = null;
    if (savedRef.current && savedRef.current.original !== t.trim()) setSaved(null); // editing = a new translation
  }

  function swap() {
    Haptics.selectionAsync().catch(() => {});
    if (result && result.forText === text.trim()) {
      // Like Google: the translation becomes the new text, translated back.
      saveNow();
      const next = result.r.translation;
      skipTypingFor.current = next;
      swappedText.current = next.trim();
      runAfterSwap.current = next;
      setText(next);
      setSaved(null);
      setResult(null);
      setFrom(result.r.translationLang);
    } else {
      setFrom(to);
    }
  }
  // Translate the swapped text once `from` has updated.
  useEffect(() => {
    if (!runAfterSwap.current) return;
    const t = runAfterSwap.current;
    runAfterSwap.current = null;
    run(t);
  }, [from, run]);

  // ── Mic: what you say lands in the box, ready to edit ──
  async function onMic() {
    setError(null);
    try {
      // Listening with the phone's recognizer: a second tap ends it, and `dictate` below carries on
      if (dictating.current) { stopDictation(); return; }
      // Where the phone can write speech down itself, the words appear in the box as you say them
      if (!rec.recording && canDictate()) {
        saveNow();
        input.current?.blur();
        clear();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        dictating.current = true;
        setMic('listening');
        const end = await dictate(lang(from).locale, heard => { skipTypingFor.current = heard; setText(heard); });
        dictating.current = false;
        if (end.problem === 'denied') throw new Error('Microphone and speech recognition permission are needed to listen.');
        if (end.problem === undefined) {
          const said = end.text.trim();
          if (!said) throw new Error("Didn't catch that. Try again a little closer to the phone.");
          skipTypingFor.current = said;
          setText(said);
          setMic(null);
          await run(said, { saveAfter: true });
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          return;
        }
        // The phone can't recognize this language (or failed): record it and let the server write it down
        setText('');
      }
      if (!rec.recording) {
        saveNow();
        input.current?.blur();
        clear();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        await rec.start();
        setMic('listening');
        return;
      }
      const uri = await rec.stop();
      if (!uri) throw new Error('Nothing was recorded.');
      setMic('hearing');
      const heard = await transcribe(uri, nativeLang, targetLang);
      const said = heard.text.trim();
      if (!said) throw new Error("Didn't catch that. Try again a little closer to the phone.");
      skipTypingFor.current = said;
      setText(said);
      setMic(null);
      await run(said, { saveAfter: true });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      dictating.current = false;
      setMic(null);
      setError(e instanceof Error ? e.message : 'Microphone error.');
    }
  }

  // What the card under the box shows: the saved turn, or a draft while typing.
  const shown: Turn | null = saved ?? (result ? {
    id: 'draft', createdAt: 0, original: result.forText, originalLang: result.r.detectedLang,
    translation: result.r.translation, translationLang: result.r.translationLang,
    romanization: result.r.romanization, words: result.r.words, note: result.r.note, alternatives: result.r.alternatives,
  } : null);
  const earlier = (convo?.turns ?? []).filter(t => t.id !== saved?.id).slice().reverse();
  const listening = mic === 'listening';
  // Which of your two languages a side of the bar is: it stays true whichever way the bar is swapped.
  const roleOf = (code: string) => (code === nativeLang ? 'native' as const : 'target' as const);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      {/* From ⇄ To */}
      <View style={s.pair}>
        <Pressable style={s.pairSide} onPress={() => router.push({ pathname: '/settings', params: { side: roleOf(from) } })}
          accessibilityLabel={`Translating from ${lang(from).name}, ${ROLE[roleOf(from)]}. Change it`}>
          <Text style={s.pairText} numberOfLines={1}>{lang(from).flag} {lang(from).name}</Text>
          <Text style={[s.role, roleOf(from) === 'target' && { color: C.accent }]}>{ROLE[roleOf(from)].toUpperCase()}</Text>
        </Pressable>
        <Pressable style={s.swap} onPress={swap} accessibilityLabel="Swap languages" hitSlop={6}>
          <Ionicons name="swap-horizontal" size={24} color={C.accentInk} />
        </Pressable>
        <Pressable style={s.pairSide} onPress={() => router.push({ pathname: '/settings', params: { side: roleOf(to) } })}
          accessibilityLabel={`Translating to ${lang(to).name}, ${ROLE[roleOf(to)]}. Change it`}>
          <Text style={s.pairText} numberOfLines={1}>{lang(to).flag} {lang(to).name}</Text>
          <Text style={[s.role, roleOf(to) === 'target' && { color: C.accent }]}>{ROLE[roleOf(to)].toUpperCase()}</Text>
        </Pressable>
      </View>

      {lang(targetLang).romanize && <View style={{ alignItems: 'center', marginTop: 8 }}><RomanToggle /></View>}

      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: PAD, gap: S.md, paddingBottom: S.xl }}>
        {DEMO_MODE && (
          <Text style={s.demo}>Demo mode: no server is set up yet. Try typing "Where is the train station?"</Text>
        )}

        {/* The box: type here, or the mic fills it in */}
        <View style={[s.box, focused && { borderColor: C.accent }, listening && { borderColor: C.fresh }]}>
          {text.length > 0 && !mic && (
            <View style={s.clear}>
              <IconButton icon="close-circle" label="Clear" color={C.faint}
                onPress={() => { saveNow(); clear(); input.current?.focus(); }} />
            </View>
          )}
          {mic ? (
            <View style={s.listening}>
              {listening ? <View style={s.dot} /> : <ActivityIndicator color={C.accent} />}
              <Text style={s.listeningText}>{listening ? 'Listening… tap the mic when you finish' : 'Working out what you said…'}</Text>
              {/* What has been heard so far, as it is heard */}
              {listening && text ? <Text style={s.heard} accessibilityLiveRegion="polite">{text}</Text> : null}
            </View>
          ) : (
            <TextInput
              ref={input}
              value={text}
              onChangeText={onChange}
              placeholder={`Type in ${lang(from).name}, or tap the mic`}
              placeholderTextColor={C.faint}
              style={s.input}
              multiline
              submitBehavior="blurAndSubmit"
              returnKeyType="done"
              onSubmitEditing={saveNow}
              onFocus={() => { focusedRef.current = true; setFocused(true); }}
              onBlur={() => { focusedRef.current = false; setFocused(false); saveNow(); }}
              accessibilityLabel={`Text to translate, in ${lang(from).name}`}
            />
          )}
        </View>

        {/* The translation, live */}
        {pending && !shown && (
          <View style={s.pending}><ActivityIndicator color={C.accent} /><Text style={T.small}>Translating…</Text></View>
        )}
        {shown && (
          <View style={{ opacity: pending ? 0.55 : 1 }}>
            <TurnCard turn={shown} hideOriginal draft={!saved} />
          </View>
        )}
        {error && <Text style={s.error}>{error}</Text>}

        {/* Earlier in this conversation */}
        {!text && !mic && earlier.length === 0 && (
          <Empty icon="chatbubbles-outline" title="Type or speak"
            body="Every word you translate is saved, so you can study it later and see when a word is new to you." />
        )}
        {earlier.length > 0 && (
          <>
            <Text style={[T.label, { marginTop: 8 }]}>EARLIER IN THIS CONVERSATION</Text>
            {earlier.map(t => <TurnCard key={t.id} turn={t} />)}
          </>
        )}
      </ScrollView>

      {/* Camera · Mic · Conversation (tucked away while the keyboard is up) */}
      {!focused && (
        <View style={s.bottom}>
          <View style={s.micRow}>
            <Pressable style={s.tool} onPress={() => { saveNow(); router.push('/camera'); }} disabled={!!mic}
              accessibilityLabel="Camera translate">
              <Ionicons name="camera-outline" size={28} color={C.text} />
              <Text style={s.toolLabel}>Camera</Text>
            </Pressable>
            <Pressable onPress={onMic} disabled={mic === 'hearing'}
              accessibilityLabel={listening ? 'Stop and translate' : 'Speak'}
              style={[s.mic, listening && { backgroundColor: C.fresh }]}>
              {mic === 'hearing'
                ? <ActivityIndicator color={C.accentInk} size="large" />
                : <Ionicons name={listening ? 'stop' : 'mic'} size={40} color={C.accentInk} />}
            </Pressable>
            <Pressable style={s.tool} onPress={() => { saveNow(); router.push('/live'); }} disabled={!!mic}
              accessibilityLabel="Live conversation">
              <Ionicons name="people-outline" size={28} color={C.text} />
              <Text style={s.toolLabel}>Conversation</Text>
            </Pressable>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  pair: {
    flexDirection: 'row', alignItems: 'center', gap: S.sm, marginHorizontal: PAD, marginTop: S.xs,
    backgroundColor: C.card, borderRadius: R.full, minHeight: 64, paddingHorizontal: 6, borderWidth: 1, borderColor: C.border,
  },
  pairSide: { flex: 1, minHeight: TAP, alignItems: 'center', justifyContent: 'center' },
  role: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, color: C.textSoft, marginTop: 1 },
  pairText: { fontSize: 17, fontWeight: '700', color: C.text, paddingHorizontal: S.xs },
  swap: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  demo: { ...T.small, color: C.accent, textAlign: 'center' },
  box: {
    backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.border,
    paddingLeft: S.lg, paddingRight: 44, paddingVertical: S.md,
  },
  clear: { position: 'absolute', top: 2, right: 0, zIndex: 1 },
  input: {
    fontSize: 22, lineHeight: 30, color: C.text, minHeight: 96, textAlignVertical: 'top', paddingTop: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}),
  },
  listening: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, minHeight: 96, paddingVertical: 8 },
  heard: { width: '100%', fontSize: 22, lineHeight: 30, color: C.text },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.fresh },
  listeningText: { fontSize: 20, fontWeight: '600', color: C.text, flex: 1 },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center', padding: 12 },
  error: { color: C.danger, fontSize: 16, textAlign: 'center' },
  bottom: { paddingHorizontal: PAD, paddingVertical: S.md, alignItems: 'center' },
  micRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', alignSelf: 'stretch' },
  tool: { width: 96, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: R.lg },
  toolLabel: { fontSize: 12, fontWeight: '700', color: C.textSoft },
  mic: {
    width: 76, height: 76, borderRadius: 38, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center',
    shadowColor: C.accent, shadowOpacity: 0.4, shadowRadius: 16, elevation: 6,
  },
  micLabel: { ...T.small, color: C.text, textAlign: 'center' },
});
