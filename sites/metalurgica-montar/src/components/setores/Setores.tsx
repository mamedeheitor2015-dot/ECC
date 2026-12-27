'use client';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { gsap } from '@/lib/gsap';
import { movimentoReduzido } from '@/lib/movimento';
import { atualizarRascunho } from '@/lib/rascunho';
import { formatarMetros, montar, plano, type Cobertura, type Dimensao, type Medidas } from './estrutura';

const setores: { nome: 'Industrial' | 'Comercial' | 'Residencial'; texto: string; cobertura: Cobertura; medidas: Medidas }[] = [
  { nome: 'Industrial', texto: 'Produção, estoque e carga pedem área aberta. Quanto menos apoio no meio, mais livre fica a operação.', cobertura: 'trelica', medidas: { largura: 20, comprimento: 35, altura: 8 } },
  { nome: 'Comercial', texto: 'Loja, salão ou depósito precisam receber gente e mudar de uso sem depender de parede para ficar de pé.', cobertura: 'plana', medidas: { largura: 12, comprimento: 15, altura: 5 } },
  { nome: 'Residencial', texto: 'Em casa a escala é outra. A estrutura precisa caber no terreno e conversar com o que já está construído.', cobertura: 'duasAguas', medidas: { largura: 6, comprimento: 8, altura: 3 } },
];

const limites: Record<Dimensao, { rotulo: string; min: number; max: number; passo: number }> = {
  largura: { rotulo: 'Largura', min: 3, max: 40, passo: 1 },
  comprimento: { rotulo: 'Comprimento', min: 3, max: 60, passo: 1 },
  altura: { rotulo: 'Altura', min: 2.5, max: 12, passo: 0.5 },
};
const dimensoes = Object.keys(limites) as Dimensao[];
const d = (ls: [[number, number, number], [number, number, number]][]) => ls.map(([a, b]) => `M${plano(a).map((n) => n.toFixed(2)).join(' ')}L${plano(b).map((n) => n.toFixed(2)).join(' ')}`).join('');

