// Serve a pasta out/ e simula o recebimento do Netlify Forms para testes locais.
// O pedido é lido e conferido, mas não sai desta máquina.
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const raiz = path.resolve(import.meta.dirname, '../out');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.ico': 'image/x-icon' };
const comprimir = new Set(['.html', '.js', '.css', '.svg', '.txt', '.xml']);

export function servir(porta = 4173) {
  const recebidos = [];
  const controle = { falhar: false, recebidos };
  const servidor = http.createServer(async (req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (req.method === 'POST') {
      const dados = await new Response(req, { headers: { 'content-type': req.headers['content-type'] ?? '' } }).formData().catch(() => null);
      if (controle.falhar || dados?.get('form-name') !== 'orcamento') return void res.writeHead(500).end();
      const anexo = dados.get('anexo');
      recebidos.push({ ...Object.fromEntries([...dados].filter(([, v]) => typeof v === 'string')), anexo: anexo && typeof anexo !== 'string' ? { nome: anexo.name, bytes: anexo.size } : null });
      return void res.writeHead(200, { 'content-type': 'text/html' }).end('ok');
    }
    let arquivo = path.join(raiz, caminho);
    if (!arquivo.startsWith(raiz)) return void res.writeHead(403).end();
    let info = await stat(arquivo).catch(() => null);
    if (info?.isDirectory()) { arquivo = path.join(arquivo, 'index.html'); info = await stat(arquivo).catch(() => null); }
    const status = info ? 200 : 404;
    if (!info) arquivo = path.join(raiz, '404.html');
    const ext = path.extname(arquivo);
    const gzip = comprimir.has(ext) && /gzip/.test(req.headers['accept-encoding'] ?? '');
    res.writeHead(status, { 'content-type': tipos[ext] ?? 'application/octet-stream', 'cache-control': caminho.startsWith('/_next/static') ? 'public, max-age=31536000, immutable' : 'no-cache', ...(gzip && { 'content-encoding': 'gzip' }) });
    const fluxo = createReadStream(arquivo);
    (gzip ? fluxo.pipe(zlib.createGzip()) : fluxo).pipe(res);
  });
  return new Promise((ok) => servidor.listen(porta, () => ok({ servidor, controle, url: `http://localhost:${servidor.address().port}` })));
}

if (process.argv[1] === import.meta.filename) {
  const { url } = await servir(Number(process.env.PORT) || 4173);
  console.log(`Site em ${url}`);
}
