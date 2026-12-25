import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'sayit-device';
let cached: Promise<string> | null = null;

/**
 * A random id made once per install and kept on the phone. The server counts
 * daily usage by it (supabase/functions/_shared/limits.ts). It says nothing
 * about who you are, and it is not sent anywhere else.
 */
export function deviceId(): Promise<string> {
  cached ??= (async () => {
    const saved = await AsyncStorage.getItem(KEY).catch(() => null);
    if (saved) return saved;
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    const id = Array.from({ length: 24 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    await AsyncStorage.setItem(KEY, id).catch(() => {});
    return id;
  })();
  return cached;
}
