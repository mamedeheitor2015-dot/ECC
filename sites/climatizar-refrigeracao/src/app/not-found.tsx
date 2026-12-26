import { empresa } from '@/content/empresa';

export default function NaoEncontrada() {
  return (
    <main className="faixa flex min-h-svh flex-col justify-center bg-profundo text-gelo">
      <h1 className="text-titulo">Esta página não existe</h1>
      <p className="mt-5 text-guia text-geada">O endereço pode ter mudado. Volte ao início ou ligue para {empresa.telefone.exibicao}.</p>
      <a href="/" className="botao botao-coral mt-8 self-start">
        Ir para o início
      </a>
    </main>
  );
}
