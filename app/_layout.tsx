import { Pressable } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/constants/theme';
import { HeaderGlow } from '@/components/HeaderGlow';

/** X in the corner of pop-up windows. */
const closeButton = (label: string) => () => (
  <Pressable onPress={() => router.back()} accessibilityLabel={label} hitSlop={8}
    style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginLeft: -6 }}>
    <Ionicons name="close" size={28} color={C.text} />
  </Pressable>
);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: C.bg },
          headerBackground: () => <HeaderGlow />,
          headerTintColor: C.text,
          headerTitleStyle: { fontSize: 19, fontWeight: '800' },
          contentStyle: { backgroundColor: C.bg },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: 'Languages', presentation: 'modal', headerLeft: closeButton('Close without saving') }} />
        <Stack.Screen name="save-phrase" options={{ title: 'Save to my phrases', presentation: 'modal', headerLeft: closeButton('Cancel') }} />
        <Stack.Screen name="history" options={{ title: 'Conversations' }} />
        <Stack.Screen name="conversation/[id]" options={{ title: 'Conversation' }} />
        <Stack.Screen name="list/[id]" options={{ title: '' }} />
        <Stack.Screen name="lesson/[id]" options={{ title: 'Lesson', presentation: 'fullScreenModal' }} />
        <Stack.Screen name="review" options={{ title: "Today's practice", presentation: 'fullScreenModal' }} />
        <Stack.Screen name="word/[key]" options={{ title: 'Word' }} />
        <Stack.Screen name="alphabet" options={{ title: 'Letters', presentation: 'fullScreenModal' }} />
        <Stack.Screen name="camera" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        <Stack.Screen name="live" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
