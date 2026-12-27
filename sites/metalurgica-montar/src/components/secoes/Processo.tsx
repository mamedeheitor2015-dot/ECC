'use client';
import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

const passos = [
  { titulo: 'Pedido', texto: 'Você envia o tipo de obra, as medidas aproximadas, a cidade e o que já tiver: croqui, foto ou planta.' },
  { titulo: 'Consultoria e projeto', texto: 'A ideia é analisada e a estrutura é definida em desenho, com medidas e ligações.' },
  { titulo: 'Fabricação', texto: 'As peças são produzidas conforme o que foi definido no projeto.' },
  { titulo: 'Montagem', texto: 'As peças seguem para o local e a estrutura é montada.' },
];

export function Processo() {
  const raiz = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.passo').forEach((p) => {
        gsap.fromTo(p.querySelector('.passo-viga'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 88%', end: 'top 45%', scrub: 0.4 } });
      });
    });
  }, { scope: raiz });

  return (
    <section ref={raiz} id="processo" data-tom="nevoa" className="bg-nevoa py-[var(--secao)]" aria-labelledby="processo-titulo">
      <div className="conteudo">
        <h2 id="processo-titulo" className="titulo-2 max-w-[13em]">Um caminho só, da conversa ao último parafuso</h2>
        <ol className="mt-16 md:mt-24">
          {passos.map((p, i) => (
            <li key={p.titulo} className="passo pb-12 last:pb-0 lg:pb-16 lg:pl-[calc(var(--i)*14%)]" style={{ '--i': i } as React.CSSProperties}>
              <div aria-hidden="true" className="relative h-5 bg-chapa">
                <div className="passo-viga absolute inset-0 origin-left border-y-[5px] border-grafite bg-aco" />
              </div>
              <div className="mt-5 grid grid-cols-[3.25rem_1fr] gap-x-4 lg:grid-cols-[6rem_20rem_1fr] lg:gap-x-8">
                <span className="titulo-2 !leading-[0.85] text-zarcao-escuro lg:row-span-2" aria-hidden="true">{i + 1}</span>
                <h3 className="titulo-3">{p.titulo}</h3>
                <p className="corrido max-lg:col-start-2 max-lg:mt-2">{p.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
