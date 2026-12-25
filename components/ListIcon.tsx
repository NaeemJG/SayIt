import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * A situation's icon, in Polyoke's style: a line-free glyph in one colour on a
 * soft tint of that colour. Lists store an emoji (it was shown as one before);
 * each emoji maps to an icon here, so saved lists keep theirs.
 */
export const LIST_ICONS: { key: string; icon: IconName; color: string; label: string }[] = [
  { key: '🚉', icon: 'train', color: C.accent, label: 'Getting around' },
  { key: '☕', icon: 'cafe', color: C.gold, label: 'Café' },
  { key: '🛒', icon: 'cart', color: C.known, label: 'Shopping' },
  { key: '👋', icon: 'chatbubbles', color: C.learning, label: 'Small talk' },
  { key: '🏠', icon: 'home', color: C.accent, label: 'Home' },
  { key: '💼', icon: 'briefcase', color: C.gold, label: 'Work' },
  { key: '🏥', icon: 'medkit', color: C.fresh, label: 'Health' },
  { key: '🍽️', icon: 'restaurant', color: C.fresh, label: 'Eating out' },
  { key: '🏋️', icon: 'barbell', color: C.known, label: 'Gym' },
  { key: '❤️', icon: 'heart', color: C.fresh, label: 'Loved ones' },
  { key: '🎉', icon: 'sparkles', color: C.learning, label: 'Going out' },
  { key: '⭐', icon: 'star', color: C.gold, label: 'Favourites' },
];

const plain = (emoji: string) => emoji.replace(/\uFE0F/g, '');
export const listIcon = (emoji: string | undefined) =>
  LIST_ICONS.find(i => plain(i.key) === plain(emoji ?? '')) ?? LIST_ICONS[LIST_ICONS.length - 1];

export function ListIcon({ emoji, size = 46, selected }: { emoji?: string; size?: number; selected?: boolean }) {
  const { icon, color } = listIcon(emoji);
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
      backgroundColor: color + '24', borderWidth: selected ? 2 : 1, borderColor: color + (selected ? 'FF' : '66'),
    }}>
      <Ionicons name={icon} size={Math.round(size * 0.52)} color={color} />
    </View>
  );
}
