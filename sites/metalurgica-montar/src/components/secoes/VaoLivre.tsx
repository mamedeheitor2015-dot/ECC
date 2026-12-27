'use client';
import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

const Coluna = () => (
  <span aria-hidden="true" className="flex w-[3.4vw] shrink-0 justify-between bg-grafite/45"><span className="w-[24%] bg-grafite" /><span className="w-[24%] bg-grafite" /></span>
);

/** A palavra se alarga e empurra os pilares: o próprio texto demonstra o conceito. */
export function VaoLivre() {
  const raiz = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.portico-palavra', { fontStretch: '62%' }, { fontStretch: '125%', ease: 'none', scrollTrigger: { trigger: raiz.current, start: 'top 75%', end: 'center 50%', scrub: 0.5 } });
    });
  }, { scope: raiz });

  return (
    <section ref={raiz} data-tom="zarcao" className="overflow-hidden bg-zarcao py-[var(--secao)] text-grafite" aria-labelledby="vao-titulo">
      <div className="text-center">
        <div className="portico">
          <span aria-hidden="true" className="absolute -inset-x-[1.6vw] top-0 h-[2.6vw] border-y-[0.6vw] border-grafite bg-[#8f3d12]" />
          <Coluna />
          <h2 id="vao-titulo" className="portico-palavra">Vão livre</h2>
          <Coluna />
        </div>
        <div className="mx-auto h-[0.7vw] w-[96%] bg-grafite" aria-hidden="true" />
      </div>
      <div className="conteudo mt-12 grid gap-6 md:mt-16 md:grid-cols-12">
        <p className="titulo-3 md:col-span-5 md:col-start-2">É a distância entre um apoio e outro.</p>
        <p className="corrido font-medium md:col-span-5">Quanto maior o vão, mais espaço sem pilar no caminho de máquinas, prateleiras, carros e pessoas. É uma das primeiras medidas que ajudam a pensar a sua obra.</p>
      </div>
    </section>
  );
}
