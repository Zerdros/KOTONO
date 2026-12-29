import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { stat, realpath } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const types = { '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png' };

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
    if (!/^\/(?:index\.html|assets\/morning-bus\.svg|assets\/ja\/[0-9]{3}\.mp3|src\/[a-zA-Z0-9_-]+\.(?:js|css)|assets\/[a-zA-Z0-9_-]+\.(?:webp|png))$/.test(name)) {
      response.writeHead(404).end();
      return;
    }
    const path = resolve(root, '.' + name);
    if (await realpath(path) !== path) throw new Error('Links are not served');
    const info = await stat(path);
    if (!info.isFile()) throw new Error('Not a file');
    if (extname(path)==='.mp3') {
      const match=/^bytes=(\d+)-(\d*)$/.exec(request.headers.range||'');
      const start=match?Number(match[1]):0;
      const end=match?.[2]?Math.min(Number(match[2]),info.size-1):info.size-1;
      if(start>end) return response.writeHead(416,{'Content-Range':'bytes */'+info.size}).end();
      const headers={'Content-Type':'audio/mpeg','Content-Length':end-start+1,'Accept-Ranges':'bytes'};
      if(match) headers['Content-Range']='bytes '+start+'-'+end+'/'+info.size;
      response.writeHead(match?206:200,headers);
      if(request.method==='HEAD') return response.end();
      return createReadStream(path,{start,end}).pipe(response);
    }
    response.writeHead(200, { 'Content-Type': types[extname(path)], 'Content-Length': info.size });
    createReadStream(path).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log(`KOTONO: http://127.0.0.1:${server.address().port}`);
});
