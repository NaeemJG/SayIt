import { Alphabet, L, Letter } from './types';

/** A pinyin letter: said through a character that has the sound */
const p = (g: string, say: string, speak: string, tip: string, eg: [string, string, string]): Letter =>
  L(g, say, { speak, tip, eg, noWrite: true });
/** A character: its sound is pinyin without tone marks, as under the lyrics; the tip is what it means */
const ch = (g: string, say: string, means: string): Letter => L(g, say, { tip: means });

/**
 * Chinese has no alphabet. Two things are taught instead: how to say the
 * pinyin shown under the lyrics (its tones, and the letters English reads
 * wrong), then the characters that songs use most, to read and to write.
 * Characters are the simplified ones.
 */
export const CHINESE: Alphabet = {
  code: 'zh',
  name: 'Pinyin and first characters',
  about: 'Chinese is written in characters, one for each syllable. Pinyin spells their sounds in Latin letters: it is what you see under the lyrics. Each syllable is said in one of four tones.',
  write: true,
  hear: true,
  groups: [
    {
      id: 'zh-tones', section: 'Pinyin: the tones',
      letters: [
        p('ā', '1st tone', '妈', 'high and level', ['妈', 'ma', 'mother']),
        p('á', '2nd tone', '麻', 'rising, like asking "what?"', ['麻', 'ma', 'hemp']),
        p('ǎ', '3rd tone', '马', 'dips low, then rises', ['马', 'ma', 'horse']),
        p('à', '4th tone', '骂', 'falls sharply, like an order', ['骂', 'ma', 'scold']),
        p('a', 'no tone', '吗', 'light and short', ['吗', 'ma', '(makes a question)']),
      ],
    },
    {
      id: 'zh-p1', section: 'Pinyin: letters that surprise',
      letters: [
        p('j', 'j', '鸡', 'as in "jeep", with the tongue flat', ['家', 'jia', 'home']),
        p('q', 'ch', '七', 'as in "cheese", with the tongue flat', ['去', 'qu', 'go']),
        p('x', 'sh', '西', 'as in "she", with the tongue flat', ['想', 'xiang', 'think / miss']),
        p('ü', 'yu', '鱼', '"ee" said with rounded lips', ['女', 'nü', 'woman']),
      ],
      words: [['xiexie', 'shyeh shyeh', 'thank you'], ['qing', 'ching', 'please'], ['jia', 'jyah', 'home'], ['xin', 'sheen', 'heart']],
    },
    {
      id: 'zh-p2',
      letters: [
        p('zh', 'j', '知', 'with the tongue curled back', ['中', 'zhong', 'middle']),
        p('ch', 'ch', '吃', 'with the tongue curled back', ['吃', 'chi', 'eat']),
        p('sh', 'sh', '诗', 'with the tongue curled back', ['是', 'shi', 'to be']),
        p('r', 'r', '日', 'close to the "s" of "measure"', ['人', 'ren', 'person']),
      ],
      words: [['zhongguo', 'jong gwaw', 'China'], ['shi', 'shr', 'to be'], ['ren', 'ruhn', 'person'], ['chi', 'chr', 'eat']],
    },
    {
      id: 'zh-p3',
      letters: [
        p('z', 'dz', '字', 'like the end of "kids"', ['在', 'zai', 'at']),
        p('c', 'ts', '次', 'like the end of "cats"', ['从', 'cong', 'from']),
        p('e', 'uh', '饿', 'as in "her", without the r', ['的', 'de', 'of']),
        p('ou', 'oh', '欧', 'as in "go"', ['有', 'you', 'to have']),
        p('ao', 'ow', '奥', 'as in "now"', ['好', 'hao', 'good']),
      ],
      words: [['zai jian', 'dzai jyen', 'goodbye'], ['hao', 'how', 'good'], ['you', 'yoh', 'to have'], ['cong', 'tsong', 'from']],
    },
    {
      id: 'zh-p4',
      letters: [
        p('ui', 'way', '会', 'as in "way"', ['会', 'hui', 'can']),
        p('iu', 'yo', '六', 'as in "yo-yo"', ['六', 'liu', 'six']),
        p('ian', 'yen', '天', 'as in "yen"', ['天', 'tian', 'sky / day']),
        p('ie', 'yeh', '夜', 'as in "yes"', ['夜', 'ye', 'night']),
        p('uo', 'waw', '我', 'as in "war"', ['我', 'wo', 'I']),
      ],
      words: [['wo ai ni', 'waw eye nee', 'I love you'], ['tian', 'tyen', 'sky / day'], ['hui', 'hway', 'can'], ['liu', 'lyoh', 'six']],
    },
    {
      id: 'zh-c1', section: 'First characters',
      letters: [ch('我', 'wo', 'I / me'), ch('你', 'ni', 'you'), ch('他', 'ta', 'he'), ch('的', 'de', "of / 's"), ch('是', 'shi', 'to be')],
      words: [['我的', 'wode', 'my'], ['你的', 'nide', 'your'], ['是我', 'shi wo', 'it is me'], ['他的', 'tade', 'his']],
    },
    {
      id: 'zh-c2',
      letters: [ch('不', 'bu', 'not'), ch('爱', 'ai', 'love'), ch('在', 'zai', 'at / in'), ch('有', 'you', 'to have'), ch('人', 'ren', 'person')],
      words: [['我爱你', 'wo ai ni', 'I love you'], ['不是', 'bushi', 'is not'], ['有人', 'youren', 'someone'], ['不在', 'buzai', 'not here']],
    },
    {
      id: 'zh-c3',
      letters: [ch('心', 'xin', 'heart'), ch('想', 'xiang', 'to think / to miss'), ch('说', 'shuo', 'to say'), ch('好', 'hao', 'good'), ch('了', 'le', '(it has happened)')],
      words: [['你好', 'nihao', 'hello'], ['想你', 'xiang ni', 'miss you'], ['好人', 'haoren', 'good person'], ['心爱', 'xinai', 'beloved']],
    },
    {
      id: 'zh-c4',
      letters: [ch('这', 'zhe', 'this'), ch('那', 'na', 'that'), ch('会', 'hui', 'can / will'), ch('要', 'yao', 'to want'), ch('没', 'mei', 'not have')],
      words: [['不会', 'buhui', "can't / won't"], ['没有', 'meiyou', "don't have"], ['不要', 'buyao', "don't want"], ['想要', 'xiangyao', 'would like']],
    },
    {
      id: 'zh-c5',
      letters: [ch('天', 'tian', 'sky / day'), ch('一', 'yi', 'one'), ch('个', 'ge', '(counting word)'), ch('来', 'lai', 'to come'), ch('去', 'qu', 'to go')],
      words: [['一天', 'yitian', 'one day'], ['这个', 'zhege', 'this one'], ['来了', 'laile', 'has come'], ['天天', 'tiantian', 'every day'], ['那个人', 'nage ren', 'that person']],
    },
    {
      id: 'zh-c6',
      letters: [ch('看', 'kan', 'to look'), ch('梦', 'meng', 'dream'), ch('走', 'zou', 'to walk / to leave'), ch('泪', 'lei', 'tear'), ch('夜', 'ye', 'night')],
      words: [['看我', 'kan wo', 'look at me'], ['走了', 'zoule', 'has left'], ['梦想', 'mengxiang', 'dream'], ['一夜', 'yiye', 'one night']],
    },
    {
      id: 'zh-c7',
      letters: [ch('风', 'feng', 'wind'), ch('雨', 'yu', 'rain'), ch('花', 'hua', 'flower'), ch('月', 'yue', 'moon'), ch('星', 'xing', 'star')],
      words: [['风雨', 'fengyu', 'wind and rain'], ['星星', 'xingxing', 'stars'], ['花心', 'huaxin', 'fickle heart'], ['一个月', 'yige yue', 'one month']],
    },
    {
      id: 'zh-c8',
      letters: [ch('情', 'qing', 'feeling'), ch('手', 'shou', 'hand'), ch('眼', 'yan', 'eye'), ch('笑', 'xiao', 'to smile'), ch('等', 'deng', 'to wait')],
      words: [['爱情', 'aiqing', 'love'], ['心情', 'xinqing', 'mood'], ['等你', 'deng ni', 'wait for you'], ['眼泪', 'yanlei', 'tears'], ['笑了', 'xiaole', 'smiled']],
    },
  ],
};
