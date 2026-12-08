// Sadguru Whispers – tiny static server + Google Drive image proxy + AI template reader.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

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
const photoUrls = new Map(); // Openverse photo id → file URL (filled by /api/photos)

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

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/api/drive') {
    const id = url.searchParams.get('id') || '';
    if (!/^[\w-]{10,}$/.test(id)) {
      res.writeHead(400, { 'content-type': 'text/plain' });
      return res.end('Invalid Google Drive file id');
    }
    const sz = Number(url.searchParams.get('sz')) || 0;
    const file = await fetchDriveImage(id, sz >= 100 && sz <= 4000 ? Math.round(sz) : 0);
    if (!file) {
      res.writeHead(502, { 'content-type': 'text/plain' });
      return res.end('Could not load image. Make sure the file is shared as "Anyone with the link".');
    }
    res.writeHead(200, { 'content-type': file.type, 'cache-control': 'private, max-age=3600' });
    return res.end(file.body);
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
    try {
      const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm&excluded_source=stocksnap&category=photograph&page_size=20&page=${page}`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) });
      const d = await r.json();
      const photos = (d.results || []).filter((x) => x.url && (!x.width || Math.min(x.width, x.height) >= 700)).map((x) => {
        photoUrls.set(x.id, x.url);
        return { id: x.id, title: x.title || '', creator: x.creator || '', source: x.source, license: x.license };
      });
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ photos }));
    } catch {
      res.writeHead(502, { 'content-type': 'application/json' });
      return res.end('{"error":"Photo search is not reachable right now."}');
    }
  }
  if (url.pathname === '/api/photo') { // download a photo found above (by id, so only search results can be fetched)
    const src = photoUrls.get(url.searchParams.get('id') || '');
    if (!src) { res.writeHead(404); return res.end('Unknown photo'); }
    try {
      const r = await fetch(src, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(45000) });
      const type = r.headers.get('content-type') || '';
      if (!r.ok || !type.startsWith('image/')) throw new Error('not an image');
      res.writeHead(200, { 'content-type': type, 'cache-control': 'private, max-age=86400' });
      return res.end(Buffer.from(await r.arrayBuffer()));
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
      const { template, photos } = JSON.parse(body);
      const ok = (im) => im && typeof im.data === 'string' && /^image\/(jpeg|png|webp)$/.test(im.mediaType);
      if (!ok(template) || !Array.isArray(photos) || !photos.length || photos.length > 40 || !photos.every(ok)) return send(400, { error: 'Send { template, photos: [{ data, mediaType }] }' });
      let mod;
      try { mod = await import('./design-spec.js'); } catch { return send(503, { error: 'AI is not installed. Run "npm install" and restart.' }); }
      try { return send(200, await mod.ratePhotos(template, photos)); } catch (err) {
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
      const { image, mediaType } = JSON.parse(body);
      if (typeof image !== 'string' || !/^image\/(jpeg|png|webp|gif)$/.test(mediaType)) return send(400, { error: 'Send { image: <base64>, mediaType }' });
      let mod;
      try { mod = await import('./design-spec.js'); } catch { return send(503, { error: 'AI style matching is not installed. Run "npm install" and restart.' }); }
      try {
        return send(200, { family: await mod.designSpec(image, mediaType) });
      } catch (err) {
        console.error('design-spec:', err && err.message);
        const { status, error } = mod.explainError(err);
        return send(status, { error });
      }
    } catch {
      return send(400, { error: 'Bad request' });
    }
  }

  // Static files
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/') rel = '/index.html';
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  try {
    const data = await fs.readFile(filePath);
    // no-store: the browser always loads the newest app (never an old cached copy)
    res.writeHead(200, { 'content-type': MIME[path.extname(filePath)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Sadguru Whispers running at http://localhost:${PORT}`);
});
