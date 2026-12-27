import Link from "next/link";
import type { ReactNode } from "react";
import type { ImagemId } from "@/dados/imagens";
import type { ServicoId } from "@/dados/servicos";
import { BotaoOrcamento } from "./botao";
import { Imagem } from "./imagem";
import { Localizacao } from "./localizacao";
import { Orcamento } from "./orcamento";

const paginas = [["/portoes-automaticos/", "Portões automáticos"], ["/portas-de-enrolar/", "Portas de enrolar"], ["/estruturas-metalicas/", "Estruturas metálicas"], ["/#inox", "Inox, churrasqueiras e lixeiras"]];

export function PaginaServico({ rota, titulo, apoio, imagem, servico, children }: { rota: string; titulo: string; apoio: string; imagem: ImagemId; servico: ServicoId; children: ReactNode }) {
  return (
    <main id="conteudo">
      <section id="inicio" className="escuro pt-16 md:pt-[4.5rem]">
        <div className="moldura grade items-end gap-y-6 pt-14 pb-10 lg:pt-24 lg:pb-14">
          <h1 className="col-span-12 text-heroi lg:col-span-8">{titulo}</h1>
          <div className="col-span-12 lg:col-span-4 lg:pb-2"><p className="max-w-[32em] text-[1.2rem]">{apoio}</p><BotaoOrcamento servico={servico} className="mt-6 mb-1 max-sm:w-full" /></div>
        </div>
        <figure className="relative"><Imagem id={imagem} sizes="100vw" prioridade className="aspect-[4/5] w-full object-cover sm:aspect-[16/9] lg:aspect-[21/9]" /><figcaption className="moldura py-3 text-nota text-zinco">Ilustração</figcaption></figure>
      </section>
      {children}
      <Orcamento servico={servico} />
      <nav aria-label="Outros serviços" className="dobra bg-cal py-16 lg:py-24"><div className="moldura"><h2 className="text-subtitulo">A Fonseca também faz</h2>
        <ul className="mt-6 grid border-t-2 border-aco lg:grid-cols-3 lg:gap-x-6 lg:border-t-0">{paginas.filter(([h]) => h !== rota).map(([h, n]) => <li key={h} className="border-b-2 border-aco lg:border-t-2 lg:border-b-0"><Link href={h} className="block py-5 font-titulo text-[1.9rem] leading-none font-bold transition-[padding,background-color,color] duration-200 hover:bg-azul hover:px-4 hover:text-cal">{n}</Link></li>)}</ul></div></nav>
      <Localizacao />
    </main>
  );
}

/** Lista prática do que separar antes de pedir o orçamento. */
export function Preparar({ titulo, itens }: { titulo: string; itens: { nome: string; texto: string }[] }) {
  return (
    <section className="dobra bg-cal py-secao"><div className="moldura grade gap-y-8">
      <h2 className="col-span-12 text-titulo lg:col-span-5">{titulo}</h2>
      <dl className="col-span-12 border-t-2 border-aco lg:col-span-6 lg:col-start-7">{itens.map((i) => <div key={i.nome} className="border-b-2 border-aco py-6 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-6"><dt className="font-titulo text-[1.75rem] leading-none font-bold">{i.nome}</dt><dd className="max-sm:mt-2">{i.texto}</dd></div>)}</dl>
    </div></section>
  );
}
