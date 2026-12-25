import { Alphabet, L, Letter } from './types';

/**
 * Languages written in Latin letters. The learner can already write them, so
 * what is taught is how to READ them: the letters and pairs of letters that
 * do not sound the way English says them. Each is heard in a word, since a
 * pair of letters has no sound the voice can say alone.
 * Sounds and words are spelled as under the lyrics (lib/romanization.ts).
 */
const s = (g: string, say: string, eg: [string, string, string], tip?: string): Letter =>
  L(g, say, { eg, speak: eg[0], noWrite: true, ...(tip ? { tip } : {}) });

export const SPANISH: Alphabet = {
  code: 'es',
  name: 'Spanish sounds',
  about: 'Spanish is read just as it is written: each letter has one sound. Learn the few letters that differ from English and you can read any word.',
  write: false,
  hear: false,
  groups: [
    {
      id: 'es-1', section: 'The five vowels',
      letters: [
        s('a', 'ah', ['casa', 'kasa', 'house'], 'always as in "father"'),
        s('e', 'eh', ['verde', 'berdeh', 'green'], 'always as in "bed"'),
        s('i', 'ee', ['vida', 'beeda', 'life'], 'always as in "see"'),
        s('o', 'oh', ['todo', 'todo', 'everything'], 'always as in "go", kept short'),
        s('u', 'oo', ['luna', 'loona', 'moon'], 'always as in "moon"'),
      ],
      words: [['luna', 'loona', 'moon'], ['vida', 'beeda', 'life'], ['amor', 'amor', 'love'], ['tu', 'too', 'your'], ['mi', 'mee', 'my']],
    },
    {
      id: 'es-2', section: 'Letters that surprise',
      letters: [
        s('j', 'h', ['ojos', 'ohos', 'eyes'], 'strong, from the throat'),
        s('h', 'silent', ['hola', 'ola', 'hello'], 'never said'),
        s('ll', 'y', ['llorar', 'yorar', 'to cry']),
        s('ñ', 'ny', ['mañana', 'manyana', 'tomorrow'], 'as in "canyon"'),
        s('qu', 'k', ['quiero', 'kyero', 'I want'], 'the u is not said'),
      ],
      words: [['hola', 'ola', 'hello'], ['mañana', 'manyana', 'tomorrow'], ['quiero', 'kyero', 'I want'], ['ojos', 'ohos', 'eyes'], ['hoy', 'oy', 'today'], ['llorar', 'yorar', 'to cry']],
    },
    {
      id: 'es-3',
      letters: [
        s('ce / ci', 's', ['cielo', 'syelo', 'sky'], 'c before e or i ("th" in Spain)'),
        s('z', 's', ['corazón', 'korason', 'heart'], 'never a buzz ("th" in Spain)'),
        s('ge / gi', 'h', ['gente', 'henteh', 'people'], 'g before e or i'),
        s('gue / gui', 'g', ['guitarra', 'geetarra', 'guitar'], 'the u is not said'),
        s('v', 'b', ['vivir', 'beebeer', 'to live'], 'said like b'),
      ],
      words: [['corazón', 'korason', 'heart'], ['cielo', 'syelo', 'sky'], ['gente', 'henteh', 'people'], ['noche', 'nocheh', 'night'], ['voz', 'bos', 'voice'], ['feliz', 'felees', 'happy']],
    },
    {
      id: 'es-4',
      letters: [
        s('rr', 'rolled r', ['perro', 'perro', 'dog'], 'the tongue trills'),
        s('r', 'r', ['pero', 'pero', 'but'], 'one quick tap of the tongue'),
        s('y', 'ee', ['y', 'ee', 'and'], 'alone or at the end of a word'),
        s('á é í ó ú', 'stress', ['canción', 'kansyon', 'song'], 'the accent shows which part is said loudest'),
        s('ü', 'w', ['pingüino', 'peengweeno', 'penguin'], 'the u is said here'),
      ],
      words: [['canción', 'kansyon', 'song'], ['pero', 'pero', 'but'], ['besos', 'besos', 'kisses'], ['contigo', 'konteego', 'with you'], ['siempre', 'syempreh', 'always']],
    },
  ],
};

