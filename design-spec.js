// AI art director: reads a template image (Claude, or Gemini's free tier) and returns a
// "design family" — the template itself plus new design ideas in the same series — as
// JSON specs the browser re-draws: background, photo area + filters, overlays, shapes,
// whisper box and typography, header + logo, and fixed labels.
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';

// Google Fonts the browser can load. Claude picks the closest match from this list.
export const FONTS = [
  'Playfair Display', 'Cormorant Garamond', 'Lora', 'Libre Baskerville', 'EB Garamond', 'DM Serif Display',
  'Cinzel', 'Marcellus', 'Josefin Sans', 'Jost', 'Poppins', 'Montserrat', 'Inter', 'Lato', 'Raleway',
  'Nunito', 'Open Sans', 'Oswald', 'Bebas Neue', 'Great Vibes', 'Dancing Script', 'Sacramento', 'Caveat',
];

// All positions are fractions of the template's width/height (0 = left/top, 1 = right/bottom).
const Box = z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() });
const Hex = z.string().describe('colour as #rrggbb');
const Font = z.enum(FONTS);
const Align = z.enum(['left', 'center', 'right', 'justify']);

const TextStyle = z.object({
  font_family: Font,
  font_weight: z.number().describe('100-900'),
  italic: z.boolean(),
  uppercase: z.boolean(),
  color: Hex,
  size: z.number().describe('font size = height of one text line (top of tall letters to bottom of descenders) as a fraction of the image WIDTH, e.g. 0.05'),
  letter_spacing: z.number().describe('extra space between letters as a fraction of the font size, e.g. 0 or 0.3'),
});

export const Spec = z.object({
  name: z.string().describe('short name of this design idea, e.g. "Sunrise circle"'),
  summary: z.string().describe('one sentence describing the design style'),
  background_color: Hex.describe('colour of the canvas behind/around the photo'),
  background: z.object({
    type: z.enum(['solid', 'linear-gradient', 'radial-glow', 'watercolor', 'paper']).describe('what is painted on the canvas before any photo'),
    colors: z.array(Hex).describe('2-4 colours, in order (top to bottom / centre to edge)'),
    angle: z.number().describe('gradient angle in degrees, 180 = top to bottom'),
    texture: z.number().describe('0-1 strength of paper/grain texture on top'),
  }),
  uses_photo: z.boolean().describe('true if this design shows a photo'),
  photo_subject: z.string().describe('for photo designs: the kind of photo that suits (e.g. "misty landscape with open sky", "portrait"); otherwise ""'),
  photo: z.object({
    area: Box.describe('where the photo sits; full-bleed is {x:0,y:0,w:1,h:1}'),
    shape: z.enum(['rect', 'rounded', 'circle', 'arch']),
    corner_radius: z.number().describe('fraction of image width, for rounded corners'),
    brightness: z.number().describe('CSS filter value, 1 = unchanged'),
    contrast: z.number().describe('CSS filter value, 1 = unchanged'),
    saturation: z.number().describe('CSS filter value, 1 = unchanged, 0 = black and white'),
    sepia: z.number().describe('0-1'),
    blur: z.number().describe('blur as a fraction of image width, usually 0'),
    tint_color: Hex,
    tint_opacity: z.number().describe('0 = no tint'),
    tint_blend: z.enum(['normal', 'multiply', 'screen', 'overlay', 'soft-light', 'color']),
    border_color: Hex,
    border_width: z.number().describe('fraction of image width, 0 = no border'),
  }),
  overlays: z.array(z.object({
    type: z.enum(['solid', 'linear-gradient', 'vignette']),
    area: Box,
    color: Hex,
    opacity: z.number().describe('0-1, strongest point'),
    direction: z.enum(['to-top', 'to-bottom', 'to-left', 'to-right']).describe('for gradients: the direction it fades OUT toward'),
    corner_radius: z.number(),
  })).describe('colour washes, gradients, vignettes and solid panels drawn over the photo, in paint order'),
  shapes: z.array(z.object({
    type: z.enum(['line', 'rect', 'rect-outline', 'circle', 'circle-outline']),
    area: Box.describe('for a line: start at (x,y), end at (x+w, y+h)'),
    color: Hex,
    color2: Hex.describe('second colour for a gradient fill (top to bottom); same as color for a flat fill'),
    opacity: z.number(),
    stroke_width: z.number().describe('fraction of image width'),
    corner_radius: z.number(),
  })).describe('decorative lines, frames, borders, dividers, dots, glowing circles/suns, cards'),
  whisper: z.object({
    box: Box.describe('area where the main quote text sits'),
    align: Align,
    vertical: z.enum(['top', 'middle', 'bottom']),
    style: TextStyle,
    line_height: z.number().describe('multiple of font size, e.g. 1.25'),
    emphasis: z.enum(['none', 'bold-italic', 'bold', 'italic', 'color', 'highlight', 'underline']).describe('how the key phrase of the quote is set apart'),
    emphasis_font_family: Font,
    emphasis_weight: z.number(),
    emphasis_color: Hex,
    shadow: z.boolean().describe('soft drop shadow behind the text'),
    panel_color: Hex,
    panel_opacity: z.number().describe('box/card behind the text, 0 = none'),
    panel_radius: z.number(),
    quote_marks: z.boolean().describe('large decorative quotation mark near the text'),
  }),
  header: z.object({
    show: z.boolean().describe('is there a brand/title line (e.g. the account or series name)'),
    box: Box,
    align: Align,
    style: TextStyle,
    logo: z.enum(['none', 'left', 'above', 'right']).describe('"none" only if the template has no logo; otherwise any other value'),
    logo_box: Box.describe('where the logo (mark and its wordmark) sits — anywhere, e.g. a bottom corner'),
  }),
  labels: z.array(z.object({
    text: z.string().describe('the exact text as written in the template'),
    box: Box,
    align: Align,
    style: TextStyle,
  })).describe('other fixed text to keep as-is, e.g. attribution "~ Sadguru", website or hashtag. Not the quote, not the header, not the logo wordmark.'),
});

