import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BotaoFixo } from "@/componentes/botao-fixo";
import { Cabecalho } from "@/componentes/cabecalho";
import { Rodape } from "@/componentes/rodape";
import { empresa, urlSite } from "@/dados/empresa";
import "./globals.css";

const titulo = localFont({ src: [{ path: "../fonts/barlow-condensed-latin-600-normal.woff2", weight: "600" }, { path: "../fonts/barlow-condensed-latin-700-normal.woff2", weight: "700" }], variable: "--fonte-titulo", display: "swap", adjustFontFallback: "Arial" });
const texto = localFont({ src: "../fonts/source-sans-3-latin-wght-normal.woff2", weight: "200 900", variable: "--fonte-texto", display: "swap", adjustFontFallback: "Arial" });

export const metadata: Metadata = {
  metadataBase: new URL(urlSite),
  title: { default: "Portões, portas de enrolar e estruturas | Fonseca Metalúrgica", template: "%s | Fonseca Metalúrgica" },
  description: "Metalúrgica em Porto Velho há 38 anos: portões automáticos, portas de enrolar, inox e estruturas metálicas. Peça orçamento ou conserto pelo WhatsApp.",
  openGraph: { type: "website", locale: "pt_BR", siteName: empresa.nome, images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Porta de enrolar de aço com o nome Fonseca Metalúrgica pintado" }] },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#10151f" };

/** Somente dados verificados: sem horário, preço, avaliação ou área atendida. */
const dadosEstruturados = {
  "@context": "https://schema.org", "@type": "LocalBusiness", "@id": `${urlSite}/#empresa`, name: empresa.nome, url: `${urlSite}/`, telephone: "+55 69 99981-9733",
  slogan: empresa.lema.join(" "), sameAs: [empresa.instagramLink],
  address: { "@type": "PostalAddress", streetAddress: `${empresa.rua}, ${empresa.bairro}`, addressLocality: empresa.cidade, addressRegion: empresa.uf, postalCode: empresa.cep, addressCountry: "BR" },
  makesOffer: ["Portões automáticos", "Portas de enrolar", "Inox", "Estruturas metálicas", "Churrasqueiras", "Lixeiras", "Automatização", "Manutenção e revisão de portões"].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`} data-scroll-behavior="smooth">
      <body>
        <a href="#conteudo" className="botao botao-zinco fixed top-2 left-2 z-[60] -translate-y-24 focus:translate-y-0">Pular para o conteúdo</a>
        <Cabecalho />
        {children}
        <Rodape />
        <BotaoFixo />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
