# Sadguru Whispers Studio

Create "Sadguru Whispers" quote images in many layout/style combinations, approve the best, download as ZIP.

## Run
```
npm install
npm start
```
Keys go in a `.env` file next to `server.js` (it is git-ignored and loaded by `npm start`):
```
GEMINI_API_KEY=...          # free, from aistudio.google.com
ANTHROPIC_API_KEY=sk-ant-...  # optional, used first when the account has credits
PEXELS_API_KEY=...          # optional but recommended, free from pexels.com/api (photo backgrounds)
```
Open http://localhost:3000 (needs Node 18+).

## Host on Vercel
The page is served from `public/`; all `/api/*` routes run in one Vercel function (`api/index.js` →
`api-core.js`, the same code `server.js` uses locally). Settings are in `vercel.json` (AI calls may take up to 5 min).
```
npx vercel login
npx vercel --prod
```
Then in the Vercel project → Settings → Environment Variables add `GEMINI_API_KEY` (and `ANTHROPIC_API_KEY` /
`PEXELS_API_KEY` if used) and deploy again. `.env` is never uploaded (`.vercelignore`). Note: anyone with the link can use the app,
and its AI calls use your keys.

## AI designer
When you add a reference design, an AI art director reads it — Claude (claude-opus-5-5) if your Anthropic
account has credits, otherwise Google Gemini 3.5 Flash on its free tier (retried automatically when busy).
It works out the series identity (header style, logo, typeface, emphasis, margins, mood) and returns
**8 designs**: the first is your template itself, the other 7 are new ideas in the same series — gradients,
a glowing circle, watercolour, paper, a card, a full photo with a fade, a split photo, an arch-framed photo.
It also suggests 10 photo scenes that suit the series (e.g. "misty mountains", "desert dunes", "sunset sky").
The app searches free photos for each scene: Pexels when `PEXELS_API_KEY` is set (200 searches an hour,
best for soft flower close-ups), otherwise free CC0 / public-domain photos from Openverse (no key, but only
about 10 searches a day — the app says so when they run out),
and the AI looks at all candidates next to your template and keeps the realistic, calm ones with room for
the text (no drawings, people, cars, frames…). **Your template's own layout is shown first on all these
different backgrounds**; the other layouts follow with "More ideas". Your own photos are used too, and lead.
Reading a template + finding backgrounds takes about 1–3 minutes on Gemini's free tier.
For photo designs the app picks the photos (and the crop) with calm space where the whisper goes, keeps text
off faces and beside photo cards, and spreads your photos across designs. Header and labels switch to a
dark or light ink if a new background would hide them; your *stars* phrase is always emphasised.
The reference shows an **AI style** badge when this worked (hover it to see the series and design names).
If there is no key, or the AI is unavailable, the badge says **Pattern** and the built-in pattern is used.
Code: `design-spec.js` (prompt + schema), `renderSpec()` in `public/app.js` (drawing).

## How to use
1. Type the whisper. Wrap words in `*stars*` to choose the **bold-italic** phrase yourself
   (otherwise the key phrase is picked automatically, e.g. "*silent ambassador of dharma.*").
   - Use `[[double brackets]]` to draw a hand-drawn round circle around specific words.
   - Markup example: `[[Failure]] is a feedback.`
2. (Optional) Add photos — upload/drag-drop, or paste Google Drive links (shared as "Anyone with the link").
   - **A Drive folder link** (`drive.google.com/drive/folders/…`): every photo in the folder is checked
     and **only the photos that suit the whisper are used** (AI score ≥ 6/10 — e.g. 2 of 5); the other designs
     use the reference's own backgrounds. "Up to 5 / 8 / 12 / 20 / all that suit" caps how many are used.
     Change the whisper and press Generate: the folder is checked again for the new whisper.
     (Without a whisper or without AI, the best N by calm space are used.)
   - **Photos of Pujya Gurudevshri**: the AI finds him in every photo (face + head, body, shawl, hands as a few
     tight boxes) and scores how well each photo suits *this* whisper (mood, expression, free space beside him).
     The best-suited photos are picked, the crop never cuts his face, and the whisper is always placed in free
     space beside or above him — never on his face or body. If a design's text box would touch him, the text
     moves to the largest free area and its size adjusts to fit. The same goes for **all other text**: the header
     ("SADGURU WHISPERS" + logo) and labels (attribution, website, handle) move to the nearest free spot if
     they would touch him, and a decorative quote mark is left out rather than drawn on him (`drawClear()`). (Code: `/api/find-people`, `analyzePeople()`,
     `relocateText()` in `public/app.js`.)
