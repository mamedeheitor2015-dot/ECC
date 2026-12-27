import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { empresa, siteUrl } from '@/lib/empresa';
import './globals.css';

const archivo = localFont({
  src: '../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2',
  variable: '--fonte-archivo',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  display: 'swap',
});
const inter = localFont({
  src: '../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  variable: '--fonte-inter',
  weight: '100 900',
  display: 'swap',
});

const titulo = 'Estruturas metálicas em Vitória da Conquista | Metalúrgica Montar';
const descricao = 'Projeto, consultoria técnica, fabricação e montagem de estruturas metálicas para obras industriais, comerciais e residenciais. Serralheria. Peça um orçamento.';

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: titulo,
  description: descricao,
  alternates: siteUrl ? { canonical: '/' } : undefined,
  openGraph: { type: 'website', locale: 'pt_BR', siteName: empresa.nomeCurto, title: titulo, description: descricao },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: '#d3d9dc', width: 'device-width', initialScale: 1 };

/**
 * Decide antes da primeira pintura entre a cena 3D e os desenhos estáticos.
 * Também retira do <head> as quebras de linha que a Netlify insere: o React as trata como erro de hidratação.
 * Estático: movimento reduzido, economia de dados, aparelho fraco, tela muito baixa ou sem WebGL 2.
 */
const escolherCena = `(function(d,n){[].slice.call(document.head.childNodes).forEach(function(x){if(x.nodeType===3)x.remove()});try{var c=n.connection||{};d.dataset.cena=(matchMedia('(prefers-reduced-motion: reduce)').matches||c.saveData||n.deviceMemory<4||n.hardwareConcurrency<4||innerHeight<480||!window.WebGL2RenderingContext)?'estatica':'3d'}catch(e){}})(document.documentElement,navigator)`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${inter.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: escolherCena }} /></head>
      <body>{children}</body>
    </html>
  );
}