export const Family = z.object({
  summary: z.string().describe('one sentence describing the series identity'),
  scenes: z.array(z.object({
    query: z.string().describe('2-3 plain words for a stock photo search, e.g. "sea shore", "misty mountains", "cherry blossom"'),
    why: z.string().describe('a few words on why it suits the series'),
  })).describe('10 different realistic photo backgrounds that suit this series'),
  variations: z.array(Spec).describe('8 completely different realistic-photo designs inspired by the reference style, never copying the reference artwork'),
});

const PROMPT = `You are the art director of a series of quote posts. This image is a STYLE REFERENCE, NOT an artwork or photo to copy exactly.
The reference may contain an illustration, painting, pattern, artwork or photograph. NEVER repeat that exact image, character, illustration, person or scene in the output.
Return 8 completely different NEW poster layouts for realistic photography. Each layout will receive a DIFFERENT quote and a REAL PHOTOGRAPH.

Design 1 adapts the reference's visual identity into a new realistic-photo composition:
- Extract only the mood, palette, typography, header treatment and spacing. Do not reproduce or trace the reference artwork.
- If the reference is an illustration or painted artwork, replace it completely with a full-bleed REAL photograph.
- Do not copy a character, portrait, symbol, object or exact composition from the reference.
- Measure positions carefully. First find each element's bounding box on a 0-1000 grid (0 = left/top edge, 1000 = right/bottom edge), then divide by 1000 to give fractions. Boxes must hug the visible elements tightly.
- If the reference is a photo or painted artwork, set uses_photo true with a full-bleed photo area (the user's photo replaces it); describe its filters/tint and every overlay that keeps text readable.
- If the reference's background is a plain colour, gradient or wash, still set uses_photo true with a full-bleed photo: a realistic photo will replace it.

Designs 2-8 are NEW ideas a skilled designer of this series would make — clearly different from each other:
- Keep the series identity exactly: header text style, letter spacing and treatment; logo placement; typeface family and weights; key-phrase emphasis style; margins; calm, serene mood.
- EVERY design is a full-bleed photo post: uses_photo true, photo area {x:0,y:0,w:1,h:1}, shape "rect", no border. Never frame the photo in an arch, circle or card, never add decorative shapes (shapes = []), never use a plain colour, gradient or painted background instead of a photo.
- Vary the composition instead: where the quote sits (top, centre, lower third), its alignment, the photo's grade (warm, cool, soft, natural) and the soft gradient or vignette overlay that keeps the text readable.
- Move the quote between top, centre and lower areas and between left and centre alignment across designs.
- Keep text contrast high (at least 4.5:1 against what is behind it). On photo designs put the text where photos usually have calm space (sky, wall, blur) and add a gradient overlay behind it.

Also suggest 10 "scenes": different realistic photo backgrounds a designer of this series would pick
(nature, sky, water, light, flowers, calm places) — VARIED REALISTIC PHOTOGRAPHY, calm enough for text, no artwork, illustrations, paintings, scans, people or watermarks.
Use 2-3 plain words each, the way you would type them into a stock photo search.

For every design:
- "whisper" is the main quote block: its box, alignment, font look, colour, size and line height.
- "header" is the series title line (e.g. "SADGURU WHISPERS") — same style in every design, moved only if the composition needs it.
- If the template has a logo, every design keeps it (header.logo not "none") with logo_box where it sits.
- "labels" are other small fixed texts (attribution, website, handle) — copy text exactly; skip the logo's own wordmark.
- Pick fonts only from the allowed list. Use empty arrays when there are no overlays, shapes or labels. For unused colours use "#000000" with opacity/width 0.`;

