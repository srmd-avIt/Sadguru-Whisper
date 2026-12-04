// Sadguru Whispers – tiny static server + Google Drive image proxy (no dependencies).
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

const decodeHtml = (t) => t.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();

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
