// POST { text, nativeLang, targetLang, from? }   from = the input language the learner picked (a strong hint)
// → { detectedLang, translation, translationLang, romanization?, words[], note }
import { z } from 'npm:zod';
import { ask, callerAllowed, corsHeaders, errorResponse, json, nameOf, NON_LATIN } from '../_shared/claude.ts';
import { overLimit } from '../_shared/limits.ts';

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
  const limited = await overLimit(req, 'translate');
  if (limited) return limited;
  try {
    const { text, nativeLang, targetLang, from } = await req.json();
    if (typeof text !== 'string' || !text.trim() || text.length > 1000) return json({ error: 'Text is missing or too long.' }, 400);
    const native = nameOf(nativeLang);
    const target = nameOf(targetLang);
    // With a language chosen on the swap button, that direction is the instruction: asked only to
    // "work out the language", the model read words that exist in both (once, pie) as the wrong one.
    const hinted = from === nativeLang || from === targetLang;
    const other = from === targetLang ? native : target;
    const direction = hinted
      ? `The input arrives as "${nameOf(from)} text to translate into ${other}:" followed by the text itself. The input is ${nameOf(from)}: the learner chose that. Translate it from ${nameOf(from)} into ${other}, and set detectedLang to "${from}". The translation must be written in ${other}. If the same spelling is also a word in ${other}, ignore that: take the ${nameOf(from)} meaning and write that meaning in ${other}. The translation is never just the input repeated. The one exception: if the input cannot be ${nameOf(from)} at all (it is plainly a sentence in ${other}), translate it into ${nameOf(from)} instead, and set detectedLang to the language the input is really written in (not "${from}").`
      : `Work out which language the input is in. If it is ${target}, translate it into ${native}. Otherwise translate it into ${target}.`;

    const r = await ask({
      // A word or two with a chosen direction is where the model slips (twins like once / pie): let it think a little more there.
      effort: hinted && text.trim().split(/\s+/).length <= 3 ? 'medium' : 'low',
      maxTokens: 4000,
      schema: Result,
      system: `You are the translator inside a language-learning app. The learner speaks ${native} and is learning ${target}.
${direction}
Translate the way a friendly local would say it out loud: natural and everyday, not word-for-word.

Then list every word of the ${target} sentence (the input or your translation, whichever is in ${target}) in order. Skip punctuation and personal names.
For each word give its base form (verbs in the infinitive, nouns singular) and a one- or two-word meaning in ${native}.
${NON_LATIN.has(targetLang) ? `Give a romanization of the ${target} sentence: lowercase, no hyphens, as easy to read as possible.` : 'Set romanization to "".'}

"note": one short sentence in ${native}, written for someone who hates grammar, on the single most useful thing about how the ${target} sentence is built (word order, a word that changes, a politeness form, a literal meaning). Keep it under 25 words. Use "" if there's nothing worth saying.`,
      // The task sits next to the text as well: with a lone word and the direction only in the system prompt, answers flipped between runs.
      user: hinted ? `${nameOf(from)} text to translate into ${other}:\n${text}` : text,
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
