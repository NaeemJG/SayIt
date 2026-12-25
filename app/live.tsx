import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';
import { C, T } from '@/constants/theme';
import { lang, TAP_TO_SPEAK } from '@/constants/languages';
import { useApp } from '@/store/useAppStore';
import { ApiError, transcribe, translate } from '@/lib/api';
import { speakAndWait, stopSpeaking } from '@/lib/speech';
import type { Turn } from '@/lib/types';

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking';
type Who = 'me' | 'them' | 'auto';

// Voice detection: the recorder reports loudness in dB (about -160 silent … 0 loud).
const VOICE_ABOVE_FLOOR = 14; // this much louder than the room = someone is talking
const SILENCE_MS = 1300; // stop this long after they finish
const GIVE_UP_MS = 12000; // nobody spoke
const MAX_MS = 30000;

/**
 * Live conversation, face to face. The phone lies between two people: the top half faces the other person
 * (upside down, in their language), the bottom half faces you. Each side has its own mic; with Auto on,
 * the phone keeps listening, works out who spoke, translates and says it out loud.
 */
export default function LiveScreen() {
  const insets = useSafeAreaInsets();
  const { nativeLang, targetLang, addTurn, newConversation, conversations, activeConversationId, showRomanization } = useApp();
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const rs = useAudioRecorderState(recorder, 120);

  const [phase, setPhase] = useState<Phase>('idle');
  const [who, setWho] = useState<Who>('me');
  const [auto, setAuto] = useState(false);
  const [last, setLast] = useState<Turn | null>(null);
  const [error, setError] = useState<string | null>(null);

  const alive = useRef(true);
  const autoRef = useRef(auto);
  autoRef.current = auto;
  const vad = useRef({ start: 0, lastVoice: 0, heard: false, floor: 0, finishing: false });

  // Start a fresh conversation for this chat, unless the current one is still empty.
  useEffect(() => {
    const current = conversations.find(c => c.id === activeConversationId);
    if (current && current.turns.length > 0) newConversation();
    return () => {
      alive.current = false;
      stopSpeaking();
      recorder.stop().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const listen = useCallback(async (speaker: Who) => {
    setError(null);
    stopSpeaking();
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) { setError('Microphone permission is needed.'); return; }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    vad.current = { start: Date.now(), lastVoice: 0, heard: false, floor: 0, finishing: false };
    setWho(speaker);
    setPhase('listening');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [recorder]);

  const finish = useCallback(async (keep: boolean) => {
    if (vad.current.finishing) return;
    vad.current.finishing = true;
    const speaker = who;
    await recorder.stop().catch(() => {});
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
    const uri = recorder.uri;
    if (!alive.current) return;
    if (!keep || !uri) {
      // Nobody spoke: in Auto keep waiting, otherwise go back to idle.
      if (autoRef.current) listen('auto'); else setPhase('idle');
      return;
    }
    setPhase('thinking');
    try {
      const expect = speaker === 'me' ? nativeLang : speaker === 'them' ? targetLang : undefined;
      const heard = await transcribe(uri, nativeLang, targetLang, expect);
      if (!heard.text.trim()) throw new Error("Didn't catch that.");
      const r = await translate(heard.text, nativeLang, targetLang, expect ?? heard.language);
      const turn = addTurn({
        original: heard.text.trim(), originalLang: r.detectedLang, translation: r.translation,
        translationLang: r.translationLang, romanization: r.romanization, words: r.words, note: r.note, alternatives: r.alternatives,
      });
      if (!alive.current) return;
      setLast(turn);
      setPhase('speaking');
      await speakAndWait(turn.translation, turn.translationLang);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      // A used-up daily limit won't come back by trying again: stop hands-free mode.
      if (e instanceof ApiError && e.limited) { autoRef.current = false; setAuto(false); }
    }
    if (!alive.current) return;
    if (autoRef.current) listen('auto'); else setPhase('idle');
  }, [who, recorder, nativeLang, targetLang, addTurn, listen]);

  // Stop by itself when the speaker goes quiet.
  useEffect(() => {
    if (phase !== 'listening') return;
    const v = vad.current;
    const now = Date.now();
    const m = rs.metering;
    if (typeof m === 'number' && m > -159) {
      // The quietest level so far is the room's background noise.
      v.floor = v.floor === 0 ? m : Math.min(v.floor + 0.15, m);
      if (m > v.floor + VOICE_ABOVE_FLOOR) { v.heard = true; v.lastVoice = now; }
      if (v.heard && now - v.lastVoice > SILENCE_MS) { finish(true); return; }
    }
    if (!v.heard && now - v.start > GIVE_UP_MS) { finish(false); return; }
    if (now - v.start > MAX_MS) finish(true);
  }, [rs, phase, finish]);

  const tapMic = (speaker: Who) => {
    if (phase === 'listening') { finish(true); return; } // tap again to stop early
    if (phase === 'idle') listen(speaker);
  };

  const toggleAuto = (on: boolean) => {
    setAuto(on);
    if (on && phase === 'idle') listen('auto');
    if (!on && phase === 'listening' && who === 'auto') {
      vad.current.finishing = true;
      recorder.stop().catch(() => {});
      setPhase('idle');
    }
  };

  /** The line each side reads: always in that side's own language. */
  const lineFor = (code: string) => {
    if (!last) return null;
    return last.originalLang === code ? last.original : last.translation;
  };

  const Half = ({ side }: { side: 'me' | 'them' }) => {
    const code = side === 'me' ? nativeLang : targetLang;
    const l = lang(code);
    const line = lineFor(code);
    const active = phase === 'listening' && (who === side || who === 'auto');
    const busy = phase === 'thinking' || phase === 'speaking';
    const level = typeof rs.metering === 'number' && active ? Math.max(0, Math.min(1, (rs.metering + 60) / 50)) : 0;
    return (
      <View style={[s.half, side === 'them' && s.flipped, side === 'them' ? s.themBg : s.meBg]}>
        <ScrollView style={{ flex: 1, alignSelf: 'stretch' }} contentContainerStyle={s.lineWrap}>
          {line ? (
            <>
              <Text style={s.line}>{line}</Text>
              {side === 'me' && lineFor(targetLang) ? (
                <View style={s.learn}>
                  <Text style={s.learnLine}>{lineFor(targetLang)}</Text>
                  {showRomanization && last?.romanization ? <Text style={s.learnRoman}>{last.romanization}</Text> : null}
                </View>
              ) : null}
            </>
          ) : (
            <Text style={s.placeholder}>{side === 'them' ? TAP_TO_SPEAK[code] ?? 'Tap and speak' : 'Tap your mic and speak'}</Text>
          )}
        </ScrollView>
        <View style={s.micRow}>
          <Text style={s.langName}>{l.flag} {l.native ?? l.name}</Text>
          <Pressable onPress={() => tapMic(side)} disabled={busy || (auto && phase === 'listening')}
            accessibilityLabel={`${side === 'me' ? 'You' : 'They'} speak ${l.name}`}
            style={[s.mic, active && { backgroundColor: C.fresh, transform: [{ scale: 1 + level * 0.18 }] },
              busy && { opacity: 0.5 }]}>
            {busy && (who === side || who === 'auto') && phase === 'thinking'
              ? <ActivityIndicator color={C.accentInk} />
              : <Ionicons name={active ? 'stop' : 'mic'} size={34} color={C.accentInk} />}
          </Pressable>
        </View>
      </View>
    );
  };

  const status =
    phase === 'listening' ? (who === 'auto' ? 'Listening to both of you…' : 'Listening… stops when you pause')
    : phase === 'thinking' ? 'Translating…'
    : phase === 'speaking' ? 'Speaking…'
    : auto ? 'Auto is on' : 'Tap a mic to speak';

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <Half side="them" />
      <View style={s.bar}>
        <Pressable onPress={() => router.back()} style={s.barBtn} accessibilityLabel="Close live conversation">
          <Ionicons name="close" size={26} color={C.text} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={s.status}>{status}</Text>
          {error && <Text style={s.error}>{error}</Text>}
        </View>
        <View style={s.autoBox}>
          <Text style={s.autoLabel}>Auto</Text>
          <Switch value={auto} onValueChange={toggleAuto}
            trackColor={{ true: C.accent, false: C.border }} thumbColor={C.text} />
        </View>
      </View>
      <Half side="me" />
    </View>
  );
}

const s = StyleSheet.create({
  half: { flex: 1, padding: 18, gap: 12 },
  flipped: { transform: [{ rotate: '180deg' }] },
  themBg: { backgroundColor: C.card },
  meBg: { backgroundColor: C.bg },
  lineWrap: { flexGrow: 1, justifyContent: 'center' },
  line: { fontSize: 28, lineHeight: 36, fontWeight: '700', color: C.text },
  placeholder: { fontSize: 24, fontWeight: '600', color: C.textSoft, textAlign: 'center' },
  micRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  langName: { fontSize: 18, fontWeight: '700', color: C.text },
  mic: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center',
  },
  bar: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 8,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.border, backgroundColor: C.bg,
  },
  barBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  status: { ...T.small, color: C.text, fontWeight: '700' },
  error: { color: C.danger, fontSize: 14, marginTop: 2 },
  autoBox: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 6 },
  autoLabel: { fontSize: 15, fontWeight: '700', color: C.text },
  learn: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border, gap: 4 },
  learnLine: { fontSize: 19, fontWeight: '600', color: C.learning },
  learnRoman: { fontSize: 16, color: C.textSoft, fontStyle: 'italic' },
});
