'use client';
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import { RotateCcw, RotateCw } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { infoPecas, ordemTipos, type TipoPeca } from '@/lib/galpao';
import { movimentoReduzido } from '@/lib/movimento';
import { estado, type Selecao } from './estado';

const Cena = lazy(() => import('./Cena'));

const textos = [
  { id: 'fundacao', rotulo: 'Fundação', titulo: 'Fundação', texto: 'Tudo parte do chão. Cada bloco de concreto fica no ponto exato onde um pilar vai descarregar o peso, e recebe a placa em que o aço será fixado.' },
  { id: 'pilares', rotulo: 'Pilares', titulo: 'Pilares', texto: 'Com a base pronta, os pilares sobem no prumo. As barras em X, nas laterais, travam o conjunto contra o vento.' },
  { id: 'trelicas', rotulo: 'Treliças', titulo: 'Treliças', texto: 'As treliças atravessam o vão de um lado ao outro sem apoio no meio. As terças ligam uma à outra e esperam as telhas.' },
  { id: 'cobertura', rotulo: 'Cobertura', titulo: 'Cobertura', texto: 'As telhas entram por último, faixa por faixa. O que era linha no projeto agora é abrigo.' },
];

const rotulos = ['Projeto', ...textos.map((t) => t.rotulo), 'Peças'];
const ULTIMA = rotulos.length - 1;

class Protecao extends Component<{ children: ReactNode; aoFalhar: () => void }, { falhou: boolean }> {
  state = { falhou: false };
  static getDerivedStateFromError() { return { falhou: true }; }
  componentDidCatch() { this.props.aoFalhar(); }
  render() { return this.state.falhou ? null : this.props.children; }
}

type Props = { hero: ReactNode; desenhos: ReactNode[]; desenhosPecas: Record<TipoPeca, ReactNode>; desenhoPecas: ReactNode };

