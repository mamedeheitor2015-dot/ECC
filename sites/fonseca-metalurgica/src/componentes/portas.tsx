import Link from "next/link";
import { BotaoOrcamento } from "./botao";
import { Imagem } from "./imagem";

export function Portas() {
  return (
    <section id="portas" className="dobra overflow-clip bg-cal pb-secao">
      <div className="lg:relative">
        <figure className="lg:ml-[16.6%]"><Imagem id="fachada" sizes="(min-width: 1024px) 84vw, 100vw" className="aspect-[4/5] w-full object-cover object-[38%_50%] sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[56rem]" /></figure>
        <div className="moldura lg:absolute lg:inset-x-0 lg:bottom-0">
          <h2 className="relative -mt-14 mr-6 bg-cal pt-7 pr-6 text-titulo max-lg:-ml-5 max-lg:pl-5 md:max-lg:-ml-10 md:max-lg:pl-10 lg:mt-0 lg:w-[47%] lg:pt-10 lg:pr-10">A primeira coisa que o seu cliente vê abrir.</h2>
        </div>
      </div>
      <div className="moldura grade mt-8 gap-y-8 lg:mt-12">
        <p className="col-span-12 text-[1.25rem] leading-[1.5] lg:col-span-5">A porta de enrolar protege o comércio à noite e some de manhã. As lâminas sobem encaixadas nas guias e enrolam no alto do vão, sem ocupar calçada nem salão.</p>
        <div className="col-span-12 lg:col-span-5 lg:col-start-8">
          <p>Para pedir o orçamento, meça a largura e a altura do vão. Se der, mande também uma foto de frente.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4"><BotaoOrcamento servico="porta-de-enrolar">Pedir orçamento da porta</BotaoOrcamento><Link href="/portas-de-enrolar/" className="elo py-2 font-semibold text-azul">Ver como a porta funciona</Link></div>
          <p className="mt-6 text-nota text-grafite">Imagem: ilustração.</p>
        </div>
      </div>
    </section>
  );
}
