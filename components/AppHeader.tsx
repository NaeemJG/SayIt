import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, GLOW, PAD, S } from '@/constants/theme';
import { IconButton } from './ui';

/**
 * The header of every page, drawn by the app. The system header put its own grey
 * capsule behind the back, close and bin buttons; here they are the app's round
 * blue buttons. Give it to a navigator as `header: props => <AppHeader {...props} />`.
 * `big`: the tab pages, with a larger title on the left.
 */
export function AppHeader({ options, back, navigation, big }: {
  options: {
    title?: string;
    headerLeft?: (props: any) => React.ReactNode;
    headerRight?: (props: any) => React.ReactNode;
  };
  back?: unknown;
  navigation: { goBack: () => void };
  big?: boolean;
}) {
  const top = useSafeAreaInsets().top;
  const left = options.headerLeft
    ? options.headerLeft({ canGoBack: !!back, tintColor: C.accent })
    : back ? <IconButton round icon="chevron-back" label="Back" onPress={navigation.goBack} /> : null;
  const right = options.headerRight?.({ canGoBack: !!back, tintColor: C.accent });
  return (
    <View style={[s.bar, { paddingTop: top + S.sm }]}>
      <LinearGradient colors={GLOW} style={StyleSheet.absoluteFill} />
      {left}
      <Text style={[s.title, big && s.big]} numberOfLines={1} accessibilityRole="header">{options.title ?? ''}</Text>
      {right ? <View style={s.right}>{right}</View> : null}
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: S.md, minHeight: 56, paddingHorizontal: PAD, paddingBottom: S.sm, backgroundColor: C.bg },
  title: { flex: 1, fontSize: 19, fontWeight: '800', color: C.text },
  big: { fontSize: 26, letterSpacing: -0.5 },
  right: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
});