export function Palco({ hero, desenhos, desenhosPecas, desenhoPecas }: Props) {
  const raiz = useRef<HTMLElement>(null);
  const [carregar, setCarregar] = useState(false);
  const [etapa, setEtapa] = useState(0);
  const [selecao, setSelecao] = useState<Selecao>(null);

  const selecionar = useCallback((s: Selecao) => {
    estado.selecao = s;
    setSelecao(s);
    estado.redesenhar();
  }, []);

  const pronta = useCallback(() => raiz.current?.setAttribute('data-pronta', ''), []);
  const falhar = useCallback(() => {
    document.documentElement.dataset.cena = 'estatica';
    raiz.current?.querySelector<HTMLElement>('.etapas')?.setAttribute('data-tom', 'escuro');
    raiz.current?.setAttribute('data-tom', 'claro');
    raiz.current?.style.removeProperty('--traco');
    raiz.current?.removeAttribute('data-pronta');
    raiz.current?.querySelectorAll<HTMLElement>('.hero, .hero-acoes, .etapa').forEach((n) => n.removeAttribute('style'));
    raiz.current?.style.removeProperty('background-color');
    setCarregar(false);
    ScrollTrigger.getById('palco')?.kill();
    ScrollTrigger.refresh();
  }, []);

  // O 3D só baixa depois do conteúdo: no primeiro gesto ou, no computador, com a página ociosa.
  useEffect(() => {
    if (document.documentElement.dataset.cena !== '3d') {
      raiz.current?.querySelector('.etapas')?.setAttribute('data-tom', 'escuro');
      return;
    }
    const gestos = ['scroll', 'pointermove', 'pointerdown', 'touchstart', 'keydown'] as const;
    let relogio = 0;
    const iniciar = () => {
      gestos.forEach((g) => window.removeEventListener(g, iniciar));
      clearTimeout(relogio);
      setCarregar(true);
    };
    gestos.forEach((g) => window.addEventListener(g, iniciar, { passive: true, once: true }));
    if (window.scrollY > 0) iniciar();
    else if (window.matchMedia('(min-width: 56rem)').matches) relogio = window.setTimeout(iniciar, 3500);
    return () => {
      gestos.forEach((g) => window.removeEventListener(g, iniciar));
      clearTimeout(relogio);
    };
  }, []);

  useGSAP(() => {
    const el = raiz.current;
    if (!el || document.documentElement.dataset.cena !== '3d') return;
    const heroEl = el.querySelector<HTMLElement>('.hero')!;
    const heroAcoes = el.querySelector<HTMLElement>('.hero-acoes')!;
    const etapas = gsap.utils.toArray<HTMLElement>('.etapa', el);
    const fundo = gsap.utils.interpolate('#d3d9dc', '#1c2125');
    const luz = el.querySelector<HTMLElement>('.palco-luz')!;
    const nota = el.querySelector<HTMLElement>('.nota-modelo')!;
    const barras = gsap.utils.toArray<HTMLElement>('.regua-fita', el);
    let atual = -1;

    const pintar = () => {
      const { s } = estado;
      const noite = gsap.utils.clamp(0, 1, (s - 0.25) / 0.5);
      el.style.backgroundColor = fundo(noite);
      el.dataset.tom = noite > 0.5 ? 'escuro' : 'claro';
      el.style.setProperty('--traco', noite > 0.5 ? '#a9b3ba' : '#1c2125');
      luz.style.opacity = String(noite);
      nota.style.opacity = String(noite);
      // Só os botões saem da navegação; o título continua disponível para leitores de tela.
      const visivel = 1 - gsap.utils.clamp(0, 1, s / 0.32);
      gsap.set(heroEl, { opacity: visivel, y: -s * 160 });
      heroAcoes.style.visibility = visivel > 0 ? 'visible' : 'hidden';
      etapas.forEach((n, i) => {
        const d = s - (i + 1);
        const fim = i === etapas.length - 1;
        const a = d < 0 ? (d + 0.5) / 0.22 : fim ? 1 : (0.46 - d) / 0.2;
        gsap.set(n, { opacity: gsap.utils.clamp(0, 1, a), y: d < 0 ? Math.min(60, -Math.min(0, d + 0.28) * 260) : 0 });
      });
      barras.forEach((b, i) => { b.style.transform = `scaleX(${gsap.utils.clamp(0, 1, s - i + 0.5)})`; });
      const nova = Math.round(s);
      if (nova !== atual) {
        atual = nova;
        setEtapa(nova);
        etapas.forEach((n, i) => n.classList.toggle('etapa-ativa', i === nova - 1));
      }
      estado.redesenhar();
    };

    estado.s = 0;
    gsap.to(estado, { s: ULTIMA, ease: 'none', onUpdate: pintar, scrollTrigger: { id: 'palco', trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
    pintar();
  }, { scope: raiz });

  const irPara = (i: number) => {
    const el = raiz.current!;
    const percurso = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (percurso * i) / ULTIMA, behavior: movimentoReduzido() ? 'auto' : 'smooth' });
  };

  const girar = (graus: number) => {
    estado.giro = gsap.utils.clamp(-150, 150, estado.giro + graus);
    estado.redesenhar();
  };

  const arrasto = useRef<number | null>(null);
  const mover = (ev: PointerEvent) => {
    if (arrasto.current === null || estado.s < 4.4) return;
    girar((arrasto.current - ev.clientX) * 0.28);
    arrasto.current = ev.clientX;
  };

  const info = selecao && infoPecas[selecao.tipo];

  return (
    <section ref={raiz} id="inicio" className="palco" data-tom="claro" aria-label="Estruturas metálicas, do projeto à montagem">
      <span id="montagem" className="ancora" />
      <div className="palco-fixo">
        <div className="palco-luz" aria-hidden="true" />
        <div
          className={`palco-tela ${etapa === ULTIMA ? 'cursor-grab active:cursor-grabbing' : ''}`}
          onPointerDown={(ev) => { arrasto.current = ev.clientX; }}
          onPointerMove={mover}
          onPointerUp={() => { arrasto.current = null; }}
          onPointerLeave={() => { arrasto.current = null; }}
          onPointerCancel={() => { arrasto.current = null; }}
        >
          {carregar && (
            <Protecao aoFalhar={falhar}>
              <Suspense fallback={null}>
                <Cena aoPronta={pronta} aoFalhar={falhar} aoSelecionar={selecionar} />
              </Suspense>
            </Protecao>
          )}
        </div>

        {hero}

        <div className="etapas">
          {textos.map((t, i) => (
            <article key={t.id} className="etapa">
              <div className="max-w-[33rem]">
                <h2 className="titulo-2">{t.titulo}</h2>
                <p className="corrido mt-5">{t.texto}</p>
              </div>
              {desenhos[i]}
            </article>
          ))}

          <article className="etapa">
            <div className="w-full max-w-[33rem]">
              <h2 className="titulo-2">Peça por peça</h2>
              <div className="interativo mt-5">
                <div className="min-h-[6.5rem]" aria-live="polite">
                  {info ? (
                    <>
                      <p className="titulo-3 text-zarcao">{info.nome}</p>
                      <p className="mt-2 max-w-[30em]">{info.funcao}</p>
                    </>
                  ) : (
                    <p className="corrido">Escolha uma peça na lista ou toque no galpão para ver o que ela faz.</p>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Peças do galpão">
                  {ordemTipos.map((t) => {
                    const ativa = selecao?.tipo === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={ativa}
                        onClick={() => selecionar(ativa ? null : { tipo: t, grupo: null })}
                        className={`min-h-11 rounded-[3px] px-3.5 text-[0.95rem] font-medium transition-colors ${ativa ? 'bg-zarcao text-grafite' : 'bg-grafite-3 text-nevoa hover:bg-aco'}`}
                      >
                        {infoPecas[t].plural}
                      </button>
                    );
                  })}
                </div>
                <div className="so-3d mt-4 flex items-center gap-2">
                  <button type="button" onClick={() => girar(30)} className="grid size-11 place-items-center rounded-[3px] bg-grafite-3 hover:bg-aco" aria-label="Girar o galpão para a esquerda"><RotateCcw size={20} aria-hidden /></button>
                  <button type="button" onClick={() => girar(-30)} className="grid size-11 place-items-center rounded-[3px] bg-grafite-3 hover:bg-aco" aria-label="Girar o galpão para a direita"><RotateCw size={20} aria-hidden /></button>
                  <span className="ml-2 text-[0.95rem] text-aco-claro">ou arraste para girar</span>
                </div>
              </div>
            </div>
            {selecao ? desenhosPecas[selecao.tipo] : desenhoPecas}
          </article>
        </div>

        <p className="nota-modelo so-3d absolute bottom-[4.5rem] left-[calc(var(--margem)-0.5rem)] md:bottom-auto md:left-auto md:right-[var(--margem)] md:top-[calc(var(--topo)+0.6rem)] bg-grafite/85 px-2 py-0.5 text-sm text-aco-claro">Modelo ilustrativo, não é obra executada</p>

        {/* O canto inferior direito fica livre: a hospedagem gratuita exibe um selo ali. */}
        <nav className="regua-etapas absolute inset-x-0 top-[var(--topo)] grid-cols-6 gap-1 px-[var(--margem)] md:bottom-0 md:top-auto md:pb-3 md:pr-60" aria-label="Etapas da montagem">
          {rotulos.map((r, i) => (
            <button key={r} type="button" onClick={() => irPara(i)} aria-current={etapa === i ? 'step' : undefined} className="group flex min-h-11 flex-col pt-2 text-left text-sm font-medium leading-tight sm:text-[0.95rem]" style={{ color: 'var(--traco)' }}>
              <span className="mb-1.5 block h-1 w-full overflow-hidden bg-aco/40 transition-transform group-hover:scale-y-200">
                <span className="regua-fita block h-full origin-left bg-zarcao" style={{ transform: 'scaleX(0)' }} />
              </span>
              <span className={`whitespace-nowrap ${etapa === i ? 'font-bold' : 'max-sm:sr-only'}`}>{r}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
