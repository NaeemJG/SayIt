import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/constants/theme';
import { AppHeader } from '@/components/AppHeader';
import { IconButton } from '@/components/ui';

/** X in the corner of pop-up windows. */
const closeButton = (label: string) => () => (
  <IconButton round icon="close" label={label} onPress={() => router.back()} />
);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          header: props => <AppHeader {...props} />,
          contentStyle: { backgroundColor: C.bg },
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
