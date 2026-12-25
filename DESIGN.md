# Polysay — design

> **Say what you need to say.** It's a translator that teaches you, bit by bit, so you need it less.

## The idea in one paragraph

People who live abroad, or travel there, open a translator for the same things every day:
where's the train station, a flat white with oat milk, the bill please. Polysay works as a translator
first: you speak, it works out which language you used, and it translates. While it does that it
keeps track of every word it has seen. It also lets you list the things **you** need to say,
and it turns each one into a short spoken lesson that builds up in small steps. Every day it
brings back the right lines at the right moment until you can say them without the app.

---

## 1. Four tabs

| Tab | What it is for | The main action |
|---|---|---|
| **Translate** | Talking to people now | One big mic button |
| **My Phrases** | Things I need to say, grouped by situation | "+ Add something I need to say" |
| **Today** | My daily study plan (about 5 minutes) | "Start today's practice" |
| **Words** | Every word I've met, sorted New / Learning / Known | Tap a word to see where it came from |

The rule behind this layout: **every tab has one obvious thing to do.**

---

## 2. Translate (conversation mode)

- **Language pair bar** at the top: `English ⇄ Spanish`. You set it once. Tap to change it.
- **One mic button, auto-detect.** You don't pick a language before speaking. The audio is
  transcribed, the language is detected, and the text is translated **the other way** within the
  pair. If you speak English it goes to Spanish. If the waiter speaks Spanish it goes to English.
  You can also type.
