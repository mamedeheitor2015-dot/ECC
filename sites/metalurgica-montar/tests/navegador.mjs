/* global document, window, innerWidth, innerHeight, scrollTo, dispatchEvent, getComputedStyle, HTMLCanvasElement */
// Testes de ponta a ponta sobre out/ (rode `npm run build` antes). Precisa do Playwright na máquina.
// Uso: node tests/navegador.mjs [parte da chave do teste]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../scripts/servir.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const filtro = process.argv[2] ?? '';
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const celular = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const mesa = { viewport: { width: 1440, height: 900 } };

async function abrir(opcoes, extra = {}) {
  const { url, servidor, controle } = await servir(0);
  const ctx = await nav.newContext({ permissions: ['clipboard-read', 'clipboard-write'], ...opcoes });
  const p = await ctx.newPage();
  const problemas = [];
  p.on('pageerror', (e) => problemas.push(e.message));
  p.on('console', (m) => m.type() === 'error' && problemas.push(m.text()));
  p.on('response', (r) => r.status() >= 400 && r.request().method() === 'GET' && problemas.push(`${r.status()} ${r.url()}`));
  if (extra.antes) await p.addInitScript(extra.antes);
  await p.goto(url, { waitUntil: 'networkidle' });
  return { p, url, controle, problemas, fechar: async () => { await ctx.close(); servidor.close(); } };
}
const irEtapa = (p, s) => p.evaluate((n) => { const e = document.querySelector('.palco'); window.scrollTo({ top: ((e.offsetHeight - innerHeight) * n) / 5, behavior: 'instant' }); }, s);
const esperar3d = async (p) => { await p.mouse.move(200, 200); await p.evaluate(() => dispatchEvent(new Event('pointerdown'))); await p.waitForSelector('.palco[data-pronta]', { state: 'attached', timeout: 40_000 }); };
const auditar = async (p) => {
  await p.addScriptTag({ path: axe });
  const r = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
  return r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
};
const rolarTudo = (p) => p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } });

