import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { siteUrl } from '@/content/empresa';
import './globals.css';

const manrope = localFont({ src: '../fonts/manrope-latin.woff2', weight: '200 800', variable: '--font-manrope', display: 'swap' });

const titulo = 'Conserto de ar-condicionado e refrigerador em Petrolina | Climatizar';
const descricao = 'Climatizar Refrigeração: conserto de refrigeradores e ar-condicionado em Petrolina-PE, para casas e comércios. Segunda a sábado, 7h às 18h. (87) 98875-0672.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: titulo,
  description: descricao,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Climatizar Refrigeração', title: titulo, description: descricao, url: '/' },
  twitter: { card: 'summary_large_image' }
};

export const viewport: Viewport = { themeColor: '#0b2c6b' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
