// Polyoke's calm slate night: one blue for things to tap, green for what is going
// well, purple for words you are learning, coral for new ones. Anything the learner
// has to READ uses text / textSoft, never `faint`.
export const C = {
  bg: '#0D1117',
  card: '#161B22',
  cardRaised: '#21262D',
  border: '#30363D',
  line: '#21262D', // hairlines between rows inside a card
  text: '#E6EDF3',
  textSoft: '#C7D0DA',
  faint: '#8B949E', // labels and icons only
  accent: '#58A6FF', // speak / act
  accentSoft: '#58A6FF24', // tinted backgrounds behind accent text
  accentInk: '#0D1117', // words and icons on a blue fill
  learning: '#BC8CFF', // purple
  known: '#3FB950',
  fresh: '#F78166', // "new" words
  danger: '#F85149',
  gold: '#E3B341',
};

/** One spacing scale for every screen. */
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
/** Padding at the edges of every screen. */
export const PAD = 16;

// Every style has a line height, so long lines wrap evenly and nothing gets clipped.
export const T = {
  hero: { fontSize: 32, lineHeight: 38, fontWeight: '800' as const, letterSpacing: -0.6, color: C.text },
  big: { fontSize: 26, lineHeight: 32, fontWeight: '800' as const, letterSpacing: -0.4, color: C.text },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '800' as const, letterSpacing: -0.3, color: C.text },
  sub: { fontSize: 17, lineHeight: 23, fontWeight: '700' as const, color: C.text },
  body: { fontSize: 16, lineHeight: 23, color: C.textSoft },
  small: { fontSize: 14, lineHeight: 19, color: C.textSoft },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '800' as const, color: C.faint, letterSpacing: 0.8 },
};

export const R = { sm: 10, md: 14, lg: 20, xl: 26, full: 999 };

/** The faint blue haze at the top of every page, as on polyoke.app. */
export const GLOW = ['#58A6FF17', '#58A6FF00'] as const;

/** A faint coloured shadow under something that matters (none on Android, where it comes out grey). */
export const glow = (color: string) => ({
  shadowColor: color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 14, elevation: 0,
});
export const TAP = 48; // minimum touch size