export const FRENCH: Alphabet = {
  code: 'fr',
  name: 'French sounds',
  about: 'French uses the letters you know, but pairs of letters make one sound, and the last letters of a word are often silent.',
  write: false,
  hear: false,
  groups: [
    {
      id: 'fr-1', section: 'Vowels in pairs',
      letters: [
        s('ou', 'oo', ['vous', 'voo', 'you'], 'as in "moon"'),
        s('oi', 'wa', ['moi', 'mwa', 'me']),
        s('au / eau', 'oh', ['beau', 'boh', 'beautiful']),
        s('ai', 'eh', ['mais', 'meh', 'but'], 'as in "bed"'),
        s('eu', 'uh', ['deux', 'duh', 'two'], 'with rounded lips'),
        s('u', 'ew', ['tu', 'tew', 'you'], '"ee" said with rounded lips'),
      ],
      words: [['vous', 'voo', 'you'], ['moi', 'mwa', 'me'], ['beau', 'boh', 'beautiful'], ['amour', 'amoor', 'love'], ['toujours', 'toozhoor', 'always'], ['oiseau', 'wazoh', 'bird']],
    },
    {
      id: 'fr-2', section: 'Sounds through the nose',
      letters: [
        s('an / en', 'ahn', ['dans', 'dahn', 'in'], 'through the nose: the n is not said'),
        s('on', 'ohn', ['bon', 'bohn', 'good'], 'through the nose: the n is not said'),
        s('in / ain', 'an', ['matin', 'matan', 'morning'], 'through the nose: the n is not said'),
        s('un', 'uhn', ['un', 'uhn', 'one'], 'through the nose: the n is not said'),
      ],
      words: [['chanson', 'shahnsohn', 'song'], ['maintenant', 'mantnahn', 'now'], ['demain', 'duhman', 'tomorrow'], ['enfant', 'ahnfahn', 'child'], ['bonjour', 'bohnzhoor', 'hello']],
    },
    {
      id: 'fr-3', section: 'Letters that surprise',
      letters: [
        s('ch', 'sh', ['chat', 'sha', 'cat']),
        s('j', 'zh', ['je', 'zhuh', 'I'], 'as the "s" of "measure"'),
        s('gn', 'ny', ['montagne', 'mohntany', 'mountain'], 'as in "canyon"'),
        s('qu', 'k', ['qui', 'kee', 'who'], 'the u is not said'),
        s('ç', 's', ['ça', 'sa', 'that']),
        s('h', 'silent', ['homme', 'om', 'man'], 'never said'),
      ],
      words: [['je', 'zhuh', 'I'], ['qui', 'kee', 'who'], ['chaque', 'shak', 'each'], ['jamais', 'zhameh', 'never'], ['garçon', 'garsohn', 'boy']],
    },
    {
      id: 'fr-4', section: 'Accents and endings',
      letters: [
        s('é', 'ay', ['été', 'aytay', 'summer']),
        s('è / ê', 'eh', ['mère', 'mehr', 'mother'], 'as in "bed"'),
        s('-e', 'silent', ['belle', 'bel', 'beautiful'], 'an e at the end of a word is not said'),
        s('-s -t -d -x', 'silent', ['petit', 'puhtee', 'small'], 'these letters are usually not said at the end of a word'),
        s('-er / -ez', 'ay', ['parler', 'parlay', 'to speak'], 'at the end of a word'),
        s('ill', 'y', ['fille', 'feey', 'girl'], 'after a vowel or i'),
      ],
      words: [['nuit', 'nwee', 'night'], ['coeur', 'kur', 'heart'], ['beaucoup', 'bohkoo', 'a lot'], ['temps', 'tahn', 'time'], ['aimer', 'emay', 'to love'], ['fille', 'feey', 'girl']],
    },
  ],
};

