// POST { native, target?, nativeLang, targetLang } → Lesson (see lib/types.ts in the app)
// `target`: the wording the learner already saw as the translation. The lesson teaches exactly that.
// Builds a short spoken lesson in the build-up style of Paul Noble's courses.
import { z } from 'npm:zod';
import { ask, callerAllowed, corsHeaders, errorResponse, json, nameOf, NON_LATIN } from '../_shared/claude.ts';
import { overLimit } from '../_shared/limits.ts';
import { usageNotes } from '../_shared/usage.ts';

const Lesson = z.object({
  target: z.string().describe('the full phrase as a local would naturally say it'),
  romanization: z.string(),
  overview: z.string(),
  chunks: z.array(z.object({ target: z.string(), native: z.string(), romanization: z.string() })),
  steps: z.array(z.object({
    kind: z.enum(['new', 'build', 'recall', 'variation', 'final']),
    prompt: z.string(),
    answer: z.string(),
    romanization: z.string(),
    why: z.string(),
    hook: z.string(),
  })),
  words: z.array(z.object({ surface: z.string(), lemma: z.string(), meaning: z.string() })),
  alternatives: z.array(z.object({ text: z.string(), romanization: z.string(), when: z.string() })),
});

const norm = (s: string) => s.toLowerCase().replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim();

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!callerAllowed(req)) return json({ error: 'Not allowed.' }, 401);
  const limited = await overLimit(req, 'build-lesson');
  if (limited) return limited;
  try {
    const { native: phrase, target: heard, nativeLang, targetLang } = await req.json();
    if (typeof phrase !== 'string' || !phrase.trim() || phrase.length > 300) return json({ error: 'Phrase is missing or too long.' }, 400);
    const N = nameOf(nativeLang);
    const L = nameOf(targetLang);
    const roman = NON_LATIN.has(targetLang);

    const lesson = await ask({
      effort: 'medium',
      schema: Lesson,
      system: `You design short spoken lessons that teach a ${N} speaker to say ONE thing in ${L}: something they need in daily life.
The method follows the build-up approach of Paul Noble's courses:

1. Start with what they nearly know: a word that is the same or similar in ${N}, or the smallest useful piece.
2. Add ONE new piece per step. Each "build" step combines pieces they already have with at most one new one.
3. Every prompt is in ${N} and asks them to say something in ${L} out loud. They produce it first; then they see the answer.
4. After each answer comes "why": one or two friendly sentences (max 30 words, in ${N}) explaining why it's said that way, like a friend would. Explain the idea, not the rule name. Only use a grammar word if it truly helps, and explain it in passing. Point out patterns they can reuse ("-tion words often become -ción").
5. Recycle: later steps reuse earlier pieces in new combinations. Add one "recall" step midway that asks for an earlier piece on its own.
6. After the phrase is built, add 2–3 "variation" steps: swap one piece to say something else useful in the same situation (where is the bathroom / the exit). These show them they can now say more than they studied.
7. Finish with exactly one "final" step: the whole phrase, prompted with the learner's own wording.
8. "hook": for a genuinely tricky word, a quick memory hook based on how it sounds to a ${N} speaker. Otherwise "". Use hooks sparingly, at most 2 per lesson. Write any sound-alike in plain lowercase letters with no hyphens or capitals ("sounds like a vena", never "a VEH-na").

The learner reads ${N} and is only learning ${L}. So everything you explain (word meanings, notes, when-to-use notes, reasons, memory hooks) is written in ${N}, whichever way the translation goes and whatever language the input is in. Never write an explanation in ${L}; inside one, a ${L} word may only appear as the word being explained. Prompts are in ${N}; answers are in ${L}.
${usageNotes(targetLang, L)}
Rules:
- How people really talk comes first. Teach what a ${L} speaker would actually say in that moment, not a word-for-word version of the ${N} phrase that exists but that people rarely say (a formal "good morning" where everyone uses one greeting all day; "how are you?" where people ask something else). If the learner saved a wording that locals rarely use, still teach it as asked, but say so plainly in "overview" and name what people say instead, and put that everyday wording first in "alternatives". If the natural ${L} wording differs from the ${N} wording, "overview" says so and why, and the word-for-word version goes in "alternatives" with an honest "when" ("word for word, formal, rarely said").
- Be accurate about real usage: politeness words and endings, forms that depend on whether the speaker is a man or a woman or on who they talk to (teach one, and say in a "why" what the other is), and which country a wording belongs to. Do not call something common unless it is.
- 7 to 12 steps in total. Short pieces first. Natural, everyday ${L} that a local would actually use; prefer polite-but-casual.
- If the phrase is long, teach the most useful core and let a variation or the final step add the rest.
- The lesson teaches the words of the final phrase itself. Every "new" and "build" step uses words exactly as they stand in the final phrase (same word, same form): never teach a synonym or another wording on the way there and then switch. Each word of the final phrase is introduced in some step before the final one. Only "variation" steps may bring in a word from outside the phrase.
- "chunks": the 3–5 reusable building blocks taught (each with its ${N} meaning). Each one is a piece of the final phrase, written as it stands there.
- "overview": one or two sentences in ${N} on the big idea of how this phrase is built.
- "words": every distinct ${L} word in the final phrase, spelled as it stands there, with base form (lowercase) and a one- or two-word ${N} meaning (the meaning it has in this phrase). No words that are not in the final phrase.
- "alternatives": 2 or 3 other ways locals commonly say the same thing in ${L}, most common first, each with "when": 2 to 6 words in ${N} on when people say it that way ("more polite", "casual, with friends"). Real alternatives that differ in wording. [] if there is only one natural way.
- ${roman ? `Every "romanization" field: pronunciation in plain lowercase Latin letters, no hyphens, easy to read.` : 'Set every "romanization" field to "".'}
- Write prompts the way a person would say them, not as a translation exercise ("How would you say 'the bill'?" is shown by the app; you give only "the bill").`,
      user: heard
        ? `Phrase the learner needs: "${phrase}"\nThe app already showed them this ${L} wording as the translation, and this is what they saved: "${heard}"\nTeach exactly this wording. "target" and the answer of the final step are this sentence, word for word. Other common ways to say it go in "alternatives" only.`
        : `Phrase the learner needs: "${phrase}"\nChoose the wording locals use most often as the target. Other common ways go in "alternatives".`,
    });

    const clean = (s: string) => (s && s.trim() ? s : undefined);
    // Keep the word list to the words of the phrase being taught.
    const said = norm(lesson.target);
    const words = lesson.words.filter(w => w.surface.trim() && said.includes(norm(w.surface)));
    const seen = new Set([said]);
    return json({
      ...lesson,
      words: words.length ? words : lesson.words,
      alternatives: lesson.alternatives
        .filter(a => a.text.trim() && !seen.has(norm(a.text)) && seen.add(norm(a.text)))
        .slice(0, 3)
        .map(a => ({ text: a.text.trim(), romanization: clean(a.romanization), when: clean(a.when) })),
      romanization: clean(lesson.romanization),
      chunks: lesson.chunks.map(c => ({ ...c, romanization: clean(c.romanization) })),
      steps: lesson.steps.map(s => ({ ...s, romanization: clean(s.romanization), hook: clean(s.hook), why: clean(s.why) })),
    });
  } catch (e) {
    return errorResponse(e);
  }
});
