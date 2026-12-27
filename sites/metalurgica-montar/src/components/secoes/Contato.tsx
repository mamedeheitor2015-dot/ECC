'use client';
import { useEffect, useState } from 'react';
import { Check, Copy, MapPin } from 'lucide-react';
import { empresa, enderecoCompleto } from '@/lib/empresa';

export function Contato() {
  const [copia, setCopia] = useState<'' | 'ok' | 'erro'>('');
  useEffect(() => {
    if (!copia) return;
    const t = setTimeout(() => setCopia(''), 4000);
    return () => clearTimeout(t);
  }, [copia]);
  const copiar = () => navigator.clipboard.writeText(`${empresa.nomeCurto}, ${enderecoCompleto}`).then(() => setCopia('ok'), () => setCopia('erro'));

  return (
    <section id="contato" data-tom="claro" className="bg-chapa py-[var(--secao)]" aria-labelledby="contato-titulo">
      <div className="conteudo">
        <h2 id="contato-titulo" className="titulo-3">Prefere conversar? Ligue para a Montar.</h2>
        <a href={empresa.telefoneLink} className="group mt-4 block w-fit max-w-full font-titulo text-[clamp(2rem,12.4vw,14.5rem)] font-extrabold leading-none tracking-[-0.055em] [font-stretch:100%]">
          <span className="whitespace-nowrap">{empresa.telefone}</span>
          <span aria-hidden="true" className="mt-[0.12em] block h-[0.07em] min-h-1 origin-left bg-zarcao transition-transform duration-500 ease-montagem group-hover:scale-y-[2.4]" />
        </a>
        <div className="mt-16 grid gap-8 md:mt-28 md:grid-cols-12 md:items-end">
          <address className="titulo-3 not-italic md:col-span-6">{empresa.rua}<br />{empresa.cidade}-{empresa.uf}</address>
          <div className="flex flex-wrap gap-3 md:col-span-6 md:justify-end">
            <a href={empresa.mapa} target="_blank" rel="noopener noreferrer" className="botao botao-linha"><MapPin size={18} aria-hidden />Abrir no Google Maps<span className="sr-only"> (abre em nova aba)</span></a>
            <button type="button" onClick={copiar} className="botao botao-linha min-w-[13rem]">
              {copia === 'ok' ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
              <span aria-live="polite">{copia === 'ok' ? 'Endereço copiado' : copia === 'erro' ? 'Não foi possível copiar' : 'Copiar endereço'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
