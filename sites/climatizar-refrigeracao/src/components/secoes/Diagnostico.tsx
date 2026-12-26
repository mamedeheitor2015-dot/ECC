'use client';

import { AnimatePresence, m } from 'motion/react';
import { Phone, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { EloAgendar } from '@/components/Agenda';
import { empresa } from '@/content/empresa';
import { aparelhos, type AparelhoId, type Sintoma } from '@/content/sintomas';
import { molas } from '@/lib/movimento';

const ids = Object.keys(aparelhos) as AparelhoId[];

function Resultado({ aparelho, sintoma }: { aparelho: AparelhoId; sintoma: Sintoma }) {
  return (
    <div className="rounded-bloco bg-gelo p-6 text-tinta sm:p-9">
      <h3 className="text-subtitulo text-profundo max-lg:sr-only">{sintoma.rotulo}</h3>
      <div className="grid gap-7 sm:grid-cols-2 lg:mt-7">
        <div>
          <h4 className="text-lg font-extrabold tracking-[-0.02em]">O que pode ser</h4>
          <ul className="mt-3 space-y-2.5">
            {sintoma.causas.map(c => (
              <li key={c} className="border-l-[3px] border-coral pl-3 leading-snug">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-extrabold tracking-[-0.02em]">Antes de ligar</h4>
          <ul className="mt-3 space-y-2.5">
            {sintoma.antes.map(c => (
              <li key={c} className="border-l-[3px] border-corrente pl-3 leading-snug">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {sintoma.alerta && (
        <p className="mt-7 flex gap-3 rounded-peca bg-coral/20 p-4 leading-snug font-semibold">
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {sintoma.alerta}
        </p>
      )}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <EloAgendar aparelho={aparelho} sintoma={sintoma.id} className="botao botao-azul">
          Agendar com este sintoma
        </EloAgendar>
        <a href={empresa.telefone.href} className="botao botao-linha text-profundo">
          <Phone className="size-[1.1rem]" aria-hidden="true" />
          Ligar
        </a>
      </div>
    </div>
  );
}

export function Diagnostico() {
  const [aparelho, setAparelho] = useState<AparelhoId>('ar-condicionado');
  const [escolhido, setEscolhido] = useState(aparelhos['ar-condicionado'].sintomas[0].id);
  const lista = aparelhos[aparelho].sintomas;
  const sintoma = lista.find(s => s.id === escolhido) ?? lista[0];

  return (
    <section id="diagnostico" className="bg-coral text-abismo">
      <div className="faixa respiro">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-titulo">O que está acontecendo?</h2>
            <p className="mt-5 max-w-[46ch] text-guia leading-snug">
              Escolha o sintoma. As causas abaixo são as mais comuns; quem confirma o defeito é o técnico, com o aparelho na frente.
            </p>
          </div>
          <div role="group" aria-label="Aparelho" className="grid grid-cols-2 rounded-peca bg-abismo p-1.5 text-gelo lg:shrink-0">
            {ids.map(id => (
              <button
                key={id}
                type="button"
                aria-pressed={aparelho === id}
                onClick={() => {
                  setAparelho(id);
                  setEscolhido(aparelhos[id].sintomas[0].id);
                }}
                className="relative min-h-12 rounded-lg px-4 font-bold transition-colors aria-pressed:text-abismo sm:px-6"
              >
                {aparelho === id && <m.span layoutId="aparelho" transition={molas.firme} className="absolute inset-0 rounded-lg bg-gelo" />}
                <span className="relative">{aparelhos[id].rotulo}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-x-12 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <ul className="border-t-2 border-abismo">
            {lista.map(s => {
              const ativo = s.id === sintoma.id;
              return (
                <li key={s.id} className="border-b-2 border-abismo">
                  <button
                    type="button"
                    aria-expanded={ativo}
                    aria-controls="resultado-sintoma"
                    onClick={() => setEscolhido(s.id)}
                    className="group flex min-h-16 w-full items-center gap-4 py-4 text-left text-[clamp(1.3rem,1rem+1.2vw,2rem)] leading-[1.1] font-extrabold tracking-[-0.035em]"
                  >
                    <span
                      className={`h-7 shrink-0 rounded-sm bg-abismo transition-[width] duration-300 ease-sopro ${ativo ? 'w-7' : 'w-1.5 group-hover:w-4'}`}
                      aria-hidden="true"
                    />
                    {s.rotulo}
                  </button>
                  <div className="gaveta lg:hidden" data-aberta={ativo ? 'sim' : 'nao'}>
                    <div>
                      <div className="pb-5">
                        <Resultado aparelho={aparelho} sintoma={s} />
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div id="resultado-sintoma" className="hidden lg:block" aria-live="polite">
            <div className="sticky top-28">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={sintoma.id}
                  initial={{ opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.09 } }}
                  transition={molas.suave}
                >
                  <Resultado aparelho={aparelho} sintoma={sintoma} />
                </m.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
