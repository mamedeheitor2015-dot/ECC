'use client';

import { AnimatePresence, m } from 'motion/react';
import { CircleCheck, LoaderCircle, MessageCircle, Phone, TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAgenda } from '@/components/Agenda';
import { empresa, linkWhatsApp } from '@/content/empresa';
import { aparelhos, SINTOMA_OUTRO, type AparelhoId } from '@/content/sintomas';
import { formatarTelefone, mensagemWhatsApp, periodos, validar, type Campo, type Erros, type Pedido } from '@/lib/agendamento';
import { molas } from '@/lib/movimento';

const vazio: Pedido = { aparelho: '', sintoma: '', bairro: '', periodo: '', telefone: '' };
const ordem: Campo[] = ['aparelho', 'sintoma', 'bairro', 'periodo', 'telefone'];

const mensagens: Record<string, string> = {
  limite: 'Você já enviou alguns pedidos há pouco. Aguarde dez minutos ou ligue.',
  rede: 'Não houve conexão com o servidor. Verifique a internet e envie de novo, ou ligue.',
  padrao: 'O pedido não chegou à empresa. Tente de novo em instantes ou ligue.'
};

function Erro({ campo, erros }: { campo: Campo; erros: Erros }) {
  return erros[campo] ? (
    <p id={`erro-${campo}`} className="mt-2 font-semibold text-erro">
      {erros[campo]}
    </p>
  ) : null;
}

