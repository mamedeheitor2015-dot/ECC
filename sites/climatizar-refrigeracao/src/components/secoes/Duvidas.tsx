'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import { duvidas } from '@/content/duvidas';
import { empresa } from '@/content/empresa';

export function Duvidas() {
  const [aberta, setAberta] = useState<number | null>(0);
  return (
    <section id="duvidas" className="bg-geada">
      <div className="faixa respiro grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-titulo text-profundo">Dúvidas antes de ligar</h2>
          <p className="mt-5 max-w-[34ch] text-guia leading-snug">
            Não achou a sua? Ligue para{' '}
            <a href={empresa.telefone.href} className="elo font-bold whitespace-nowrap">
              {empresa.telefone.exibicao}
            </a>
            .
          </p>
        </div>
        <div className="border-t-2 border-profundo">
          {duvidas.map((d, i) => {
            const on = aberta === i;
            return (
              <div key={d.p} className="border-b-2 border-profundo/25">
                <h3>
                  <button
                    type="button"
                    id={`duvida-${i}`}
                    aria-expanded={on}
                    aria-controls={`resposta-${i}`}
                    onClick={() => setAberta(on ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-[clamp(1.2rem,1.05rem+0.7vw,1.6rem)] leading-tight tracking-[-0.03em] transition-colors hover:text-corrente"
                  >
                    {d.p}
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-lg transition-colors duration-300 ${on ? 'bg-profundo text-gelo' : 'bg-gelo text-profundo'}`}
                      aria-hidden="true"
                    >
                      <Plus className={`size-5 transition-[rotate] duration-300 ease-sopro ${on ? 'rotate-45' : ''}`} />
                    </span>
                  </button>
                </h3>
                <div id={`resposta-${i}`} role="region" aria-labelledby={`duvida-${i}`} className="gaveta" data-aberta={on ? 'sim' : 'nao'}>
                  <div>
                    <p className="max-w-[62ch] pr-12 pb-7 text-[1.0625rem]">{d.r}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
