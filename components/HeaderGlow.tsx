import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, GLOW } from '@/constants/theme';

/** The faint blue haze at the top of every page, as in Polyoke. */
export function HeaderGlow() {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <LinearGradient colors={GLOW} style={StyleSheet.absoluteFill} />
    </View>
  );
}
