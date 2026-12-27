import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false } };
export default function NaoEncontrada() {
  return (
    <main id="conteudo" className="escuro flex min-h-[80svh] items-end pt-32 pb-20"><div className="moldura"><h1 className="text-heroi">Esta porta não abre.</h1><p className="mt-6 text-[1.2rem]">O endereço mudou ou foi digitado errado.</p><Link href="/" className="botao botao-zinco mt-8">Ir para o início</Link></div></main>
  );
}
