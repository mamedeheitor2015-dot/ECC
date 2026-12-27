import type { Metadata } from 'next';
import Link from 'next/link';
import { empresa } from '@/lib/empresa';

export const metadata: Metadata = { title: 'Pedido enviado | Metalúrgica Montar', robots: { index: false }, alternates: { canonical: null } };

/** Destino do formulário quando o navegador está sem JavaScript. */
export default function Obrigado() {
  return (
    <main className="conteudo flex min-h-svh flex-col items-start justify-center py-20">
      <h1 className="titulo-2">Pedido enviado</h1>
      <p className="corrido mt-6">A Montar recebeu os dados da sua obra. Se quiser adiantar a conversa, ligue para <a href={empresa.telefoneLink} className="link whitespace-nowrap">{empresa.telefone}</a>.</p>
      <Link href="/" className="botao botao-principal mt-10">Voltar ao site</Link>
    </main>
  );
}
