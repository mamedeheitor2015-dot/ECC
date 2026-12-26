/**
 * Junta o site inteiro em um HTML que abre sem servidor nem internet.
 * Serve para prévia: o formulário valida os campos, mas não envia.
 *
 *   npm run build && node scripts/gerar-arquivo-unico.mjs saida.html
 */
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const saida = resolve(process.argv[2] ?? 'climatizar.html');
const src = resolve('src');

const entrada = `
import { useEffect, useState } from 'react';
import Pagina from '@/app/page';
import Privacidade from '@/app/privacidade/page';
export function Site() {
  const [rota, setRota] = useState('');
  useEffect(() => {
    const ler = () => setRota(location.hash);
    ler();
    addEventListener('hashchange', ler);
    return () => removeEventListener('hashchange', ler);
  }, []);
  const privacidade = rota === '#/privacidade';
  useEffect(() => {
    const alvo = !privacidade && rota.length > 2 && !rota.startsWith('#/') ? document.getElementById(rota.slice(1)) : null;
    if (alvo) alvo.scrollIntoView();
    else if (rota.startsWith('#/')) scrollTo({ top: 0, behavior: 'instant' });
  }, [rota, privacidade]);
  return privacidade ? <Privacidade /> : <Pagina />;
}`;

const trocas = [
  ['app/page.tsx', /<script type="application\/ld\+json"[^\n]*\/>/, ''],
  ['components/secoes/Agendamento.tsx', 'href="/privacidade"', 'href="#/privacidade"'],
  ['components/Rodape.tsx', 'href="/privacidade"', 'href="#/privacidade"'],
  ['app/privacidade/page.tsx', /href="\/"/g, 'href="#/"'],
  ['app/privacidade/page.tsx', 'base="/"', 'base=""'],
  ['components/secoes/Agendamento.tsx', /await fetch\('\/api\/agendamento', \{[\s\S]*?\n {6}\}\);/, 'new Response(\'{"erro":"previa"}\', { status: 503 }); void site;'],
  [
    'components/secoes/Agendamento.tsx',
    'const mensagens: Record<string, string> = {',
    "const mensagens: Record<string, string> = { previa: 'Seus dados estão corretos, mas esta é uma prévia e nada foi enviado. No site publicado, o pedido segue para a empresa. Telefone:',"
  ]
];

const plugin = {
  name: 'arquivo-unico',
  setup(b) {
    b.onResolve({ filter: /^(next\/(image|dynamic)|site)$/ }, a => ({ path: a.path, namespace: 'virtual' }));
    b.onLoad({ filter: /.*/, namespace: 'virtual' }, a => ({
      loader: 'tsx',
      resolveDir: src,
      contents: {
        site: entrada,
        'next/image': 'export default ({ src, sizes, fetchPriority, alt, ...p }) => <img src={src} alt={alt} decoding="async" {...p} />;',
        'next/dynamic': "import { lazy, Suspense } from 'react'; export default f => { const C = lazy(f); return p => <Suspense fallback={null}><C {...p} /></Suspense>; };"
      }[a.path]
    }));
    b.onLoad({ filter: /src\/.*\.tsx$/ }, a => {
      let contents = readFileSync(a.path, 'utf8');
      for (const [arquivo, de, para] of trocas) {
        if (a.path !== join(src, arquivo)) continue;
        const novo = contents.replace(de, () => para);
        if (novo === contents) throw new Error(`troca não encontrada em ${arquivo}: ${de}`);
        contents = novo;
      }
      return { contents, loader: 'tsx' };
    });
  }
};

const juntar = (contents, extra) =>
  build({
    stdin: { contents, loader: 'tsx', resolveDir: src },
    bundle: true,
    write: false,
    minify: true,
    jsx: 'automatic',
    plugins: [plugin],
    loader: { '.webp': 'dataurl' },
    define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_SITE_URL': '""', 'process.env.VERCEL_PROJECT_PRODUCTION_URL': '""' },
    ...extra
  }).then(r => r.outputFiles[0].text);

const [cliente, servidor] = await Promise.all([
  juntar("import { hydrateRoot } from 'react-dom/client'; import { Site } from 'site'; hydrateRoot(document.getElementById('raiz')!, <Site />);", { format: 'iife', target: 'es2022' }),
  juntar("import { renderToString } from 'react-dom/server'; import { Site } from 'site'; export const html = renderToString(<Site />);", { format: 'cjs', platform: 'node' })
]);

const temporario = `${saida}.ssr.cjs`;
writeFileSync(temporario, servidor);
const { html } = (await import(pathToFileURL(temporario).href)).default;
rmSync(temporario);

const pasta = resolve('.next/static/chunks');
const fonte = readFileSync('src/fonts/manrope-latin.woff2').toString('base64');
const css = readdirSync(pasta)
  .filter(f => f.endsWith('.css'))
  .map(f => readFileSync(join(pasta, f), 'utf8'))
  .join('\n')
  .replace(/url\([^)]*\.woff2[^)]*\)/g, `url(data:font/woff2;base64,${fonte})`);
const classe = readFileSync('.next/server/app/index.html', 'utf8').match(/<html[^>]*class="([^"]+)"/)?.[1];
if (!classe) throw new Error('classe da fonte não encontrada: rode npm run build antes');

const titulo = readFileSync('src/app/layout.tsx', 'utf8').match(/const titulo = '([^']+)'/)[1];
const icone = `data:image/svg+xml;base64,${readFileSync('src/app/icon.svg').toString('base64')}`;

writeFileSync(
  saida,
  `<!DOCTYPE html>
<html lang="pt-BR" class="${classe}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b2c6b">
<title>${titulo}</title>
<link rel="icon" href="${icone}">
<style>${css}</style>
</head>
<body>
<div id="raiz">${html}</div>
<script>${cliente.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>
`
);
