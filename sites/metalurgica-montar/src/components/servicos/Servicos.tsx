'use client';
import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

/** Pontos medidos nas próprias imagens por scripts/gerar-imagens.mjs, em % da largura e da altura. */
import pontos from './pontos.json';

const Imagem = ({ nome, alt, w, h, className = '', sizes }: { nome: string; alt: string; w: number; h: number; className?: string; sizes: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={`/imagens/${nome}.webp`} srcSet={`/imagens/${nome}-p.webp ${w / 2}w, /imagens/${nome}.webp ${w}w`} sizes={sizes} width={w} height={h} alt={alt} loading="lazy" decoding="async" className={`h-auto w-full ${className}`} />
);

function TrelicaProjeto() {
  const n = 16;
  const x = (i: number) => 60 + i * (1480 / n);
  const y = (i: number) => 150 - (1 - Math.abs(i - n / 2) / (n / 2)) * 90;
  const base = 250;
  const banzos = `M${x(0)} ${base}H${x(n)}M${x(0)} ${y(0)}L${x(n / 2)} ${y(n / 2)}L${x(n)} ${y(n)}`;
  const alma = Array.from({ length: n + 1 }, (_, i) => `M${x(i)} ${base}V${y(i)}` + (i < n ? (i < n / 2 ? `M${x(i)} ${y(i)}L${x(i + 1)} ${base}` : `M${x(i)} ${base}L${x(i + 1)} ${y(i + 1)}`) : '')).join('');
  return (
    <svg viewBox="0 0 1600 400" className="block w-full max-md:w-[170%] max-md:max-w-none" role="img" aria-label="Ilustração de uma treliça que passa do desenho em linhas à peça pronta">
      <clipPath id="corte-projeto"><rect className="projeto-corte" x="0" y="0" width="1600" height="300" /></clipPath>
      <g fill="none" className="stroke-grafite" strokeWidth="1.5">
        <path d={banzos + alma} />
        <path d={`M${x(0)} ${base + 20}V345M${x(n)} ${base + 20}V345M${x(0)} 330H${x(n)}`} />
        {Array.from({ length: n + 1 }, (_, i) => <path key={i} d={`M${x(i) - 7} 337L${x(i) + 7} 323`} />)}
        <path d={`M20 150V250M8 150H32M8 250H32`} />
        <path d={`M${x(n / 2)} 20V370`} strokeDasharray="22 6 4 6" className="stroke-aco" />
      </g>
      <g clipPath="url(#corte-projeto)" fill="none" strokeLinejoin="round">
        <path d={alma} className="stroke-aco" strokeWidth="9" />
        <path d={banzos} className="stroke-grafite" strokeWidth="17" />
      </g>
      <path className="projeto-guia stroke-zarcao" d="M1600 0V300" strokeWidth="5" />
    </svg>
  );
}

const chamadas = [
  { k: 'pilar', nome: 'Pilar', lado: 'd' },
  { k: 'enrijecedor', nome: 'Enrijecedor', lado: 'e' },
  { k: 'placa', nome: 'Placa de base', lado: 'd' },
  { k: 'chumbador', nome: 'Chumbador', lado: 'd' },
] as const;

export function Servicos() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const linha = (alvo: string, start = 'top 82%', end = 'center 48%') => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: alvo, start, end, scrub: 0.6 } });

      linha('.s-projetos')
        .fromTo('.projeto-corte', { attr: { width: 0 } }, { attr: { width: 1600 } })
        .fromTo('.projeto-guia', { x: -1600 }, { x: 0 }, 0)
        .to('.projeto-guia', { opacity: 0, duration: 0.05 });

      linha('.s-consultoria', 'top 70%', 'center 55%')
        .fromTo('.chamada-linha', { scaleX: 0 }, { scaleX: 1, stagger: 0.2, duration: 0.4 })
        .fromTo('.chamada-nome', { opacity: 0 }, { opacity: 1, stagger: 0.2, duration: 0.2 }, 0.25);

      const [a, b] = [pontos.viga.a, pontos.viga.b];
      linha('.viga', 'top 48%', 'bottom 50%')
        .fromTo('.viga', { xPercent: 9 }, { xPercent: 0, duration: 1 }, 0)
        .fromTo('.solda', { left: `${a[0]}%`, top: `${a[1]}%` }, { left: `${b[0]}%`, top: `${b[1]}%`, duration: 0.8 }, 0.1)
        .fromTo('.solda', { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.1)
        .to('.solda', { opacity: 0, duration: 0.08 }, 0.9)
        .fromTo('.faisca', { rotation: -14, scale: 0.7 }, { rotation: 22, scale: 1.15, stagger: 0.03, duration: 0.12, repeat: 5, yoyo: true }, 0.1);

      linha('.s-montagem', 'top 72%', 'center 42%').fromTo('.icada', { yPercent: -30 }, { yPercent: 0, ease: 'power1.out' });

      const curso = [pontos['portao-fixo'].fim[0] - pontos['portao-fixo'].o[0], pontos['portao-fixo'].fim[1] - pontos['portao-fixo'].o[1]];
      linha('.s-serralheria', 'top 60%', 'center 38%').fromTo('.folha', { xPercent: curso[0], yPercent: curso[1] }, { xPercent: 0, yPercent: 0, ease: 'power1.inOut' });
    });
  }, { scope: raiz });

  return (
    <section ref={raiz} id="servicos" aria-labelledby="servicos-titulo">
      <div data-tom="claro" className="s-projetos overflow-hidden bg-chapa pt-[var(--secao)]">
        <div className="conteudo">
          <h2 id="servicos-titulo" className="titulo-2 max-w-[12em]">O que a Montar faz pela sua obra</h2>
        </div>
        <div className="mt-14 md:mt-20 md:px-[var(--margem)]"><TrelicaProjeto /></div>
        <div className="conteudo mt-6 pb-24 md:mt-2 md:pb-36">
          <h3 className="titulo-2 !text-[clamp(1.8rem,3.6vw,3.75rem)]">Projetos</h3>
          <p className="corrido mt-4">A estrutura existe primeiro no papel. É no projeto que vãos, alturas e ligações ganham medida, antes de o aço ser cortado.</p>
        </div>
      </div>

      <div data-tom="nevoa" className="s-consultoria overflow-hidden bg-nevoa">
        <div className="conteudo grid items-end gap-10 pt-20 md:grid-cols-12 md:pt-28">
          <div className="md:col-span-4 md:pb-32">
            <h3 className="titulo-2 !text-[clamp(1.8rem,3.6vw,3.75rem)]">Consultoria técnica</h3>
            <p className="corrido mt-4">Uma obra em aço se decide nos encontros: onde o pilar toca o concreto, onde uma barra encontra a outra. A consultoria ajuda a definir o tipo de estrutura e como ela se apoia.</p>
          </div>
          <div className="relative md:col-span-8 lg:col-span-7 lg:col-start-6">
            <Imagem nome="ligacao" w={1500} h={1500} sizes="(min-width: 48rem) 58vw, 92vw" alt="Ilustração da base de um pilar metálico, com placa, chumbadores e bloco de concreto" className="esmaecer-base" />
            {chamadas.map((c) => {
              const [x, y] = pontos.ligacao[c.k];
              const dir = c.lado === 'd';
              return (
                <span key={c.k} className={`absolute flex items-center gap-1 md:gap-2 ${dir ? '' : 'flex-row-reverse -translate-x-full'}`} style={{ left: `${x}%`, top: `${y}%` }}>
                  <span className={`chamada-linha block h-0.5 bg-grafite ${dir ? 'w-[clamp(0.5rem,5vw,7rem)] max-md:w-2 origin-left' : 'w-[clamp(0.75rem,3vw,3rem)] origin-right'}`} />
                  <span className="chamada-nome whitespace-nowrap bg-grafite px-1.5 py-1 text-[0.8125rem] font-medium leading-tight text-nevoa md:px-2 md:text-base">{c.nome}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div data-tom="escuro" className="s-fabricacao overflow-hidden bg-grafite pb-24 pt-24 text-nevoa md:pb-36 md:pt-32">
        <div className="conteudo md:grid md:grid-cols-12">
          <div className="md:col-span-6">
            <h3 className="titulo-2 !text-[clamp(1.8rem,3.6vw,3.75rem)]">Fabricação</h3>
            <p className="corrido mt-4">O desenho vira peça. Perfis e chapas são cortados, furados e unidos conforme o projeto, para chegar à obra na medida de montar.</p>
          </div>
        </div>
        <div className="viga relative mt-10 w-[190%] md:ml-[14%] md:mt-0 md:w-[104%]">
          <Imagem nome="viga" w={2400} h={1080} sizes="(min-width: 48rem) 104vw, 190vw" alt="Ilustração de uma viga de perfil I com chapa de ligação sendo soldada" />
          <span className="solda pointer-events-none absolute opacity-0" aria-hidden="true">
            <span className="absolute -left-40 -top-40 size-80 rounded-full bg-[radial-gradient(circle,rgb(255_240_215/0.95)_0,rgb(255_150_60/0.55)_9%,rgb(242_106_33/0.18)_34%,transparent_68%)] mix-blend-screen" />
            <svg className="absolute -left-24 -top-24 size-48 overflow-visible" viewBox="-100 -100 200 200">
              {[8, 47, 95, 133, 168, 215, 262, 310, 338].map((g, i) => (
                <g key={g} transform={`rotate(${g})`}><path className="faisca" d={`M14 0Q${40 + i * 5} ${6 + i} ${64 + (i % 4) * 22} ${18 + (i % 3) * 12}`} fill="none" stroke="#ffd9a8" strokeWidth={i % 2 ? 1.4 : 2.2} strokeLinecap="round" /></g>
              ))}
            </svg>
          </span>
        </div>
      </div>

      <div data-tom="claro" className="s-montagem overflow-hidden bg-chapa">
        <div className="conteudo grid gap-6 pt-20 md:grid-cols-12 md:pt-0">
          <div className="relative overflow-hidden max-md:order-2 md:col-span-8 md:-ml-[6%]">
            <Imagem nome="icamento-fixo" w={1500} h={1500} sizes="(min-width: 48rem) 66vw, 92vw" alt="Ilustração de uma treliça sendo descida por cabos sobre dois pilares" />
            <Imagem nome="icamento-movel" w={1500} h={1500} sizes="(min-width: 48rem) 66vw, 92vw" alt="" className="icada absolute inset-0" />
          </div>
          <div className="md:col-span-4 md:self-center">
            <h3 className="titulo-2 !text-[clamp(1.8rem,3.6vw,3.75rem)]">Montagem</h3>
            <p className="corrido mt-4">No local, cada parte vai para o seu lugar: pilar no prumo, treliça apoiada, ligação fechada. É quando a obra aparece.</p>
          </div>
        </div>
      </div>

      <div data-tom="nevoa" className="s-serralheria overflow-hidden bg-nevoa pb-20 pt-20 md:pb-32 md:pt-28">
        <div className="conteudo grid gap-4 md:grid-cols-12 md:items-end">
          <h3 className="titulo-2 !text-[clamp(1.8rem,3.6vw,3.75rem)] md:col-span-5">Serralheria</h3>
          <p className="corrido md:col-span-5 md:col-start-8">Nem todo trabalho em metal é um galpão. A serralheria atende as peças sob medida, na escala do detalhe.</p>
        </div>
        <div className="relative mx-auto mt-6 w-[150%] max-w-[104rem] max-md:-ml-[8%] md:w-[92%]">
          <Imagem nome="portao-fixo" w={2400} h={1150} sizes="(min-width: 48rem) 92vw, 150vw" alt="Ilustração de um portão metálico de correr que se fecha" />
          <Imagem nome="portao-movel" w={2400} h={1150} sizes="(min-width: 48rem) 92vw, 150vw" alt="" className="folha absolute inset-0" />
        </div>
      </div>
    </section>
  );
}
