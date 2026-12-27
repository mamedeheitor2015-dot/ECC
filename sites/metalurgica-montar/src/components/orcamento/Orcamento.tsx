'use client';
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import { AlertCircle, CheckCircle2, LoaderCircle, Paperclip, X } from 'lucide-react';
import { empresa } from '@/lib/empresa';
import { curva, duracao, mola } from '@/lib/movimento';
import { camposVazios, enviarOrcamento, EXTENSOES, formatarTelefone, FORMULARIO, TIPOS_OBRA, validar, validarAnexo, type CampoComErro, type Campos, type Erros } from '@/lib/orcamento';
import { atualizarRascunho, useRascunho } from '@/lib/rascunho';

type Situacao = 'editando' | 'enviando' | 'enviado' | 'falhou';
const ordem: CampoComErro[] = ['tipo', 'largura', 'comprimento', 'altura', 'cidade', 'telefone', 'anexo'];

const Erro = ({ id, children }: { id: string; children?: ReactNode }) =>
  children ? <p id={id} className="mt-2 flex items-start gap-2 text-[0.98rem] text-erro"><AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />{children}</p> : null;

export function Orcamento() {
  const campos = useRascunho();
  const [anexo, setAnexo] = useState<File | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [situacao, setSituacao] = useState<Situacao>('editando');
  const [sobre, setSobre] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const armadilha = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (situacao === 'enviado' || situacao === 'falhou') aviso.current?.focus();
  }, [situacao]);

  const mudar = (nome: keyof Campos) => (ev: ChangeEvent<HTMLInputElement>) => {
    const v = nome === 'telefone' ? formatarTelefone(ev.target.value) : ev.target.value;
    atualizarRascunho({ [nome]: v });
    if (erros[nome]) setErros({ ...erros, [nome]: undefined });
  };
  /** Ao sair do campo, só reclama do que foi preenchido errado. */
  const conferir = (nome: keyof Campos) => () => {
    if (campos[nome].trim()) setErros((e) => ({ ...e, [nome]: validar(campos, anexo)[nome] }));
  };

  const anexar = (f: File | null) => {
    const erro = validarAnexo(f);
    setErros((e) => ({ ...e, anexo: erro }));
    setAnexo(erro ? null : f);
    if ((erro || !f) && entrada.current) entrada.current.value = '';
  };
  const soltar = (ev: DragEvent) => {
    ev.preventDefault();
    setSobre(false);
    if (ev.dataTransfer.files[0]) anexar(ev.dataTransfer.files[0]);
  };

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (situacao === 'enviando') return;
    const achados = validar(campos, anexo);
    setErros(achados);
    const primeiro = ordem.find((k) => achados[k]);
    if (primeiro) {
      form.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus();
      return;
    }
    setSituacao('enviando');
    try {
      await enviarOrcamento(campos, anexo, armadilha.current?.value ?? '');
      setSituacao('enviado');
    } catch {
      setSituacao('falhou');
    }
  };

  const recomecar = () => {
    atualizarRascunho(camposVazios);
    setAnexo(null);
    setErros({});
    setSituacao('editando');
  };

  const texto = (nome: keyof Campos, extra?: string) => ({
    id: `campo-${nome}`, name: nome, value: campos[nome], onChange: mudar(nome), onBlur: conferir(nome), className: 'campo',
    'aria-invalid': erros[nome] ? true : undefined,
    'aria-describedby': [extra, erros[nome] && `erro-${nome}`].filter(Boolean).join(' ') || undefined,
  });
  const erroMedida = (['largura', 'comprimento', 'altura'] as const).find((k) => erros[k]);
  const medidas = [campos.largura, campos.comprimento, campos.altura].filter(Boolean);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <section id="orcamento" data-tom="escuro" className="bg-grafite py-[var(--secao)] text-nevoa" aria-labelledby="orcamento-titulo">
          <div className="conteudo grid gap-12 lg:grid-cols-12">
            <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
              <h2 id="orcamento-titulo" className="titulo-2">Conte o que você quer construir</h2>
              <p className="corrido mt-6">Medida aproximada já serve para começar. Se tiver croqui, foto do local ou planta, anexe.</p>
              <p className="mt-8 text-aco-claro">Se preferir, ligue:</p>
              <a href={empresa.telefoneLink} className="link titulo-3 mt-1 inline-block py-1">{empresa.telefone}</a>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <AnimatePresence mode="wait" initial={false}>
                {situacao === 'enviado' ? (
                  <m.div key="ok" ref={aviso} tabIndex={-1} role="status" className="bg-nevoa p-7 text-grafite outline-none md:p-12" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: duracao.lenta, ease: curva }}>
                    <m.div initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={mola} className="w-fit"><CheckCircle2 size={52} className="text-zarcao-escuro" aria-hidden /></m.div>
                    <h3 className="titulo-3 mt-6">Pedido enviado</h3>
                    <p className="corrido mt-3">A Montar recebeu os dados da sua obra e pode retornar pelo telefone {campos.telefone}.</p>
                    <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                      <dt className="text-aco">Tipo de obra</dt><dd>{campos.tipo}</dd>
                      {medidas.length > 0 && <><dt className="text-aco">Medidas</dt><dd>{medidas.join(' × ')} m</dd></>}
                      <dt className="text-aco">Cidade</dt><dd>{campos.cidade}</dd>
                      {anexo && <><dt className="text-aco">Anexo</dt><dd className="break-all">{anexo.name}</dd></>}
                    </dl>
                    <button type="button" onClick={recomecar} className="botao botao-linha mt-8">Fazer outro pedido</button>
                  </m.div>
                ) : (
                  <m.form key="form" ref={form} name={FORMULARIO} method="POST" action="/obrigado/" encType="multipart/form-data" onSubmit={enviar} noValidate className="space-y-9" exit={{ opacity: 0, y: -16 }} transition={{ duration: duracao.rapida }}>
                    <input type="hidden" name="form-name" value={FORMULARIO} />
                    <p hidden><label>Não preencha este campo <input ref={armadilha} name="site" tabIndex={-1} autoComplete="off" /></label></p>

                    <fieldset aria-describedby={erros.tipo ? 'erro-tipo' : undefined}>
                      <legend className="mb-3 font-semibold">Tipo de obra</legend>
                      <div className="flex flex-wrap gap-2">
                        {TIPOS_OBRA.map((t) => (
                          <label key={t} className="opcao cursor-pointer">
                            <input type="radio" name="tipo" value={t} checked={campos.tipo === t} onChange={mudar('tipo')} className="sr-only" />
                            <span className="flex min-h-12 items-center rounded-[3px] border-2 border-[#7d8992] px-4 font-medium transition-colors hover:border-nevoa">{t}</span>
                          </label>
                        ))}
                      </div>
                      <Erro id="erro-tipo">{erros.tipo}</Erro>
                    </fieldset>

                    <fieldset>
                      <legend className="font-semibold">Medidas aproximadas, em metros</legend>
                      <p id="dica-medidas" className="mb-3 text-aco-claro">Deixe em branco o que ainda não souber.</p>
                      <div className="grid grid-cols-3 gap-3">
                        {(['largura', 'comprimento', 'altura'] as const).map((k) => (
                          <div key={k}>
                            <label htmlFor={`campo-${k}`} className="mb-1.5 block text-[0.95rem] capitalize">{k}</label>
                            <input {...texto(k, 'dica-medidas')} type="text" inputMode="decimal" autoComplete="off" />
                          </div>
                        ))}
                      </div>
                      {erroMedida && <Erro id={`erro-${erroMedida}`}>{erros[erroMedida]}</Erro>}
                    </fieldset>

                    <div className="grid gap-9 sm:grid-cols-2 sm:gap-4">
                      <div>
                        <label htmlFor="campo-cidade" className="mb-2 block font-semibold">Cidade da obra</label>
                        <input {...texto('cidade')} type="text" autoComplete="address-level2" required />
                        <Erro id="erro-cidade">{erros.cidade}</Erro>
                      </div>
                      <div>
                        <label htmlFor="campo-telefone" className="mb-2 block font-semibold">Seu telefone, com DDD</label>
                        <input {...texto('telefone')} type="tel" inputMode="tel" autoComplete="tel-national" required />
                        <Erro id="erro-telefone">{erros.telefone}</Erro>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="campo-anexo" className="mb-2 block font-semibold">Croqui, foto ou planta <span className="font-normal text-aco-claro">(opcional)</span></label>
                      <div onDragOver={(ev) => { ev.preventDefault(); setSobre(true); }} onDragLeave={() => setSobre(false)} onDrop={soltar} className={`relative rounded-[3px] border-2 border-dashed p-5 transition-colors focus-within:border-zarcao ${sobre ? 'border-zarcao bg-grafite-2' : erros.anexo ? 'border-erro' : 'border-[#7d8992] hover:border-nevoa'}`}>
                        <input ref={entrada} id="campo-anexo" name="anexo" type="file" accept={EXTENSOES.map((e) => `.${e}`).join(',')} onChange={(ev) => anexar(ev.target.files?.[0] ?? null)} aria-describedby={`dica-anexo${erros.anexo ? ' erro-anexo' : ''}`} className="absolute inset-0 size-full cursor-pointer opacity-0" />
                        {anexo ? (
                          <div className="flex items-center gap-3">
                            <Paperclip size={22} className="shrink-0 text-zarcao" aria-hidden />
                            <span className="min-w-0 flex-1 truncate">{anexo.name}</span>
                            <span className="shrink-0 text-aco-claro">{(anexo.size / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} MB</span>
                            <button type="button" onClick={() => anexar(null)} className="relative z-10 -my-2 grid size-11 shrink-0 place-items-center hover:text-zarcao" aria-label={`Remover ${anexo.name}`}><X size={22} aria-hidden /></button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3"><Paperclip size={22} className="shrink-0" aria-hidden /><span><span className="underline underline-offset-4">Escolher arquivo</span><span className="hidden lg:inline"> ou soltar aqui</span></span></div>
                        )}
                      </div>
                      <p id="dica-anexo" className="mt-2 text-[0.95rem] text-aco-claro">PDF, foto, DWG ou DXF, até 7 MB.</p>
                      <Erro id="erro-anexo">{erros.anexo}</Erro>
                    </div>

                    {situacao === 'falhou' && (
                      <m.div ref={aviso} tabIndex={-1} role="alert" className="border-2 border-erro p-5 outline-none" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: duracao.normal, ease: curva }}>
                        <p className="font-semibold">O pedido não foi enviado.</p>
                        <p className="mt-1">Seus dados continuam preenchidos. Confira a conexão e envie de novo, ou ligue para <a href={empresa.telefoneLink} className="link whitespace-nowrap">{empresa.telefone}</a>.</p>
                      </m.div>
                    )}

                    <div>
                      <button type="submit" disabled={situacao === 'enviando'} className="botao botao-principal w-full sm:w-auto sm:min-w-64">
                        {situacao === 'enviando' ? <><LoaderCircle size={20} className="animate-spin" aria-hidden />Enviando</> : situacao === 'falhou' ? 'Enviar de novo' : 'Enviar pedido'}
                      </button>
                      <p className="mt-4 text-[0.95rem] text-aco-claro">Os dados são usados para responder ao seu pedido de orçamento.</p>
                    </div>
                  </m.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </MotionConfig>
    </LazyMotion>
  );
}
