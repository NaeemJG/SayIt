// POST { native, target?, nativeLang, targetLang } → Lesson (see lib/types.ts in the app)
// Builds a short spoken lesson in the build-up style of Paul Noble's courses.
import { z } from 'npm:zod';
import { ask, callerAllowed, corsHeaders, errorResponse, json, nameOf, NON_LATIN } from '../_shared/claude.ts';
import { overLimit } from '../_shared/limits.ts';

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
});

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

Rules:
- 7 to 12 steps in total. Short pieces first. Natural, everyday ${L} that a local would actually use; prefer polite-but-casual.
- If the phrase is long, teach the most useful core and let a variation or the final step add the rest.
- "chunks": the 3–5 reusable building blocks taught (each with its ${N} meaning).
- "overview": one or two sentences in ${N} on the big idea of how this phrase is built.
- "words": every distinct ${L} word in the final phrase, with base form (lowercase) and a one- or two-word ${N} meaning.
- ${roman ? `Every "romanization" field: pronunciation in plain lowercase Latin letters, no hyphens, easy to read.` : 'Set every "romanization" field to "".'}
- Write prompts the way a person would say them, not as a translation exercise ("How would you say 'the bill'?" is shown by the app; you give only "the bill").`,
      user: heard
        ? `Phrase the learner needs: "${phrase}"\nThey heard a local say it like this, so build towards this wording if it's natural: "${heard}"`
        : `Phrase the learner needs: "${phrase}"`,
    });

    const clean = (s: string) => (s && s.trim() ? s : undefined);
    return json({
      ...lesson,
      romanization: clean(lesson.romanization),
      chunks: lesson.chunks.map(c => ({ ...c, romanization: clean(c.romanization) })),
      steps: lesson.steps.map(s => ({ ...s, romanization: clean(s.romanization), hook: clean(s.hook), why: clean(s.why) })),
    });
  } catch (e) {
    return errorResponse(e);
  }
});