export const PORTUGUESE: Alphabet = {
  code: 'pt',
  name: 'Portuguese sounds',
  about: 'Portuguese as it is sung in Brazil: some vowels go through the nose, and t and d soften before an "ee" sound.',
  write: false,
  hear: false,
  groups: [
    {
      id: 'pt-1', section: 'Sounds through the nose',
      letters: [
        s('ã', 'an', ['manhã', 'manyan', 'morning'], 'through the nose'),
        s('ão', 'own', ['não', 'nown', 'no'], 'through the nose'),
        s('õe', 'oyn', ['corações', 'korasoyns', 'hearts'], 'through the nose'),
        s('-m', 'n', ['bem', 'beyn', 'well'], 'at the end of a word: through the nose, the lips stay open'),
      ],
      words: [['não', 'nown', 'no'], ['coração', 'korasown', 'heart'], ['bem', 'beyn', 'well'], ['manhã', 'manyan', 'morning'], ['também', 'tambeyn', 'also']],
    },
    {
      id: 'pt-2', section: 'Letters that surprise',
      letters: [
        s('ç', 's', ['coração', 'korasown', 'heart']),
        s('nh', 'ny', ['sonho', 'sonyoo', 'dream'], 'as in "canyon"'),
        s('lh', 'ly', ['olhos', 'olyoos', 'eyes'], 'as in "million"'),
        s('ch', 'sh', ['chuva', 'shoova', 'rain']),
        s('x', 'sh', ['baixo', 'baishoo', 'low'], 'most of the time'),
        s('j', 'zh', ['já', 'zha', 'already'], 'as the "s" of "measure"'),
      ],
      words: [['sonho', 'sonyoo', 'dream'], ['olhos', 'olyoos', 'eyes'], ['chuva', 'shoova', 'rain'], ['beijo', 'bayzhoo', 'kiss'], ['minha', 'meenya', 'my']],
    },
    {
      id: 'pt-3',
      letters: [
        s('r- / rr', 'h', ['rio', 'heeoo', 'river'], 'at the start of a word, or doubled'),
        s('-s-', 'z', ['casa', 'kaza', 'house'], 'one s between two vowels'),
        s('ge / gi', 'zh', ['gente', 'zhenchee', 'people'], 'g before e or i'),
        s('qu', 'k', ['quero', 'keroo', 'I want'], 'before e or i the u is not said'),
        s('ou', 'oh', ['ouvir', 'oveer', 'to hear']),
      ],
      words: [['casa', 'kaza', 'house'], ['rio', 'heeoo', 'river'], ['quero', 'keroo', 'I want'], ['gente', 'zhenchee', 'people'], ['carro', 'kahoo', 'car']],
    },
    {
      id: 'pt-4', section: 'How Brazil says it',
      letters: [
        s('te / ti', 'chee', ['noite', 'noychee', 'night'], 't before an "ee" sound'),
        s('de / di', 'jee', ['dia', 'jeea', 'day'], 'd before an "ee" sound'),
        s('-e', 'ee', ['saudade', 'sowdajee', 'longing'], 'an e at the end of a word'),
        s('-o', 'oo', ['amigo', 'ameegoo', 'friend'], 'an o at the end of a word'),
        s('-l', 'w', ['Brasil', 'brazeew', 'Brazil'], 'an l at the end of a syllable'),
      ],
      words: [['saudade', 'sowdajee', 'longing'], ['noite', 'noychee', 'night'], ['cidade', 'seedajee', 'city'], ['você', 'vosay', 'you'], ['feliz', 'felees', 'happy'], ['sol', 'sow', 'sun']],
    },
  ],
};

