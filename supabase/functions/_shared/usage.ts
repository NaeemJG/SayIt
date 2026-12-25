// How each language is really spoken day to day, where it differs from what a word-for-word
// translation gives. Put into the prompt for the language being learned, so the translator and
// the lesson builder teach what locals say and can tell the learner when a textbook phrase is rare.
// Only things that are well established; reminders, not a full description of the language.
const USAGE: Record<string, string> = {
  th: `- Greeting: สวัสดี (sawatdee) at any time of day. อรุณสวัสดิ์ ("good morning") and สวัสดีตอนเช้า are formal or written, rarely said.
- Polite ending: a man says ครับ (khrap); a woman says ค่ะ (kha) in statements and คะ (kha, rising) in questions. Never give "khap" as the woman's form.
- "I": ผม for a man, ฉัน (or formal ดิฉัน) for a woman.
- "How are you?": สบายดีไหม. Friendly everyday check-ins are also กินข้าวหรือยัง (have you eaten yet?) and ไปไหนมา (where have you been?).
- Thanks: ขอบคุณ plus the polite ending.`,
  ja: `- Greetings follow the time of day: おはようございます (morning), こんにちは (daytime), こんばんは (evening).
- お元気ですか ("how are you?") is not a daily greeting: it is for someone you have not seen for a while.
- "You're welcome": どういたしまして is the textbook answer; people more often say いえいえ or とんでもないです.
- "You" (あなた) is usually left out; people use the name plus さん.
- すみません covers excuse me, sorry and often thank you. Default to the polite です/ます forms with strangers.`,
  ko: `- Greeting: 안녕하세요 at any time of day. 좋은 아침 ("good morning") exists but is casual and not the usual greeting.
- "You're welcome": 천만에요 is the textbook phrase and is rarely said; people say 아니에요 or 별말씀을요.
- "How are you?" is not a routine greeting. 잘 지냈어요? is for someone you have not seen for a while; 밥 먹었어요? (have you eaten?) is a caring everyday greeting.
- Default to the polite -요 form with strangers; "you" (당신) is avoided: use the name or title.`,
  zh: `- Greeting: 你好, or 您好 to show respect. 早上好 or just 早 in the morning is common.
- 你好吗 ("how are you?") sounds stiff and is rarely said between native speakers; people ask 最近怎么样 or, with people they know, 吃了吗 (have you eaten?).
- "You're welcome": 不客气, 不用谢 or 没事.
- 请 (please) is used less than in English; requests are softened with 麻烦你 or 可以…吗.`,
  es: `- Greetings: buenos días, buenas tardes, buenas noches; casual "buenas" or "hola". "How are you?": ¿Qué tal? or ¿Cómo estás? (¿Cómo está? with usted).
- Ordering is not "¿Puedo tener…?". In Spain: "¿Me pone…?" or "Me pone…"; widely: "¿Me da…?", "Quisiera…", or just "Un café, por favor".
- tú for friends and people your age, usted for respect. vosotros only in Spain; Latin America uses ustedes.
- Words differ by country: say so when a wording belongs to Spain or to Latin America.`,
  fr: `- "Bonjour" all day until the evening, then "Bonsoir". "Bon après-midi", "Bonne journée" and "Bonne soirée" are said when leaving, not as greetings. "Salut" is casual.
- "How are you?": "Ça va ?" every day; "Comment allez-vous ?" is formal.
- tu for friends, family and children; vous for strangers and respect.
- Ordering: "Je voudrais…" or "Je vais prendre…", with "s'il vous plaît".`,
  de: `- "Hallo" is the everyday greeting; "Guten Morgen", "Guten Tag", "Guten Abend" by time of day. Regional: "Moin" in the north, "Servus" and "Grüß Gott" in the south and Austria.
- "Wie geht's?" is a real question to people you know, not a passing greeting to strangers.
- du for friends and family, Sie for strangers and respect.
- Ordering: "Ich hätte gern…" or "Ich nehme…", not "Kann ich haben…".`,
  it: `- "Buongiorno" until the afternoon, "Buonasera" from late afternoon. "Buon pomeriggio" is rare. "Ciao" is informal, for hello and goodbye; "Salve" is neutral.
- "How are you?": "Come stai?" (tu) or "Come va?"; "Come sta?" with Lei.
- tu for friends, Lei for respect.
- Ordering: "Vorrei…" or simply "Un caffè, per favore". "Prego" answers thanks.`,
  pt: `- This app teaches European Portuguese; say so when Brazil says it differently (tu in Portugal, você in Brazil; pequeno-almoço / café da manhã).
- Greetings: "Olá", "Bom dia", "Boa tarde", "Boa noite". "How are you?": "Tudo bem?" or "Como está?".
- Thanks: a man says "obrigado", a woman says "obrigada". Answer: "De nada".`,
  nl: `- Greetings: "Hallo" or casual "Hoi"; "Goedemorgen", "Goedemiddag", "Goedenavond". "How are you?": "Hoe gaat het?".
- je/jij for friends, u for respect.
- "Alsjeblieft" (with je) or "Alstublieft" (with u) means both please and here you are. Thanks: "Dank je wel" or "Dank u wel".
- Ordering: "Mag ik … (alstublieft)?".`,
  vi: `- The word for "you" and "I" depends on age and relationship: anh (older man), chị (older woman), em (younger person), cô/chú/bác (older generation), bạn (a peer). bạn is not natural with someone clearly older or younger: say which word to swap in.
- Greeting: "Chào anh / chị / em". "Xin chào" is formal and mostly heard said to foreigners.
- "Bạn khỏe không?" ("how are you?") is not a routine greeting; "Ăn cơm chưa?" (have you eaten yet?) is a friendly one.
- Thanks: "Cảm ơn" plus the right word for you. Adding "ạ" at the end shows respect.`,
  id: `- Greetings by time of day are normal: "Selamat pagi" (morning), "siang" (midday), "sore" (afternoon), "malam" (evening); casual "Halo" or "Hai". "How are you?": "Apa kabar?".
- "Apakah" at the start of a question is written and formal: it is dropped in speech.
- Address people as Pak (older man) and Bu (older woman); Mas and Mbak on Java; Kak for someone a little older.
- Thanks: "Terima kasih", casual "Makasih"; answer "Sama-sama". "Sudah makan?" (have you eaten?) is a friendly greeting.`,
  tr: `- Greetings: "Merhaba", casual "Selam"; "Günaydın" in the morning, "İyi günler" by day, "İyi akşamlar" in the evening.
- "How are you?": "Nasılsın?" to a friend, "Nasılsınız?" for respect or several people. sen / siz.
- Thanks: "Teşekkür ederim", "Teşekkürler", casual "Sağ ol". Answer: "Rica ederim".
- Everyday set phrases: "Kolay gelsin" to someone working, "Afiyet olsun" to someone eating.`,
  ar: `- Written and formal Arabic (Modern Standard) is not what people speak at home: everyday words differ by country. Give wording understood widely, and say when a wording belongs to one region (Gulf, Egypt, Levant, North Africa).
- Greeting: السلام عليكم (answer: وعليكم السلام) is the most common; مرحبا is also used.
- "How are you?": كيف حالك (standard; -ak to a man, -ik to a woman); Gulf شلونك or كيف الحال; Egypt إزيك; Levant كيفك.
- Verbs and "you" endings change with whether you speak to a man or a woman: say which the sentence uses.`,
  hi: `- Greeting: नमस्ते at any time of day. सुप्रभात ("good morning") is formal or written; in cities people often just say "good morning" in English.
- Thanks: धन्यवाद is formal; शुक्रिया is common in speech; "thank you" in English is very common; between close family and friends thanks is often not said at all.
- "You": आप for respect and strangers, तुम for friends, तू only for very close people or children.
- Verb endings change with the speaker: a man says करता हूँ, a woman करती हूँ; "how are you?" is आप कैसे हैं? to a man and आप कैसी हैं? to a woman.`,
  ru: `- "Здравствуйте" (formal) or "Привет" (friends); "Доброе утро", "Добрый день", "Добрый вечер" by time of day.
- "Как дела?" is a real question to people you know, not something said to strangers in passing.
- ты for friends and family, вы for strangers and respect.
- Thanks: "Спасибо"; answer "Пожалуйста" or "Не за что". Past-tense verbs change with the speaker: a man says "я был", a woman "я была".`,
  pl: `- "Dzień dobry" all day until the evening (there is no separate "good morning"), then "Dobry wieczór". "Cześć" is informal, for hello and goodbye.
- Strangers and older people are addressed as Pan (to a man) or Pani (to a woman) with the verb in the third person, not with "ty".
- "How are you?": "Co słychać?" among people who know each other.
- "Dziękuję" or casual "Dzięki" for thanks; "Proszę" means please, you're welcome and here you are. Past-tense verbs change with the speaker: a man says "byłem", a woman "byłam".`,
  en: `- "How are you?" is often just a greeting, answered briefly ("Good, thanks. You?"). "Hi" and "Hello" at any time; "Good morning" is common, "Good day" is rare outside Australia.
- Ordering: "Can I get…?" or "Could I have…?", with "please".
- Answers to thanks: "You're welcome", "No problem", "No worries".
- "Please", "thank you" and "sorry" are said often, even for small things.`,
};

/** A block for the system prompt, or "" when there are no notes for the language. */
export function usageNotes(code: string, name: string): string {
  const notes = USAGE[code];
  return notes ? `\nHow ${name} is really spoken (keep to these; they outrank a word-for-word translation):\n${notes}\n` : '';
}
