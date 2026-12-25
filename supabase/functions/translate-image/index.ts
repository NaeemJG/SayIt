// POST { image: base64 JPEG, nativeLang, targetLang }
// → { blocks: [{ original, originalLang, translation, translationLang, romanization?, words[], note? }] }
// Camera translate: Claude reads the text in a photo (sign, menu, label) and translates each piece.
import { z } from 'npm:zod';
import { ask, callerAllowed, corsHeaders, errorResponse, json, nameOf, NON_LATIN } from '../_shared/claude.ts';
import { overLimit } from '../_shared/limits.ts';

const MAX_BASE64 = 6 * 1024 * 1024; // ~4.5 MB image

const Result = z.object({
  blocks: z.array(z.object({
    original: z.string().describe('the text exactly as written in the photo'),
    originalLang: z.string().describe('ISO 639-1 code of that text'),
    translation: z.string(),
    romanization: z.string().describe('pronunciation of the learning-language side in plain lowercase Latin letters, or ""'),
    words: z.array(z.object({
      surface: z.string(),
      lemma: z.string().describe('dictionary/base form, lowercase'),
      meaning: z.string().describe("one or two words in the learner's language"),
    })),
    note: z.string().describe('one short helpful sentence, or ""'),
  })),
});

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (!callerAllowed(req)) return json({ error: 'Not allowed.' }, 401);
  const limited = await overLimit(req, 'translate-image');
  if (limited) return limited;
  try {
    const { image, nativeLang, targetLang } = await req.json();
    if (typeof image !== 'string' || image.length < 100) return json({ error: 'No photo received.' }, 400);
    if (image.length > MAX_BASE64) return json({ error: 'That photo is too large.' }, 400);
    const native = nameOf(nativeLang);
    const target = nameOf(targetLang);

    const r = await ask({
      effort: 'low',
      maxTokens: 8000,
      schema: Result,
      system: `You are the camera translator inside a language-learning app. The learner speaks ${native} and is learning ${target}.
Read the text in the photo: signs, menus, labels, notices, screens.
Split it into meaningful pieces the way a person would read them: one sign, one menu item with its description, one line of a notice. Keep reading order (top to bottom, left to right). At most 12 pieces; skip tiny print, prices on their own, logos and brand names.
For each piece: if it is in ${target}, translate it into ${native}; otherwise translate it into ${target}. Translate naturally, not word-for-word.
The learner reads ${native} and is only learning ${target}. So everything you explain (word meanings, notes, when-to-use notes, reasons, memory hooks) is written in ${native}, whichever way the translation goes and whatever language the input is in. Never write an explanation in ${target}; inside one, a ${target} word may only appear as the word being explained.
List every word of the ${target} side (skip numbers, punctuation and names) with its base form and a one- or two-word meaning in ${native}.
${NON_LATIN.has(targetLang) ? `Give a romanization of the ${target} side: lowercase, no hyphens.` : 'Set romanization to "".'}
"note": only when it really helps (a dish explained, what a sign means in practice), one short sentence in ${native}, under 20 words; otherwise "".
If there is no readable text, return an empty list.`,
      user: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
        { type: 'text', text: 'Translate the text in this photo.' },
      ],
    });

    return json({
      blocks: r.blocks.map(b => ({
        original: b.original,
        originalLang: b.originalLang,
        translation: b.translation,
        translationLang: b.originalLang === targetLang ? nativeLang : targetLang,
        romanization: b.romanization || undefined,
        words: b.words,
        note: b.note || undefined,
      })),
    });
  } catch (e) {
    return errorResponse(e);
  }
});