- Each **turn** shows a card with:
  - the original text (smaller) and the translation (large, readable from arm's length)
  - a 🔊 button (normal speed) and a 🐢 button (slow), using the phone's own voices, so it's free
    and works offline
  - **word chips** for the learning-language side, colour-coded:
    - 🟠 **NEW**: first time you've seen this word
    - ⚪ seen before (with a count: "seen 4×")
    - 🔵 **learning**: it's in one of your phrases or reviews
    - 🟢 **known**: you've recalled it after a gap of three weeks or more
  - a short **"Why it's said like this"** line, one plain sentence with no grammar terms unless
    one is needed
  - **★ Save to my phrases**: one tap turns any line you just needed into a study item
- **Conversations are saved** (History, top right). Open an old one to see every word with its
  status, and tap *Study the new words from this conversation*.

### How we know a word is "new"
Each word is stored by its **base form** (the lemma): *quiero*, *quieres* and *querer* all count as
the word *querer*. When a translation comes back, every word is checked against your word bank:

```
not in bank            → NEW   (added, seenCount = 1)
in bank, not studied   → seen  (seenCount += 1)
in a phrase / review   → learning
review interval ≥ 21 d → known
```

So "you're learning this!" appears in real conversations, which shows you that studying works.

---

## 3. My Phrases (the core feature)

Lists are **situations**: 🚉 Getting around, ☕ Café, 🛒 Shopping, 🏠 Landlord… There are a few
starter lists with no phrases in them, and you can make your own.

You add a phrase **in your own language** ("Where is the train station?"). You can also save it from
a conversation, where it comes with the exact wording you heard. Polysay then builds a lesson for it.

### Lesson builder: the Build-Up method (inspired by Paul Noble)

Paul Noble's courses work for a few reasons, and the lesson generator copies them:

1. **Start with something you can nearly say already.** Begin with a word that's the same or close
   in both languages, or the smallest useful piece ("where is" → *dónde está*).
2. **One new piece at a time.** Each step adds only one new chunk to what you already have.
3. **You build the sentence yourself.** The prompt is in *your* language: *"How would you say:
   where is the station?"* You **say it out loud** before you see the answer. The effort of
   pulling it out of memory is what makes it stick.
4. **Answer, then hear it.** You see the answer and hear it at normal speed, then slowly if you tap.
5. **A short reason for why it's said that way.** One or two sentences, like a friend explaining,
   with no list of rules: *"Spanish puts 'is' as 'está' for where things are — location always
   uses estar."*
6. **Recycle all the time.** Earlier pieces come back mixed into new sentences, and the lesson
   brings back earlier steps after 2, then 5 more steps (expanding gaps inside the session).
7. **Swaps make it go further.** After the target phrase, 2–3 variations show you can now say more
   than you studied: *where is the bathroom / the hotel / the exit*.
8. **Memory hooks** for hard words, where a sound-alike helps: *"tren" sounds like "train"*.
9. **Finish with the whole phrase**, said naturally.

Lesson steps have a `kind`: `new` · `build` · `recall` · `variation` · `final`.

A typical lesson for *"Could I have a coffee with oat milk, please?"* has 8–12 steps and takes
about 3 minutes.

### Self-grading (no typing)
After you reveal the answer you tap one of: **Got it** · **Almost** · **Missed**.
Speaking is the skill, so we never make you type. Missed steps come back sooner in the same lesson.

---

## 4. Today (spaced repetition)

Each phrase, and each chunk it teaches, becomes a **review card** with a schedule:

| Grade | What happens |
|---|---|
| Missed | back to step 0, shows again in 10 minutes |
| Almost | interval × 1.2 (at least 1 day) |
| Got it | ladder: 1 d → 3 d → 7 d → 16 d → 35 d → 80 d… (× ease) |

The Today screen shows:
- 🔥 streak, and **"You can now say N things without the app"** (phrases with an interval of
  7 days or more), which is the number that matters
- **Due now**: reviews first (they're short), then **1–2 new lessons** from your lists, so you
  don't get swamped
- *Words you met this week*: words from your conversations that you haven't studied yet, with a
  one-tap "add to practice" that turns a word into a mini phrase

Reviews use the same prompt → say it → reveal → grade loop. Card prompts are shown in your own
language. Chunks are mixed in with full phrases.

---

## 5. Words

- Filters: **New · Learning · Known · All**, plus search
- Each word shows its meaning, how many times you've seen it, and **where it came from**
  (conversations and phrases); tap to jump there
- 🔊 to hear it, and **+ Practice** to make it a review card

---

## 6. Design rules

- **Big and readable.** Body text 17 pt, the translation and target phrase 26–30 pt, everything
  you tap at least 44 pt. Text you have to read is never in faint grey.
- **Dark and warm.** Near-black background, an amber accent for "speak/act", teal for
  "learning", green for "known", coral for "new".
- **Speaking first.** The mic is the biggest element on Translate. Lessons ask you to say things
  out loud.
- **Short reasons.** Explanations are limited to about 25 words. Grammar words are allowed only
  when they help.
- **Calm.** No hearts, no lives. A streak and one honest number ("things you can say").

---

## 7. Architecture

```
Expo SDK 58 · Expo Router · TypeScript · Zustand (persisted to AsyncStorage)
expo-audio (record) · expo-speech (speak)

App ──► Supabase Edge Functions (keys stay on the server)
         ├─ transcribe    audio → { text, language }       (speech-to-text with auto language ID)
         ├─ translate     text  → { detected, translation, words[], note }   (Claude)
         └─ build-lesson  phrase → { chunks[], steps[], variations, hooks }  (Claude)
```

- Claude calls use the Anthropic SDK with **structured outputs** (a JSON schema), so the app
  always gets valid JSON.
- The Anthropic SDK can't do speech-to-text, so `transcribe` calls a dedicated STT provider.
  It uses Whisper on Groq (free tier) or, if only that key is set, OpenAI `whisper-1`; both return the detected language. It's one small file you
  can swap for Deepgram, Google, etc.
- Everything is stored on the device first. Cloud sync (a `user_data` **table**, never auth
  `user_metadata`) comes later.

### Data model (in `store/useAppStore.ts`)

```
Settings     { nativeLang, targetLang }
Conversation { id, title, createdAt, turns: Turn[] }
Turn         { id, original, originalLang, translation, translationLang, words: WordRef[], note }
Word         { key: "es:querer", lang, lemma, display, meaning, seenCount, firstSeen,
               sources: {type:'conversation'|'phrase', id}[] }
PhraseList   { id, title, emoji }
Phrase       { id, listId, native, target?, lesson?: Lesson, status }
Card         { id, kind:'phrase'|'chunk'|'word', refId, prompt, answer, lang,
               due, interval, ease, reps, lapses }
```

---

## 8. Later (not in this first version)

- **Speak to check**: record your answer in a lesson, compare it to the expected text, and
  highlight the words you got wrong.
- A **situation pack generator**: "I'm moving to Lisbon and I work in a café" → a suggested list
  of 20 phrases.
- Cloud sync and sign-in (reuse the Polyoke Supabase auth pattern).
- An offline phrasebook export, and widgets ("phrase of the day" on the lock screen).
