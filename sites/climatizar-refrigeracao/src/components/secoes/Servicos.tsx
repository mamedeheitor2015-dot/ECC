import { EloAgendar } from '@/components/Agenda';
import { Condensadora } from '@/components/ui/Condensadora';
import { Geladeira } from '@/components/ui/Geladeira';

export function Servicos() {
  return (
    <section id="servicos" className="faixa pt-12 pb-[clamp(5rem,11vw,10rem)] lg:pt-20">
      <h2 className="max-w-[16ch] text-titulo text-profundo">Consertamos o que mantém sua casa e seu comércio frios.</h2>

      <div className="mt-12 grid gap-5 lg:mt-20 lg:grid-cols-12 lg:gap-6">
        <article className="grid overflow-clip rounded-bloco bg-geada sm:grid-cols-2 lg:col-span-7 lg:min-h-[44rem]">
          <div className="flex flex-col justify-between gap-8 p-6 sm:p-9 lg:p-12">
            <div>
              <h3 className="text-subtitulo text-profundo">Conserto de refrigeradores</h3>
              <p className="mt-4 max-w-[34ch] text-guia leading-snug">Parou de gelar, vaza água, faz barulho ou o motor não descansa: descreva o que mudou e agende a avaliação.</p>
            </div>
            <EloAgendar aparelho="refrigerador" className="botao botao-azul self-start">
              Agendar para refrigerador
            </EloAgendar>
          </div>
          <div className="flex items-end justify-center px-6 pt-4 sm:pt-20">
            <div className="-mb-[18%] w-[min(15rem,58%)] translate-x-[18%] sm:w-[82%] sm:translate-x-[4%] lg:w-[88%]">
              <Geladeira />
            </div>
          </div>
        </article>

        <article className="flex flex-col justify-between gap-10 overflow-clip rounded-bloco bg-profundo p-6 text-gelo sm:p-9 lg:col-span-5 lg:mt-28 lg:p-12">
          <div className="-mt-2 -mr-16 sm:-mr-28 lg:-mr-32">
            <Condensadora />
          </div>
          <div>
            <h3 className="text-subtitulo">Conserto de ar-condicionado</h3>
            <p className="mt-4 max-w-[36ch] text-guia leading-snug text-geada">
              Liga e não gela, pinga, solta cheiro ou nem liga: conte o sintoma e o bairro para combinar o atendimento.
            </p>
            <EloAgendar aparelho="ar-condicionado" className="botao botao-coral mt-8">
              Agendar para ar-condicionado
            </EloAgendar>
          </div>
        </article>
      </div>
    </section>
  );
}
