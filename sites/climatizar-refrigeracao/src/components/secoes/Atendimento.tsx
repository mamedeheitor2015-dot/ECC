'use client';

import { useRef } from 'react';
import { useRolagem } from '@/lib/movimento';

type Montar = Parameters<typeof useRolagem>[1];

const passos = [
  { t: 'Você conta o problema', d: 'Ligue, chame no WhatsApp ou envie o formulário com aparelho, sintoma, bairro e período.' },
  { t: 'O horário é combinado', d: 'A conversa é por telefone ou WhatsApp. A visita só fica marcada depois dessa conversa.' },
  { t: 'O aparelho é avaliado', d: 'O técnico verifica o equipamento e identifica a causa do defeito.' },
  { t: 'Você decide o conserto', d: 'Peça o orçamento por escrito e autorize o serviço só depois de tirar as dúvidas.' }
];

const CANO = 'M-20 24H236Q290 24 290 78V442Q290 496 344 496H546Q600 496 600 442V78Q600 24 654 24H856Q910 24 910 78V442Q910 496 964 496H1230';

const montar: Montar = (raiz, gsap) => {
  const cor = gsap.utils.interpolate('#ff6a55', '#bfe9ff');
  raiz.querySelectorAll<SVGPathElement>('[data-cano]').forEach(c => {
    gsap.fromTo(c, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: raiz, start: 'top 72%', end: 'bottom 72%', scrub: 0.5 } });
  });
  raiz.querySelectorAll<HTMLElement>('[data-numero]').forEach((n, i) => {
    gsap.fromTo(
      n,
      { scale: 0.55, color: '#1f55ad' },
      {
        scale: 1,
        color: cor(i / 3),
        ease: 'back.out(1.6)',
        duration: 0.5,
        scrollTrigger: {
          trigger: matchMedia('(min-width: 64rem)').matches ? raiz : n,
          start: () => (matchMedia('(min-width: 64rem)').matches ? `${8 + i * 24}% 72%` : 'top 76%'),
          toggleActions: 'play none none reverse'
        }
      }
    );
  });
};

const cores = ['text-coral', 'text-[#e9a197]', 'text-[#d4c5cf]', 'text-[#bfe9ff]'];

export function Atendimento() {
  const ref = useRef<HTMLDivElement>(null);
  useRolagem(ref, montar);
  return (
    <section id="atendimento" className="bg-profundo text-gelo">
      <div className="faixa pt-10 pb-[clamp(5rem,11vw,10rem)]">
        <h2 className="max-w-[14ch] text-titulo">Do primeiro contato ao conserto</h2>
        <div ref={ref} className="relative mt-14 lg:mt-24 lg:h-[32.5rem]">
          <svg viewBox="0 0 1200 520" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 hidden size-full overflow-visible lg:block">
            <defs>
              <linearGradient id="temperatura" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1200" y2="0">
                <stop stopColor="#ff6a55" />
                <stop offset="0.45" stopColor="#d08a7a" />
                <stop offset="1" stopColor="#bfe9ff" />
              </linearGradient>
            </defs>
            <path d={CANO} stroke="#061a42" strokeWidth="18" vectorEffect="non-scaling-stroke" />
            <path data-cano d={CANO} pathLength={1} strokeDasharray="1" stroke="url(#temperatura)" strokeWidth="10" vectorEffect="none" />
          </svg>
          <svg viewBox="0 0 10 100" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute top-0 left-0 h-full w-2.5 lg:hidden">
            <defs>
              <linearGradient id="temperatura-v" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
                <stop stopColor="#ff6a55" />
                <stop offset="1" stopColor="#bfe9ff" />
              </linearGradient>
            </defs>
            <path d="M5 0V100" stroke="#061a42" strokeWidth="10" />
            <path data-cano d="M5 0V100" pathLength={1} strokeDasharray="1" stroke="url(#temperatura-v)" strokeWidth="6" />
          </svg>
          <ol className="grid gap-12 pl-9 lg:h-full lg:grid-cols-[23.5fr_26fr_25.5fr_25fr] lg:gap-0 lg:pl-0">
            {passos.map((p, i) => (
              <li key={p.t} className={`lg:flex lg:flex-col lg:pr-8 ${i ? 'lg:pl-9' : ''} ${i % 2 ? 'lg:justify-end lg:pb-16' : 'lg:pt-16'}`}>
                <span data-numero aria-hidden="true" className={`block origin-left text-[clamp(4rem,3rem+3vw,6.5rem)] leading-[0.9] font-extrabold tracking-[-0.06em] ${cores[i]}`}>
                  {i + 1}
                </span>
                <h3 className="mt-3 text-[clamp(1.4rem,1.1rem+0.9vw,1.85rem)] leading-[1.1]">{p.t}</h3>
                <p className="mt-3 max-w-[34ch] leading-snug text-brisa">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
