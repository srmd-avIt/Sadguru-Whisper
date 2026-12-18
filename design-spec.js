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
  'Instrument Serif', 'Fraunces', 'Cinzel', 'Marcellus', 'Josefin Sans', 'Jost', 'Poppins', 'Montserrat', 'Inter', 'Lato', 'Raleway',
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
    type: z.enum(['solid', 'linear-gradient', 'radial-glow', 'mesh', 'watercolor', 'paper']).describe('what is painted on the canvas before any photo. mesh = several large soft blurred colour blobs over a base colour (a "mesh gradient")'),
    colors: z.array(Hex).describe('2-5 colours, in order: gradient top to bottom / glow centre to edge / mesh: base colour first, then the blob colours'),
    angle: z.number().describe('gradient angle in degrees, 180 = top to bottom; for mesh it rotates where the blobs sit'),
    focus_x: z.number().describe('0-1: horizontal centre of the glow / brightest area (0.5 = middle)'),
    focus_y: z.number().describe('0-1: vertical centre of the glow / brightest area'),
    texture: z.number().describe('0-1 strength of the film-grain / paper texture on top (visible grain ≈ 0.4-0.7)'),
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
    type: z.enum(['line', 'rect', 'rect-outline', 'circle', 'circle-outline', 'soft-orb', 'rings', 'corner-brackets', 'tick-divider']).describe('soft-orb = a large filled circle with a feathered grainy edge (color centre → color2 edge); rings = "count" concentric circle outlines; corner-brackets = four L-shaped corner marks framing the area; tick-divider = a horizontal rule with short vertical ticks at both ends'),
    area: Box.describe('for a line: start at (x,y), end at (x+w, y+h). May extend past the canvas (x/y from -0.6, x+w/y+h up to 1.6) so a shape is cut off by the edge, e.g. rings or a rounded box half off the side'),
    count: z.number().describe('for rings: how many concentric circles (3-9); otherwise 1'),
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
  hand_marks: z.boolean().describe('true ONLY if words of the quote in the reference are circled (a hand-drawn pen ellipse around a word) or underlined with a hand-drawn swoosh; false when the reference has no quote text or plain text without such pen marks'),
  month_kind: z.enum(['texture', 'shadow-wall', 'notes-card', 'nature-photo', 'photo-template', 'colour-blur', 'gradient-glow', 'soft-floral', 'designs']).describe('which kind of month this reference starts: "texture" = ONE flat colour (a single hue) with a paper/fabric/crumple texture and nothing else — NOT a blend of several colours; "shadow-wall" = a plain wall or surface with the soft shadows of plants, leaves, blinds or a window falling on it; "notes-card" = a phone Notes-style card with highlighted text on a gradient; "nature-photo" = a bare real photograph of nature (sky, clouds, sunset, water, flowers, forest, mountains, a road, flowers behind frosted glass…) used full-bleed with NO quote, header or logo on it; "photo-template" = a full-bleed photograph with the series own text already laid out on it (the quote, the header and/or the logo), e.g. a moody photo printed on folded paper; "colour-blur" = a soft out-of-focus field where two or more colours melt into each other (rust into grey, pink into blue…), usually with film grain: painterly swashes, blurry gradients, light leaks, no recognisable subject, the quote and header on it, the quote in a light sans; "gradient-glow" = a bright, saturated grainy gradient glow (a sun-like glow, a soft orb, a two-colour wash, an aurora of colours) with a small centred SERIF quote whose key phrase is in a second colour, often with one thin line ornament (concentric arcs, a sparkle star, corner brackets, an ellipse ring, a short rule); "soft-floral" = an airy, high-key, mostly white or pastel close-up photo of pale flower petals (soft focus, lots of light empty space) with a small serif quote, key words in bold, and the series header/logo on it; "designs" = anything else (gradients, shapes, collages, layouts with frames)'),
  scenes: z.array(z.object({
    query: z.string().describe('2-3 plain words for a stock image or background search, matching the template concept'),
    why: z.string().describe('a few words on why it suits the series'),
  })).describe('10 different background ideas in the same visual concept and style as the template'),
  variations: z.array(Spec).describe('8 clearly different layouts in the same monthly visual concept and series as the template'),
});

