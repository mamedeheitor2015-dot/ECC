'use client';

import { AnimatePresence, m } from 'motion/react';
import { MessageCircle, Phone } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EloAgendar } from '@/components/Agenda';
import { criarControle } from '@/components/cena/controle';
import { empresa, whatsappGeral } from '@/content/empresa';
import { pecas, type PecaId } from '@/content/pecas';
import { carregarGsap, molas } from '@/lib/movimento';
import posterAberto from '../../../public/cena/aberto.webp';
import posterMontado from '../../../public/cena/montado.webp';

const Cena = dynamic(() => import('@/components/cena/Cena'), { ssr: false });
const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Navegador = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/** Movimento reduzido, economia de dados, pouca memória ou falta de WebGL ficam com a versão estática. */
function aceita3D(forcar: boolean) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (innerHeight < 560) return false; // celular deitado: o palco fixo não comporta o texto
  if (forcar) return true;
  const n = navigator as Navegador;
  if (n.connection?.saveData || (n.deviceMemory ?? 8) < 3 || (n.hardwareConcurrency ?? 8) < 4) return false;
  return true;
}

/** Criar um contexto custa caro: só é testado na hora de carregar a cena. */
function temWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Chama `f` no primeiro gesto do visitante ou depois de um respiro com a página já carregada. */
function aoSossegar(f: () => void) {
  let feito = false;
  let relogio = 0;
  const gestos = ['pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'] as const;
  const ir = () => {
    if (feito) return;
    feito = true;
    limpar();
    f();
  };
  const esperar = () => (relogio = window.setTimeout(ir, 3500));
  const limpar = () => {
    clearTimeout(relogio);
    removeEventListener('load', esperar);
    for (const g of gestos) removeEventListener(g, ir);
  };
  for (const g of gestos) addEventListener(g, ir, { passive: true, once: true });
  if (document.readyState === 'complete') esperar();
  else addEventListener('load', esperar, { once: true });
  return () => {
    feito = true;
    limpar();
  };
}

