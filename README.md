# SayIt

Say what you need to say. It's a translator that teaches you the things you actually say, so over time you need it less.
See **[DESIGN.md](DESIGN.md)** for the product design and the learning method.

## Run it

```powershell
npm install
npm run web      # browser preview
npm start        # Expo Go / dev build (scan the QR)
```

With no `.env`, the app runs in **demo mode**: canned Spanish answers, no server, typing only.
Try typing *Where is the train station?* and building a lesson from it.

## Connect the server

1. Create a Supabase project (or reuse one), then copy `.env.example` to `.env` and fill in the URL and anon key.
2. Set the secrets and deploy the functions:

```powershell
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
npx supabase secrets set GROQ_API_KEY=gsk_...   # free at console.groq.com (or OPENAI_API_KEY)
npx supabase functions deploy translate
npx supabase functions deploy build-lesson
npx supabase functions deploy transcribe
```

| Function | Does | Uses |
|---|---|---|
| `transcribe` | audio → text + detected language | Whisper on Groq (`whisper-large-v3-turbo`), or OpenAI `whisper-1` if only that key is set (Claude doesn't take audio) |
| `translate` | text → translation, word list, "why" note | Claude (`claude-opus-5-5`, effort low) |
| `build-lesson` | phrase → build-up lesson | Claude (`claude-opus-5-5`, effort medium) |

To use another Claude model, set the `CLAUDE_MODEL` secret (for example `claude-haiku-5-5`, which is much cheaper
and faster for `translate`).

## Layout

```
app/(tabs)/index.tsx    Translate: mic, auto-detect, conversation, word chips
app/(tabs)/phrases.tsx  My Phrases: situation lists
app/list/[id].tsx       Phrases in a list → build / open lesson
app/lesson/[id].tsx     Build-up lesson player
app/(tabs)/today.tsx    Daily plan: reviews, next lessons, words met this week
app/review.tsx          Spaced-repetition review
app/(tabs)/words.tsx    Word bank (new / seen / learning / known)
lib/lessonEngine.ts     Step order with in-lesson recycling (gaps of 2 and 5)
lib/srs.ts              Review scheduling
lib/wordStatus.ts       How a word's status is decided
store/useAppStore.ts    All data, persisted on device
supabase/functions/     transcribe, translate, build-lesson
```
