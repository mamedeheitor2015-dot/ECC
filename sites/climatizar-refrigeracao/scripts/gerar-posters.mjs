/**
 * Fotografa a cena 3D e grava os pôsteres da versão estática e a imagem de compartilhamento.
 * Rode de novo sempre que mudar o modelo, a luz ou o enquadramento.
 *
 *   npm run build && npm start -- -p 3100
 *   npx -y -p playwright -p sharp node scripts/gerar-posters.mjs http://localhost:3100
 */
/* global window */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');

const base = process.argv[2] ?? 'http://localhost:3100';
const W = 1600;
const H = 1100;
const DPR = 1.25;

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function abrir(largura, altura, dpr) {
  const p = await navegador.newPage({ viewport: { width: largura, height: altura }, deviceScaleFactor: dpr });
  await p.goto(`${base}/?cena=3d`);
  await p.waitForSelector('[data-pronto=sim]', { timeout: 60000 });
  await p.waitForTimeout(8000);
  return p;
}

async function recorte(nome, rolagem, caixa) {
  const p = await abrir(W, H, DPR);
  await p.addStyleTag({
    content: 'html,body,.palco{background:none!important} header,.palco-texto,.persiana,.poster{visibility:hidden!important} .palco *{visibility:inherit}'
  });
  if (rolagem) {
    await p.evaluate(() => window.scrollTo({ top: window.innerHeight * 2, behavior: 'instant' }));
    await p.waitForTimeout(9000);
  }
  const png = await p.screenshot({ omitBackground: true });
  const c = Object.fromEntries(Object.entries(caixa).map(([k, v]) => [k, Math.round(v * DPR)]));
  await sharp(png).extract(c).webp({ quality: 84, alphaQuality: 88 }).toFile(`public/cena/${nome}.webp`);
  await p.close();
}

// Mesmas frações de src/components/cena/enquadramento.ts e das classes .poster-* do CSS.
const s = Math.min(W * 0.62, H * 1.12);
const u = Math.min((W * 0.62) / 5.9, (H * 0.74) / 3.7);

await Promise.all([
  recorte('montado', false, { left: W * 0.63 - s * 0.58, top: H * 0.285 - s * 0.3, width: s * 1.16, height: H - (H * 0.285 - s * 0.3) }),
  recorte('aberto', true, { left: W * 0.36 - u * 3.3, top: H * 0.52 - u * 2.1, width: u * 6.6, height: u * 4.2 })
]);

const p = await abrir(1200, 630, 1);
await p.addStyleTag({ content: 'header{display:none} .palco-titulo>div{display:none!important} .palco-texto{padding-bottom:3.5rem!important}' });
await p.screenshot({ path: 'src/app/opengraph-image.png' });
await sharp(await p.screenshot())
  .png({ palette: true, quality: 90 })
  .toFile('src/app/opengraph-image.png');
await navegador.close();
