import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png' };

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Cache-Control', 'no-store');
  if (!['GET','HEAD'].includes(request.method)) {
    response.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  try {
    const url = new URL(request.url, 'http://localhost');
    const name = url.pathname === '/' ? '/index.html' : url.pathname;
    if (!/^\/(?:index\.html|src\/[a-zA-Z0-9_-]+\.(?:js|css)|assets\/[a-zA-Z0-9_-]+\.(?:webp|png))$/.test(name)) {
      response.writeHead(404).end();
      return;
    }
    const path = resolve(root, '.' + name);
    if (await realpath(path) !== path) throw new Error('Links are not served');
    const data = await readFile(path);
    response.writeHead(200, { 'Content-Type': types[extname(path)], 'Content-Length': data.length });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch {
    response.writeHead(404).end();
  }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log(`KOTONO: http://127.0.0.1:${server.address().port}`);
});
