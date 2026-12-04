# Sadguru Whispers Studio

Create "Sadguru Whispers" quote images in many layout/style combinations, approve the best, download as ZIP.

## Run
```
npm start
```
Open http://localhost:3000 (needs Node 18+; no packages to install).

## How to use
1. Type the whisper. Wrap words in `*stars*` to choose the **bold-italic** phrase yourself
   (otherwise the key phrase is picked automatically, e.g. "*silent ambassador of dharma.*").
2. (Optional) Add photos — upload/drag-drop, or paste Google Drive links (shared as "Anyone with the link").
   - **A Drive folder link** (`drive.google.com/drive/folders/…`): every photo in the folder is checked
     and only the best-suited ones are added (choose best 5 / 8 / 12 / 20 / all). A photo suits the
     pattern when it has calm space at the top for the header + whisper and its subject lower down.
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
