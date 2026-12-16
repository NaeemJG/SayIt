import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '@/constants/theme';
import { useApp } from '@/store/useAppStore';
import { isDue } from '@/lib/srs';

export default function TabsLayout() {
  const due = useApp(s => s.cards.filter(c => c.lang === s.targetLang && isDue(c)).length);
  const icon = (name: keyof typeof Ionicons.glyphMap) =>
    ({ color, size }: { color: unknown; size: number }) => <Ionicons name={name} color={color as string} size={size + 2} />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.bg },
        headerTintColor: C.text,
        headerTitleStyle: { fontSize: 24, fontWeight: '800' },
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: C.bg },
        tabBarStyle: { backgroundColor: C.bg, borderTopColor: C.line, borderTopWidth: 1, height: 64, paddingTop: 6 },
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.textSoft,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Translate', tabBarIcon: icon('mic') }} />
      <Tabs.Screen name="phrases" options={{ title: 'My Phrases', tabBarIcon: icon('star') }} />
      <Tabs.Screen
        name="today"
        options={{ title: 'Today', tabBarIcon: icon('flame'), tabBarBadge: due > 0 ? due : undefined,
          tabBarBadgeStyle: { backgroundColor: C.fresh, color: C.text } }}
      />
      <Tabs.Screen name="words" options={{ title: 'Words', tabBarIcon: icon('library') }} />
    </Tabs>
  );
}