export function Agendamento({ envioPeloSite }: { envioPeloSite: boolean }) {
  const { escolha } = useAgenda();
  const [dados, setDados] = useState<Pedido>(vazio);
  const [erros, setErros] = useState<Erros>({});
  const [estado, setEstado] = useState<'livre' | 'enviando' | 'enviado' | 'whatsapp'>('livre');
  const [falha, setFalha] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const sucesso = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!escolha.aparelho) return;
    setDados(d => ({ ...d, aparelho: escolha.aparelho, sintoma: escolha.sintoma }));
    setErros({});
    setEstado(e => (e === 'enviado' || e === 'whatsapp' ? 'livre' : e));
  }, [escolha]);

  useEffect(() => {
    if (estado === 'enviado' || estado === 'whatsapp') sucesso.current?.focus();
  }, [estado]);

  const mudar = (campo: Campo, valor: string) => {
    setDados(d => ({ ...d, [campo]: valor, ...(campo === 'aparelho' && d.aparelho !== valor ? { sintoma: '' } : {}) }));
    setErros(e => ({ ...e, [campo]: undefined }));
  };

  const apontar = (e: Erros) => {
    setErros(e);
    const primeiro = ordem.find(c => e[c]);
    if (primeiro) form.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
  };

  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (estado === 'enviando') return;
    setFalha('');
    const e = validar(dados);
    if (Object.keys(e).length) return apontar(e);
    const destino = (ev.nativeEvent as SubmitEvent).submitter?.getAttribute('value');
    if (!envioPeloSite || destino !== 'site') {
      window.open(linkWhatsApp(mensagemWhatsApp(dados)), '_blank', 'noopener');
      return setEstado('whatsapp');
    }
    setEstado('enviando');
    const site = new FormData(ev.currentTarget).get('site');
    try {
      const r = await fetch('/api/agendamento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...dados, site }),
        signal: AbortSignal.timeout(15000)
      });
      const corpo = (await r.json().catch(() => ({}))) as { erro?: string; campos?: Erros };
      if (r.ok) return setEstado('enviado');
      setEstado('livre');
      if (corpo.campos) return apontar(corpo.campos);
      setFalha(mensagens[corpo.erro ?? ''] ?? mensagens.padrao);
    } catch {
      setEstado('livre');
      setFalha(mensagens.rede);
    }
  }

  const sintomas = dados.aparelho ? aparelhos[dados.aparelho as AparelhoId].sintomas : [];
  const aria = (c: Campo) => ({ 'aria-invalid': !!erros[c], 'aria-describedby': erros[c] ? `erro-${c}` : undefined });

  return (
    <section id="agendamento" className="bg-profundo text-gelo">
      <div className="faixa respiro grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-titulo">Agende seu atendimento</h2>
          <p className="mt-6 max-w-[38ch] text-guia leading-snug text-geada">
            Preencha cinco campos. O pedido vai para o WhatsApp da empresa, que combina com você o dia e o horário.
          </p>
          <p className="mt-10 max-w-[38ch] text-brisa">Prefere falar agora? {empresa.horario.texto}:</p>
          <a href={empresa.telefone.href} className="botao botao-coral mt-4 text-[1.0625rem]">
            <Phone className="size-5" aria-hidden="true" />
            Ligar {empresa.telefone.exibicao}
          </a>
        </div>

        <div className="rounded-bloco bg-gelo p-5 text-tinta sm:p-9 lg:p-11">
          {estado === 'enviado' || estado === 'whatsapp' ? (
            <m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={molas.suave} className="flex min-h-[26rem] flex-col justify-center" role="status">
              {estado === 'enviado' ? <CircleCheck className="size-14 text-corrente" aria-hidden="true" /> : <MessageCircle className="size-14 text-corrente" aria-hidden="true" />}
              <h3 ref={sucesso} tabIndex={-1} className="mt-6 text-[clamp(1.9rem,1.4rem+1.6vw,2.75rem)] text-profundo outline-none">
                {estado === 'enviado' ? 'Pedido enviado' : 'Falta tocar em enviar no WhatsApp'}
              </h3>
              <p className="mt-4 max-w-[42ch] text-guia leading-snug">
                {estado === 'enviado'
                  ? `O retorno será feito pelo número ${dados.telefone}. O horário só fica marcado depois dessa conversa.`
                  : 'A mensagem com o seu pedido já está escrita. Envie a conversa para a empresa receber; o horário só fica marcado depois da resposta.'}
              </p>
              {estado === 'whatsapp' && (
                <a href={linkWhatsApp(mensagemWhatsApp(dados))} target="_blank" rel="noopener noreferrer" className="botao botao-azul mt-8 self-start">
                  <MessageCircle className="size-5" aria-hidden="true" />
                  Abrir o WhatsApp de novo
                </a>
              )}
              <button
                type="button"
                className="botao botao-linha mt-3 self-start text-profundo"
                onClick={() => {
                  setDados(vazio);
                  setEstado('livre');
                }}
              >
                Enviar outro pedido
              </button>
            </m.div>
          ) : (
            <form ref={form} onSubmit={enviar} noValidate aria-label="Pedido de agendamento" className="grid gap-7">
              <fieldset data-invalido={erros.aparelho ? 'sim' : 'nao'} aria-describedby={erros.aparelho ? 'erro-aparelho' : undefined}>
                <legend className="mb-2.5 font-extrabold">Aparelho</legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(Object.keys(aparelhos) as AparelhoId[]).map(id => (
                    <label key={id} className="opcao">
                      <input type="radio" name="aparelho" value={id} checked={dados.aparelho === id} onChange={() => mudar('aparelho', id)} required />
                      {aparelhos[id].rotulo}
                    </label>
                  ))}
                </div>
                <Erro campo="aparelho" erros={erros} />
              </fieldset>

              <div>
                <label htmlFor="sintoma" className="mb-2.5 block font-extrabold">
                  Sintoma
                </label>
                <select
                  id="sintoma"
                  name="sintoma"
                  className="campo campo-lista"
                  value={dados.sintoma}
                  onChange={e => mudar('sintoma', e.target.value)}
                  required
                  {...aria('sintoma')}
                >
                  <option value="">{dados.aparelho ? 'Escolha o sintoma' : 'Escolha primeiro o aparelho'}</option>
                  {sintomas.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.rotulo}
                    </option>
                  ))}
                  {dados.aparelho && <option value={SINTOMA_OUTRO.id}>{SINTOMA_OUTRO.rotulo}</option>}
                </select>
                <Erro campo="sintoma" erros={erros} />
              </div>

              <div>
                <label htmlFor="bairro" className="mb-2.5 block font-extrabold">
                  Bairro
                </label>
                <input
                  id="bairro"
                  name="bairro"
                  className="campo"
                  autoComplete="address-level3"
                  maxLength={80}
                  value={dados.bairro}
                  onChange={e => mudar('bairro', e.target.value)}
                  required
                  {...aria('bairro')}
                />
                <Erro campo="bairro" erros={erros} />
              </div>

              <fieldset data-invalido={erros.periodo ? 'sim' : 'nao'} aria-describedby={erros.periodo ? 'erro-periodo' : undefined}>
                <legend className="mb-2.5 font-extrabold">Melhor período</legend>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {Object.entries(periodos).map(([id, rotulo]) => (
                    <label key={id} className="opcao">
                      <input type="radio" name="periodo" value={id} checked={dados.periodo === id} onChange={() => mudar('periodo', id)} required />
                      {rotulo}
                    </label>
                  ))}
                </div>
                <Erro campo="periodo" erros={erros} />
              </fieldset>

              <div>
                <label htmlFor="telefone" className="mb-2.5 block font-extrabold">
                  Telefone para retorno
                </label>
                <input
                  id="telefone"
                  name="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  className="campo"
                  value={dados.telefone}
                  onChange={e => mudar('telefone', formatarTelefone(e.target.value))}
                  required
                  {...aria('telefone')}
                />
                <Erro campo="telefone" erros={erros} />
              </div>

              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label>
                  Não preencha
                  <input name="site" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <div>
                <div role="alert">
                  <AnimatePresence>
                    {falha && (
                      <m.p
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mb-5 flex gap-3 rounded-peca bg-coral/20 p-4 leading-snug font-semibold"
                      >
                        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                        <span>
                          {falha}{' '}
                          <a href={empresa.telefone.href} className="elo whitespace-nowrap">
                            {empresa.telefone.exibicao}
                          </a>
                        </span>
                      </m.p>
                    )}
                  </AnimatePresence>
                </div>
                <button type="submit" value="whatsapp" className="botao botao-azul w-full text-[1.0625rem]">
                  <MessageCircle className="size-5" aria-hidden="true" />
                  Enviar pelo WhatsApp
                </button>
                {envioPeloSite && (
                  <button type="submit" value="site" aria-disabled={estado === 'enviando'} className="botao botao-linha mt-3 w-full text-[1.0625rem] text-profundo">
                    {estado === 'enviando' && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
                    {estado === 'enviando' ? 'Enviando pedido' : 'Enviar sem WhatsApp'}
                  </button>
                )}
                <p className="mt-4 text-[0.95rem] text-ardosia">
                  Seus dados são usados só para este atendimento. Veja a{' '}
                  <a href="/privacidade" className="elo font-semibold text-tinta">
                    política de privacidade
                  </a>
                  .
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
