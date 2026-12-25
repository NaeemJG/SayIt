// POST { text, nativeLang, targetLang, from? }   from = the input language the learner picked (a strong hint)
// → { detectedLang, translation, translationLang, romanization?, words[], note, alternatives[] }
import { z } from 'npm:zod';
import { ask, callerAllowed, corsHeaders, errorResponse, json, nameOf, NON_LATIN } from '../_shared/claude.ts';
import { overLimit } from '../_shared/limits.ts';
import { usageNotes } from '../_shared/usage.ts';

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
  alternatives: z.array(z.object({
    text: z.string().describe('another common way to say the same thing, in the learning language'),
    romanization: z.string(),
    when: z.string().describe("a few words in the learner's language on when people say it this way"),
  })),
});

// For comparing wording: lowercase, no punctuation, single spaces.
const norm = (s: string) => s.toLowerCase().replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim();

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!callerAllowed(req)) return json({ error: 'Not allowed.' }, 401);
  const limited = await overLimit(req, 'translate');
  if (limited) return limited;
  try {
    const { text, nativeLang, targetLang, from: asked } = await req.json();
    if (typeof text !== 'string' || !text.trim() || text.length > 1000) return json({ error: 'Text is missing or too long.' }, 400);
    const native = nameOf(nativeLang);
    const target = nameOf(targetLang);
    // One go at it. `from`: the input language, when known.
    const once = (from?: string) => {
    // With a language chosen on the swap button, that direction is the instruction: asked only to
    // "work out the language", the model read words that exist in both (once, pie) as the wrong one.
    const hinted = from === nativeLang || from === targetLang;
    const other = from === targetLang ? native : target;
    const direction = hinted
      ? `The input arrives as "${nameOf(from)} text to translate into ${other}:" followed by the text itself. The input is ${nameOf(from)}: the learner chose that. Translate it from ${nameOf(from)} into ${other}, and set detectedLang to "${from}". The translation must be written in ${other}. If the same spelling is also a word in ${other}, ignore that: take the ${nameOf(from)} meaning and write that meaning in ${other}. The translation is never just the input repeated. The one exception: if the input cannot be ${nameOf(from)} at all (it is plainly a sentence in ${other}), translate it into ${nameOf(from)} instead, and set detectedLang to the language the input is really written in (not "${from}").`
      : `Work out which language the input is in. If it is ${target}, translate it into ${native}. Otherwise translate it into ${target}.`;

    return ask({
      // A word or two with a chosen direction is where the model slips (twins like once / pie): let it think a little more there.
      effort: hinted && text.trim().split(/\s+/).length <= 3 ? 'medium' : 'low',
      maxTokens: 4000,
      schema: Result,
      system: `You are the translator inside a language-learning app. The learner speaks ${native} and is learning ${target}.
${direction}
Translate the way a friendly local would say it out loud: natural and everyday, not word-for-word.
The learner reads ${native} and is only learning ${target}. So everything you explain (word meanings, notes, when-to-use notes, reasons, memory hooks) is written in ${native}, whichever way the translation goes and whatever language the input is in. Never write an explanation in ${target}; inside one, a ${target} word may only appear as the word being explained.

How people really talk comes first. When the translation goes into ${target}, think of the moment the learner is in (greeting someone, ordering, asking the way, thanking, apologising) and give what a ${target} speaker would actually say in that moment: that is "translation". Many ${native} phrases have a word-for-word ${target} version that exists but that people rarely or never say (a formal "good morning" in a language where everyone uses one greeting all day; "how are you?" where people ask something else; a "please" or "you" that locals leave out). Never give that version as the translation just because it matches the ${native} words.
When what locals say differs from the ${native} wording like this, two things are required: the "note" says so plainly (what people really say and when, and that the word-for-word version is rare, formal or only written), and "alternatives" includes the word-for-word version with a "when" that tells the truth about it ("word for word, formal, rarely said").
Be accurate about real usage: politeness words and endings, forms that depend on whether the speaker is a man or a woman or on who they talk to (if the sentence uses one, the note says which and gives the other), and which wording belongs to which country when they differ. Do not present something as common unless it is. If you are not sure how common a wording is, choose the one you are sure people use.
${usageNotes(targetLang, target)}

Then list the words of the ${target} sentence (the input or your translation, whichever is in ${target}), in order. This list is how the learner studies that exact sentence, so it must match it word for word: every word of the sentence appears once per time it is used, spelled exactly as it stands there, and no word appears that is not in it. Do not list the words of a different wording. Skip punctuation and personal names. The list is never empty when the sentence has words.
For each word give its base form (verbs in the infinitive, nouns singular) and a one- or two-word meaning in ${native}: the meaning it has in this sentence.
${NON_LATIN.has(targetLang) ? `Give a romanization of the ${target} sentence: lowercase, no hyphens, as easy to read as possible.` : 'Set romanization to "".'}

"note": one short sentence in ${native}, written for someone who hates grammar, on the single most useful thing for the learner. A difference between what locals really say and the ${native} wording always comes first, and may take up to 40 words; otherwise how the ${target} sentence is built (word order, a word that changes, a politeness form, a literal meaning), under 25 words. Use "" if there's nothing worth saying.

"alternatives": when your translation is in ${target} and says a whole phrase or sentence (not a single word), give 2 or 3 other ways locals commonly say the same thing in ${target}: real everyday alternatives that differ in wording, not just word order or punctuation, most common first. "when": 2 to 6 words in ${native} on when people use it ("more polite", "casual, with friends", "what you'll hear in shops"). ${NON_LATIN.has(targetLang) ? 'Give each a romanization like the main one.' : 'Set each romanization to "".'} If there is only one natural way, or the input was a single word, or your translation is in ${native}, return [].`,
      // The task sits next to the text as well: with a lone word and the direction only in the system prompt, answers flipped between runs.
      user: hinted ? `${nameOf(from)} text to translate into ${other}:\n${text}` : text,
    });
    };
    let r = await once(asked);
    // Asked only to work out the language (conversation mode), it sometimes returned no word list:
    // now that the language is known, ask again with it stated.
    if (r.words.length === 0 && asked !== r.detectedLang && (r.detectedLang === nativeLang || r.detectedLang === targetLang)) {
      r = await once(r.detectedLang);
    }

    const intoNative = r.detectedLang === targetLang;
    // The word list has to be the words of the sentence on screen: drop any that are not in it.
    const learning = norm(intoNative ? text : r.translation);
    const words = r.words.filter(w => w.surface.trim() && learning.includes(norm(w.surface)));
    const seen = new Set([norm(r.translation)]);
    const alternatives = intoNative ? [] : r.alternatives
      .filter(a => a.text.trim() && !seen.has(norm(a.text)) && seen.add(norm(a.text)))
      .slice(0, 3)
      .map(a => ({ text: a.text.trim(), romanization: a.romanization || undefined, when: a.when || undefined }));
    return json({
      detectedLang: r.detectedLang,
      translation: r.translation,
      translationLang: intoNative ? nativeLang : targetLang,
      romanization: r.romanization || undefined,
      words: words.length ? words : r.words,
      note: r.note || undefined,
      alternatives,
    });
  } catch (e) {
    return errorResponse(e);
  }
});
