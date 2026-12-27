"use client";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ImagemId } from "@/dados/imagens";
import type { ServicoId } from "@/dados/servicos";
import { BotaoOrcamento } from "./botao";
import { Imagem } from "./imagem";

const caminhos: { id: ServicoId; nome: string; texto: string; imagem: ImagemId; href: string; elo: string }[] = [
  { id: "portao", nome: "Portão", texto: "Portão automático novo, automatização do que você já tem, manutenção e revisão.", imagem: "portao", href: "/portoes-automaticos/", elo: "Ver como o portão funciona" },
  { id: "porta-de-enrolar", nome: "Porta de enrolar", texto: "A porta de aço que sobe e enrola no alto do vão, para comércio.", imagem: "fachada", href: "/portas-de-enrolar/", elo: "Ver portas de enrolar" },
  { id: "inox", nome: "Inox e sob medida", texto: "Peças em inox, churrasqueiras, lixeiras e serralheria em geral.", imagem: "inox-tubo", href: "#inox", elo: "Ver inox e sob medida" },
  { id: "estrutura", nome: "Estrutura metálica", texto: "Colunas, vigas e treliças para quem está construindo ou ampliando.", imagem: "estrutura", href: "/estruturas-metalicas/", elo: "Ver estruturas metálicas" },
];

export function Seletor() {
  const [ativo, setAtivo] = useState<ServicoId>("portao");
  return (
    <section id="servicos" className="dobra bg-cal py-secao">
      <div className="moldura">
        <h2 className="text-titulo">O que você precisa?</h2>
        <div className="relative mt-10 lg:mt-16 lg:min-h-[39rem]">
          <ul className="border-t-2 border-aco lg:w-[41%]">
            {caminhos.map((c) => {
              const on = ativo === c.id;
              return (
                <li key={c.id} className="border-b-2 border-aco">
                  <h3>
                    <button type="button" aria-expanded={on} aria-controls={`p-${c.id}`} onClick={() => setAtivo(c.id)}
                      className={`group flex w-full items-center justify-between gap-4 py-5 text-left font-titulo text-[2.25rem] leading-none font-bold transition-[padding,background-color,color] duration-200 xl:text-[3.25rem] ${on ? "bg-azul px-5 text-cal" : "hover:px-3 hover:text-azul"}`}>
                      {c.nome}<Plus size={30} aria-hidden className={`shrink-0 transition-transform duration-200 ${on ? "rotate-45" : "group-hover:rotate-90"}`} />
                    </button>
                  </h3>
                  <div id={`p-${c.id}`} className={`grid transition-[grid-template-rows] duration-300 ease-mecanico ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden" inert={!on}>
                      <div className="lg:hidden"><Imagem id={c.imagem} sizes="100vw" className="aspect-[4/3] w-full object-cover" /></div>
                      <div className="pt-5 pb-7 lg:px-5">
                        <p className="max-w-[34em]">{c.texto}</p>
                        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
                          <BotaoOrcamento servico={c.id}>Pedir orçamento</BotaoOrcamento>
                          <Link href={c.href} className="elo py-2 font-semibold text-azul">{c.elo}</Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <figure className="absolute inset-y-0 right-0 hidden w-[56%] lg:-right-10 lg:block xl:-right-16">
            <div className="relative h-full bg-zinco">
              {caminhos.map((c) => <div key={c.id} className="painel-imagem absolute inset-0" data-ativo={ativo === c.id}><Imagem id={c.imagem} sizes="56vw" className="h-full w-full object-cover" /></div>)}
            </div>
          </figure>
        </div>
        <p className="mt-5 text-nota text-grafite lg:text-right">As imagens desta página são ilustrações, não fotos de obras.</p>
      </div>
    </section>
  );
}