export const GERMAN: Alphabet = {
  code: 'de',
  name: 'German sounds',
  about: 'German is read as it is written. A few letters have other sounds than in English, and three vowels wear two dots.',
  write: false,
  hear: false,
  groups: [
    {
      id: 'de-1', section: 'Letters with dots, and ß',
      letters: [
        s('ä', 'eh', ['Mädchen', 'medkhen', 'girl'], 'as in "bed"'),
        s('ö', 'ur', ['schön', 'shurn', 'beautiful'], '"eh" said with rounded lips'),
        s('ü', 'ew', ['für', 'fewr', 'for'], '"ee" said with rounded lips'),
        s('ß', 'ss', ['heiß', 'hais', 'hot'], 'a sharp s'),
      ],
      words: [['schön', 'shurn', 'beautiful'], ['für', 'fewr', 'for'], ['süß', 'zews', 'sweet'], ['Träne', 'trehnuh', 'tear']],
    },
    {
      id: 'de-2', section: 'Vowels in pairs',
      letters: [
        s('ei', 'eye', ['mein', 'main', 'my'], 'as in "my"'),
        s('ie', 'ee', ['Liebe', 'leebuh', 'love'], 'as in "see"'),
        s('eu / äu', 'oy', ['heute', 'hoytuh', 'today'], 'as in "boy"'),
        s('au', 'ow', ['Haus', 'hows', 'house'], 'as in "now"'),
      ],
      words: [['Liebe', 'leebuh', 'love'], ['mein', 'main', 'my'], ['heute', 'hoytuh', 'today'], ['Traum', 'trowm', 'dream'], ['Freund', 'froynt', 'friend'], ['allein', 'alain', 'alone']],
    },
    {
      id: 'de-3', section: 'Letters that surprise',
      letters: [
        s('w', 'v', ['Welt', 'velt', 'world']),
        s('v', 'f', ['viel', 'feel', 'much']),
        s('z', 'ts', ['Zeit', 'tsait', 'time'], 'as at the end of "cats"'),
        s('j', 'y', ['ja', 'ya', 'yes']),
        s('s-', 'z', ['Sonne', 'zonnuh', 'sun'], 's before a vowel'),
      ],
      words: [['Welt', 'velt', 'world'], ['Zeit', 'tsait', 'time'], ['ja', 'ya', 'yes'], ['zusammen', 'tsoozammen', 'together'], ['Herz', 'herts', 'heart'], ['wieder', 'veeda', 'again']],
    },
    {
      id: 'de-4',
      letters: [
        s('sch', 'sh', ['Schule', 'shooluh', 'school']),
        s('ch', 'kh', ['Nacht', 'nakht', 'night'], 'a soft hiss at the back of the mouth'),
        s('sp- / st-', 'shp / sht', ['Stern', 'shtern', 'star'], 'at the start of a word'),
        s('-er', 'a', ['immer', 'imma', 'always'], 'at the end of a word: a short "a"'),
        s('-e', 'uh', ['Liebe', 'leebuh', 'love'], 'an e at the end of a word is said'),
      ],
      words: [['Nacht', 'nakht', 'night'], ['ich', 'ikh', 'I'], ['Stern', 'shtern', 'star'], ['immer', 'imma', 'always'], ['vielleicht', 'feelaikht', 'maybe'], ['Sprache', 'shprakhuh', 'language']],
    },
  ],
};

export const ITALIAN: Alphabet = {
  code: 'it',
  name: 'Italian sounds',
  about: 'Italian is read as it is written, and every vowel is said. The letters c and g change their sound with the vowel after them.',
  write: false,
  hear: false,
  groups: [
    {
      id: 'it-1', section: 'c and g',
      letters: [
        s('ce / ci', 'ch', ['ciao', 'chow', 'hi'], 'c before e or i'),
        s('ch', 'k', ['che', 'keh', 'that / what'], 'the h keeps the c hard'),
        s('ge / gi', 'j', ['giorno', 'jorno', 'day'], 'g before e or i'),
        s('gh', 'g', ['ghiaccio', 'gyacho', 'ice'], 'the h keeps the g hard'),
      ],
      words: [['ciao', 'chow', 'hi'], ['che', 'keh', 'that / what'], ['giorno', 'jorno', 'day'], ['felice', 'feleecheh', 'happy'], ['bacio', 'bacho', 'kiss'], ['occhi', 'okkee', 'eyes']],
    },
    {
      id: 'it-2', section: 'Letters in groups',
      letters: [
        s('gli', 'ly', ['famiglia', 'fameelya', 'family'], 'as in "million"'),
        s('gn', 'ny', ['sogno', 'sonyo', 'dream'], 'as in "canyon"'),
        s('sce / sci', 'sh', ['uscire', 'oosheereh', 'to go out'], 'sc before e or i'),
        s('sch', 'sk', ['schiena', 'skyena', 'back']),
        s('h', 'silent', ['ho', 'o', 'I have'], 'never said'),
      ],
      words: [['sogno', 'sonyo', 'dream'], ['voglio', 'volyo', 'I want'], ['famiglia', 'fameelya', 'family'], ['ogni', 'onyee', 'every'], ['ho', 'o', 'I have']],
    },
    {
      id: 'it-3', section: 'More sounds',
      letters: [
        s('z', 'ts', ['grazie', 'gratsyeh', 'thank you'], 'as at the end of "cats"'),
        s('qu', 'kw', ['quando', 'kwando', 'when'], 'the u is said'),
        s('r', 'rolled r', ['amore', 'amoreh', 'love'], 'the tongue trills'),
        s('-e', 'eh', ['notte', 'notteh', 'night'], 'an e at the end of a word is always said'),
        s('tt ll nn', 'held', ['bella', 'bella', 'beautiful'], 'a doubled letter is held a little longer'),
      ],
      words: [['amore', 'amoreh', 'love'], ['cuore', 'kworeh', 'heart'], ['notte', 'notteh', 'night'], ['sempre', 'sempreh', 'always'], ['grazie', 'gratsyeh', 'thank you'], ['quando', 'kwando', 'when']],
    },
  ],
};

