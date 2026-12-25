import { Alphabet, L, row } from './types';

/**
 * Japanese: hiragana first (what songs are mostly written in, between the
 * kanji), then katakana (words borrowed from other languages). Sounds are
 * Hepburn without the long marks, as under the lyrics. Kanji are not taught
 * here: there are thousands, and the app can show them in hiragana instead.
 */
export const JAPANESE: Alphabet = {
  code: 'ja',
  name: 'Hiragana and katakana',
  about: 'Japanese has two sets of 46 letters that sound the same: hiragana for Japanese words, katakana for borrowed ones. Each letter is a whole syllable.',
  write: true,
  hear: true,
  groups: [
    {
      id: 'ja-h-a', section: 'Hiragana',
      letters: row('あ い う え お', 'a i u e o'),
      words: [['あい', 'ai', 'love'], ['いえ', 'ie', 'house'], ['うえ', 'ue', 'above'], ['あおい', 'aoi', 'blue'], ['おおい', 'ooi', 'many']],
    },
    {
      id: 'ja-h-ka',
      letters: row('か き く け こ', 'ka ki ku ke ko'),
      words: [['あか', 'aka', 'red'], ['かお', 'kao', 'face'], ['えき', 'eki', 'station'], ['こえ', 'koe', 'voice'], ['きく', 'kiku', 'listen'], ['いけ', 'ike', 'pond']],
    },
    {
      id: 'ja-h-sa',
      letters: row('さ し す せ そ', 'sa shi su se so'),
      words: [['すし', 'sushi', 'sushi'], ['あさ', 'asa', 'morning'], ['かさ', 'kasa', 'umbrella'], ['せかい', 'sekai', 'world'], ['すき', 'suki', 'like'], ['そこ', 'soko', 'there']],
    },
    {
      id: 'ja-h-ta',
      letters: row('た ち つ て と', 'ta chi tsu te to'),
      words: [['て', 'te', 'hand'], ['つき', 'tsuki', 'moon'], ['うた', 'uta', 'song'], ['ちかい', 'chikai', 'near'], ['とき', 'toki', 'time'], ['あした', 'ashita', 'tomorrow']],
    },
    {
      id: 'ja-h-na',
      letters: row('な に ぬ ね の', 'na ni nu ne no'),
      words: [['なに', 'nani', 'what'], ['ねこ', 'neko', 'cat'], ['いぬ', 'inu', 'dog'], ['なつ', 'natsu', 'summer'], ['あなた', 'anata', 'you'], ['おかね', 'okane', 'money']],
    },
    {
      id: 'ja-h-ha',
      letters: row('は ひ ふ へ ほ', 'ha hi fu he ho'),
      words: [['はな', 'hana', 'flower'], ['ひと', 'hito', 'person'], ['ふね', 'fune', 'boat'], ['ほし', 'hoshi', 'star'], ['へた', 'heta', 'not good at'], ['はい', 'hai', 'yes']],
    },
    {
      id: 'ja-h-ma',
      letters: row('ま み む め も', 'ma mi mu me mo'),
      words: [['みみ', 'mimi', 'ear'], ['うみ', 'umi', 'sea'], ['あめ', 'ame', 'rain'], ['なまえ', 'namae', 'name'], ['むね', 'mune', 'chest'], ['もの', 'mono', 'thing']],
    },
    {
      id: 'ja-h-ya',
      letters: [
        ...row('や ゆ よ わ', 'ya yu yo wa'),
        L('を', 'o', { tip: 'only as the little word after what is acted on' }),
        L('ん', 'n', { tip: 'the only letter with no vowel' }),
      ],
      words: [['やま', 'yama', 'mountain'], ['ゆめ', 'yume', 'dream'], ['わたし', 'watashi', 'I'], ['ほん', 'hon', 'book'], ['ゆき', 'yuki', 'snow'], ['にほん', 'nihon', 'Japan'], ['ふゆ', 'fuyu', 'winter']],
    },
    {
      id: 'ja-h-ra',
      letters: row('ら り る れ ろ', 'ra ri ru re ro'),
      words: [['そら', 'sora', 'sky'], ['くるま', 'kuruma', 'car'], ['これ', 'kore', 'this'], ['しろ', 'shiro', 'white'], ['よる', 'yoru', 'night'], ['さくら', 'sakura', 'cherry blossom'], ['こころ', 'kokoro', 'heart']],
    },
    {
      id: 'ja-h-ga', section: 'Hiragana with two dots',
      letters: row('が ぎ ぐ げ ご', 'ga gi gu ge go'),
      words: [['かぎ', 'kagi', 'key'], ['ごご', 'gogo', 'afternoon'], ['げんき', 'genki', 'well'], ['てがみ', 'tegami', 'letter'], ['がくせい', 'gakusei', 'student']],
    },
    {
      id: 'ja-h-za',
      letters: row('ざ じ ず ぜ ぞ', 'za ji zu ze zo'),
      words: [['みず', 'mizu', 'water'], ['かぜ', 'kaze', 'wind'], ['かぞく', 'kazoku', 'family'], ['じかん', 'jikan', 'time'], ['ざんねん', 'zannen', 'too bad']],
    },
    {
      id: 'ja-h-da',
      letters: [
        L('だ', 'da'),
        L('ぢ', 'ji', { tip: 'rare: じ is the usual one' }),
        L('づ', 'zu', { tip: 'rare: ず is the usual one' }),
        L('で', 'de'),
        L('ど', 'do'),
      ],
      words: [['だれ', 'dare', 'who'], ['でんわ', 'denwa', 'phone'], ['どこ', 'doko', 'where'], ['ともだち', 'tomodachi', 'friend'], ['つづく', 'tsuzuku', 'go on']],
    },
    {
      id: 'ja-h-ba',
      letters: row('ば び ぶ べ ぼ', 'ba bi bu be bo'),
      words: [['ぼく', 'boku', 'I'], ['かばん', 'kaban', 'bag'], ['たべる', 'taberu', 'eat'], ['あそぶ', 'asobu', 'play'], ['ゆび', 'yubi', 'finger']],
    },
    {
      id: 'ja-h-pa',
      letters: row('ぱ ぴ ぷ ぺ ぽ', 'pa pi pu pe po'),
      words: [['さんぽ', 'sanpo', 'a walk'], ['えんぴつ', 'enpitsu', 'pencil'], ['てんぷら', 'tenpura', 'tempura'], ['かんぱい', 'kanpai', 'cheers'], ['しんぱい', 'shinpai', 'worry']],
    },
    {
      id: 'ja-h-small', section: 'Small hiragana',
      letters: [
        L('っ', 'small tsu', { tip: 'a short stop: the next sound is doubled', speak: 'きって', eg: ['きって', 'kitte', 'stamp'] }),
        L('ゃ', 'small ya', { tip: 'き + ゃ = kya', speak: 'きゃ', eg: ['しゃしん', 'shashin', 'photo'] }),
        L('ゅ', 'small yu', { tip: 'き + ゅ = kyu', speak: 'きゅ', eg: ['きゅう', 'kyuu', 'nine'] }),
        L('ょ', 'small yo', { tip: 'き + ょ = kyo', speak: 'きょ', eg: ['きょう', 'kyou', 'today'] }),
      ],
      words: [['きって', 'kitte', 'stamp'], ['ちょっと', 'chotto', 'a little'], ['きょう', 'kyou', 'today'], ['しゃしん', 'shashin', 'photo'], ['がっこう', 'gakkou', 'school'], ['ずっと', 'zutto', 'always']],
    },
    {
      id: 'ja-k-a', section: 'Katakana',
      letters: row('ア イ ウ エ オ', 'a i u e o'),
      words: [['エア', 'ea', 'air']],
    },
    {
      id: 'ja-k-ka',
      letters: row('カ キ ク ケ コ', 'ka ki ku ke ko'),
      words: [['ココア', 'kokoa', 'cocoa'], ['キウイ', 'kiui', 'kiwi'], ['ケア', 'kea', 'care'], ['カカオ', 'kakao', 'cacao']],
    },
    {
      id: 'ja-k-sa',
      letters: row('サ シ ス セ ソ', 'sa shi su se so'),
      words: [['アイス', 'aisu', 'ice cream'], ['キス', 'kisu', 'kiss'], ['スイカ', 'suika', 'watermelon']],
    },
    {
      id: 'ja-k-ta',
      letters: row('タ チ ツ テ ト', 'ta chi tsu te to'),
      words: [['テスト', 'tesuto', 'test'], ['テキスト', 'tekisuto', 'text'], ['タコス', 'takosu', 'tacos']],
    },
    {
      id: 'ja-k-na',
      letters: row('ナ ニ ヌ ネ ノ', 'na ni nu ne no'),
      words: [['ネクタイ', 'nekutai', 'necktie'], ['テニス', 'tenisu', 'tennis'], ['ナイス', 'naisu', 'nice']],
    },
    {
      id: 'ja-k-ha',
      letters: row('ハ ヒ フ ヘ ホ', 'ha hi fu he ho'),
      words: [['ヘア', 'hea', 'hair'], ['ソフト', 'sofuto', 'soft'], ['ナイフ', 'naifu', 'knife']],
    },
    {
      id: 'ja-k-ma',
      letters: row('マ ミ ム メ モ', 'ma mi mu me mo'),
      words: [['メモ', 'memo', 'memo'], ['トマト', 'tomato', 'tomato'], ['ママ', 'mama', 'mum'], ['ミス', 'misu', 'mistake'], ['ハム', 'hamu', 'ham'], ['アニメ', 'anime', 'anime']],
    },
    {
      id: 'ja-k-ya',
      letters: [
        ...row('ヤ ユ ヨ ワ', 'ya yu yo wa'),
        L('ン', 'n', { tip: 'the only letter with no vowel' }),
        L('ー', 'long mark', { tip: 'the vowel before it is held longer', speak: 'ケーキ', eg: ['ケーキ', 'keeki', 'cake'] }),
      ],
      words: [['ワイン', 'wain', 'wine'], ['タイヤ', 'taiya', 'tyre'], ['ケーキ', 'keeki', 'cake'], ['コーヒー', 'koohii', 'coffee'], ['ノート', 'nooto', 'notebook'], ['ユニーク', 'yuniiku', 'unique']],
    },
    {
      id: 'ja-k-ra',
      letters: row('ラ リ ル レ ロ', 'ra ri ru re ro'),
      words: [['ホテル', 'hoteru', 'hotel'], ['カメラ', 'kamera', 'camera'], ['ミルク', 'miruku', 'milk'], ['レモン', 'remon', 'lemon'], ['カラオケ', 'karaoke', 'karaoke'], ['ラーメン', 'raamen', 'ramen']],
    },
    {
      id: 'ja-k-ga', section: 'Katakana with two dots',
      letters: row('ガ ギ グ ゲ ゴ', 'ga gi gu ge go'),
      words: [['ガム', 'gamu', 'gum'], ['ゲーム', 'geemu', 'game'], ['ギター', 'gitaa', 'guitar']],
    },
    {
      id: 'ja-k-za',
      letters: row('ザ ジ ズ ゼ ゾ', 'za ji zu ze zo'),
      words: [['ゼロ', 'zero', 'zero'], ['ピザ', 'piza', 'pizza'], ['ジーンズ', 'jiinzu', 'jeans'], ['サイズ', 'saizu', 'size']],
    },
    {
      id: 'ja-k-da',
      letters: row('ダ デ ド', 'da de do'),
      words: [['ドア', 'doa', 'door'], ['デート', 'deeto', 'date'], ['ダンス', 'dansu', 'dance']],
    },
    {
      id: 'ja-k-ba',
      letters: row('バ ビ ブ ベ ボ', 'ba bi bu be bo'),
      words: [['バス', 'basu', 'bus'], ['ビール', 'biiru', 'beer'], ['テレビ', 'terebi', 'TV'], ['ボール', 'booru', 'ball']],
    },
    {
      id: 'ja-k-pa',
      letters: row('パ ピ プ ペ ポ', 'pa pi pu pe po'),
      words: [['パン', 'pan', 'bread'], ['ピアノ', 'piano', 'piano'], ['ペン', 'pen', 'pen'], ['スープ', 'suupu', 'soup'], ['プール', 'puuru', 'pool']],
    },
    {
      id: 'ja-k-small', section: 'Small katakana',
      letters: [
        L('ッ', 'small tsu', { tip: 'a short stop: the next sound is doubled', speak: 'ベッド', eg: ['ベッド', 'beddo', 'bed'] }),
        L('ャ', 'small ya', { tip: 'キ + ャ = kya', speak: 'キャ', eg: ['シャツ', 'shatsu', 'shirt'] }),
        L('ュ', 'small yu', { tip: 'キ + ュ = kyu', speak: 'キュ', eg: ['ニュース', 'nyuusu', 'news'] }),
        L('ョ', 'small yo', { tip: 'キ + ョ = kyo', speak: 'キョ', eg: ['チョコ', 'choko', 'chocolate'] }),
      ],
      words: [['チョコ', 'choko', 'chocolate'], ['シャツ', 'shatsu', 'shirt'], ['ベッド', 'beddo', 'bed'], ['ニュース', 'nyuusu', 'news'], ['キャンプ', 'kyanpu', 'camp']],
    },
  ],
};
