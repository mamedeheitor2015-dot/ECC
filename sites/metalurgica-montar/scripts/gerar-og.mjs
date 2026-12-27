/* global document */
// Gera a imagem de compartilhamento a partir do próprio hero. Rode depois de `npm run build`.
import { createRequire } from 'node:module';
import path from 'node:path';
import { servir } from './servir.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const { url, servidor } = await servir(0);
const nav = await chromium.launch();
const p = await nav.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await p.goto(url);
await p.addStyleTag({ content: '.trena, header nav, .hero .botao{display:none!important} .hero .conteudo{padding-bottom:2.5rem!important} .hero .titulo-1{font-size:86px!important}' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: path.resolve(import.meta.dirname, '../src/app/opengraph-image.png') });
await nav.close();
servidor.close();
