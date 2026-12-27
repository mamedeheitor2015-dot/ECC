import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Página não encontrada | Metalúrgica Montar' };

export default function NaoEncontrada() {
  return (
    <main className="conteudo flex min-h-svh flex-col items-start justify-center py-20">
      <h1 className="titulo-2">Esta página não existe</h1>
      <p className="corrido mt-6">O endereço pode ter sido digitado errado. O conteúdo do site está todo na página inicial.</p>
      <Link href="/" className="botao botao-principal mt-10">Ir para o início</Link>
    </main>
  );
}
