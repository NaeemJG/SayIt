import { Alert, Platform } from 'react-native';

/** Ask before doing something you can't undo (quitting a lesson, deleting). */
export function confirm(title: string, message: string, yesLabel: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message ? `${title}\n\n${message}` : title)) onYes();
    return;
  }
  Alert.alert(title, message || undefined, [
    { text: 'Keep going', style: 'cancel' },
    { text: yesLabel, style: 'destructive', onPress: onYes },
  ]);
}