export const VIETNAMESE: Alphabet = {
  code: 'vi',
  name: 'Vietnamese sounds',
  about: 'Vietnamese is written in Latin letters with marks. One mark shows which vowel it is, another shows the tone: how the voice moves on that syllable.',
  write: false,
  hear: false,
  groups: [
    {
      id: 'vi-tones', section: 'The six tones',
      letters: [
        s('a', 'level', ['ma', 'ma', 'ghost'], 'no mark: the voice stays level'),
        s('á', 'rising', ['má', 'ma', 'mother'], 'the voice goes up'),
        s('à', 'falling', ['mà', 'ma', 'but'], 'the voice goes gently down'),
        s('ả', 'asking', ['mả', 'ma', 'tomb'], 'the voice dips and comes back, like a question'),
        s('ã', 'broken', ['mã', 'ma', 'code'], 'the voice rises with a break in it'),
        s('ạ', 'heavy', ['mạ', 'ma', 'rice seedling'], 'short and low, cut off'),
      ],
    },
    {
      id: 'vi-v', section: 'Vowels with marks',
      letters: [
        s('ă', 'a', ['ăn', 'an', 'to eat'], 'short "a"'),
        s('â', 'uh', ['ấm', 'uhm', 'warm'], 'short, as in "but"'),
        s('ê', 'ay', ['đêm', 'daym', 'night'], 'as in "they"'),
        s('ô', 'oh', ['hôn', 'hohn', 'to kiss'], 'as in "go"'),
        s('ơ', 'ur', ['mơ', 'mur', 'to dream'], 'as in "her", without the r'),
        s('ư', 'eu', ['mưa', 'meua', 'rain'], '"oo" with the lips spread'),
      ],
      words: [['đêm', 'daym', 'night'], ['mưa', 'meua', 'rain'], ['mơ', 'mur', 'to dream'], ['hôn', 'hohn', 'to kiss'], ['ăn', 'an', 'to eat']],
    },
    {
      id: 'vi-c1', section: 'Letters that surprise',
      letters: [
        s('đ', 'd', ['đi', 'dee', 'to go'], 'the d with a bar is the English d'),
        s('d', 'z', ['da', 'za', 'skin'], 'no bar: "z" in the north, "y" in the south'),
        s('gi', 'z', ['gì', 'zee', 'what'], '"z" in the north, "y" in the south'),
        s('nh', 'ny', ['nhớ', 'nyur', 'to miss'], 'as in "canyon"'),
        s('ng', 'ng', ['người', 'ngeuoy', 'person'], 'as in "sing", also at the start of a word'),
        s('ph', 'f', ['phố', 'foh', 'street']),
      ],
      words: [['đi', 'dee', 'to go'], ['nhớ', 'nyur', 'to miss'], ['gì', 'zee', 'what'], ['phố', 'foh', 'street'], ['ngày', 'ngai', 'day']],
    },
    {
      id: 'vi-c2',
      letters: [
        s('th', 't', ['thương', 'teuong', 'to love'], 'a "t" with a puff of air: never as in "the"'),
        s('tr', 'ch', ['trời', 'choy', 'sky']),
        s('kh', 'kh', ['không', 'khohm', 'not'], 'like clearing the throat, softly'),
        s('x', 's', ['xin', 'seen', 'please']),
        s('qu', 'kw', ['quên', 'kwayn', 'to forget']),
      ],
      words: [['không', 'khohm', 'not'], ['trời', 'choy', 'sky'], ['xin', 'seen', 'please'], ['quên', 'kwayn', 'to forget'], ['yêu', 'yew', 'to love'], ['em', 'em', 'you (younger)']],
    },
  ],
};
