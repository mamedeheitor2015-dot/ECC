"use client";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { sinais, type SinalId } from "@/dados/servicos";
import { linkWhatsapp, mensagemConserto } from "@/lib/whatsapp";

const t = { fill: "none", stroke: "currentColor", strokeWidth: 3 } as const;
const desenhos: Record<SinalId, React.ReactNode> = {
  barulho: <><g className="g-barulho" {...t}><rect x="6" y="18" width="24" height="24" /><circle cx="18" cy="30" r="6" /></g><g className="g-barulho" {...t}><path d="M38 24l5 6-5 6M47 18l9 12-9 12" /></g></>,
  trava: <><path {...t} d="M4 48h56" /><g className="g-trava" {...t}><path d="M6 14h28v28H6zM15 14v28M25 14v28" /></g></>,
  controle: <><rect {...t} x="8" y="26" width="18" height="30" /><path {...t} d="M17 34v6" /><g className="g-controle" {...t}><path d="M30 24a12 12 0 0 0-10-8" /></g><g className="g-controle" {...t}><path d="M42 24A24 24 0 0 0 22 5" /></g></>,
  ferrugem: <><path {...t} d="M4 20h56" className="g-ferrugem" /><path {...t} d="M4 44h56" className="g-ferrugem" /><path {...t} d="M12 20v24M26 20v24M40 20v24M54 20v24" /></>,
};

export function Sinais() {
  const [id, setId] = useState<SinalId>("barulho");
  const mensagem = mensagemConserto(id);
  return (
    <section id="conserto" className="dobra bg-azul py-secao text-cal [--foco:var(--color-cal)]">
      <div className="moldura grade gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <h2 className="text-titulo">O portão avisou? Resolva antes que ele pare.</h2>
          <p className="mt-6 max-w-[30em] text-[1.2rem]">Conte o que está acontecendo e envie uma foto pelo WhatsApp.</p>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <fieldset>
            <legend className="font-titulo text-subtitulo font-bold">Quatro sinais de que seu portão pede revisão</legend>
            <div className="mt-6 border-t-2 border-cal/40">
              {sinais.map((s) => (
                <label key={s.id} data-escolhido={id === s.id} className={`flex cursor-pointer items-center gap-5 border-b-2 border-cal/40 py-4 transition-[background-color,color,padding] duration-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-cal ${id === s.id ? "bg-cal px-4 text-azul" : "hover:bg-azul-2 hover:px-3"}`}>
                  <input type="radio" name="sinal" value={s.id} checked={id === s.id} onChange={() => setId(s.id)} className="sr-only" />
                  <svg viewBox="0 0 64 60" className="h-13 w-14 shrink-0" aria-hidden>{desenhos[s.id]}</svg>
                  <span><span className="block font-titulo text-[1.65rem] leading-[1.05] font-bold">{s.titulo}</span><span className={`mt-1 block ${id === s.id ? "text-aco" : ""}`}>{s.detalhe}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-8 bg-azul-2 p-5 md:p-7">
            <p className="font-semibold">Sua mensagem vai assim:</p>
            <p className="mt-2 min-h-[3.1em] text-[1.2rem]" aria-live="polite">{mensagem}</p>
            <a href={linkWhatsapp(mensagem)} target="_blank" rel="noopener" className="botao botao-zinco mt-5 max-sm:w-full"><MessageCircle size={22} aria-hidden className="shrink-0" />Enviar no WhatsApp</a>
            <p className="mt-4 text-nota">Depois que a conversa abrir, anexe a foto do portão.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
