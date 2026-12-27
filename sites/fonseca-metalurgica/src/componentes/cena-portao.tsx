"use client";
import { Eye, EyeOff, Move3d, ScanSearch } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { telaLeve, usePerto } from "@/cenas/comum";
import type { PecaId, Vista } from "@/cenas/portao-3d";
import { Imagem } from "./imagem";

const Portao3D = dynamic(() => import("@/cenas/portao-3d"), { ssr: false });

const pecas: { id: PecaId; nome: string; texto: string }[] = [
  { id: "motor", nome: "Motor", texto: "Recebe o comando e gira a engrenagem." },
  { id: "cremalheira", nome: "Cremalheira", texto: "A régua dentada presa no portão. A engrenagem empurra os dentes." },
  { id: "trilho", nome: "Trilho", texto: "Mantém o portão na linha. Sujeira e ferrugem aqui fazem ele travar." },
  { id: "roldana", nome: "Roldana", texto: "Leva o peso do portão e rola sobre o trilho." },
];

export function CenaPortao({ titulo = "Um botão, quatro peças trabalhando.", nivel: Titulo = "h2" }: { titulo?: string; nivel?: "h2" | "h3" }) {
  const palco = useRef<HTMLDivElement>(null), rotulos = useRef<HTMLDivElement>(null);
  const ligar = usePerto(palco);
  const [leve, setLeve] = useState(true);
  const [pronto, setPronto] = useState(false);
  const [aberto, setAberto] = useState(false), [corte, setCorte] = useState(false), [vista, setVista] = useState<Vista>("geral");
  useEffect(() => setLeve(telaLeve()), []);
  const aoMover = useCallback(() => {}, []), aoPintar = useCallback(() => setPronto(true), []);
  const ver = (id: PecaId) => { setVista(vista === id ? "geral" : id); if (id === "motor") setCorte(true); };

  return (
    <section id="portoes" className="dobra overflow-clip bg-zinco py-secao">
      <div className="moldura grade items-end gap-y-5">
        <Titulo className="col-span-12 text-titulo lg:col-span-7">{titulo}</Titulo>
        <p className="col-span-12 max-w-[36em] lg:col-span-4 lg:col-start-9 lg:pb-2">Aperte abrir e veja o caminho do movimento: o motor gira, a engrenagem puxa a cremalheira e o portão corre pelo trilho.</p>
      </div>

      <div ref={palco} data-palco3d className="relative mt-6 aspect-[4/5] max-h-[78svh] w-full sm:aspect-[4/3] lg:mt-0 lg:aspect-auto lg:h-[70svh] lg:min-h-[32rem]">
        <div className={`absolute inset-0 transition-opacity duration-500 ${pronto ? "opacity-0" : ""}`} aria-hidden={pronto}><Imagem id="portao-cena" sizes="(min-width: 1024px) 100vw, 200vw" className="h-full w-full object-cover" /></div>
        {ligar && (
          <div className={`borda-suave absolute inset-0 cursor-grab transition-opacity duration-500 active:cursor-grabbing ${pronto ? "" : "opacity-0"}`}>
            <Portao3D aberto={aberto} corte={corte} vista={vista} leve={leve} rotulos={rotulos} aoMover={aoMover} aoPintar={aoPintar} />
          </div>
        )}
        <div ref={rotulos} className={`pointer-events-none absolute inset-0 overflow-hidden ${pronto ? "" : "hidden"}`} aria-hidden>
          {pecas.map((p) => (
            <span key={p.id} data-peca={p.id} className={`absolute top-0 left-0 transition-opacity duration-200 ${vista !== "geral" && vista !== p.id ? "!opacity-0" : ""}`}>
              <span className="absolute -top-1 -left-1 size-2 bg-azul" />
              <span className={`absolute left-0 w-0.5 -translate-x-1/2 bg-azul ${p.id === "trilho" ? "top-0 h-9" : "bottom-0 h-9"}`} />
              <span className={`absolute left-0 -translate-x-1/2 bg-azul px-2 py-0.5 font-titulo text-[1.125rem] font-semibold whitespace-nowrap text-cal ${p.id === "trilho" ? "top-9" : "bottom-9"} ${p.id === "roldana" && vista === "geral" ? "hidden" : ""}`}>{p.nome}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="moldura">
        <div className="flex flex-wrap items-center gap-4">
          {ligar && <>
            <button type="button" className="botao botao-azul min-w-[11.5rem]" aria-pressed={aberto} onClick={() => { setAberto(!aberto); }}>{aberto ? "Fechar o portão" : "Abrir o portão"}</button>
            <button type="button" className="botao botao-aco" aria-pressed={corte} onClick={() => setCorte(!corte)}>{corte ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}{corte ? "Pôr a tampa do motor" : "Ver o motor por dentro"}</button>
            {vista !== "geral" && <button type="button" className="botao botao-aco" onClick={() => setVista("geral")}><ScanSearch size={20} aria-hidden />Ver o portão inteiro</button>}
          </>}
          <p className="flex flex-wrap items-center gap-x-3 text-nota text-aco">{ligar && <span className="flex items-center gap-2"><Move3d size={18} aria-hidden />Arraste para girar.</span>}<span>Ilustração de um portão deslizante genérico.</span></p>
          <p className="sr-only" role="status">{ligar ? `Portão ${aberto ? "aberto" : "fechado"}.` : ""}</p>
        </div>
        <ul className="mt-10 grid gap-x-6 border-t-2 border-aco sm:grid-cols-2 lg:grid-cols-4">
          {pecas.map((p) => (
            <li key={p.id} className="border-b-2 border-aco/25 lg:border-b-0">
              {ligar ? (
                <button type="button" aria-pressed={vista === p.id} onClick={() => ver(p.id)} className="group h-full w-full py-5 text-left">
                  <span className={`inline-block font-titulo text-subtitulo font-bold transition-[background-color,color,padding] duration-200 ${vista === p.id ? "bg-azul px-3 text-cal" : "underline decoration-aco/30 decoration-2 underline-offset-8 group-hover:decoration-azul group-hover:decoration-4"}`}>{p.nome}</span>
                  <span className="mt-3 block max-w-[24em]">{p.texto}</span>
                </button>
              ) : <div className="py-5"><h3 className="text-subtitulo">{p.nome}</h3><p className="mt-3 max-w-[24em]">{p.texto}</p></div>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
