// Sadguru Whispers – API routes: Google Drive proxy, free photo search, AI helpers.
// Used by server.js locally and by api/index.js on Vercel.
const MAX_OUT = Number(process.env.MAX_RESPONSE_BYTES) || (process.env.VERCEL ? 4.3e6 : Infinity); // Vercel sends at most 4.5 MB

// Fetch a publicly shared Google Drive file by ID and return it if it is an image.
// `size` (optional) asks for a smaller preview, e.g. 320 px wide for quick checks.
async function fetchDriveImage(id, size) {
  const candidates = [
    `https://drive.google.com/uc?export=download&id=${id}`,
    `https://lh3.googleusercontent.com/d/${id}=s0`,
  ];
  if (size) candidates.unshift(`https://lh3.googleusercontent.com/d/${id}=w${size}`, `https://drive.google.com/thumbnail?id=${id}&sz=w${size}`);
  for (const url of candidates) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      const type = res.headers.get('content-type') || '';
      if (res.ok && type.startsWith('image/')) {
        return { type, body: Buffer.from(await res.arrayBuffer()) };
      }
    } catch { /* try next */ }
  }
  return null;
}

const UA = 'SadguruWhispersStudio/1.0 (local quote-post tool)';
const photoUrls = new Map(); // Openverse photo id → file URL (cache; looked up again when missing, e.g. on Vercel)

const decodeHtml =(t) => t.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

// List the files in a publicly shared Google Drive folder (and its sub-folders, 2 levels).
async function listDriveFolder(id, depth = 0, seen = new Set()) {
  if (seen.has(id) || seen.size > 30) return [];
  seen.add(id);
  const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`Drive answered ${res.status}`);
  const html = await res.text();
  const files = [], folders = [];
  const entry = /<div class="flip-entry" id="entry-([\w-]+)"[\s\S]*?<a href="([^"]+)"[\s\S]*?<div class="flip-entry-title">([\s\S]*?)<\/div>/g;
  for (const m of html.matchAll(entry)) {
    if (/\/folders\//.test(m[2])) folders.push(m[1]);
    else files.push({ id: m[1], name: decodeHtml(m[3]) });
  }
  if (!files.length && !folders.length) { // page layout changed: fall back to any file links
    for (const m of html.matchAll(/\/file\/d\/([\w-]{20,})/g)) if (!files.some((f) => f.id === m[1])) files.push({ id: m[1], name: '' });
  }
  if (depth < 2) for (const f of folders) files.push(...await listDriveFolder(f, depth + 1, seen).catch(() => []));
  return files;
}

// Pexels (free API key in PEXELS_API_KEY, 200 searches an hour): high-quality photos, free to use.
const pexelsKey = () => (process.env.PEXELS_API_KEY || '').trim();
async function pexelsSearch(q, page) {
  const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=20&page=${page}`, { headers: { authorization: pexelsKey(), 'user-agent': UA }, signal: AbortSignal.timeout(30000) });
  if (r.status === 429) { const e = new Error('Pexels limit reached'); e.limited = true; throw e; }
  if (!r.ok) throw new Error(`Pexels answered ${r.status}`);
  const d = await r.json();
  return (d.photos || []).filter((x) => Math.min(x.width, x.height) >= 700).map((x) => {
    const id = `px-${x.id}`;
    photoUrls.set(id, (x.src && (x.src.large2x || x.src.original)) || '');
    return { id, title: x.alt || '', creator: x.photographer || '', source: 'pexels', license: 'pexels' };
  });
}
async function pexelsPhoto(id) {
  if (photoUrls.get(id)) return photoUrls.get(id);
  const m = id.match(/^px-(\d+)$/);
  if (!m || !pexelsKey()) return null;
  const r = await fetch(`https://api.pexels.com/v1/photos/${m[1]}`, { headers: { authorization: pexelsKey(), 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return null;
  const x = await r.json(), u = x.src && (x.src.large2x || x.src.original);
  if (u) photoUrls.set(id, u);
  return u || null;
}

// The file URL of an Openverse photo (CC0 / public domain only), from the cache or the API.
async function openversePhoto(id) {
  if (photoUrls.has(id)) return photoUrls.get(id);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const r = await fetch(`https://api.openverse.org/v1/images/${id}/`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) return null;
  const x = await r.json();
  if (!x.url || !['cc0', 'pdm'].includes(x.license)) return null;
  photoUrls.set(id, x.url);
  return x.url;
}

const ROUTES = new Set(['/api/sheet', '/api/drive', '/api/drive-folder', '/api/photos', '/api/photo', '/api/rate-photos', '/api/find-people', '/api/design-spec']);

