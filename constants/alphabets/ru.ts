import { Alphabet, L, row } from './types';

/**
 * Russian (written for Polysay; Polyoke has no Russian songs yet). The letters
 * that look and sound like English ones come first, then the ones that look
 * familiar but sound different, then the new shapes. Sounds are written for
 * an English reader. There is no stroke data: the learner draws over the
 * printed letter and compares.
 */
export const RUSSIAN: Alphabet = {
  code: 'ru',
  name: 'The Russian alphabet',
  about: 'Russian has 33 letters. A few look and sound like English, a few look like English but sound different, and the rest are new shapes. Words are read just as they are written.',
  write: true,
  hear: true,
  groups: [
    {
      id: 'ru-same', section: 'Old friends',
      letters: row('а к м о т', 'a k m o t'),
      words: [['кот', 'kot', 'cat'], ['там', 'tam', 'there'], ['мама', 'mama', 'mum'], ['атом', 'atom', 'atom'], ['так', 'tak', 'so']],
    },
    {
      id: 'ru-false', section: 'They look familiar, but…',
      letters: [
        L('в', 'v', { tip: 'looks like B, sounds like v' }),
        L('н', 'n', { tip: 'looks like H, sounds like n' }),
        L('р', 'r', { tip: 'looks like P, a rolled r' }),
        L('с', 's', { tip: 'looks like C, always s' }),
        L('у', 'u', { tip: 'looks like y, sounds like "oo"' }),
        L('е', 'ye', { tip: 'like "ye" in yes' }),
      ],
      words: [['вот', 'vot', 'here it is'], ['нос', 'nos', 'nose'], ['сок', 'sok', 'juice'], ['утро', 'utro', 'morning'], ['метро', 'metro', 'metro'], ['нет', 'nyet', 'no']],
    },
    {
      id: 'ru-new-1', section: 'New shapes',
      letters: row('п л д г б', 'p l d g b'),
      words: [['да', 'da', 'yes'], ['дом', 'dom', 'house'], ['лук', 'luk', 'onion'], ['брат', 'brat', 'brother'], ['город', 'gorod', 'city'], ['парк', 'park', 'park']],
    },
    {
      id: 'ru-new-2',
      letters: [
        L('и', 'i', { tip: 'like "ee" in see' }),
        L('й', 'y', { tip: 'short, like y in boy', speak: 'и краткое' }),
        L('з', 'z'),
        L('э', 'e', { tip: 'like e in met' }),
        L('я', 'ya'),
      ],
      words: [['мир', 'mir', 'world, peace'], ['мой', 'moy', 'my'], ['зал', 'zal', 'hall'], ['это', 'eto', 'this'], ['моя', 'moya', 'my (for her things)'], ['зима', 'zima', 'winter']],
    },
    {
      id: 'ru-hush',
      letters: [
        L('ж', 'zh', { tip: 'like s in measure' }),
        L('ш', 'sh'),
        L('ч', 'ch'),
        L('ц', 'ts', { tip: 'like ts in cats' }),
        L('х', 'kh', { tip: 'like ch in Scottish "loch"' }),
      ],
      words: [['жена', 'zhena', 'wife'], ['шум', 'shum', 'noise'], ['чай', 'chay', 'tea'], ['цена', 'tsena', 'price'], ['хорошо', 'khorosho', 'good']],
    },
    {
      id: 'ru-last',
      letters: [
        L('ф', 'f'),
        L('ё', 'yo'),
        L('ю', 'yu'),
        L('щ', 'shch', { tip: 'a long, soft sh' }),
      ],
      words: [['фото', 'foto', 'photo'], ['ёлка', 'yolka', 'fir tree'], ['юг', 'yug', 'south'], ['щи', 'shchi', 'cabbage soup'], ['люблю', 'lyublyu', 'I love']],
    },
    {
      id: 'ru-signs', section: 'The odd ones',
      letters: [
        L('ы', 'y', { tip: 'like i in bit, said further back' }),
        L('ь', 'soft sign', { tip: 'no sound: softens the letter before it', speak: 'мягкий знак' }),
        L('ъ', 'hard sign', { tip: 'no sound: a tiny pause', speak: 'твёрдый знак' }),
      ],
      words: [['сын', 'syn', 'son'], ['ты', 'ty', 'you'], ['мать', "mat'", 'mother'], ['день', "den'", 'day'], ['объект', 'obyekt', 'object']],
    },
  ],
};
