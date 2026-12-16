// Warm dark theme. Anything the learner has to READ uses text / textSoft, never `faint`.
export const C = {
  bg: '#12100E',
  card: '#1C1916',
  cardRaised: '#26221E',
  border: '#3A342D',
  line: '#2B2621', // hairlines between rows inside a card
  text: '#F5EFE6',
  textSoft: '#D6CCBF',
  faint: '#8C8276', // labels and icons only
  accent: '#F5A524', // speak / act
  accentSoft: '#3A2A10', // tinted backgrounds behind accent text
  accentInk: '#1A1206',
  learning: '#3FB6C8', // teal
  known: '#5CC97B',
  fresh: '#FF7A59', // "new" words
  danger: '#F2545B',
};

/** One spacing scale for every screen. */
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
/** Padding at the edges of every screen. */
export const PAD = 16;

// Every style has a line height, so long lines wrap evenly and nothing gets clipped.
export const T = {
  hero: { fontSize: 28, lineHeight: 36, fontWeight: '800' as const, color: C.text },
  big: { fontSize: 24, lineHeight: 31, fontWeight: '700' as const, color: C.text },
  title: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const, color: C.text },
  sub: { fontSize: 17, lineHeight: 23, fontWeight: '600' as const, color: C.text },
  body: { fontSize: 16, lineHeight: 23, color: C.textSoft },
  small: { fontSize: 14, lineHeight: 19, color: C.textSoft },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '800' as const, color: C.faint, letterSpacing: 0.8 },
};

export const R = { sm: 10, md: 14, lg: 18, full: 999 };
export const TAP = 48; // minimum touch size
