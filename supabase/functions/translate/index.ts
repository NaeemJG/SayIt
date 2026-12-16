// POST { text, nativeLang, targetLang, from? }   from = the input language the learner picked (a strong hint)
// → { detectedLang, translation, translationLang, romanization?, words[], note }
import { z } from 'npm:zod';
import { ask, callerAllowed, corsHeaders, errorResponse, json, nameOf, NON_LATIN } from '../_shared/claude.ts';

const Result = z.object({
  detectedLang: z.string().describe('ISO 639-1 code of the language the input is in'),
  translation: z.string(),
  romanization: z.string().describe('Pronunciation of the learning-language side in plain lowercase Latin letters, or "" if not needed'),
  words: z.array(z.object({
    surface: z.string().describe('the word exactly as it appears in the learning-language sentence'),
    lemma: z.string().describe('dictionary/base form, lowercase'),
    meaning: z.string().describe("one or two words in the learner's language"),
  })),
  note: z.string().describe("one plain sentence on why it's said this way, or \"\" if nothing is worth noting"),
});

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!callerAllowed(req)) return json({ error: 'Not allowed.' }, 401);
  try {
    const { text, nativeLang, targetLang, from } = await req.json();
    if (typeof text !== 'string' || !text.trim() || text.length > 1000) return json({ error: 'Text is missing or too long.' }, 400);
    const native = nameOf(nativeLang);
    const target = nameOf(targetLang);

    const r = await ask({
      effort: 'low',
      maxTokens: 4000,
      schema: Result,
      system: `You are the translator inside a language-learning app. The learner speaks ${native} and is learning ${target}.
Work out which language the input is in.${from === nativeLang || from === targetLang ? ` The learner set the input language to ${nameOf(from)}. If the text is a valid word or sentence in ${nameOf(from)}, it IS ${nameOf(from)}, even if it could also be read as the other language. Only treat it as the other language when it plainly is not ${nameOf(from)}.` : ''} If it is ${target}, translate it into ${native}. Otherwise translate it into ${target}.
Translate the way a friendly local would say it out loud: natural and everyday, not word-for-word.

Then list every word of the ${target} sentence (the input or your translation, whichever is in ${target}) in order. Skip punctuation and personal names.
For each word give its base form (verbs in the infinitive, nouns singular) and a one- or two-word meaning in ${native}.
${NON_LATIN.has(targetLang) ? `Give a romanization of the ${target} sentence: lowercase, no hyphens, as easy to read as possible.` : 'Set romanization to "".'}

"note": one short sentence in ${native}, written for someone who hates grammar, on the single most useful thing about how the ${target} sentence is built (word order, a word that changes, a politeness form, a literal meaning). Keep it under 25 words. Use "" if there's nothing worth saying.`,
      user: text,
    });

    const intoNative = r.detectedLang === targetLang;
    return json({
      detectedLang: r.detectedLang,
      translation: r.translation,
      translationLang: intoNative ? nativeLang : targetLang,
      romanization: r.romanization || undefined,
      words: r.words,
      note: r.note || undefined,
    });
  } catch (e) {
    return errorResponse(e);
  }
});
