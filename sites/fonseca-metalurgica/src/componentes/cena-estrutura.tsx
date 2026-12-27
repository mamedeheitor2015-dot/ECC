"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { semMovimento, telaLeve, usePerto } from "@/cenas/comum";
import type { EstadoEstrutura } from "@/cenas/estrutura-3d";
import { BotaoOrcamento } from "./botao";
import { Imagem } from "./imagem";

const Estrutura3D = dynamic(() => import("@/cenas/estrutura-3d"), { ssr: false });
const etapas = [
  { nome: "Colunas", texto: "Levam o peso até o chão.", ate: 0.26 },
  { nome: "Vigas", texto: "Fecham o quadro entre as colunas.", ate: 0.5 },
  { nome: "Treliças", texto: "Vencem o vão sem apoio no meio.", ate: 0.7 },
  { nome: "Terças", texto: "Amarram tudo e recebem a cobertura.", ate: 2 },
];
const comMovimento = () => !semMovimento();

export function CenaEstrutura({ titulo = "Viga por viga, solda por solda.", linkPagina = true }: { titulo?: string; linkPagina?: boolean }) {
  const secao = useRef<HTMLElement>(null), estado = useRef<EstadoEstrutura>({ p: 0 });
  const ligar = usePerto(secao, comMovimento);
  const [leve, setLeve] = useState(true), [pronto, setPronto] = useState(false), [fase, setFase] = useState(-1);
  const aoPintar = useCallback(() => setPronto(true), []);

  useEffect(() => {
    setLeve(telaLeve());
    if (semMovimento()) return;
    let vivo = true, limpar = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: gsap }, { ScrollTrigger }]) => {
      if (!vivo) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      const criar = (start: string, end: string, gatilho: Element) => {
        gsap.to(estado.current, { p: 1, ease: "none", scrollTrigger: { trigger: gatilho, start, end, scrub: 0.4 },
          onUpdate: () => { const { p, pedir } = estado.current; pedir?.(); setFase(etapas.findIndex((e) => p < e.ate)); } });
      };
      mm.add("(min-width: 1024px)", () => criar("top 30%", "bottom bottom", secao.current!));
      mm.add("(max-width: 1023px)", () => criar("top 78%", "bottom 58%", secao.current!.querySelector("[data-palco]")!));
      limpar = () => mm.revert();
    });
    return () => { vivo = false; limpar(); };
  }, []);

  return (
    <section ref={secao} id="estruturas" className="estrutura escuro dobra">
      <div className="estrutura-palco relative flex flex-col overflow-clip pt-secao pb-16 lg:min-h-svh lg:justify-center lg:pt-28 lg:pb-12">
        <div data-palco className="relative order-2 mt-8 aspect-[4/5] max-h-[80svh] w-full sm:aspect-[4/3] lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto lg:max-h-none">
          <div className={`absolute inset-0 transition-opacity duration-500 ${pronto ? "opacity-0" : ""}`}><Imagem id="estrutura" sizes="100vw" className="h-full w-full object-cover" /></div>
          {ligar && <div className={`absolute inset-0 transition-opacity duration-500 ${pronto ? "" : "opacity-0"}`}><Estrutura3D estado={estado} leve={leve} aoPintar={aoPintar} /></div>}
          <div className="absolute inset-0 hidden bg-linear-to-r from-aco via-aco/70 to-transparent to-55% lg:block" />
          <p className="absolute right-5 bottom-4 bg-aco/85 px-3 py-1 text-nota text-cal lg:right-16 lg:bottom-8">Ilustração de uma estrutura genérica</p>
        </div>
        <div className="moldura contents lg:relative lg:block">
          <h2 className="moldura order-1 text-titulo lg:!mx-0 lg:max-w-[6.2em] lg:!px-0">{titulo}</h2>
          <div className="moldura order-3 pt-10 lg:!mx-0 lg:max-w-[28rem] lg:!px-0">
            <ol className="border-t-2 border-zinco/40">
              {etapas.map((e, i) => (
                <li key={e.nome} className={`grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b-2 border-zinco/40 py-3 transition-[background-color,color,box-shadow] duration-200 ${fase === i ? "bg-zinco text-aco shadow-[-12px_0_0_var(--color-zinco),12px_0_0_var(--color-zinco)]" : ""}`}>
                  <span className="font-titulo text-[1.6rem] leading-none font-bold">{e.nome}</span><span>{e.texto}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"><BotaoOrcamento servico="estrutura">Pedir orçamento da estrutura</BotaoOrcamento>
              {linkPagina && <Link href="/estruturas-metalicas/" className="elo py-2 font-semibold">Ver estruturas metálicas</Link>}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
