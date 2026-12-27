// Captura os pôsteres das cenas 3D a partir do site publicado em localhost:4173. Uso: ARTE_TMP=<pasta> node arte/capturar-posteres.js (requer Playwright)
/* global document */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), d = `${process.env.ARTE_TMP}/`;
  await Promise.all([(async () => { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); await p.goto('http://localhost:4173/?forcar3d'); await p.waitForSelector('.hero-tela canvas'); await p.waitForTimeout(6000);
    await p.addStyleTag({ content: 'header,.hero-soleira,.hero-camada:not(.hero-tela),.hero-palco>.moldura,.hero-palco>p{visibility:hidden!important}' }); await p.waitForTimeout(500); await p.screenshot({ path: d + 'porta-larga.png' }); })(),
  (async () => { const p = await b.newPage({ viewport: { width: 1800, height: 1100 } }); await p.goto('http://localhost:4173/portoes-automaticos/?forcar3d'); await p.addStyleTag({ content: '[data-palco3d]{height:600px!important;min-height:0!important;max-height:none!important}html,body,#portoes{background:transparent!important}[data-peca]{display:none}header{display:none}#portoes>.moldura{visibility:hidden}' });
    await p.evaluate(() => document.querySelector('[data-palco3d]').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForSelector('#portoes canvas'); await p.waitForTimeout(6000); await p.locator('[data-palco3d]').screenshot({ path: d + 'portao-cena.png', omitBackground: true }); })()]);
  await b.close();
})();