let client = null;
const GEMINI_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];
class GeminiError extends Error { constructor(status, message) { super(message); this.status = status; } }

// images: [{ data: base64, mediaType }], interleaved before the prompt text.
async function geminiJSON(images, prompt, Schema) {
  const schema = z.toJSONSchema(Schema, { target: 'draft-7' });
  delete schema.$schema;
  const parts = [...images.flatMap((im) => [...(im.label ? [{ text: im.label }] : []), { inline_data: { mime_type: im.mediaType, data: im.data } }]), { text: prompt }];
  let last;
  // Free tier is sometimes busy (503/429): try each model, then retry the round after a pause.
  const attempts = [0, 4000, 10000].flatMap((wait) => GEMINI_MODELS.map((model, i) => ({ model, wait: i ? 0 : wait })));
  for (const { model, wait } of attempts) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    let res;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        signal: AbortSignal.timeout(120000),
        headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', responseJsonSchema: schema, temperature: 0.2 } }),
      });
    } catch { last = new GeminiError(504, `Gemini (${model}) did not answer in time.`); continue; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { last = new GeminiError(res.status, (data.error && data.error.message) || `Gemini answered ${res.status}`); if (res.status === 404 || res.status === 429 || res.status >= 500) { console.warn(`Gemini ${model}: ${res.status}, retrying`); continue; } throw last; }
    const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    try { return Schema.parse(JSON.parse(text)); } catch { last = new GeminiError(502, 'Gemini returned an incomplete answer.'); }
  }
  throw last;
}

async function claudeJSON(images, prompt, Schema, effort = 'high') {
  client ??= new Anthropic();
  // long structured answers: stream so the request never times out
  const response = await client.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 64000,
    output_config: { effort, format: zodOutputFormat(Schema) },
    messages: [{
      role: 'user',
      content: [
        ...images.flatMap((im) => [...(im.label ? [{ type: 'text', text: im.label }] : []), { type: 'image', source: { type: 'base64', media_type: im.mediaType, data: im.data } }]),
        { type: 'text', text: prompt },
      ],
    }],
  }).finalMessage();
  if (response.stop_reason === 'refusal') throw new Error('Claude declined this request.');
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  try { return Schema.parse(JSON.parse(text)); } catch { throw new Error('Claude did not return a complete answer.'); }
}

// Claude when it is set up and has credits; otherwise Gemini's free tier.
async function askAI(images, prompt, Schema, effort) {
  const hasClaude = !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
  if (hasClaude) {
    try { return await claudeJSON(images, prompt, Schema, effort); } catch (err) {
      if (!process.env.GEMINI_API_KEY) throw err;
      console.warn('Claude unavailable, using Gemini:', explainError(err).error);
    }
  }
  if (process.env.GEMINI_API_KEY) return geminiJSON(images, prompt, Schema);
  return claudeJSON(images, prompt, Schema); // gives the "no key" message
}

export const designSpec = (base64, mediaType) => askAI([{ data: base64, mediaType }], PROMPT, Family);

// The AI picks which candidate photos suit the series (realistic, calm, on-mood, room for text).
const Ratings = z.object({
  ratings: z.array(z.object({ photo: z.number().describe('photo number as labelled'), score: z.number().describe('0-10'), reason: z.string() })),
});
const RATE_PROMPT = `The first image is a TEMPLATE quote post. The numbered images after it are candidate background photos.
Score every candidate 0-10 for how well it would work as the full background of a NEW post in the same series:
- 9-10: beautiful, realistic, calm photograph that matches the series mood, with clear empty space (sky, water, mist, wall, blur) where the quote and header go (same place as in the template).
- 0-3: drawings, paintings, scans, old/damaged photos, borders/frames, text or watermarks, people, vehicles, busy cluttered scenes, ugly or dull pictures.
Be strict: a real designer would only use the best ones. Return a rating for every photo number.`;
// No reference: the series look is soft, realistic nature photography (frosted flowers, peaks above clouds,
// sunflower fields at sunset, low sun over a field) with a gentle film grain.
const NATURE_PROMPT = `The numbered images are candidate background photos for spiritual quote posts ("Sadguru Whispers").
The series look: soft, calm, REALISTIC nature photography with a gentle film feel — e.g. flowers seen through frosted glass, mountain peaks rising above clouds, a sunflower field at golden sunset, low sun with lens flare over a field, misty lakes, dew, soft sky.
Score every candidate 0-10 for how well it would work as the full background of such a post (a logo and header sit at the top centre, the quote over a calm area):
- 9-10: beautiful, realistic, serene nature photograph with soft light and clear calm space (sky, mist, water, blur) for text.
- 0-3: drawings, paintings, scans, old/damaged photos, borders/frames, text or watermarks, people, animals close-up, buildings, vehicles, busy cluttered or harsh scenes, dull or ugly pictures.
- At most 5: macro close-ups or patterns that fill the whole frame with detail and bright colour, leaving no calm area where white or dark text would read easily.
Be strict: a real designer would only use the best ones. Return a rating for every photo number.`;
export function ratePhotos(template, photos, whisper) {
  const list = photos.map((p, i) => ({ ...p, label: `Photo ${i + 1}:` }));
  if (!template) return askAI(list, NATURE_PROMPT + (whisper ? `\n\nThe quote on this post is: "${whisper}"\nGive the highest scores to photos whose scene and mood express the MEANING of this quote (e.g. light/awakening → sunrise, peace/stillness → still water or mist, love/devotion → soft flowers, journey/path → a path or road, vastness/soul → sky above clouds or mountains). A beautiful photo that does not suit the quote scores at most 6.` : ''), Ratings);
  return askAI([{ ...template, label: 'TEMPLATE:' }, ...list], RATE_PROMPT, Ratings);
}

