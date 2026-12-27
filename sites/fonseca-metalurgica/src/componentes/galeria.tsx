"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { ImagemId } from "@/dados/imagens";
import { BotaoOrcamento } from "./botao";
import { Imagem } from "./imagem";

const filtros = ["Tudo", "Inox", "Churrasqueiras", "Lixeiras"] as const;
type Filtro = (typeof filtros)[number];
const itens: { id: ImagemId; grupo: Filtro; nome: string; tudo: string; formato: string }[] = [
  { id: "inox-tubo", grupo: "Inox", nome: "Tubos de inox unidos por solda", tudo: "lg:col-span-8", formato: "aspect-[3/2]" },
  { id: "lixeira", grupo: "Lixeiras", nome: "Lixeira de calçada com pé central", tudo: "lg:col-span-4 lg:mt-24", formato: "aspect-[4/5]" },
  { id: "churrasqueira", grupo: "Churrasqueiras", nome: "Churrasqueira com grelha e prateleira", tudo: "lg:col-span-5 lg:-mt-10", formato: "aspect-square" },
  { id: "churrasqueira-grelha", grupo: "Churrasqueiras", nome: "Grelha de barras sobre a brasa", tudo: "lg:col-span-7 lg:mt-14", formato: "aspect-[3/2]" },
  { id: "inox-chapa", grupo: "Inox", nome: "Chapa de inox dobrada", tudo: "lg:col-span-4 lg:col-start-2", formato: "aspect-[4/5]" },
  { id: "lixeira-grade", grupo: "Lixeiras", nome: "Tela soldada na moldura do cesto", tudo: "lg:col-span-5 lg:col-start-7 lg:mt-20", formato: "aspect-square" },
];

export function Galeria() {
  const [filtro, setFiltro] = useState<Filtro>("Tudo");
  const reduz = useReducedMotion();
  const lista = itens.filter((i) => filtro === "Tudo" || i.grupo === filtro);
  return (
    <section id="inox" className="dobra bg-cal py-secao">
      <div className="moldura">
        <div className="grade items-end gap-y-6">
          <h2 className="col-span-12 text-titulo lg:col-span-8">Inox, churrasqueiras e lixeiras.</h2>
          <p className="col-span-12 max-w-[32em] lg:col-span-4">Peça pequena também é serviço de metalúrgica. Diga onde vai ficar e para que serve.</p>
        </div>
        <div role="group" aria-label="Filtrar por serviço" className="mt-9 flex flex-wrap gap-2">
          {filtros.map((f) => (
            <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}
              className={`min-h-12 border-2 border-azul px-4 font-titulo text-[1.25rem] font-semibold transition-colors duration-150 md:px-5 ${filtro === f ? "bg-azul text-cal" : "text-azul hover:bg-azul/12"}`}>{f}</button>
          ))}
        </div>
        <p className="sr-only" role="status">{lista.length} imagens em {filtro}.</p>
        <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-12 lg:items-start">
          <AnimatePresence mode="popLayout" initial={false}>
            {lista.map((i, n) => (
              <motion.li key={i.id} layout={reduz ? false : "position"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.32, ease: [0.3, 0, 0.1, 1] }}
                className={`${filtro === "Tudo" ? i.tudo : n ? "lg:col-span-5" : "lg:col-span-7"}`}>
                <figure>
                  <Imagem id={i.id} sizes="(min-width: 1024px) 60vw, (min-width: 640px) 50vw, 100vw" className={`w-full object-cover ${filtro === "Tudo" ? `max-lg:sm:aspect-square ${i.formato}` : "aspect-[5/4] lg:aspect-auto lg:h-[36rem]"}`} />
                  <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4"><span className="font-semibold">{i.nome}</span><span className="text-nota text-grafite">Ilustração</span></figcaption>
                </figure>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <div className="mt-12"><BotaoOrcamento servico="inox">Pedir orçamento da peça</BotaoOrcamento></div>
      </div>
    </section>
  );
}
