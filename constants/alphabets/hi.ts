import { Alphabet, L, Letter, row } from './types';

const tips = (list: Record<string, string>) => (g: string): Partial<Letter> => (list[g] ? { tip: list[g] } : {});
/** A vowel sign is said on its own as the vowel it stands for */
const sign = (g: string, say: string, speak: string, tip: string, eg: [string, string, string]): Letter =>
  L(g, say, { speak, tip, eg });

/**
 * Hindi: Devanagari. Each consonant carries a short "a" of its own; a vowel
 * sign written on it changes that vowel. The signs come early, so that real
 * words can be read. Sounds are a simple spelling, as under the lyrics.
 */
export const HINDI: Alphabet = {
  code: 'hi',
  name: 'Devanagari',
  about: 'Hindi letters hang from a line along the top. Every consonant has a short "a" built in: क is "ka". A vowel sign on the letter changes it: की is "kee".',
  write: true,
  hear: true,
  groups: [
    {
      id: 'hi-v1', section: 'Vowels',
      letters: row('अ आ इ ई उ ऊ', 'a aa i ee u oo', tips({
        'अ': 'short, as in "about"', 'इ': 'short, as in "sit"', 'उ': 'short, as in "put"',
      })),
      words: [['आई', 'aaee', 'came']],
    },
    {
      id: 'hi-v2',
      letters: [
        L('ए', 'e', { tip: 'as in "they"' }),
        L('ऐ', 'ai', { tip: 'as in "cat", a little longer' }),
        L('ओ', 'o', { tip: 'as in "go"' }),
        L('औ', 'au', { tip: 'as in "saw"' }),
        L('अं', 'an', { tip: 'the dot on top is a sound through the nose' }),
      ],
      words: [['आओ', 'aao', 'come'], ['आई', 'aaee', 'came']],
    },
    {
      id: 'hi-c1', section: 'Consonants',
      letters: [
        L('क', 'ka'),
        L('ख', 'kha', { tip: '"k" with a puff of air' }),
        L('ग', 'ga'),
        L('घ', 'gha', { tip: '"g" with a puff of air' }),
        sign('ा', 'aa', 'आ', 'vowel sign: written after the letter', ['का', 'kaa', 'of']),
      ],
      words: [['का', 'kaa', 'of'], ['आग', 'aag', 'fire'], ['गा', 'gaa', 'sing'], ['खा', 'khaa', 'eat']],
    },
    {
      id: 'hi-c2',
      letters: [
        L('च', 'cha'),
        L('छ', 'chha', { tip: '"ch" with a puff of air' }),
        L('ज', 'ja'),
        L('झ', 'jha', { tip: '"j" with a puff of air' }),
        sign('ि', 'i', 'इ', 'vowel sign: written before the letter, said after it', ['कि', 'ki', 'that']),
      ],
      words: [['आज', 'aaj', 'today'], ['चाचा', 'chaachaa', 'uncle'], ['जग', 'jag', 'world'], ['कि', 'ki', 'that']],
    },
    {
      id: 'hi-c3',
      letters: [
        L('त', 'ta', { tip: 'soft: the tongue touches the teeth' }),
        L('थ', 'tha', { tip: 'soft "t" with a puff of air' }),
        L('द', 'da', { tip: 'soft: the tongue touches the teeth' }),
        L('ध', 'dha', { tip: 'soft "d" with a puff of air' }),
        L('न', 'na'),
      ],
      words: [['नाच', 'naach', 'dance'], ['दिन', 'din', 'day'], ['तन', 'tan', 'body'], ['गाना', 'gaanaa', 'song'], ['खाना', 'khaanaa', 'food'], ['जान', 'jaan', 'life / darling'], ['नाक', 'naak', 'nose']],
    },
    {
      id: 'hi-s1', section: 'Vowel signs',
      letters: [
        sign('ी', 'ee', 'ई', 'vowel sign: written after the letter', ['नदी', 'nadee', 'river']),
        sign('ु', 'u', 'उ', 'vowel sign: a hook under the letter', ['कुछ', 'kuchh', 'something']),
        sign('ू', 'oo', 'ऊ', 'vowel sign: a hook under the letter, turned the other way', ['जादू', 'jaadoo', 'magic']),
        sign('े', 'e', 'ए', 'vowel sign: one stroke over the letter', ['देख', 'dekh', 'look']),
        sign('ो', 'o', 'ओ', 'vowel sign: a line after the letter with a stroke on top', ['दो', 'do', 'two']),
      ],
      words: [['नदी', 'nadee', 'river'], ['दो', 'do', 'two'], ['जादू', 'jaadoo', 'magic'], ['देख', 'dekh', 'look'], ['कुछ', 'kuchh', 'something'], ['नीचे', 'neeche', 'below']],
    },
    {
      id: 'hi-c4', section: 'More consonants',
      letters: [
        L('प', 'pa'),
        L('फ', 'pha', { tip: '"p" with a puff of air' }),
        L('ब', 'ba'),
        L('भ', 'bha', { tip: '"b" with a puff of air' }),
        L('म', 'ma'),
      ],
      words: [['मन', 'man', 'mind'], ['पानी', 'paanee', 'water'], ['बात', 'baat', 'talk'], ['भी', 'bhee', 'also'], ['नाम', 'naam', 'name'], ['कम', 'kam', 'less']],
    },
    {
      id: 'hi-c5',
      letters: [
        L('य', 'ya'),
        L('र', 'ra'),
        L('ल', 'la'),
        L('व', 'va', { tip: 'between "v" and "w"' }),
        L('ह', 'ha'),
      ],
      words: [['दिल', 'dil', 'heart'], ['रात', 'raat', 'night'], ['हम', 'ham', 'we'], ['यार', 'yaar', 'friend'], ['मेरा', 'meraa', 'my'], ['तेरा', 'teraa', 'your'], ['याद', 'yaad', 'memory'], ['हवा', 'havaa', 'wind']],
    },
    {
      id: 'hi-c6',
      letters: [
        L('स', 'sa'),
        L('श', 'sha'),
        L('ष', 'sha', { tip: 'with the tongue curled back: rare' }),
        sign('ै', 'ai', 'ऐ', 'vowel sign: two strokes over the letter', ['है', 'hai', 'is']),
        sign('ौ', 'au', 'औ', 'vowel sign: a line after the letter with two strokes on top', ['और', 'aur', 'and']),
        L('ं', 'n', { tip: 'a dot on top: a sound through the nose', speak: 'अं', eg: ['नहीं', 'naheen', 'not'] }),
      ],
      words: [['सब', 'sab', 'all'], ['शाम', 'shaam', 'evening'], ['मैं', 'main', 'I'], ['है', 'hai', 'is'], ['नहीं', 'naheen', 'not'], ['और', 'aur', 'and'], ['साथ', 'saath', 'with'], ['खुशी', 'khushee', 'happiness']],
    },
    {
      id: 'hi-c7',
      letters: [
        L('ट', 'ta', { tip: 'hard: the tongue curled back' }),
        L('ठ', 'tha', { tip: 'hard "t" with a puff of air' }),
        L('ड', 'da', { tip: 'hard: the tongue curled back' }),
        L('ढ', 'dha', { tip: 'hard "d" with a puff of air' }),
        L('ण', 'na', { tip: 'hard: the tongue curled back' }),
      ],
      words: [['ठीक', 'theek', 'fine'], ['डर', 'dar', 'fear'], ['ढोल', 'dhol', 'drum'], ['छोटा', 'chhotaa', 'small'], ['टूटा', 'tootaa', 'broken']],
    },
    {
      id: 'hi-x1', section: 'Marks and joined letters',
      letters: [
        L('ँ', 'nasal', { tip: 'a moon and dot on top: the vowel is said through the nose', speak: 'माँ', eg: ['माँ', 'maan', 'mother'] }),
        L('्', 'no vowel', { tip: 'a stroke under the letter: its "a" is dropped', speak: 'क्या', eg: ['क्या', 'kyaa', 'what'] }),
        L('ड़', 'ra', { tip: 'ड with a dot: an "r" with a flap of the tongue', eg: ['बड़ा', 'baraa', 'big'] }),
        L('ज़', 'za', { tip: 'ज with a dot', eg: ['ज़िंदगी', 'zindagee', 'life'] }),
        L('फ़', 'fa', { tip: 'फ with a dot', eg: ['सफ़र', 'safar', 'journey'] }),
      ],
      words: [['माँ', 'maan', 'mother'], ['हाँ', 'haan', 'yes'], ['क्या', 'kyaa', 'what'], ['बड़ा', 'baraa', 'big'], ['ज़िंदगी', 'zindagee', 'life'], ['सफ़र', 'safar', 'journey'], ['लड़की', 'larkee', 'girl']],
    },
    {
      id: 'hi-x2',
      letters: [
        L('क्ष', 'ksha', { tip: 'क + ष joined', eg: ['क्षमा', 'kshamaa', 'forgiveness'] }),
        L('त्र', 'tra', { tip: 'त + र joined', eg: ['मित्र', 'mitr', 'friend'] }),
        L('ज्ञ', 'gya', { tip: 'ज + ञ joined', eg: ['ज्ञान', 'gyaan', 'knowledge'] }),
        L('श्र', 'shra', { tip: 'श + र joined', eg: ['श्री', 'shree', 'Mr / holy'] }),
        L('प्र', 'pra', { tip: 'प + र joined', eg: ['प्रेम', 'prem', 'love'] }),
      ],
      words: [['प्यार', 'pyaar', 'love'], ['मित्र', 'mitr', 'friend'], ['ज्ञान', 'gyaan', 'knowledge'], ['प्रेम', 'prem', 'love'], ['क्षमा', 'kshamaa', 'forgiveness']],
    },
  ],
};