async function formulario(opcoes) {
  const { p, controle, problemas, fechar } = await abrir(opcoes);
  await p.locator('#orcamento').scrollIntoViewIfNeeded();
  await p.click('button:text("Enviar pedido")');
  assert.equal(await p.locator('#orcamento .text-erro').count(), 3, 'três obrigatórios vazios');
  assert.equal(await p.evaluate(() => document.activeElement.name), 'tipo', 'foco no primeiro erro');
  await p.click('label:has-text("Comercial")');
  await p.fill('[name=largura]', 'abc');
  await p.fill('[name=cidade]', 'Vitória da Conquista');
  await p.fill('[name=telefone]', '77988');
  await p.click('button:text("Enviar pedido")');
  assert.ok(await p.getByText('Use só números').isVisible());
  assert.ok(await p.getByText('Confira o número').isVisible());
  await p.fill('[name=largura]', '12,5');
  await p.fill('[name=telefone]', '77988887777');
  assert.equal(await p.inputValue('[name=telefone]'), '(77) 98888-7777');
  await p.setInputFiles('[name=anexo]', { name: 'virus.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x') });
  assert.ok(await p.getByText('Formato não aceito').isVisible());
  await p.setInputFiles('[name=anexo]', { name: 'croqui.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(200_000, 1) });
  await p.click('[aria-label="Remover croqui.pdf"]');
  await p.setInputFiles('[name=anexo]', { name: 'planta.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(200_000, 1) });

  controle.falhar = true;
  await p.click('button:text("Enviar pedido")');
  await p.getByText('O pedido não foi enviado.').waitFor();
  assert.equal(await p.inputValue('[name=cidade]'), 'Vitória da Conquista', 'mantém os dados após falha');
  assert.equal(controle.recebidos.length, 0);

  controle.falhar = false;
  await p.click('button:text("Enviar de novo")');
  await p.getByRole('heading', { name: 'Pedido enviado' }).waitFor();
  assert.deepEqual(controle.recebidos, [{ 'form-name': 'orcamento', tipo: 'Comercial', largura: '12,5', comprimento: '', altura: '', cidade: 'Vitória da Conquista', telefone: '(77) 98888-7777', site: '', anexo: { nome: 'planta.pdf', bytes: 200_000 } }]);
  await p.click('button:text("Fazer outro pedido")');
  await p.locator('[name=cidade]').waitFor();
  assert.equal(await p.inputValue('[name=cidade]'), '');
  assert.deepEqual(problemas.filter((t) => !/500/.test(t)), []);
  await fechar();
}

const testes = {
  'larguras: sem estouro horizontal nem botão cortado': async () => {
    const { p, fechar } = await abrir(mesa);
    for (const [w, h] of [[320, 640], [360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
      await p.setViewportSize({ width: w, height: h });
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => ({
        sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        fora: [...document.querySelectorAll('h1,h2,h3,p,a,button,input,label,.chamada-nome')].filter((n) => { const b = n.getBoundingClientRect(); return b.width && getComputedStyle(n).visibility === 'visible' && !n.closest('[hidden],dialog,.sr-only') && !n.classList.contains('sr-only') && (b.left < -1 || b.right > innerWidth + 1); }).map((n) => n.textContent.slice(0, 40)),
      }));
      assert.ok(r.sobra <= 0, `${w}: ${r.sobra}`);
      assert.deepEqual(r.fora, [], `${w}`);
    }
    await fechar();
  },
  'links: toda âncora existe e todo arquivo responde': async () => {
    const { p, url, fechar } = await abrir(mesa);
    const quebradas = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.querySelector(a.getAttribute('href'))).map((a) => a.href));
    assert.deepEqual(quebradas, []);
    for (const c of ['/obrigado/', '/robots.txt', '/sitemap.xml', '/__forms.html', '/opengraph-image.png', '/icon.svg']) assert.equal((await fetch(url + c)).status, 200, c);
    assert.equal((await fetch(`${url}/nao-existe`)).status, 404);
    await fechar();
  },
  'cena: monta, troca de etapa, seleciona peças e gira': async () => {
    const { p, problemas, fechar } = await abrir(mesa);
    assert.equal(await p.getAttribute('html', 'data-cena'), '3d');
    await esperar3d(p);
    await p.click('.regua-etapas button:has-text("Treliças")');
    await p.waitForFunction(() => document.querySelector('.regua-etapas [aria-current=step]')?.textContent === 'Treliças', null, { timeout: 15_000 });
    await irEtapa(p, 5);
    await p.locator('.etapa-ativa button:text("Pilares")').click({ timeout: 15_000 });
    assert.equal(await p.getAttribute('.etapa-ativa button:text("Pilares")', 'aria-pressed'), 'true');
    assert.ok(await p.getByText('Leva o peso da cobertura').isVisible());
    await p.waitForTimeout(800);
    // Clique direto no modelo: varre pontos sobre o galpão até acertar outra peça.
    const topoPalco = await p.evaluate(() => document.querySelector('.palco-fixo').getBoundingClientRect().top);
    let achou = '';
    for (const [x, y] of [[1062, 600], [1062, 710], [1150, 400], [1200, 420]]) {
      await p.mouse.click(x, y + topoPalco);
      achou = await p.locator('.etapa-ativa [aria-live] .titulo-3').textContent({ timeout: 1000 }).catch(() => '');
      if (achou) break;
    }
    assert.ok(achou, 'clique no modelo seleciona uma peça');
    await p.click('[aria-label="Girar o galpão para a direita"]');
    await p.waitForTimeout(600);
    assert.deepEqual(problemas, []);
    await fechar();
  },
  'cena no celular: carrega no primeiro toque': async () => {
    const { p, problemas, fechar } = await abrir(celular);
    assert.equal(await p.locator('.palco canvas').count(), 0, 'sem 3D antes do gesto');
    await esperar3d(p);
    await irEtapa(p, 5);
    await p.locator('.etapa-ativa button:text("Telhas")').tap({ timeout: 20_000 });
    assert.ok(await p.getByText('Fecha a cobertura').isVisible());
    assert.deepEqual(problemas, []);
    await fechar();
  },
  'alternativa: movimento reduzido usa desenhos': async () => {
    const { p, problemas, fechar } = await abrir({ ...mesa, reducedMotion: 'reduce' });
    assert.equal(await p.getAttribute('html', 'data-cena'), 'estatica');
    await rolarTudo(p);
    assert.equal(await p.locator('.palco canvas').count(), 0);
    assert.ok(await p.locator('.desenho-etapa').first().isVisible());
    await p.click('.etapa button:text("Treliças")');
    assert.ok(await p.getByText('Vence o vão').isVisible());
    assert.deepEqual(await auditar(p), []);
    assert.deepEqual(problemas, []);
    await fechar();
  },
  'alternativa: sem WebGL cai para desenhos': async () => {
    const { p, fechar } = await abrir(mesa, { antes: () => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; } });
    await p.mouse.move(300, 300);
    await p.waitForFunction(() => document.documentElement.dataset.cena === 'estatica', null, { timeout: 15_000 });
    assert.ok(await p.locator('h1').isVisible());
    assert.ok(await p.locator('.desenho-etapa').first().isVisible());
    await fechar();
  },
  'alternativa: sem JavaScript mostra tudo e envia': async () => {
    const { p, controle, fechar } = await abrir({ ...mesa, javaScriptEnabled: false });
    assert.ok(await p.locator('h2:text-is("Fundação")').isVisible());
    await p.click('label:has-text("Industrial")');
    await p.fill('[name=cidade]', 'Conquista');
    await p.fill('[name=telefone]', '77988887777');
    await p.click('button:text("Enviar pedido")');
    await p.waitForURL('**/obrigado/');
    assert.equal(controle.recebidos[0].cidade, 'Conquista');
    await fechar();
  },
  'hospedagem: tolera o que a Netlify insere no HTML': async () => {
    const { p, url, problemas, fechar } = await abrir(mesa);
    await p.route(`${url}/`, async (r) => {
      const html = await (await r.fetch()).text();
      const alterado = html.replace('<meta charSet="utf-8"/>', '$&\n<!-- hospedagem -->') + '\n<script async src="/icon.svg"></script>\n';
      assert.notEqual(alterado.indexOf('<!-- hospedagem -->'), -1);
      await r.fulfill({ body: alterado, contentType: 'text/html' });
    });
    await p.route('**/icon.svg', (r) => r.fulfill({ body: '', contentType: 'text/javascript' }));
    await p.reload({ waitUntil: 'networkidle' });
    assert.deepEqual(problemas, []);
    assert.equal(await p.getAttribute('html', 'data-cena'), '3d');
    await fechar();
  },
  'navegação: menu do celular, foco e âncora': async () => {
    const { p, problemas, fechar } = await abrir(celular);
    await p.tap('[aria-label="Abrir menu"]');
    assert.ok(await p.locator('dialog.menu').isVisible());
    await p.keyboard.press('Escape');
    assert.ok(!(await p.locator('dialog.menu').isVisible()));
    await p.tap('[aria-label="Abrir menu"]');
    await p.tap('dialog.menu a:text("Processo")');
    await p.waitForFunction(() => Math.abs(document.querySelector('#processo').getBoundingClientRect().top - 68) < 4, null, { timeout: 8000 });
    assert.ok(!(await p.locator('dialog.menu').isVisible()));
    assert.ok(await p.locator('header a:text-is("Orçamento")').isVisible(), 'orçamento sempre à mão no celular');
    const alvos = await p.evaluate(() => [...document.querySelectorAll('button,a.botao,.opcao span,input:not([type=radio]):not([type=hidden])')].filter((n) => n.checkVisibility() && !n.closest('[hidden]') && n.getBoundingClientRect().height < 44).map((n) => n.outerHTML.slice(0, 90)));
    assert.deepEqual(alvos, [], 'alvos de toque com 44 px');
    assert.deepEqual(problemas, []);
    await fechar();
  },
  'setores: abas por teclado, medidas vão para o formulário': async () => {
    const { p, problemas, fechar } = await abrir(mesa);
    await p.focus('#aba-0');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.getAttribute('#aba-1', 'aria-selected'), 'true');
    await p.fill('.deslizante >> nth=0', '18');
    await p.click('text="Usar estas medidas no orçamento"');
    assert.equal(await p.inputValue('[name=largura]'), '18');
    assert.equal(await p.inputValue('[name=altura]'), '5');
    assert.ok(await p.locator('input[value=Comercial]').isChecked());
    await p.getByRole('button', { name: 'Copiar endereço' }).click();
    await p.getByText('Endereço copiado').waitFor();
    assert.match(await p.evaluate(() => navigator.clipboard.readText()), /Francisco Santos/);
    assert.deepEqual(problemas, []);
    await fechar();
  },
  'formulário no computador': () => formulario(mesa),
  'formulário no celular': () => formulario(celular),
  'acessibilidade: axe no computador': async () => {
    const { p, fechar } = await abrir(mesa);
    await rolarTudo(p);
    await p.waitForTimeout(900);
    assert.deepEqual(await auditar(p), []);
    await fechar();
  },
  'acessibilidade: axe no celular': async () => {
    const { p, fechar } = await abrir(celular);
    await rolarTudo(p);
    await p.waitForTimeout(900);
    assert.deepEqual(await auditar(p), []);
    await fechar();
  },
};

const fila = Object.entries(testes).filter(([k]) => k.includes(filtro));
let falhas = 0;
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let t = fila.shift(); t; t = fila.shift()) {
    const inicio = Date.now();
    try { await t[1](); console.log(`ok    ${t[0]} (${((Date.now() - inicio) / 1000).toFixed(1)}s)`); }
    catch (e) { falhas++; console.log(`FALHA ${t[0]}\n${e.message.slice(0, 1500)}`); }
  }
}));
await nav.close();
console.log(falhas ? `${falhas} com falha` : 'Tudo passou');
process.exit(falhas ? 1 : 0);