export function Palco() {
  const secao = useRef<HTMLElement>(null);
  const controle = useRef(criarControle()).current;
  const [modo, setModo] = useState<'estatico' | '3d'>('estatico');
  const [carregar, setCarregar] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [visivel, setVisivel] = useState(true);
  const [forcar, setForcar] = useState(false);
  const [fase, setFase] = useState<'montado' | 'aberto'>('montado');
  const [peca, setPeca] = useState<PecaId>('serpentina');

  useLayout(() => {
    const f = new URLSearchParams(location.search).get('cena') === '3d';
    setForcar(f);
    if (aceita3D(f)) setModo('3d');
    // Quem ligar a redução de movimento com a página aberta passa para a versão estática.
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const troca = () => setModo(aceita3D(f) ? '3d' : 'estatico');
    mq.addEventListener('change', troca);
    return () => mq.removeEventListener('change', troca);
  }, []);

  // O palco 3D é mais alto que o estático: refaz o destino de links como /#agendamento.
  useEffect(() => {
    if (modo === '3d' && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, [modo]);

  useEffect(() => (modo === '3d' ? aoSossegar(() => (temWebGL() ? setCarregar(true) : setFalhou(true))) : undefined), [modo]);

  useEffect(() => {
    controle.selecionada = peca;
  }, [controle, peca]);

  useEffect(() => {
    const el = secao.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = secao.current;
    if (modo !== '3d' || !el) return;
    let ativo = true;
    let desfazer = () => {};
    carregarGsap().then(({ gsap }) => {
      if (!ativo) return;
      const linha = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.7 } });
      linha.to({}, { duration: 0.08 });
      linha.to(controle, {
        abertura: 1,
        duration: 0.62,
        ease: 'sine.inOut',
        onUpdate: () => {
          el.style.setProperty('--e', controle.abertura.toFixed(4));
          setFase(controle.abertura > 0.65 ? 'aberto' : 'montado');
        }
      });
      linha.to({}, { duration: 0.3 });
      desfazer = () => {
        linha.scrollTrigger?.kill();
        linha.kill();
        controle.abertura = 0;
        el.style.removeProperty('--e');
      };
    });
    return () => {
      ativo = false;
      desfazer();
    };
  }, [modo, controle]);

  const aoIniciar = useCallback(() => setPronto(true), []);
  const aoFalhar = useCallback(() => {
    setPronto(false);
    setFalhou(true);
  }, []);

  const arrasto = useRef<{ x: number; giro: number } | null>(null);
  const mover = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      controle.ponteiro.x = (e.clientX / innerWidth) * 2 - 1;
      controle.ponteiro.y = (e.clientY / innerHeight) * 2 - 1;
    }
    if (arrasto.current) controle.giro = Math.max(-1.1, Math.min(1.1, arrasto.current.giro + (e.clientX - arrasto.current.x) * 0.006));
  };
  const soltar = () => (arrasto.current = null);

  const focarFase = (destino: 'inicio' | 'por-dentro') => {
    if (modo === '3d' && (destino === 'por-dentro') !== (fase === 'aberto')) document.getElementById(destino)?.scrollIntoView({ behavior: 'instant' });
  };

  const atual = pecas.find(p => p.id === peca)!;

  return (
    <section
      ref={secao}
      id="inicio"
      className="palco"
      data-modo={modo}
      data-pronto={pronto ? 'sim' : 'nao'}
      data-reserva={falhou || (carregar && !pronto) ? 'sim' : 'nao'}
      data-fase={fase}
      aria-label="Apresentação"
      onPointerMove={mover}
    >
      <div className="palco-fixo">
        <div className="palco-heroi">
          <Image src={posterMontado} alt="" className="poster poster-montado" sizes="(min-width: 64rem) 72vw, 112vw" loading="eager" fetchPriority="high" />
          <div className="palco-texto faixa relative flex min-h-svh flex-col justify-end pt-20 pb-4 lg:pb-14">
            <div className="palco-titulo" onFocus={() => focarFase('inicio')}>
              <h1 className="text-mega leading-[1.05] lg:leading-[0.99] tracking-[-0.055em] lg:text-[min(8.7vw,17svh,9.75rem)]">
                <span className="text-coral">
                  <span className="sobe" style={{ '--i': 0 } as React.CSSProperties}>
                    <span>
                      Parou de <br className="lg:hidden" />
                      gelar?
                    </span>
                  </span>
                </span>{' '}
                <span className="sobe" style={{ '--i': 1 } as React.CSSProperties}>
                  <span>
                    A gente <br className="lg:hidden" />
                    conserta.
                  </span>
                </span>
              </h1>
              <div className="mt-4 flex flex-col gap-4 lg:mt-9 lg:gap-6 xl:flex-row xl:items-center xl:justify-between xl:gap-12">
                <p className="max-w-[34rem] text-[1.0625rem] leading-snug text-geada lg:text-guia">
                  Conserto de refrigeradores e <span className="whitespace-nowrap">ar-condicionado</span> em Petrolina, para casas e comércios.{' '}
                  {empresa.horario.texto.replace('7h às 18h', '7h\u00a0às\u00a018h')}.
                </p>
                <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 sm:flex sm:items-center sm:gap-3 xl:shrink-0">
                  <a href={empresa.telefone.href} aria-label={`Ligar ${empresa.telefone.exibicao}`} className="botao botao-coral text-[1.0625rem] max-sm:px-3">
                    <Phone className="size-5" aria-hidden="true" />
                    <span>
                      Ligar <span className="max-sm:hidden">{empresa.telefone.exibicao}</span>
                    </span>
                  </a>
                  <a href={whatsappGeral} target="_blank" rel="noopener noreferrer" className="botao botao-linha text-[1.0625rem] max-sm:px-3">
                    <MessageCircle className="size-5" aria-hidden="true" />
                    WhatsApp
                  </a>
                  <a href="#agendamento" className="botao elo px-3 text-[1.0625rem] max-sm:col-span-2 max-sm:min-h-11 max-sm:py-1">
                    Agendar pelo site
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className="palco-tela"
          onPointerDown={e => {
            if (fase === 'aberto') arrasto.current = { x: e.clientX, giro: controle.giro };
          }}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          onPointerLeave={soltar}
        >
          {modo === '3d' && carregar && !falhou && <Cena controle={controle} visivel={visivel} forcar={forcar} aoEscolher={setPeca} aoIniciar={aoIniciar} aoFalhar={aoFalhar} />}
        </div>

        <div className="palco-dentro">
          <Image
            src={posterAberto}
            alt="Split em vista explodida: painel, filtros, gabinete, serpentina, turbina, bandeja, placa e aleta separados em camadas"
            className="poster poster-aberto"
            sizes="(min-width: 64rem) 76vw, 118vw"
          />
          <div className="palco-texto faixa relative h-full">
            <div
              className="palco-painel flex h-full flex-col justify-end pb-5 lg:ml-auto lg:w-[min(27rem,34vw)] lg:justify-center lg:pt-16 lg:pb-0"
              onFocus={() => focarFase('por-dentro')}
            >
              <h2 className="text-[clamp(1.6rem,1.1rem+2vw,2.9rem)]">Por dentro do seu split</h2>
              <p className="mt-2 text-brisa lg:mt-4">{pronto ? 'Toque em uma parte ou arraste para girar.' : 'Escolha uma parte para ver o que ela faz.'}</p>
              <ul className="-mx-5 mt-4 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:mt-7 lg:flex-wrap lg:overflow-visible lg:px-0">
                {pecas.map(p => (
                  <li key={p.id} className="shrink-0 snap-start">
                    <button
                      type="button"
                      aria-pressed={peca === p.id}
                      onClick={e => {
                        setPeca(p.id);
                        e.currentTarget.parentElement?.scrollIntoView({ block: 'nearest', inline: 'center' });
                      }}
                      onPointerEnter={() => (controle.apontada = p.id)}
                      onPointerLeave={() => (controle.apontada = null)}
                      className="min-h-11 rounded-lg px-3.5 py-2 text-[0.95rem] font-bold whitespace-nowrap shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-brisa)_45%,transparent)] transition-colors hover:bg-gelo/12 aria-pressed:bg-coral aria-pressed:text-abismo aria-pressed:shadow-none"
                    >
                      {p.nome}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 min-h-[13.5rem] lg:mt-8 lg:min-h-[14rem]" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={peca}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8, transition: { duration: 0.1 } }}
                    transition={molas.firme}
                  >
                    <h3 className="text-subtitulo">{atual.nome}</h3>
                    <p className="mt-2 text-guia leading-snug lg:mt-3">{atual.funcao}</p>
                    <p className="mt-2 leading-snug text-brisa lg:mt-3">{atual.sinal}</p>
                    <EloAgendar aparelho="ar-condicionado" sintoma={atual.sintoma} className="elo mt-3 inline-block py-2 font-bold lg:mt-5">
                      Agendar avaliação do ar-condicionado
                    </EloAgendar>
                  </m.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
      <span id="por-dentro" aria-hidden="true" className="pointer-events-none absolute bottom-0 h-svh w-px" style={{ scrollMarginTop: 0 }} />
    </section>
  );
}