3. **Reference designs → Add reference** (or paste a Google Drive link under it: a shared image file,
   or a folder, whose first 4 images are used): upload one or more finished posts (e.g. your Sadguru Whispers
   posts). Every idea then follows that **pattern** — no other layouts:
   full-bleed photo with a soft matte look and folded-paper texture, the header (logo + "SADGURU
   WHISPERS") cut out of the reference, and the whisper in a light sans with the key phrase in bold italic.
   Ideas vary the photo, the crop, the highlighted phrase, alignment (left / justified), tone
   (matte / warm / soft) and font (Josefin Sans / Jost / Poppins).
   **Backgrounds** in every run (with or without photos):
   - your photos (e.g. the best picks from a Drive folder), plus *soft focus*, *golden light* and
     *twilight* looks of each photo;
   - realistic backgrounds painted in the reference's colours: cloudy sky, misty hills, window light
     on a plaster wall, leaf shadows, still lake with reflections, soft bokeh lights, falling petals,
     flowing silk and a dreamy blur of the reference — each in 5 colour moods (reference colours,
     golden hour, dusk, mist, twilight);
   - with no photos, also the reference's own photo with the old quote removed.
   When photos are added they lead; the painted backgrounds are mixed in after them.
   With an AI-read reference, **realistic photo backgrounds** (free CC0 photos for the scenes the AI suggested)
   are used too, after your suitable Drive photos — always in the template's style (its photo grade and the
   folded-paper texture). When they run out, new ones are found.
   (Reading the reference downloads a ~10 MB text reader the first time; it needs internet.)
   References are **not saved**: adding a new reference replaces the old one, and they are gone after a reload.
   **No fixed layouts are used.** Without a reference, ideas mix 8 design styles — centred serif,
   glass card, bold statement, accent bar, quote mark, highlighter, thin frame, underlined — each
   with its own fonts, key-phrase treatment and header placement (your uploaded logo is added if
   you set one; no default logo is drawn). Colours come from your first photo.
   Every idea gets its own image and its own look — never one design copied onto all photos.
4. Click **Generate ideas** → the 10 best designs. **More ideas** adds more; **Another** swaps one design.
5. **Approve** the ones you like (click an image to preview large).
6. **Download ZIP** to get all approved images as PNG, named `yyyy.mm.dd whisper text.png`
   (the date is the day of the download, e.g. `2026.12.17 Pure thoughts create a pure planet.png`).

Change the whisper and press Generate again to make more — approved images are kept.

## Whole month from a sheet
1. In step 1, upload the month's **Excel / CSV** file, or paste a **Google Sheets link** (shared as
   "Anyone with the link") and press **Load**. One whisper per row, in a column named `SW` (or `Whisper` /
   `Quote`); without such a header the column with the longest text is used. An optional `Date` / `Day`
   column labels each day. The tab that is open in the Google link is read (`#gid=` in the link).
   Sheet changed? Upload it again or press **Load** again.
