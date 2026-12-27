/* global window */
// Regera public/imagens a partir de scripts/cenas.html. Precisa do Playwright instalado na máquina (global ou no projeto).
import http from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = path.resolve(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer(async (q, r) => {
  try {
    const dados = await readFile(path.join(raiz, path.normalize(q.url)));
    r.writeHead(200, { 'content-type': mime[path.extname(q.url)] ?? 'application/octet-stream' }).end(dados);
  } catch { r.writeHead(404).end(); }
});
await new Promise((ok) => srv.listen(0, ok));
await mkdir(path.join(raiz, 'public/imagens'), { recursive: true });

const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pag = await nav.newPage();
pag.on('pageerror', (e) => console.error(e.message));
await pag.goto(`http://localhost:${srv.address().port}/scripts/cenas.html`);
await pag.waitForFunction('window.pronto');
const medidas = {};
for (const [nome, camada] of [['ligacao'], ['viga'], ['icamento', 'fixo'], ['icamento', 'movel'], ['portao', 'fixo'], ['portao', 'movel']]) {
  const { png, pontos } = await pag.evaluate(([n, c]) => window.renderizar(n, c), [nome, camada]);
  const buf = Buffer.from(png.split(',')[1], 'base64');
  const base = path.join(raiz, 'public/imagens', camada ? `${nome}-${camada}` : nome);
  const { width } = await sharp(buf).metadata();
  await sharp(buf).webp({ quality: 82, alphaQuality: 90 }).toFile(`${base}.webp`);
  await sharp(buf).resize({ width: Math.round(width / 2) }).webp({ quality: 80, alphaQuality: 90 }).toFile(`${base}-p.webp`);
  medidas[path.basename(base)] = pontos;
}
await writeFile(path.join(raiz, 'src/components/servicos/pontos.json'), `${JSON.stringify(medidas, null, 2)}\n`);
console.log(Object.keys(medidas).join(', '));
await nav.close();
srv.close();
