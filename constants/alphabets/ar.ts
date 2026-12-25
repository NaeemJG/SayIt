import { Alphabet, L, Letter } from './types';

/** The six letters that never join the letter after them */
const NO_JOIN_AFTER = new Set(['ا', 'د', 'ذ', 'ر', 'ز', 'و']);

/** A letter, said with a short "a" after it; its joined shapes are worked out */
const c = (g: string, say: string, eg: [string, string, string], tip?: string): Letter =>
  L(g, say, {
    speak: g === 'ا' ? 'آ' : `${g}َ`,
    eg,
    forms: NO_JOIN_AFTER.has(g) ? `ـ${g}` : `${g}ـ  ـ${g}ـ  ـ${g}`,
    ...(tip ? { tip } : {}),
  });

/**
 * Arabic: the 28 letters in the usual order, which keeps letters of the same
 * shape together, then the marks. Sounds are a simple spelling with no dots
 * under letters, as under the lyrics.
 */
export const ARABIC: Alphabet = {
  code: 'ar',
  name: 'Arabic letters',
  about: 'Arabic is written from right to left. Letters join the way handwriting does, so a letter changes shape with its place in the word. Short vowels are usually not written.',
  write: true,
  hear: true,
  groups: [
    {
      id: 'ar-1', section: 'The letters',
      letters: [
        c('ا', 'a', ['باب', 'bab', 'door'], 'long, as in "father"'),
        c('ب', 'b', ['باب', 'bab', 'door']),
        c('ت', 't', ['بنت', 'bint', 'girl']),
        c('ث', 'th', ['ثلاثة', 'thalatha', 'three'], 'as in "think"'),
        c('ن', 'n', ['نور', 'noor', 'light']),
      ],
      words: [['باب', 'bab', 'door'], ['بنت', 'bint', 'girl'], ['بنات', 'banat', 'girls'], ['نبات', 'nabat', 'plant']],
    },
    {
      id: 'ar-2',
      letters: [
        c('ج', 'j', ['جميل', 'jameel', 'beautiful']),
        c('ح', 'h', ['حب', 'hob', 'love'], 'strong and breathy, from the throat'),
        c('خ', 'kh', ['خبز', 'khobz', 'bread'], 'like clearing the throat'),
        c('د', 'd', ['دار', 'dar', 'house']),
        c('ذ', 'dh', ['ذهب', 'dhahab', 'gold'], 'as in "this"'),
      ],
      words: [['حب', 'hob', 'love'], ['جد', 'jad', 'grandfather'], ['خد', 'khad', 'cheek'], ['تحت', 'taht', 'under'], ['بحث', 'bahth', 'search'], ['جدا', 'jiddan', 'very']],
    },
    {
      id: 'ar-3',
      letters: [
        c('ر', 'r', ['رجل', 'rajul', 'man'], 'rolled'),
        c('ز', 'z', ['زهرة', 'zahra', 'flower']),
        c('س', 's', ['سلام', 'salam', 'peace']),
        c('ش', 'sh', ['شمس', 'shams', 'sun']),
      ],
      words: [['دار', 'dar', 'house'], ['بحر', 'bahr', 'sea'], ['نار', 'nar', 'fire'], ['درس', 'dars', 'lesson'], ['شجر', 'shajar', 'trees'], ['حزن', 'hozn', 'sadness'], ['بارد', 'barid', 'cold']],
    },
    {
      id: 'ar-4',
      letters: [
        c('ص', 's', ['صباح', 'sabah', 'morning'], 'heavy, with the tongue low'),
        c('ض', 'd', ['ضوء', 'daw', 'light'], 'heavy, with the tongue low'),
        c('ط', 't', ['طريق', 'tareeq', 'road'], 'heavy, with the tongue low'),
        c('ظ', 'z', ['ظل', 'zill', 'shadow'], 'heavy, with the tongue low'),
      ],
      words: [['صبر', 'sabr', 'patience'], ['بطن', 'batn', 'belly'], ['حظ', 'hazz', 'luck'], ['شرط', 'shart', 'condition'], ['صدر', 'sadr', 'chest'], ['نظر', 'nazar', 'look'], ['خط', 'khatt', 'line']],
    },
    {
      id: 'ar-5',
      letters: [
        c('ع', 'a', ['عين', 'ayn', 'eye'], 'squeezed, from deep in the throat'),
        c('غ', 'gh', ['غدا', 'ghadan', 'tomorrow'], 'like gargling'),
        c('ف', 'f', ['في', 'fee', 'in']),
        c('ق', 'q', ['قلب', 'qalb', 'heart'], 'a "k" from the back of the throat'),
      ],
      words: [['بعد', 'baad', 'after'], ['فرح', 'farah', 'joy'], ['شرق', 'sharq', 'east'], ['غرب', 'gharb', 'west'], ['عشق', 'ishq', 'deep love'], ['صدق', 'sidq', 'truth'], ['فقط', 'faqat', 'only']],
    },
    {
      id: 'ar-6',
      letters: [
        c('ك', 'k', ['كتاب', 'kitab', 'book']),
        c('ل', 'l', ['ليل', 'layl', 'night']),
        c('م', 'm', ['ماء', 'maa', 'water']),
        c('ه', 'h', ['هو', 'huwa', 'he'], 'soft, as in "hello"'),
      ],
      words: [['كتاب', 'kitab', 'book'], ['قلب', 'qalb', 'heart'], ['سلام', 'salam', 'peace'], ['هنا', 'huna', 'here'], ['كل', 'kull', 'all'], ['حلم', 'holm', 'dream'], ['قمر', 'qamar', 'moon'], ['جمال', 'jamal', 'beauty']],
    },
    {
      id: 'ar-7',
      letters: [
        c('و', 'w', ['ولد', 'walad', 'boy'], 'also a long "oo"'),
        c('ي', 'y', ['يد', 'yad', 'hand'], 'also a long "ee"'),
        L('ء', 'stop', { tip: 'a catch in the throat, as in "uh-oh"', speak: 'أَ', eg: ['ماء', 'maa', 'water'] }),
        L('ة', 'a', { tip: 'only at the end of a word: "a", or "at" before another word', speak: 'جميلة', eg: ['جميلة', 'jameela', 'beautiful'] }),
        L('ى', 'a', { tip: 'only at the end of a word: looks like ي with no dots', speak: 'على', eg: ['على', 'ala', 'on'] }),
      ],
      words: [['يوم', 'yawm', 'day'], ['نور', 'noor', 'light'], ['ليل', 'layl', 'night'], ['حياة', 'hayat', 'life'], ['عيون', 'oyoon', 'eyes'], ['ماء', 'maa', 'water'], ['على', 'ala', 'on'], ['حبيبي', 'habeebi', 'my love'], ['روح', 'rooh', 'soul']],
    },
    {
      id: 'ar-8', section: 'The marks',
      letters: [
        L('ـَ', 'a', { tip: 'short: a small stroke over the letter', speak: 'بَ', eg: ['كَتَبَ', 'kataba', 'he wrote'] }),
        L('ـِ', 'i', { tip: 'short: a small stroke under the letter', speak: 'بِ', eg: ['مِن', 'min', 'from'] }),
        L('ـُ', 'u', { tip: 'short: a small loop over the letter', speak: 'بُ', eg: ['حُبّ', 'hob', 'love'] }),
        L('ـْ', 'no vowel', { tip: 'a small circle: the letter has no vowel after it', speak: 'قَلْب', eg: ['قَلْب', 'qalb', 'heart'] }),
        L('ـّ', 'doubled', { tip: 'the letter is said twice as long', speak: 'حُبّ', eg: ['حُبّ', 'hob', 'love'] }),
      ],
      words: [['كَتَبَ', 'kataba', 'he wrote'], ['مِن', 'min', 'from'], ['قَلْب', 'qalb', 'heart'], ['مُعَلِّم', 'muallim', 'teacher'], ['حُبّ', 'hob', 'love']],
    },
  ],
};
