'use client';

import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';
import { molas } from '@/lib/movimento';

const MIN = 16;
const MAX = 30;

const faixas = [
  {
    ate: 19,
    fundo: '#ff6a55',
    texto: '#061a42',
    titulo: 'Esforço máximo',
    frase: 'Pôr no mínimo não costuma gelar mais rápido. O compressor só trabalha por mais tempo para chegar a uma temperatura que você talvez nem queira.'
  },
  { ate: 22, fundo: '#ffb3a6', texto: '#061a42', titulo: 'Ainda puxado', frase: 'Em dia muito quente, o aparelho passa quase o tempo todo ligado para segurar essa temperatura.' },
  {
    ate: 25,
    fundo: '#0b2c6b',
    texto: '#eff6fa',
    titulo: 'Boa faixa para o calor',
    frase: 'Entre 23 e 25 °C costuma haver equilíbrio entre conforto e consumo. O compressor descansa mais.'
  },
  {
    ate: 30,
    fundo: '#b9d4ee',
    texto: '#061a42',
    titulo: 'Economiza, mas pode abafar',
    frase: 'O aparelho trabalha pouco. Se o ambiente ficar desconfortável, desça um grau por vez.'
  }
];

const cuidados = [
  {
    titulo: 'No ar-condicionado',
    itens: [
      ['Lave o filtro com frequência', 'A cada 15 dias se o uso for diário. Seque à sombra antes de recolocar.'],
      ['Deixe a unidade externa respirar', 'Nada de vasos, caixas ou roupas na frente da saída de ar.'],
      ['Feche portas e janelas', 'O ar quente que entra vira trabalho extra para o compressor.'],
      ['Barre o sol direto', 'Cortina ou persiana na janela reduz o calor que o aparelho precisa retirar.']
    ]
  },
  {
    titulo: 'No refrigerador',
    itens: [
      ['Teste a borracha da porta', 'Prenda uma folha de papel e puxe. Se sair fácil, a vedação falhou naquele ponto.'],
      ['Dê espaço atrás e dos lados', 'O calor precisa sair. Siga a distância indicada no manual.'],
      ['Afaste do fogão e do sol', 'Quanto mais quente em volta, mais tempo o motor fica ligado.'],
      ['Abra menos vezes', 'Pegue tudo de uma vez. Cada abertura troca ar frio por ar quente.']
    ]
  }
];

export function Cuidados() {
  const [t, setT] = useState(17);
  const f = faixas.find(x => t <= x.ate)!;
  const mudar = (n: number) => setT(Math.max(MIN, Math.min(MAX, n)));

  return (
    <section id="cuidados">
      <div style={{ backgroundColor: f.fundo, color: f.texto }} className="transition-colors duration-500">
        <div className="faixa grid items-center gap-x-16 gap-y-8 py-[clamp(4.5rem,9vw,8rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="lg:row-span-2">
            <h2 className="max-w-[18ch] text-titulo">No calor, que temperatura você põe no controle?</h2>
            <div className="mt-8 flex items-center gap-4 sm:gap-8">
              <p className="-ml-[0.03em] min-w-[1.42em] text-[clamp(8.5rem,30vw,25rem)] leading-[0.82] font-extrabold tracking-[-0.075em]" aria-hidden="true">
                {t}°
              </p>
              <div className="grid shrink-0 gap-3">
                <button
                  type="button"
                  aria-label="Aumentar temperatura"
                  disabled={t === MAX}
                  onClick={() => mudar(t + 1)}
                  className="botao botao-linha size-16 p-0 disabled:opacity-40 lg:size-20"
                >
                  <Plus className="size-7" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Diminuir temperatura"
                  disabled={t === MIN}
                  onClick={() => mudar(t - 1)}
                  className="botao botao-linha size-16 p-0 disabled:opacity-40 lg:size-20"
                >
                  <Minus className="size-7" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          <div className="lg:self-end">
            <label htmlFor="temperatura-controle" className="font-bold">
              Temperatura no controle
            </label>
            <input
              id="temperatura-controle"
              type="range"
              min={MIN}
              max={MAX}
              value={t}
              onChange={e => mudar(+e.target.value)}
              aria-valuetext={`${t} graus. ${f.titulo}`}
              className="regua mt-1"
            />
            <div className="flex justify-between text-sm font-semibold" aria-hidden="true">
              <span>{MIN} °C</span>
              <span>{MAX} °C</span>
            </div>
          </div>
          <div className="min-h-[11.5rem] lg:self-start" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={f.titulo} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={molas.suave}>
                <h3 className="text-subtitulo">{f.titulo}</h3>
                <p className="mt-3 max-w-[40ch] text-guia leading-snug">{f.frase}</p>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="faixa respiro grid gap-16 lg:grid-cols-2 lg:gap-x-20">
        {cuidados.map((c, i) => (
          <div key={c.titulo} className={i ? 'lg:mt-32' : ''}>
            <h3 className="text-[clamp(1.9rem,1.4rem+1.9vw,3.1rem)] text-profundo">{c.titulo}</h3>
            <dl className="mt-8 lg:mt-10">
              {c.itens.map(([t, d]) => (
                <div key={t} className="border-t-2 border-geada py-5">
                  <dt className="text-xl font-extrabold tracking-[-0.025em]">{t}</dt>
                  <dd className="mt-1.5 max-w-[48ch] text-ardosia">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