// Answer an /api/* request. Returns false when the path is not an API route.
export async function handleApi(req, res, url) {
  if (!ROUTES.has(url.pathname)) return false;
  await route(req, res, url);
  if (!res.writableEnded) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); }
  return true;
}

async function route(req, res, url) {
  if (url.pathname === '/api/drive') {
    const id = url.searchParams.get('id') || '';
    if (!/^[\w-]{10,}$/.test(id)) {
      res.writeHead(400, { 'content-type': 'text/plain' });
      return res.end('Invalid Google Drive file id');
    }
    const sz = Number(url.searchParams.get('sz')) || 0;
    let file = await fetchDriveImage(id, sz >= 100 && sz <= 4000 ? Math.round(sz) : 0);
    for (const smaller of [2000, 1600, 1200]) { // too big to send (Vercel's limit): a smaller copy
      if (!file || file.body.length <= MAX_OUT) break;
      file = await fetchDriveImage(id, smaller);
    }
    if (!file) {
      res.writeHead(502, { 'content-type': 'text/plain' });
      return res.end('Could not load image. Make sure the file is shared as "Anyone with the link".');
    }
    res.writeHead(200, { 'content-type': file.type, 'cache-control': 'private, max-age=3600' });
    return res.end(file.body);
  }

  // A Google Sheet shared as "Anyone with the link", as CSV (one tab: gid).
  if (url.pathname === '/api/sheet') {
    const id = url.searchParams.get('id') || '', gid = url.searchParams.get('gid') || '0';
    const send = (status, body, type = 'application/json') => { res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
    if (!/^[\w-]{20,}$/.test(id) || !/^\d{1,12}$/.test(gid)) return send(400, JSON.stringify({ error: 'Invalid Google Sheets link' }));
    try {
      const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`, { redirect: 'follow', signal: AbortSignal.timeout(30000) });
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !/text\/csv|text\/plain|application\/octet-stream/.test(type)) throw new Error('not shared');
      return send(200, await r.text(), 'text/csv; charset=utf-8');
    } catch {
      return send(502, JSON.stringify({ error: 'Could not open the Google Sheet. Share it as "Anyone with the link" (Viewer) and try again.' }));
    }
  }

  if (url.pathname === '/api/drive-folder') {
    const id = url.searchParams.get('id') || '';
    if (!/^[\w-]{10,}$/.test(id)) {
      res.writeHead(400, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Invalid Google Drive folder id' }));
    }
    try {
      const files = await listDriveFolder(id);
      res.writeHead(files.length ? 200 : 404, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(files.length ? { files } : { error: 'No files found. Make sure the folder is shared as "Anyone with the link".' }));
    } catch {
      res.writeHead(502, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Could not read the folder. Make sure it is shared as "Anyone with the link".' }));
    }
  }

  // Free realistic backgrounds: Openverse search, CC0 / public-domain photos only (no key, no credit needed).
  if (url.pathname === '/api/photos') {
    const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
    const page = Math.min(20, Math.max(1, Math.round(Number(url.searchParams.get('page')) || 1)));
    if (!q) { res.writeHead(400, { 'content-type': 'application/json' }); return res.end('{"error":"q required"}'); }
    let limited = false;
    if (pexelsKey()) { // Pexels first when there is a key; Openverse if it fails
      try {
        const photos = await pexelsSearch(q, page);
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ photos }));
      } catch (e) { limited = !!e.limited; console.warn('Pexels:', e.message); }
    }
    try {
      const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm&excluded_source=stocksnap,rawpixel&category=photograph&page_size=20&page=${page}`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) });
      if (r.status === 429) { // Openverse without an account: 10 searches a day
        res.writeHead(200, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ photos: [], limited: true, error: 'The free photo search has used up its searches for today.' }));
      }
      const d = await r.json();
      const photos = (d.results || []).filter((x) => x.url && !/rawpixel/i.test(`${x.source} ${x.provider} ${x.url}`) && (!x.width || Math.min(x.width, x.height) >= 700)).map((x) => {
        photoUrls.set(x.id, x.url);
        return { id: x.id, title: x.title || '', creator: x.creator || '', source: x.source, license: x.license };
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ photos, ...(limited && !photos.length ? { limited } : {}) }));
    } catch {
      res.writeHead(502, { 'content-type': 'application/json' });
      return res.end('{"error":"Photo search is not reachable right now."}');
    }
  }
  if (url.pathname === '/api/photo') { // download a photo found above (by id, so only search results can be fetched)
    const id = url.searchParams.get('id') || '';
    const px = id.startsWith('px-');
    const src = await (px ? pexelsPhoto(id) : openversePhoto(id)).catch(() => null);
    if (!src) { res.writeHead(404); return res.end('Unknown photo'); }
    try {
      // the original; if it is too big to send (Vercel's limit), a resized copy
      const urls = px ? [src, src.replace(/\?.*$/, '?auto=compress&cs=tinysrgb&w=1600'), src.replace(/\?.*$/, '?auto=compress&cs=tinysrgb&w=1200')]
        : [src, `https://api.openverse.org/v1/images/${id}/thumb/?full_size=true`, `https://api.openverse.org/v1/images/${id}/thumb/`];
      for (const u of urls) {
        const r = await fetch(u, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(45000) });
        const type = r.headers.get('content-type') || '';
        if (!r.ok || !type.startsWith('image/')) continue;
        const body = Buffer.from(await r.arrayBuffer());
        if (body.length > MAX_OUT) continue;
        res.writeHead(200, { 'content-type': type, 'cache-control': 'private, max-age=86400' });
        return res.end(body);
      }
      throw new Error('not an image');
    } catch {
      res.writeHead(502); return res.end('Could not download photo');
    }
  }

  // AI photo picker: scores candidate backgrounds against the template.
  if (url.pathname === '/api/rate-photos' && req.method === 'POST') {
    const send = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    let body = '';
    try {
      for await (const chunk of req) { body += chunk; if (body.length > 20e6) return send(413, { error: 'Too large' }); }
      const { template, photos, whisper } = JSON.parse(body);
      const ok = (im) => im && typeof im.data === 'string' && /^image\/(jpeg|png|webp)$/.test(im.mediaType);
      if ((template != null && !ok(template)) || !Array.isArray(photos) || !photos.length || photos.length > 40 || !photos.every(ok)) return send(400, { error: 'Send { template?, photos: [{ data, mediaType }] }' });
      let mod;
      try { mod = await import('./design-spec.js'); } catch { return send(503, { error: 'AI is not installed. Run "npm install" and restart.' }); }
      try { return send(200, await mod.ratePhotos(template, photos, typeof whisper === 'string' ? whisper.slice(0, 600) : '')); } catch (err) {
        console.error('rate-photos:', err && err.message);
        const { status, error } = mod.explainError(err);
        return send(status, { error });
      }
    } catch { return send(400, { error: 'Bad request' }); }
  }

  // AI person finder: where the person (face + body) is in each photo, and how well it suits the whisper.
  if (url.pathname === '/api/find-people' && req.method === 'POST') {
    const send = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    let body = '';
    try {
      for await (const chunk of req) { body += chunk; if (body.length > 20e6) return send(413, { error: 'Too large' }); }
      const { text, photos } = JSON.parse(body);
      const ok = (im) => im && typeof im.data === 'string' && /^image\/(jpeg|png|webp)$/.test(im.mediaType);
      if (typeof text !== 'string' || !Array.isArray(photos) || !photos.length || photos.length > 16 || !photos.every(ok)) return send(400, { error: 'Send { text, photos: [{ data, mediaType }] }' });
      let mod;
      try { mod = await import('./design-spec.js'); } catch { return send(503, { error: 'AI is not installed. Run "npm install" and restart.' }); }
      try { return send(200, await mod.findPeople(text, photos)); } catch (err) {
        console.error('find-people:', err && err.message);
        const { status, error } = mod.explainError(err);
        return send(status, { error });
      }
    } catch { return send(400, { error: 'Bad request' }); }
  }

  // AI style matching: Claude reads a template image and returns its design spec.
  if (url.pathname === '/api/design-spec' && req.method === 'POST') {
    const send = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(obj)); };
    let body = '';
    try {
      for await (const chunk of req) { body += chunk; if (body.length > 12e6) return send(413, { error: 'Image too large' }); }
      const { image, mediaType, instructions = '', avoid = [] } = JSON.parse(body);
      if (!Array.isArray(avoid) || avoid.length > 24 || !avoid.every((a) => typeof a === 'string')) return send(400, { error: 'avoid must be a list of design summaries' });
      if (typeof image !== 'string' || !/^image\/(jpeg|png|webp|gif)$/.test(mediaType)) return send(400, { error: 'Send { image: <base64>, mediaType }' });
      if (typeof instructions !== 'string') return send(400, { error: 'Visual direction must be text' });
      let mod;
      try { mod = await import('./design-spec.js'); } catch { return send(503, { error: 'AI style matching is not installed. Run "npm install" and restart.' }); }
      try {
        return send(200, { family: await mod.designSpec(image, mediaType, instructions.slice(0, 2000), avoid.map((a) => a.slice(0, 300))) });
      } catch (err) {
        console.error('design-spec:', err && err.message);
        const { status, error } = mod.explainError(err);
        return send(status, { error });
      }
    } catch {
      return send(400, { error: 'Bad request' });
    }
  }

}
