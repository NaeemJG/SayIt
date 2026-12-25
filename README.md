# Polysay

The app is called **Polysay** (it was SayIt until 2026-12-25). Internal names keep the old spelling on purpose, so nothing saved or deployed breaks: the Expo slug and app ID (`sayit`), storage keys (`sayit-v1`), the `x-sayit-device` header and the `sayit_usage` table.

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

## Usage limits

The key the app uses ships inside the app, so the server caps daily use to protect the Anthropic and Groq bills.
Each call counts against three allowances per UTC day: the device (a random id the app makes once), the network,
and everyone together. The numbers live in `supabase/functions/_shared/limits.ts`; the counters in the table that
`supabase/usage_limits.sql` creates. Run that SQL once on the project, then deploy the functions. If the table is
missing, calls go ahead and the functions log an error.

## Letters (learn to read and write)

`app/alphabet.tsx` teaches the letters of the language you're learning: meet each one, write it stroke by stroke,
then get asked for it by sound, by ear, in a matching game, inside real words and from memory. The course data
(`constants/alphabets`), the lesson builder (`lib/alphabetLesson.ts`) and the drawing pads (`components/alphabet`)
come from Polyoke; Russian was written for Polysay. Stroke data and its licences: `constants/strokes/CREDITS.md`.
Progress is kept on the phone (`store/useAlphabetStore.ts`).

## Natural voices (Azure)

Speaking uses the same Azure AI Speech voices and languages as Polyoke: `supabase/functions/speech` makes each clip
once and saves it in the public `speech` storage bucket (`supabase/speech.sql`); `lib/cloudSpeech.ts` finds the file and
`lib/speech.ts` plays it. Without the Azure key, or past the daily allowance (`SPEECH_DAILY_CHARS`, default 200,000
characters), the phone's own voice speaks instead.

    npx supabase secrets set AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=... --project-ref <project>

Listening (speech to text) is Groq Whisper, in `supabase/functions/transcribe`.
