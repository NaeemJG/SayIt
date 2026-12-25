import { Alphabet, L, Letter } from './types';

/** A consonant is said with "or" after it, the way Thai children learn them: กอ, ขอ */
const c = (g: string, say: string, eg: [string, string, string], tip?: string): Letter =>
  L(g, say, { speak: `${g}อ`, eg, ...(tip ? { tip } : {}) });

/**
 * Thai. The common letters first, with a vowel in every group, so that real
 * words can be read from the first lesson. Sounds follow the Thai rules of
 * lib/romanization.ts (จ is "j", ก starts a syllable as "g", no "kh/th/ph").
 * ฃ and ฅ are left out: they are no longer used.
 */
export const THAI: Alphabet = {
  code: 'th',
  name: 'Thai letters',
  about: 'Thai is written left to right with no spaces between words. Vowels sit before, after, above or under the letter they follow.',
  write: true,
  hear: true,
  groups: [
    {
      id: 'th-1', section: 'Everyday letters',
      letters: [
        c('ก', 'g', ['ไก่', 'gai', 'chicken'], '"k" at the end of a word'),
        c('น', 'n', ['หนู', 'noo', 'mouse']),
        c('ม', 'm', ['ม้า', 'ma', 'horse']),
        c('ร', 'r', ['เรือ', 'reua', 'boat']),
        L('-า', 'a', { tip: 'long, as in "father"', speak: 'อา', eg: ['มา', 'ma', 'come'] }),
      ],
      words: [['มา', 'ma', 'come'], ['นา', 'na', 'rice field'], ['กา', 'ga', 'crow'], ['นาน', 'nan', 'a long time'], ['มาก', 'mak', 'a lot']],
    },
    {
      id: 'th-2',
      letters: [
        c('ด', 'd', ['เด็ก', 'dek', 'child']),
        c('ต', 't', ['เต่า', 'tao', 'turtle'], 'sharp, with no puff of air'),
        c('บ', 'b', ['ใบไม้', 'baimai', 'leaf']),
        c('ป', 'p', ['ปลา', 'pla', 'fish'], 'sharp, with no puff of air'),
        L('-ี', 'ee', { speak: 'อี', eg: ['ดี', 'dee', 'good'] }),
      ],
      words: [['ดี', 'dee', 'good'], ['ตี', 'tee', 'hit'], ['ปี', 'pee', 'year'], ['มี', 'mee', 'have'], ['ตา', 'ta', 'eye'], ['ปาก', 'pak', 'mouth']],
    },
    {
      id: 'th-3',
      letters: [
        c('ส', 's', ['เสือ', 'seua', 'tiger']),
        c('ล', 'l', ['ลิง', 'ling', 'monkey']),
        c('ว', 'w', ['แหวน', 'waen', 'ring']),
        c('ย', 'y', ['ยักษ์', 'yak', 'giant']),
        L('-ู', 'oo', { speak: 'อู', eg: ['ดู', 'doo', 'look'] }),
      ],
      words: [['ดู', 'doo', 'look'], ['สี', 'see', 'colour'], ['ยา', 'ya', 'medicine'], ['ลา', 'la', 'goodbye'], ['ปู', 'poo', 'crab'], ['สาว', 'sao', 'young woman'], ['ยาว', 'yao', 'long']],
    },
    {
      id: 'th-4',
      letters: [
        c('ค', 'k', ['ควาย', 'kwai', 'buffalo']),
        c('ท', 't', ['ทหาร', 'tahan', 'soldier']),
        c('พ', 'p', ['พาน', 'pan', 'tray']),
        c('ช', 'ch', ['ช้าง', 'chang', 'elephant']),
        L('-ั', 'a', { tip: 'short, with a letter after it', speak: 'อะ', eg: ['รัก', 'rak', 'love'] }),
      ],
      words: [['รัก', 'rak', 'love'], ['วัน', 'wan', 'day'], ['ชา', 'cha', 'tea'], ['พา', 'pa', 'take along'], ['กัน', 'gan', 'together'], ['มัน', 'man', 'it']],
    },
    {
      id: 'th-5',
      letters: [
        c('ง', 'ng', ['งู', 'ngoo', 'snake'], 'as in "sing", also at the start of a word'),
        c('ห', 'h', ['หีบ', 'heep', 'chest']),
        c('จ', 'j', ['จาน', 'jan', 'plate']),
        L('อ', 'silent', { tip: 'it carries a vowel; after a letter it is "or"', speak: 'ออ', eg: ['อ่าง', 'ang', 'basin'] }),
        L('เ-', 'ay', { tip: 'written before the letter it follows', speak: 'เอ', eg: ['เท', 'tay', 'pour'] }),
      ],
      words: [['งาน', 'ngan', 'work'], ['หา', 'ha', 'look for'], ['จาน', 'jan', 'plate'], ['อาย', 'ai', 'shy'], ['เวลา', 'wayla', 'time'], ['เท', 'tay', 'pour']],
    },
    {
      id: 'th-6',
      letters: [
        c('ข', 'k', ['ไข่', 'kai', 'egg']),
        c('ถ', 't', ['ถุง', 'tung', 'bag']),
        c('ผ', 'p', ['ผึ้ง', 'peung', 'bee']),
        c('ฝ', 'f', ['ฝา', 'fa', 'lid']),
        L('-ะ', 'a', { tip: 'short, at the end of a syllable', speak: 'อะ', eg: ['จะ', 'ja', 'will'] }),
      ],
      words: [['ขา', 'ka', 'leg'], ['ถาม', 'tam', 'ask'], ['ผี', 'pee', 'ghost'], ['ฝัน', 'fan', 'dream'], ['จะ', 'ja', 'will'], ['ทะเล', 'talay', 'sea']],
    },
    {
      id: 'th-7', section: 'More vowels',
      letters: [
        L('แ-', 'ae', { tip: 'as in "cat", written before the letter', speak: 'แอ', eg: ['แสง', 'saeng', 'light'] }),
        L('โ-', 'oh', { tip: 'written before the letter', speak: 'โอ', eg: ['โลก', 'lok', 'world'] }),
        L('ไ-', 'ai', { tip: 'the usual one, written before the letter', speak: 'ไอ', eg: ['ไป', 'pai', 'go'] }),
        L('ใ-', 'ai', { tip: 'only twenty words use this one', speak: 'ไอ', eg: ['ใจ', 'jai', 'heart'] }),
        L('-ำ', 'am', { speak: 'อำ', eg: ['ทำ', 'tam', 'do'] }),
      ],
      words: [['ไป', 'pai', 'go'], ['ใจ', 'jai', 'heart'], ['ทำ', 'tam', 'do'], ['ใน', 'nai', 'in'], ['โลก', 'lok', 'world'], ['แสง', 'saeng', 'light'], ['จำ', 'jam', 'remember']],
    },
    {
      id: 'th-8',
      letters: [
        L('-ิ', 'i', { tip: 'short, as in "sit"', speak: 'อิ', eg: ['กิน', 'gin', 'eat'] }),
        L('-ึ', 'eu', { tip: 'short: "oo" with the lips spread', speak: 'อึ', eg: ['ดึก', 'deuk', 'late at night'] }),
        L('-ื', 'eu', { tip: 'long: "oo" with the lips spread', speak: 'อือ', eg: ['คืน', 'keun', 'night'] }),
        L('-ุ', 'u', { tip: 'short, as in "put"', speak: 'อุ', eg: ['สุข', 'suk', 'happy'] }),
        c('ฟ', 'f', ['ฟัน', 'fan', 'teeth']),
      ],
      words: [['กิน', 'gin', 'eat'], ['คิด', 'kit', 'think'], ['คืน', 'keun', 'night'], ['สุข', 'suk', 'happy'], ['ฟัง', 'fang', 'listen'], ['ลืม', 'leum', 'forget'], ['มือ', 'meu', 'hand']],
    },
    {
      id: 'th-9', section: 'Marks over a letter',
      letters: [
        L('-่', 'mai ek', { tip: 'tone mark: the voice goes low or falls', speak: 'ไม้เอก', eg: ['ไม่', 'mai', 'not'] }),
        L('-้', 'mai to', { tip: 'tone mark: the voice falls or goes high', speak: 'ไม้โท', eg: ['ได้', 'dai', 'can'] }),
        L('-๊', 'mai tree', { tip: 'tone mark: a high voice', speak: 'ไม้ตรี', eg: ['โต๊ะ', 'to', 'table'] }),
        L('-๋', 'mai jattawa', { tip: 'tone mark: a rising voice', speak: 'ไม้จัตวา', eg: ['เดี๋ยว', 'diao', 'in a moment'] }),
        L('-์', 'silent mark', { tip: 'the letter under it is not said', speak: 'การันต์', eg: ['สัตว์', 'sat', 'animal'] }),
        L('-็', 'short mark', { tip: 'makes the vowel short', speak: 'ไม้ไต่คู้', eg: ['ก็', 'gor', 'also'] }),
      ],
      words: [['ไม่', 'mai', 'not'], ['ได้', 'dai', 'can'], ['แม่', 'mae', 'mother'], ['ใช่', 'chai', 'yes'], ['นี้', 'nee', 'this'], ['รู้', 'roo', 'know'], ['ที่', 'tee', 'at / that'], ['ก็', 'gor', 'also']],
    },
    {
      id: 'th-10', section: 'More letters',
      letters: [
        c('ภ', 'p', ['ภาษา', 'pasa', 'language']),
        c('ธ', 't', ['ธง', 'tong', 'flag']),
        c('ณ', 'n', ['คุณ', 'kun', 'you']),
        c('ญ', 'y', ['หญิง', 'ying', 'woman']),
        c('ศ', 's', ['ศาลา', 'sala', 'pavilion']),
      ],
      words: [['ภาษา', 'pasa', 'language'], ['คุณ', 'kun', 'you'], ['ธง', 'tong', 'flag'], ['หญิง', 'ying', 'woman'], ['ใหญ่', 'yai', 'big']],
    },
    {
      id: 'th-11', section: 'Vowels in two parts',
      letters: [
        L('เ-า', 'ao', { speak: 'เอา', eg: ['เรา', 'rao', 'we'], noWrite: true }),
        L('เ-อ', 'er', { speak: 'เออ', eg: ['เธอ', 'ter', 'you'], noWrite: true }),
        L('เ-ีย', 'ia', { speak: 'เอีย', eg: ['เสียง', 'siang', 'voice'], noWrite: true }),
        L('เ-ือ', 'eua', { speak: 'เอือ', eg: ['เพื่อน', 'peuan', 'friend'], noWrite: true }),
        L('-ัว', 'ua', { speak: 'อัว', eg: ['ตัว', 'tua', 'body'], noWrite: true }),
        L('-อ', 'or', { tip: 'อ after a letter', speak: 'ออ', eg: ['ขอ', 'kor', 'ask for'], noWrite: true }),
      ],
      words: [['เรา', 'rao', 'we'], ['เขา', 'kao', 'he / she'], ['เธอ', 'ter', 'you'], ['เสียง', 'siang', 'voice'], ['เพื่อน', 'peuan', 'friend'], ['ตัว', 'tua', 'body / self'], ['ขอ', 'kor', 'ask for'], ['รอ', 'ror', 'wait']],
    },
    {
      id: 'th-12', section: 'Less common letters',
      letters: [
        c('ซ', 's', ['โซ่', 'so', 'chain']),
        c('ฉ', 'ch', ['ฉิ่ง', 'ching', 'cymbals']),
        c('ฮ', 'h', ['นกฮูก', 'nokhook', 'owl']),
        c('ฐ', 't', ['ฐาน', 'tan', 'base']),
        c('ษ', 's', ['ฤๅษี', 'reusee', 'hermit']),
      ],
      words: [['ซื้อ', 'seu', 'buy'], ['ฉัน', 'chan', 'I'], ['ฮา', 'ha', 'funny'], ['โทษ', 'tot', 'blame / sorry'], ['รักษา', 'raksa', 'look after']],
    },
    {
      id: 'th-13',
      letters: [
        c('ฆ', 'k', ['ระฆัง', 'rakang', 'bell']),
        c('ฌ', 'ch', ['เฌอ', 'cher', 'tree']),
        c('ฎ', 'd', ['ชฎา', 'chada', 'headdress']),
        c('ฏ', 't', ['ปฏัก', 'patak', 'goad'], 'sharp, with no puff of air'),
      ],
      words: [['ฆ่า', 'ka', 'kill'], ['กฎ', 'got', 'rule'], ['ปรากฏ', 'prakot', 'appear']],
    },
    {
      id: 'th-14',
      letters: [
        c('ฑ', 't', ['มณโฑ', 'monto', 'Montho (a name)']),
        c('ฒ', 't', ['ผู้เฒ่า', 'pootao', 'old person']),
        c('ฬ', 'l', ['จุฬา', 'jula', 'kite']),
        L('ฤ', 'reu', { speak: 'รึ', eg: ['ฤดู', 'reudoo', 'season'] }),
        L('ๆ', 'again', { tip: 'say the word before it twice', speak: 'ไม้ยมก', eg: ['ช้าๆ', 'chacha', 'slowly'] }),
      ],
      words: [['กีฬา', 'geela', 'sports'], ['ฤดู', 'reudoo', 'season'], ['ช้าๆ', 'chacha', 'slowly'], ['เร็วๆ', 'reoreo', 'quickly']],
    },
  ],
};