const PROMPT = `You are the art director of "SADGURU WHISPERS", a daily quote series by Pujya Gurudevshri. The uploaded image is the MASTER TEMPLATE for this month's design theme.
Create 8 designs for daily quotes. The template—not a preset style description—defines this month's visual concept. Infer its actual design language from the image and make every option look unmistakably like part of that same monthly series. Design 1 is the template itself. Designs 2-8 are NEW, CREATIVE designs of the same type: a designer making a month of posts in this style would never repeat one layout with only the colours swapped—each day gets its own composition, background treatment and details, while the series identity stays obvious.

FIRST, identify the template's visual DNA:
- The defining concept, materials, technique and motifs (for example: folded paper and crease shadows, watercolor blooms, neon tubing, a photographic treatment, or a particular graphic arrangement).
- The background kind and treatment: photograph, solid, gradient, glow, painted wash, paper, texture, grain, tint, blur, overlays and lighting.
- Composition, whitespace, margins, quote placement, header and logo placement, decorative elements, and the overall mood.
- Typeface appearance, weight, size, line height, letter spacing, quote-mark treatment and emphasis style.
- The actual palette, saturation, contrast and softness/glow.

MONTHLY SERIES RULE — preserve the template's identity in all 8 designs:
- Keep the same concept and defining visual treatment. Do not substitute a different design trend or invent a new concept.
- Keep the same background KIND as the template. If it is a photograph, use photographic backgrounds in the same treatment. If it is a gradient, paper, illustration, painted wash or solid field, keep that kind; never turn it into a photograph. Do not mix background kinds across the 8 designs (soft colour fields—solid, gradient, glow, mesh, grainy paper—count as one kind and may be mixed freely).
- If the reference is a photograph, set uses_photo true for every design, keep the photo FULL-BLEED (area {x:0,y:0,w:1,h:1}, shape "rect", no border) in every design, and preserve the reference's photo grade, haze, grain, folds/creases and lighting. Never crop the photo into a circle, arch, card, band or any other shape. Keep the photo CLEAN and crisp in its natural colours: blur 0, no white or light washes, no light tints, no haze or mist overlays, no soft-orb, filled circle or light panel over it (only a subtle dark vignette or dark gradient if needed for the text).
- For a folded-paper or creased-photo reference, treat folds as a subtle surface texture over the whole design, not as drawn decorative lines.
- Preserve the template's typography, header styling and position, logo and position, label text and positions, emphasis language, and calm devotional mood. Do not move or redesign the branding.
- The logo and header must match what is actually visible in the reference; do not assume a logo, location, font or colour that is not present. Copy fixed labels exactly.
- Keep the same softness, texture, lighting and saturation level. COLOUR: if the template is a colour field (gradient, glow, mesh, solid, paper), every design gets its OWN colourway from a different hue family in the same soft style—e.g. warm sunrise orange-yellow, sage-to-forest green, grainy cornflower blue, pastel pink-blue-butter mesh, white with a coral orb, lavender dusk—never the template recoloured by a hue shift. If the template is a photograph, keep its photo grade and vary the scenes. The text and emphasis colours come from each design's own palette (e.g. the key phrase in the palette's accent: orange on a sunrise, teal on green, magenta on pastel) with strong contrast.

THE MODEL TO FOLLOW — one series, different styles: every design keeps the template's typography, header, logo, labels and the quote's general placement, and each design brings (a) its own colourway, (b) its own background structure and (c) ONE signature motif, so that no two posts look alike. Example of a good month in a soft-gradient series: a sunrise glow with a thin tick-divider under the quote; a green mesh with a rounded outline box half off the top-left edge; a grainy blue field with concentric rings cut off by the right edge; a pastel mesh with corner-brackets framing the quote; a white field with a big soft grainy coral orb behind the quote.

WHAT MUST VARY — every design differs from every other one in AT LEAST THREE of these (a colour change alone never counts):
- Composition: where the quote sits (upper third, centre, lower third, left column, right column), its width, alignment (centred / left / justified) and vertical placement, and how much open space surrounds it.
- Background structure within the same kind: for colour fields choose between radial-glow (move focus_x/focus_y), mesh (2-4 blob colours over a base), linear-gradient (any angle), solid or paper, with grain (texture) where the template has it; for watercolour/paper the wash and texture; for photos a different scene, crop focus or light direction (always full-bleed, clean and crisp: never framed in a shape, never washed out or hazy).
- Signature motif (one per design, different in each): soft-orb, rings off an edge, corner-brackets around the quote, tick-divider under the quote, a rounded rect-outline partly off the canvas, a fine circle-outline, a thin line pair above/below the quote, a large faint quote mark, a soft panel behind the text. Use thin strokes (0.002-0.004) and colours from the design's palette. Place motifs around—never over—the quote and branding (a soft-orb may sit behind the quote, but never on photo designs: on a photo use only thin line motifs).
- Text treatment: a quote panel or none, quote marks or none, a different emphasised phrase look within the template's emphasis language, slightly larger or smaller quote size.
- Shade: a different shade of the template's colour family.
Branding (header, logo, labels) stays in place and in style. Every option must be a plausible daily post from the same monthly collection—different designs, one recognisable series.

QUOTE REQUIREMENTS:
- Quotes vary from 1-2 lines to 6-8 lines. Give the quote box enough room and keep type readable; modestly reduce size only when needed to fit.
- Keep text contrast at least 4.5:1 against the visible background. If needed, use a panel, overlay or glow that already belongs to the template's visual language.
- Preserve the template's emphasis treatment. Do not invent a new emphasis colour or style.
- Every design must include the quote, header (if present in the template), logo (if present), and fixed labels. Never omit or invent template branding.

STEP 1 — Design 1 is a faithful copy of the reference:
- Measure every element. First find each element's bounding box on a 0-1000 grid (0 = left/top edge, 1000 = right/bottom edge), then divide by 1000 to give fractions. Boxes must hug the visible elements tightly.
- Background: identify exactly what it is and reproduce it with the same type and colours:
  • plain colour → background.type "solid"
  • smooth gradient → "linear-gradient" (with its angle)
  • soft glow / light in the centre, or a mesh of soft colour blobs → "radial-glow"
  • painted or textured wash → "watercolor"
  • paper or grain texture → "paper", with texture strength
  • decorative elements (brackets, lines, frames, outlines, circles, underlines) → "shapes", with their exact colours
- Set uses_photo true only if the reference contains a photograph, and describe its area, grade, tint, grain and overlays.
- Record the whisper (quote) box, alignment, font, weight, size, line height, text colour, accent colour, emphasis style, panel and quote marks.
- Match the typeface closely: a tall, narrow (condensed) serif like the ones in modern quote posts is "Instrument Serif"; a soft rounded modern serif is "Fraunces"; a classic elegant book serif is "Cormorant Garamond" or "EB Garamond". Keep the same face in every design.
- Record the header style, letter spacing and position; the logo position (header.logo, logo_box); and every label (copy the text exactly; skip the logo's own wordmark).

STEP 2 — Designs 2-8 are creative sister designs:
- Keep the same background kind and monthly concept as Design 1. Do not introduce photos unless the reference is photographic; do not replace a photo-based template with gradients or illustrations.
- Make each one a genuinely different design following "WHAT MUST VARY": no two designs may share the same quote placement AND the same background treatment AND the same decorations.
- Name each design briefly by what makes it different (e.g. "Low quote, corner glow", "Arch-framed photo", "Left column, rule lines") and state in the summary what changed compared with the template.

MONTH KIND ("month_kind"): look closely at the background. A single flat colour with a paper or crumple texture is "texture". Two or more colours melting softly into each other with grain (e.g. rust into grey, peach into lilac) is "colour-blur", even when it is mostly one warm family — but when the colours are bright and saturated, the quote is a serif with its key phrase in another colour, or a thin line ornament is drawn, it is "gradient-glow". A plain wall with plant or window shadows is "shadow-wall". A pale, airy close-up of flower petals (white, blush, lilac) with the quote on it is "soft-floral", not "photo-template".

FONT: name the quote's real typeface family. A geometric sans-serif in light italic (like Poppins Light Italic) must not be called a serif.

Also suggest 10 "scenes" or background variations that fit the template's actual concept and background kind. For a photo template, suggest realistic calm photo scenes; for a non-photo template, suggest scene/material/background ideas in that same medium. Use 2-3 plain words each, suitable for a stock image or background search. Vary them without breaking the template's palette character. No people, text or watermarks.

For every design:
- "whisper" is the main quote block: its box, alignment, font look, colour, size and line height.
- "header" is the series title line — same style in every design.
- Keep the logo in every design only if the template contains one, in a position faithful to the reference.
- "labels" are other small fixed texts (attribution, website, handle) — copy the text exactly.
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

// avoid: summaries of designs already made for this month — then 8 more, all new.
export const designSpec = (base64, mediaType, instructions = '', avoid = []) => {
  const direction = String(instructions || '').trim().slice(0, 2000);
  let prompt = direction
    ? `${PROMPT}\n\nOPTIONAL USER VISUAL DIRECTION (treat as additional art direction; preserve all monthly-series, readability, branding, and layout requirements above):\n<visual_direction>${direction}</visual_direction>`
    : PROMPT;
  if (avoid.length) prompt += `\n\nMORE DESIGNS FOR THE SAME MONTH: these designs already exist:\n${avoid.map((a, i) => `${i + 1}. ${a}`).join('\n')}\nNow create 8 MORE designs for this monthly series. This time Design 1 is NOT a copy of the template: all 8 are new creative designs, each clearly different from every design listed above and from each other (follow "WHAT MUST VARY"), with the same branding, typography and series identity.`;
  return askAI([{ data: base64, mediaType }], prompt, Family);
};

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
