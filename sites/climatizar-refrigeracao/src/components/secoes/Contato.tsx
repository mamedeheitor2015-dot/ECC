'use client';

import { Check, Copy, MapPin, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { empresa, enderecoCompleto, whatsappGeral } from '@/content/empresa';
import { dentroDoHorario } from '@/lib/horario';

const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const semana = [1, 2, 3, 4, 5, 6, 0];

export function Contato() {
  const [agora, setAgora] = useState<Date | null>(null);
  const [copiado, setCopiado] = useState<'' | 'sim' | 'nao'>('');

  useEffect(() => {
    setAgora(new Date());
    const id = setInterval(() => setAgora(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const hoje = agora ? new Date(agora.getTime() - 3 * 3600_000).getUTCDay() : -1;
  const aberto = agora ? dentroDoHorario(agora, empresa.horario.abre, empresa.horario.fecha) : null;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`${empresa.nome}, ${enderecoCompleto}`);
      setCopiado('sim');
    } catch {
      setCopiado('nao');
    }
    setTimeout(() => setCopiado(''), 2500);
  };

  return (
    <section id="contato" className="faixa respiro">
      <h2 className="text-titulo text-profundo">Fale com a Climatizar</h2>
      <a
        href={empresa.telefone.href}
        aria-label={`Ligar para ${empresa.telefone.exibicao}`}
        className="mt-10 block w-fit rounded-md text-[clamp(2.5rem,11.6vw,11.5rem)] leading-none font-extrabold tracking-[-0.065em] whitespace-nowrap text-profundo transition-colors duration-300 hover:text-corrente lg:mt-14"
      >
        {empresa.telefone.exibicao}
      </a>
      <a href={whatsappGeral} target="_blank" rel="noopener noreferrer" className="botao botao-coral mt-8 text-[1.0625rem] max-sm:w-full">
        <MessageCircle className="size-5" aria-hidden="true" />
        Chamar no WhatsApp
      </a>

      <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h3 className="text-subtitulo text-profundo">Endereço</h3>
          <address className="mt-4 text-guia leading-snug not-italic">
            {empresa.endereco.rua}
            <br />
            {empresa.endereco.bairro}, {empresa.endereco.cidade}-{empresa.endereco.uf}
            <br />
            CEP {empresa.endereco.cep}
          </address>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a href={empresa.mapa} target="_blank" rel="noopener noreferrer" className="botao botao-azul">
              <MapPin className="size-5" aria-hidden="true" />
              Abrir no Google Maps
            </a>
            <button type="button" onClick={copiar} className="botao botao-linha text-profundo">
              {copiado === 'sim' ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
              <span aria-live="polite">{copiado === 'sim' ? 'Endereço copiado' : copiado === 'nao' ? 'Não foi possível copiar' : 'Copiar endereço'}</span>
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-subtitulo text-profundo">Horário</h3>
          <p className="mt-4 min-h-[1.5em] text-guia leading-snug">
            {empresa.horario.texto}.{aberto !== null && (aberto ? ' Agora está dentro do horário.' : ' Agora está fora do horário; você pode enviar o formulário.')}
          </p>
          <ul className="mt-7 grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {semana.map(d => (
              <li key={d} aria-current={d === hoje ? 'date' : undefined}>
                <span
                  className={`flex h-32 flex-col justify-between rounded-peca p-2 text-[0.8rem] leading-tight font-bold sm:h-40 sm:p-3.5 sm:text-base ${d === 0 ? 'bg-geada text-ardosia' : d === hoje ? 'bg-coral text-abismo' : 'bg-profundo text-gelo'}`}
                >
                  <span>
                    <span aria-hidden="true">{dias[d].slice(0, 3)}</span>
                    <span className="sr-only">{dias[d]}</span>
                  </span>
                  <span>
                    {d === 0 ? (
                      '–'
                    ) : (
                      <>
                        7h
                        <br />
                        18h
                      </>
                    )}
                    {d === 0 && <span className="sr-only">sem atendimento</span>}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
