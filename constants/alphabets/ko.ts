import { Alphabet, L, Letter } from './types';

/** A consonant is heard with "a" after it, the way the Korean alphabet is recited: 가 나 다 */
const c = (g: string, say: string, speak: string, eg: [string, string, string], tip?: string): Letter =>
  L(g, say, { speak, eg, ...(tip ? { tip } : {}) });
const v = (g: string, say: string, speak: string, tip?: string, eg?: [string, string, string]): Letter =>
  L(g, say, { speak, ...(tip ? { tip } : {}), ...(eg ? { eg } : {}) });

/**
 * Korean: the 40 letters of hangul. Sounds are the Revised Romanization, as
 * under the lyrics ("saranghae"), with a tip where it is not said the way
 * English would read it.
 */
export const KOREAN: Alphabet = {
  code: 'ko',
  name: 'Hangul',
  about: 'Korean letters are stacked into blocks, one block for each syllable: ㅎ + ㅏ + ㄴ = 한. Read each block left to right, then top to bottom.',
  write: true,
  hear: true,
  groups: [
    {
      // ㅇ comes first: a vowel cannot be written without it
      id: 'ko-v1', section: 'First letters',
      letters: [
        c('ㅇ', 'silent', '응', ['아이', 'ai', 'child'], 'silent at the start of a block, "ng" at the end'),
        v('ㅏ', 'a', '아', 'as in "father"'),
        v('ㅣ', 'i', '이', 'like "ee"'),
        v('ㅗ', 'o', '오', 'as in "go"'),
        v('ㅜ', 'u', '우', 'like "oo"'),
      ],
      words: [['아이', 'ai', 'child'], ['오이', 'oi', 'cucumber'], ['이', 'i', 'two'], ['오', 'o', 'five']],
    },
    {
      id: 'ko-c1',
      letters: [
        c('ㄱ', 'g', '가', ['고기', 'gogi', 'meat'], '"k" at the end of a block'),
        c('ㄴ', 'n', '나', ['나', 'na', 'I']),
        c('ㄷ', 'd', '다', ['다리', 'dari', 'leg'], '"t" at the end of a block'),
        c('ㄹ', 'r', '라', ['나라', 'nara', 'country'], '"l" at the end of a block'),
        c('ㅁ', 'm', '마', ['나무', 'namu', 'tree']),
      ],
      words: [['나', 'na', 'I'], ['나라', 'nara', 'country'], ['다리', 'dari', 'leg'], ['누구', 'nugu', 'who'], ['고기', 'gogi', 'meat'], ['나무', 'namu', 'tree'], ['모두', 'modu', 'everyone']],
    },
    {
      id: 'ko-c2',
      letters: [
        c('ㅂ', 'b', '바', ['바다', 'bada', 'sea'], '"p" at the end of a block'),
        c('ㅅ', 's', '사', ['사랑', 'sarang', 'love']),
        c('ㅈ', 'j', '자', ['지금', 'jigeum', 'now']),
        c('ㅎ', 'h', '하', ['하나', 'hana', 'one']),
        v('ㅓ', 'eo', '어', 'like "uh"', ['너', 'neo', 'you']),
        v('ㅡ', 'eu', '으', '"oo" with the lips spread', ['오늘', 'oneul', 'today']),
      ],
      words: [['바다', 'bada', 'sea'], ['사랑', 'sarang', 'love'], ['우리', 'uri', 'we'], ['하나', 'hana', 'one'], ['지금', 'jigeum', 'now'], ['마음', 'maeum', 'heart'], ['오늘', 'oneul', 'today'], ['너', 'neo', 'you'], ['머리', 'meori', 'head']],
    },
    {
      id: 'ko-v2', section: 'More vowels',
      letters: [
        v('ㅑ', 'ya', '야'),
        v('ㅕ', 'yeo', '여', 'like "yuh"'),
        v('ㅛ', 'yo', '요'),
        v('ㅠ', 'yu', '유'),
        v('ㅐ', 'ae', '애', 'as in "bed"'),
        v('ㅔ', 'e', '에', 'as in "bed": today it sounds like ㅐ'),
      ],
      words: [['여자', 'yeoja', 'woman'], ['우유', 'uyu', 'milk'], ['요리', 'yori', 'cooking'], ['노래', 'norae', 'song'], ['네', 'ne', 'yes'], ['이야기', 'iyagi', 'story'], ['여기', 'yeogi', 'here']],
    },
    {
      id: 'ko-c3', section: 'Strong consonants',
      letters: [
        c('ㅋ', 'k', '카', ['코', 'ko', 'nose'], 'with a puff of air'),
        c('ㅌ', 't', '타', ['타다', 'tada', 'ride'], 'with a puff of air'),
        c('ㅍ', 'p', '파', ['파도', 'pado', 'wave'], 'with a puff of air'),
        c('ㅊ', 'ch', '차', ['친구', 'chingu', 'friend']),
      ],
      words: [['코', 'ko', 'nose'], ['친구', 'chingu', 'friend'], ['커피', 'keopi', 'coffee'], ['타다', 'tada', 'ride'], ['파도', 'pado', 'wave'], ['추억', 'chueok', 'memory']],
    },
    {
      id: 'ko-c4', section: 'Double consonants',
      letters: [
        c('ㄲ', 'kk', '까', ['꿈', 'kkum', 'dream'], 'tight, with no air'),
        c('ㄸ', 'tt', '따', ['또', 'tto', 'again'], 'tight, with no air'),
        c('ㅃ', 'pp', '빠', ['아빠', 'appa', 'dad'], 'tight, with no air'),
        c('ㅆ', 'ss', '싸', ['싸다', 'ssada', 'cheap'], 'tight and sharp'),
        c('ㅉ', 'jj', '짜', ['진짜', 'jinjja', 'really'], 'tight, with no air'),
      ],
      words: [['아빠', 'appa', 'dad'], ['또', 'tto', 'again'], ['꿈', 'kkum', 'dream'], ['진짜', 'jinjja', 'really'], ['오빠', 'oppa', 'older brother'], ['꽃', 'kkot', 'flower']],
    },
    {
      id: 'ko-v3', section: 'Vowels joined together',
      letters: [
        v('ㅘ', 'wa', '와', 'ㅗ + ㅏ'),
        v('ㅝ', 'wo', '워', 'ㅜ + ㅓ'),
        v('ㅟ', 'wi', '위', 'ㅜ + ㅣ: like "we"'),
        v('ㅢ', 'ui', '의', 'ㅡ + ㅣ'),
        v('ㅚ', 'oe', '외', 'ㅗ + ㅣ: like "weh"'),
      ],
      words: [['와', 'wa', 'come'], ['뭐', 'mwo', 'what'], ['위', 'wi', 'above'], ['의사', 'uisa', 'doctor'], ['회사', 'hoesa', 'company'], ['사과', 'sagwa', 'apple']],
    },
    {
      id: 'ko-v4',
      letters: [
        v('ㅙ', 'wae', '왜', 'ㅗ + ㅐ'),
        v('ㅞ', 'we', '웨', 'ㅜ + ㅔ'),
        v('ㅒ', 'yae', '얘', 'ㅑ + ㅣ'),
        v('ㅖ', 'ye', '예', 'ㅕ + ㅣ'),
      ],
      words: [['왜', 'wae', 'why'], ['얘기', 'yaegi', 'talk'], ['시계', 'sigye', 'clock'], ['예', 'ye', 'yes'], ['돼지', 'dwaeji', 'pig']],
    },
  ],
};
