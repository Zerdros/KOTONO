import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.mp3': 'audio/mpeg', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const path = resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    const relative = path.slice(root.length);
    if (!path.startsWith(root) || relative.split(sep).some(part => part.startsWith('.')) || !types[extname(path)]) {
      response.writeHead(404).end('Not found');
      return;
    }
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
    response.writeHead(404).end('Not found');
  }
});
server.listen(Number(process.env.PORT || 4173), '0.0.0.0', () => {
  console.log(`KOTONO: http://localhost:${server.address().port}`);
});
