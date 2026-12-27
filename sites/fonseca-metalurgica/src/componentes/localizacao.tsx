"use client";
import { MapPin, Navigation } from "lucide-react";
import { useState } from "react";
import { empresa, linkMapaEmbutido, linkRota } from "@/dados/empresa";

/** O mapa do Google só é carregado quando a pessoa pede: página mais leve e sem cookies antes da hora. */
export function Localizacao() {
  const [mapa, setMapa] = useState(false);
  return (
    <section id="onde" className="dobra bg-azul text-cal [--foco:var(--color-cal)]">
      <div className="moldura grade gap-y-10 py-16 lg:py-24">
        <address className="col-span-12 not-italic lg:col-span-8">
          <h2 className="font-titulo text-subtitulo">A oficina fica aqui</h2>
          <p className="mt-3 font-titulo text-[clamp(2.4rem,1.6rem+3.4vw,5rem)] leading-[0.98] font-bold">{empresa.rua}</p>
          <p className="mt-4 text-[1.2rem]">{empresa.bairro}, {empresa.cidade}, {empresa.uf}, CEP {empresa.cep}</p>
        </address>
        <div className="col-span-12 flex flex-wrap items-end gap-4 lg:col-span-4 lg:justify-end">
          <a href={linkRota} target="_blank" rel="noopener" className="botao botao-zinco"><Navigation size={20} aria-hidden />Traçar rota</a>
          {!mapa && <button type="button" className="botao botao-aco" onClick={() => setMapa(true)}><MapPin size={20} aria-hidden />Ver o mapa aqui</button>}
        </div>
      </div>
      {mapa && <iframe src={linkMapaEmbutido} title={`Mapa: ${empresa.nome}, ${empresa.rua}`} className="h-[26rem] w-full border-0 bg-zinco lg:h-[34rem]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
    </section>
  );
}
