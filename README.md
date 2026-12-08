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
```
Open http://localhost:3000 (needs Node 18+).

## Host on Vercel
The page is served from `public/`; all `/api/*` routes run in one Vercel function (`api/index.js` →
`api-core.js`, the same code `server.js` uses locally). Settings are in `vercel.json` (AI calls may take up to 5 min).
```
npx vercel login
npx vercel --prod
```
Then in the Vercel project → Settings → Environment Variables add `GEMINI_API_KEY` (and `ANTHROPIC_API_KEY` if
used) and deploy again. `.env` is never uploaded (`.vercelignore`). Note: anyone with the link can use the app,
and its AI calls use your keys.

## AI designer
When you add a reference design, an AI art director reads it — Claude (claude-opus-5-5) if your Anthropic
account has credits, otherwise Google Gemini 3.5 Flash on its free tier (retried automatically when busy).
It works out the series identity (header style, logo, typeface, emphasis, margins, mood) and returns
**8 designs**: the first is your template itself, the other 7 are new ideas in the same series — gradients,
a glowing circle, watercolour, paper, a card, a full photo with a fade, a split photo, an arch-framed photo.
It also suggests 10 photo scenes that suit the series (e.g. "misty mountains", "desert dunes", "sunset sky").
The app searches free CC0 / public-domain photos for each scene (Openverse — no key, no credit needed),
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
3. **Reference designs → Add reference**: upload one or more finished posts (e.g. your Sadguru Whispers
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
6. **Download ZIP** to get all approved images (JPG).

Change the whisper and press Generate again to make more — approved images are kept.

## Customize
Layouts and text styles are defined at the top of `public/app.js` (`LAYOUTS`, `STYLES`).
The reference pattern lives in `renderPattern()` (fonts: `PATTERN_FONTS`, tones: `PATTERN_TONES`).
