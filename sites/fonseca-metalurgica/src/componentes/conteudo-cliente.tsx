"use client";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { duvidas, obras } from "@/dados/conteudo-cliente";

/** Obras reais. Fica fora da página até a empresa ceder as fotos (src/dados/conteudo-cliente.ts). */
export function Obras() {
  const [filtro, setFiltro] = useState("Todas");
  if (!obras.length) return null;
  const servicos = ["Todas", ...new Set(obras.map((o) => o.servico))];
  return (
    <section id="obras" className="dobra bg-cal py-secao">
      <div className="moldura">
        <h2 className="text-titulo">Obras feitas pela Fonseca.</h2>
        <div role="group" aria-label="Filtrar obras" className="mt-8 flex flex-wrap gap-2">
          {servicos.map((s) => <button key={s} type="button" aria-pressed={s === filtro} onClick={() => setFiltro(s)} className={`min-h-12 border-2 border-azul px-5 font-titulo text-[1.25rem] font-semibold ${s === filtro ? "bg-azul text-cal" : "text-azul"}`}>{s}</button>)}
        </div>
        <ul className="mt-8 gap-6 sm:columns-2 lg:columns-3">
          {obras.filter((o) => filtro === "Todas" || o.servico === filtro).map((o) => (
            <li key={o.foto} className="mb-6 break-inside-avoid"><figure><img src={o.foto} width={o.largura} height={o.altura} alt={o.descricao} loading="lazy" className="w-full" /><figcaption className="mt-2">{o.descricao}</figcaption></figure></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Dúvidas frequentes. Só aparece com respostas dadas pelo cliente. */
export function Duvidas() {
  const [aberta, setAberta] = useState<number | null>(0);
  if (!duvidas.length) return null;
  return (
    <section id="duvidas" className="dobra bg-zinco py-secao">
      <div className="moldura grade gap-y-8">
        <h2 className="col-span-12 text-titulo lg:col-span-5">Dúvidas de balcão.</h2>
        <ul className="col-span-12 border-t-2 border-aco lg:col-span-6 lg:col-start-7">
          {duvidas.map((d, i) => (
            <li key={d.pergunta} className="border-b-2 border-aco">
              <h3><button type="button" aria-expanded={aberta === i} aria-controls={`d-${i}`} onClick={() => setAberta(aberta === i ? null : i)} className="flex w-full justify-between gap-4 py-5 text-left font-titulo text-[1.6rem] font-bold">{d.pergunta}<Plus aria-hidden className={`shrink-0 transition-transform ${aberta === i ? "rotate-45" : ""}`} /></button></h3>
              <AnimatePresence initial={false}>{aberta === i && <motion.div id={`d-${i}`} initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden"><p className="pb-6">{d.resposta}</p></motion.div>}</AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
