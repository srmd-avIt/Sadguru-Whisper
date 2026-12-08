// Vercel: every /api/* request is sent here (see vercel.json); the page itself is served from public/.
import { handleApi } from '../api-core.js';

export default async function handler(req, res) {
  const url = new URL(req.url, `https://${req.headers.host}`);
  const route = url.searchParams.get('route'); // set by the rewrite in vercel.json
  if (route) { url.pathname = `/api/${route}`; url.searchParams.delete('route'); }
  if (!(await handleApi(req, res, url))) { res.statusCode = 404; res.end('Not found'); }
}
