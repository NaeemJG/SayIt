import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '@/constants/theme';
import { HeaderGlow } from '@/components/HeaderGlow';
import { useApp } from '@/store/useAppStore';
import { isDue } from '@/lib/srs';

type IconName = keyof typeof Ionicons.glyphMap;

/** As in Polyoke: the tab you are on turns blue, on a soft blue pill. */
function tabIcon(on: IconName, off: IconName) {
  return ({ color, focused }: { color: unknown; focused: boolean }) => (
    <View style={[s.slot, focused && s.pill]}>
      <Ionicons name={focused ? on : off} size={24} color={focused ? C.accent : (color as string)} />
    </View>
  );
}

export default function TabsLayout() {
  const due = useApp(st => st.cards.filter(c => c.lang === st.targetLang && isDue(c)).length);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.bg },
        headerBackground: () => <HeaderGlow />,
        headerTintColor: C.text,
        headerTitleStyle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: C.bg },
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.border, borderTopWidth: 1, height: 68, paddingTop: 6 },
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.faint,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700', marginTop: 2 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Translate', tabBarIcon: tabIcon('mic', 'mic-outline') }} />
      <Tabs.Screen name="phrases" options={{ title: 'My Phrases', tabBarIcon: tabIcon('star', 'star-outline') }} />
      <Tabs.Screen
        name="today"
        options={{ title: 'Today', tabBarIcon: tabIcon('flame', 'flame-outline'), tabBarBadge: due > 0 ? due : undefined,
          tabBarBadgeStyle: { backgroundColor: C.fresh, color: C.accentInk, fontWeight: '800' } }}
      />
      <Tabs.Screen name="words" options={{ title: 'Words', tabBarIcon: tabIcon('library', 'library-outline') }} />
    </Tabs>
  );
}

const s = StyleSheet.create({
  slot: { width: 56, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pill: { backgroundColor: C.accent + '24' },
});