// The AI finds the person (Pujya Gurudevshri) in each photo — face and whole body — so the
// whisper is never written over them, and scores how well each photo suits the whisper.
const People = z.object({
  photos: z.array(z.object({
    photo: z.number().describe('photo number as labelled'),
    has_person: z.boolean(),
    face: Box.describe('the main face: forehead to chin, ear to ear; {x:0,y:0,w:0,h:0} if no face'),
    parts: z.array(Box).describe('2-6 TIGHT boxes that together cover every person completely: head with hair, neck, torso, each arm/hand, shawl/clothes, anything held. Empty if no person'),
    whisper_fit: z.number().describe('0-10: how well this photo suits the whisper (mood, gesture, expression, setting) AND leaves calm empty space beside/above the person for the text'),
    reason: z.string().describe('a few words'),
  })),
});
const PEOPLE_PROMPT = (text) => `These numbered photos will be backgrounds of a quote post. The quote (the "whisper") is:
"${text.replace(/\s+/g, ' ').slice(0, 600)}"

For EVERY photo:
1. Find the person/people. Measure on a 0-1000 grid (0 = left/top edge, 1000 = right/bottom edge of THAT photo), then divide by 1000 to give fractions.
   - "face": the main face only.
   - "parts": 2-6 tight boxes that together cover EVERY person completely — head with hair, neck, torso, arms and hands, shawl and clothes, anything they hold. Use several tight boxes rather than one big box, so the empty space around the person (e.g. beside the head, above a shoulder) stays free. Nothing that belongs to a person may be left uncovered: the quote must never touch them.
2. Score "whisper_fit" 0-10: 9-10 when the expression, gesture, mood and setting fit the meaning of the whisper AND there is clear calm space (wall, sky, blur, plain background) beside or above the person where several lines of text can sit without touching them. 0-3 when the person fills almost the whole frame, the photo is blurry, cluttered, has text/watermarks, or the mood does not fit.
Return an entry for every photo number.`;
export function findPeople(text, photos) {
  return askAI(photos.map((p, i) => ({ ...p, label: `Photo ${i + 1}:` })), PEOPLE_PROMPT(text), People, 'low');
}

// Turn SDK errors into a short message for the page.
export function explainError(err) {
  if (err instanceof GeminiError) {
    if (err.status === 429) return { status: 429, error: 'Gemini free limit reached for now. Wait a minute (or until tomorrow) and add the reference again.' };
    if (err.status === 503) return { status: 503, error: 'Gemini is busy right now (free tier). Wait a minute and add the reference again.' };
    if (err.status === 400 || err.status === 401 || err.status === 403) return { status: err.status, error: `Gemini refused the request: ${err.message}` };
    return { status: 502, error: `Gemini error: ${err.message}` };
  }
  if (err instanceof Anthropic.AuthenticationError) return { status: 401, error: 'Anthropic API key is missing or invalid. Set ANTHROPIC_API_KEY and restart the server.' };
  if (err instanceof Anthropic.RateLimitError) return { status: 429, error: 'Too many requests to Claude. Wait a minute and add the reference again.' };
  if (err instanceof Anthropic.BadRequestError && /credit balance/i.test(err.message)) return { status: 402, error: 'Your Anthropic account has no credits. Add credits at platform.claude.com → Plans & Billing.' };
  if (err instanceof Anthropic.BadRequestError) return { status: 400, error: `Claude could not read this image: ${err.message}` };
  if (err instanceof Anthropic.APIError) return { status: 502, error: `Claude API error ${err.status ?? ''}: ${err.message}` };
  if (/credential|api key|apiKey|authentication/i.test(String(err && err.message))) return { status: 401, error: 'No Anthropic API key found. Set ANTHROPIC_API_KEY and restart the server.' };
  return { status: 500, error: String((err && err.message) || err) };
}