2. Add the reference template (step 3), and optionally photos / a Drive folder (step 2).
3. Choose **Each day**: *a different design from the reference* (default), *the reference's own
   layout* (only the background changes), or *the reference itself, a new colour each day*: the
   reference's own paper/texture (creases, speckles, grain) in a new colour every day, same text layout,
   no added shapes. Colours come from a set of 50 rich muted tones (26 pastels for a light reference),
   skip any colour a past month's post used (from the Past months folder), change order every month and
   never sit next to a similar one. Each day's surface is also different: the texture is turned, flipped
   and zoomed so the creases fall elsewhere, the light comes from a new side, and every third day the
   colour shifts softly into a related second colour. That last mode is picked automatically when the reference is
   one flat colour with a texture; a mode chosen by hand is kept.
   A fourth mode, *light and shadow on a wall*, is for references like a peach wall with plant shadows
   (the April 2026 look): every day a newly painted wall — a soft colour from 26 (peach, white, cool
   grey, taupe, blush, latte, sage, mist blue, …; colours past posts used are skipped) with fine plaster
   grain and daylight from one side — and a new shadow falling across it: palm fronds, a leafy branch,
   big leaves, window blinds, a window frame, or a window with a branch. The whisper sits in the clear
   light on the other side (right-, left- or centre-aligned to match), in dark ink (white on a dark wall).
   It is picked automatically when the reference is a plain wall in light and shadow. The special days
   with a photo of Pujya Gurudevshri are not made here — add those by hand.
   A fifth mode, *Notes card*, is for references like a phone Notes card on a gradient (the August 2026
   look): a cream card ("< Notes", undo/redo, share, more) with the day's whisper selected — every line
   on a yellow highlight bar between two selection handles, in a serif — on a new soft gradient each day
   (24 colour schemes × sweep, orb, mesh, fade, streaks or glow, with grain; a new order every month and
   schemes past posts used are left out). The card keeps the reference's size and grows only for a long
   whisper. It is picked automatically when the reference shows such a card.
   A sixth mode, *Nature photo*, is for a bare nature photo as the reference (the January 2026 look): a
   different nature photo every day (skies, sunsets, water, roads, forests, mountains, wildflowers,
   flowers behind frosted glass, …; never one a past month used) with film grain; the whisper centred in
   the calmest band of the photo in a tall condensed serif (Instrument Serif), white or dark to suit the
   photo, the key phrase in an accent colour. Words are circled / underlined by hand only when the reference
   itself has such pen marks (the AI checks).
   A *photo template* — a photo with the series' own text already laid on it, like the November 2026
   folded-print posts (logo and spaced header at the top, a thin sans-serif whisper with the key phrase in
   bold italic, creases across the page) — uses *the reference's own layout on a new photo each day*: the
   same typography, logo, header and fold creases, on a new calm, cinematic photo every day (misty
   forests, a hand writing, incense smoke, hands at sunset, water drops, candles, roads, light rays,
   blossom, …, picked to suit the month's whispers; never one a past month used).
   A *Gradient glow* mode is for a bright, grainy gradient glow as the reference (the February 2026
   look): a new glow every day (28 colour sets × a sun-like glow, a two-colour wash, a mottled field,
   pastel mist, a soft orb on white, a flowing ribbon, a wide ellipse glow or an aurora), a small
   condensed serif whisper (Instrument Serif) whose key phrase is in a second colour, its place changing
   from day to day (mostly centred), and one thin line ornament (concentric arcs, a sparkle star, corner
   brackets, a ring, a short rule, waves, a rounded outline, a vertical line or a dotted curve; none on the WOT).
   A *Soft floral* mode is for an airy, light flower close-up as the reference (the May 2026 look): a new
   pale flower photo every day (tulips, orchids, magnolia, peonies, calla lilies, blossom…; only photos
   that are already light and soft are used, no white wash is painted on), the whisper small in a soft
   serif (Fraunces) in dusty rose with its key words bold, in the calmest light part, left or right.
   It needs many photo searches, so a `PEXELS_API_KEY` is recommended (see the start of this file).
   A *Colour blur* mode is for a soft, grainy, out-of-focus blur of colours as the reference (the
   December 2026 look): a new blur every day, painted fresh (32 colour mixes × painterly swashes,
   drifting blobs, a light flare from a corner, long-exposure bands or a soft sweep; a new order every
   month, mixes past posts used are left out), with fine film grain. The whisper keeps the reference's
   place, in a light sans italic (Poppins Light Italic), in a deep shade of the colour behind it or white
   on deep colours. When the area behind the whisper or header is too busy to read, the blur's shapes
   are repainted, never covered with a haze.
   The AI says which kind of month a reference starts (texture, shadow wall, Notes card, nature photo,
   photo template, colour blur or other designs) and the matching mode is picked; a mode chosen by hand is kept.
   Stock photos that carry a plain white/grey frame or letterbox bars are cropped so no strip shows. With the default, the AI designs new posts of the same type as
   the reference — one series, different styles: the same typography, header, logo and quote placement,
   and for each design its own colourway, its own background structure (glow anywhere, soft mesh of
   colour blobs, gradient, grain) and one signature motif (soft grainy orb, rings off an edge, corner
   brackets, tick divider, a rounded box half off the canvas, …) — not the template recoloured. For photo
   references the photo grade stays and the scene, crop, light and colour wash vary; the photo is always
   full-bleed (never cut into a circle, arch or card) and clean: no blur, white haze, light wash, soft
   white orb or light text panel over it. If the text would get lost on a photo it turns white with a soft
   shadow (or dark) instead of getting a white glow. Watermarked stock sources (rawpixel) are skipped.
   Only design 1 (the template itself) uses the reference's own background; every other design paints its own.
   **Colours never repeat nearby:** for colour-field designs the app checks each day's colour family (from the
   finished image) and never repeats one within 5 days — a design keeps its own colours when they are fresh,
   otherwise it gets one of 12 soft colourways (sunrise, sage forest, cornflower, pastel prism, lavender dusk,
   teal mist, blush, midnight, golden sand, rose, mint lemon, plum) that recolours background, text, key
   phrase and motifs together (`COLOURWAYS`, `applyColourway()`). For a month it asks once more for 8 further new
   designs (16 in all). Days use the designs in turn.
   Press **Generate month** (at the bottom of the panel, beside **Generate ideas**, which makes ideas for the single whisper) → one image per row (Day 1…30), each on a **different background**: a different photo for every day while there are enough (your photos,
   then free CC0 photos the app keeps finding until there is one per day), then other looks of them and
   painted scenes. A reference that is not a photo design gets a different colourway each day.
   The AI checks photos once for the whole month (not once per day).
   **Never a past background:** "Past months" is the Drive folder of published posts
   (`2026.04.01 <whisper>.png` + `2026.04.01 WOT <whisper>.png`, WOT = the background without text).
   The app reads each day's background once (≈1–2 min the first time, then only new posts) and skips any
   photo that matches one — also when re-cropped or re-graded — by comparing fine detail and colour
   (`matchesArchive()`). Backgrounds of every month you **download** are also remembered by photo id in
   this browser and never used again (`rememberUsed()`).
4. All days are approved automatically; **Another** on a day swaps in a background no other day uses.
   **Download ZIP** gives PNGs named `yyyy.mm.dd whisper text.png`, dated the day of the download.
   **Edit** on an image changes its whisper's font (24 Google fonts), weight (light to bold),
   upright / italic, colour and size. Tick "Use this font, colour and size on all generated images"
   to restyle every image at once; each keeps its own text and position, and on an image where the
   chosen colour would not be readable it keeps its own readable colour.
   With every image comes its WOT ("without text"): the same background — same photo and crop,
   colours, grain, shadows and folds — with no whisper, header, logo or divider line, named
   `yyyy.mm.dd WOT whisper text.png`. WOTs are drawn when the ZIP is made (`runBare` / `bare`).
   Characters files cannot hold (`? : / " * < > |`) are left out.
   Running the month again replaces the previous month's images.
(Code: `sheetWhispers()`, `generateMonth()`, `drawDay()` in `public/app.js`; `/api/sheet` in `api-core.js`.)

## Customize
Layouts and text styles are defined at the top of `public/app.js` (`LAYOUTS`, `STYLES`).
The reference pattern lives in `renderPattern()` (fonts: `PATTERN_FONTS`, tones: `PATTERN_TONES`).
