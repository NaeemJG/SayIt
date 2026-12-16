import React, { useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R, T } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { translatePhoto } from '@/lib/api';
import { TurnCard } from '@/components/TurnCard';
import { Button } from '@/components/ui';
import type { Turn } from '@/lib/types';

type Stage = 'aim' | 'reading' | 'done';

/** Camera translate: point at a sign or menu, snap, and every piece of text comes back translated. */
export default function CameraScreen() {
  const insets = useSafeAreaInsets();
  const [perm, requestPerm] = useCameraPermissions();
  const cam = useRef<CameraView>(null);
  const { nativeLang, targetLang, addTurn } = useApp();
  const [stage, setStage] = useState<Stage>('aim');
  const [photo, setPhoto] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function read(uri: string) {
    setPhoto(uri);
    setStage('reading');
    setError(null);
    try {
      // Shrink before sending: text stays readable and the upload is quick.
      const small = await manipulateAsync(uri, [{ resize: { width: 1400 } }], {
        compress: 0.7, format: SaveFormat.JPEG, base64: true,
      });
      if (!small.base64) throw new Error('Could not read the photo.');
      const blocks = await translatePhoto(small.base64, nativeLang, targetLang);
      // Every piece goes into the conversation, so its words are tracked like anything else you translate.
      setTurns(blocks.map(b => addTurn(b)));
      setStage('done');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setStage('done');
    }
  }

  async function snap() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const pic = await cam.current?.takePictureAsync({ quality: 0.9 });
    if (pic?.uri) read(pic.uri);
  }

  async function pickFromPhotos() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (!r.canceled && r.assets[0]?.uri) read(r.assets[0].uri);
  }

  const again = () => { setStage('aim'); setPhoto(null); setTurns([]); setError(null); };

  const closeBtn = (
    <Pressable onPress={() => router.back()} style={[s.close, { top: insets.top + 8 }]} accessibilityLabel="Close camera">
      <Ionicons name="close" size={28} color={C.text} />
    </Pressable>
  );

  // ── Results ──
  if (stage !== 'aim' && photo) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        <View style={{ height: stage === 'reading' ? '100%' : '34%' }}>
          <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          {stage === 'reading' && (
            <View style={s.reading}>
              <ActivityIndicator size="large" color={C.accent} />
              <Text style={s.readingText}>Reading the text…</Text>
            </View>
          )}
          {closeBtn}
        </View>
        {stage === 'done' && (
          <>
            <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
              {error ? (
                <Text style={s.error}>{error}</Text>
              ) : turns.length === 0 ? (
                <Text style={[T.body, { textAlign: 'center', color: C.text }]}>
                  I couldn't find any text. Try getting closer, with the words flat and in focus.
                </Text>
              ) : (
                <>
                  <Text style={T.label}>FOUND {turns.length} {turns.length === 1 ? 'PIECE' : 'PIECES'} OF TEXT</Text>
                  {turns.map(t => <TurnCard key={t.id} turn={t} />)}
                </>
              )}
            </ScrollView>
            <View style={[s.footer, { paddingBottom: insets.bottom + 12 }]}>
              <Button label="Take another" icon="camera" kind="secondary" onPress={again} style={{ flex: 1 }} />
              <Button label="Done" icon="checkmark" onPress={() => router.back()} style={{ flex: 1 }} />
            </View>
          </>
        )}
      </View>
    );
  }

  // ── Permission ──
  if (!perm?.granted) {
    return (
      <View style={[s.center, { paddingTop: insets.top }]}>
        <Ionicons name="camera-outline" size={56} color={C.accent} />
        <Text style={[T.title, { textAlign: 'center' }]}>Translate what you see</Text>
        <Text style={[T.body, { textAlign: 'center' }]}>
          Point your camera at a sign, menu or label and I'll translate it.
        </Text>
        <Button label="Allow camera" icon="camera" onPress={requestPerm} style={{ alignSelf: 'stretch' }} />
        <Button label="Choose a photo instead" icon="images-outline" kind="secondary" onPress={pickFromPhotos}
          style={{ alignSelf: 'stretch' }} />
        {closeBtn}
      </View>
    );
  }

  // ── Viewfinder ──
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" />
      {closeBtn}
      <Text style={[s.aimHint, { top: insets.top + 18 }]}>Point at a sign, menu or label</Text>
      <View style={[s.controls, { paddingBottom: insets.bottom + 24 }]}>
        <Pressable onPress={pickFromPhotos} style={s.side} accessibilityLabel="Choose a photo">
          <Ionicons name="images-outline" size={28} color={C.text} />
        </Pressable>
        <Pressable onPress={snap} style={s.shutter} accessibilityLabel="Take photo and translate">
          <View style={s.shutterInner} />
        </Pressable>
        <View style={s.side} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  close: {
    position: 'absolute', left: 14, width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center',
  },
  aimHint: {
    position: 'absolute', alignSelf: 'center', color: '#fff', fontSize: 16, fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.full, overflow: 'hidden',
  },
  controls: {
    position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-around', paddingTop: 20,
  },
  side: {
    width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  shutter: {
    width: 84, height: 84, borderRadius: 42, borderWidth: 5, borderColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  shutterInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.accent },
  reading: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', gap: 14 },
  readingText: { color: '#fff', fontSize: 19, fontWeight: '700' },
  error: { color: C.danger, fontSize: 16, textAlign: 'center' },
  footer: { flexDirection: 'row', gap: 10, padding: 14, borderTopWidth: 1, borderTopColor: C.border },
  center: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
});