function DesenhoSetor({ medidas, alvo, cobertura, foco }: { medidas: Medidas; alvo: Medidas; cobertura: Cobertura; foco: Dimensao | null }) {
  const { largura: L, comprimento: C, altura: H } = medidas;
  const g = useMemo(() => montar(medidas, cobertura), [medidas, cobertura]);
  const cantos = [[-L / 2, 0, 0], [L / 2, 0, 0], [L / 2, 0, -C], [-L / 2, 0, -C], [-L / 2, H, -C], [0, g.cumeeira, 0], [0, g.cumeeira, -C], [L / 2, H, 0]].map((p) => plano(p as [number, number, number]));
  const xs = cantos.map((p) => p[0]);
  const ys = cantos.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // A escala acompanha a obra; a figura humana mantém a referência de tamanho.
  const u = Math.max((x1 - x0) / 800, (y1 - y0) / 400);
  const larguraVista = 1000 * u;
  const alturaVista = 530 * u;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const af = 34 * u;
  const cotas: Record<Dimensao, { a: [number, number, number]; b: [number, number, number]; dx: number; dy: number }> = {
    largura: { a: [-L / 2, 0, 0], b: [L / 2, 0, 0], dx: 0, dy: af },
    comprimento: { a: [L / 2, 0, 0], b: [L / 2, 0, -C], dx: af * 0.9, dy: af * 0.75 },
    altura: { a: [-L / 2, 0, -C], b: [-L / 2, H, -C], dx: 0, dy: 0 },
  };
  // A altura é cotada no pilar da frente, à esquerda.
  cotas.altura = { a: [-L / 2, 0, 0], b: [-L / 2, H, 0], dx: -af, dy: 0 };
  const [px, py] = plano([L * 0.12, 0, 0]);
  const e = 1.75 * Math.cos((17 * Math.PI) / 180);

  return (
    <svg viewBox={`${cx - larguraVista / 2} ${cy - alturaVista / 2} ${larguraVista} ${alturaVista}`} className="block h-auto w-full" role="img" aria-label={`Desenho ilustrativo: ${formatarMetros(alvo.largura)} m de largura, ${formatarMetros(alvo.comprimento)} m de comprimento e ${formatarMetros(alvo.altura)} m de altura`}>
      <path d={d([[[-L / 2, 0, 0], [L / 2, 0, 0]], [[L / 2, 0, 0], [L / 2, 0, -C]], [[L / 2, 0, -C], [-L / 2, 0, -C]], [[-L / 2, 0, -C], [-L / 2, 0, 0]]])} className="stroke-aco-claro" strokeWidth={1.5 * u} strokeDasharray={`${8 * u} ${6 * u}`} />
      <path d={d(g.secundarias)} className="stroke-aco" strokeWidth={1.3 * u} />
      <path d={d(g.principais)} className="stroke-grafite" strokeWidth={4.2 * u} strokeLinecap="square" />
      <g transform={`translate(${px} ${py}) scale(${e})`} className="fill-aco">
        <circle cx="0" cy="-0.93" r="0.07" />
        <path d="M-0.12 -0.82Q0 -0.87 0.12 -0.82L0.14 -0.45H0.09L0.08 0H0.015L0 -0.4L-0.015 0H-0.08L-0.09 -0.45H-0.14Z" />
      </g>
      {dimensoes.map((k) => {
        const c = cotas[k];
        const [ax, ay] = plano(c.a);
        const [bx, by] = plano(c.b);
        const [x, y, X, Y] = [ax + c.dx, ay + c.dy, bx + c.dx, by + c.dy];
        const ativa = foco === k;
        const mx = (x + X) / 2;
        const my = (y + Y) / 2;
        const t = `${formatarMetros(alvo[k])} m`;
        return (
          <g key={k} className={ativa ? 'text-zarcao-escuro' : 'text-grafite'}>
            <path d={`M${ax} ${ay}L${x} ${y}M${bx} ${by}L${X} ${Y}`} stroke="currentColor" strokeWidth={u} opacity="0.45" />
            <path d={`M${x} ${y}L${X} ${Y}`} stroke="currentColor" strokeWidth={(ativa ? 4 : 1.6) * u} />
            <rect x={mx - 40 * u} y={my - 17 * u} width={80 * u} height={34 * u} className="fill-nevoa" />
            <text x={mx} y={my} fontSize={25 * u} fontWeight="650" textAnchor="middle" dominantBaseline="central" fill="currentColor">{t}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Setores() {
  const [i, setI] = useState(0);
  const [alvo, setAlvo] = useState<Medidas>(setores[0].medidas);
  const [vista, setVista] = useState<Medidas>(setores[0].medidas);
  const [foco, setFoco] = useState<Dimensao | null>(null);
  const corrente = useRef({ ...setores[0].medidas });
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const setor = setores[i];

  useEffect(() => {
    const t = gsap.to(corrente.current, { ...alvo, duration: movimentoReduzido() ? 0 : 0.7, ease: 'power3.out', onUpdate: () => setVista({ ...corrente.current }) });
    return () => void t.kill();
  }, [alvo]);

  const escolher = (n: number) => {
    setI(n);
    setAlvo(setores[n].medidas);
    setFoco(null);
  };
  const teclado = (ev: KeyboardEvent) => {
    const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!passo) return;
    ev.preventDefault();
    const n = (i + passo + setores.length) % setores.length;
    escolher(n);
    abas.current[n]?.focus();
  };

  return (
    <section id="setores" data-tom="nevoa" className="bg-nevoa py-[var(--secao)]" aria-labelledby="setores-titulo">
      <div className="conteudo">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="setores-titulo" className="titulo-2 lg:col-span-7">Para produzir, vender ou morar</h2>
          <p className="corrido lg:col-span-4 lg:col-start-9">Escolha o setor e ajuste as medidas da sua ideia. O desenho acompanha, e você pode levar os números para o pedido de orçamento.</p>
        </div>

        <div role="tablist" aria-label="Setor da obra" onKeyDown={teclado} className="mt-14 flex flex-col md:mt-20 md:gap-8 md:flex-row md:justify-between">
          {setores.map((s, n) => (
            <button key={s.nome} ref={(r) => void (abas.current[n] = r)} type="button" role="tab" id={`aba-${n}`} aria-selected={n === i} aria-controls="painel-setor" tabIndex={n === i ? 0 : -1} onClick={() => escolher(n)} className={`palavra-aba group py-2 text-left ${n === i ? 'text-grafite' : 'text-aco hover:text-grafite'}`}>
              {s.nome}
              <span className={`mt-3 block h-1.5 origin-left bg-zarcao transition-transform duration-500 ease-montagem max-md:mt-1.5 ${n === i ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-[0.15]'}`} />
            </button>
          ))}
        </div>

        <div role="tabpanel" id="painel-setor" aria-labelledby={`aba-${i}`} className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="max-lg:-mx-[var(--margem)] lg:col-span-8 lg:-ml-[4%]">
            <DesenhoSetor medidas={vista} alvo={alvo} cobertura={setor.cobertura} foco={foco} />
          </div>
          <div className="lg:col-span-4">
            <p className="corrido lg:min-h-[7.5rem]">{setor.texto}</p>
            <div className="mt-6 space-y-3">
              {dimensoes.map((k) => {
                const l = limites[k];
                return (
                  <label key={k} className="block">
                    <span className="flex justify-between font-medium"><span>{l.rotulo}</span><output>{formatarMetros(alvo[k])} m</output></span>
                    <input type="range" className="deslizante" min={l.min} max={l.max} step={l.passo} value={alvo[k]} aria-valuetext={`${formatarMetros(alvo[k])} metros`} style={{ '--p': `${((alvo[k] - l.min) / (l.max - l.min)) * 100}%` } as React.CSSProperties} onFocus={() => setFoco(k)} onBlur={() => setFoco(null)} onPointerDown={() => setFoco(k)} onChange={(ev) => setAlvo({ ...alvo, [k]: Number(ev.target.value) })} />
                  </label>
                );
              })}
            </div>
            <a href="#orcamento" className="botao botao-principal mt-6 w-full !whitespace-normal text-center" onClick={() => atualizarRascunho({ tipo: setor.nome, largura: formatarMetros(alvo.largura), comprimento: formatarMetros(alvo.comprimento), altura: formatarMetros(alvo.altura) })}>Usar estas medidas no orçamento</a>
            <p className="mt-3 text-[0.95rem] text-aco">Desenho ilustrativo. As medidas finais são definidas no projeto.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
