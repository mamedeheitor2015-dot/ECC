"use client";
import { Check, MessageCircle, Phone } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { empresa } from "@/dados/empresa";
import { servicos, type ServicoId } from "@/dados/servicos";
import { linkWhatsapp, mensagemOrcamento, validarEtapa, type Erros, type Pedido } from "@/lib/whatsapp";
import { EVENTO_SERVICO } from "./botao";

const perguntas = ["O que você precisa?", "Onde e que tamanho?", "Conte do seu jeito"];
type Campo = "bairro" | "medida" | "descricao" | "nome";

export function Orcamento({ servico = "" }: { servico?: ServicoId | "" }) {
  const [p, setP] = useState<Pedido>({ servico, bairro: "", medida: "", descricao: "", nome: "" });
  const [etapa, setEtapa] = useState(0), [erros, setErros] = useState<Erros>({}), [enviado, setEnviado] = useState("");
  const form = useRef<HTMLFormElement>(null), mudou = useRef(false);
  const reduz = useReducedMotion();

  useEffect(() => {
    const ouvir = (e: Event) => { setP((v) => ({ ...v, servico: (e as CustomEvent<ServicoId>).detail })); setErros({}); setEnviado(""); setEtapa(0); };
    addEventListener(EVENTO_SERVICO, ouvir);
    return () => removeEventListener(EVENTO_SERVICO, ouvir);
  }, []);

  const mudar = (campo: keyof Pedido, valor: string) => { setP((v) => ({ ...v, [campo]: valor })); setErros((e) => ({ ...e, [campo]: undefined })); };
  const ir = (n: number) => { mudou.current = true; setErros({}); setEtapa(n); };
  // Ao trocar de pergunta, o foco vai para o novo título assim que ele entra na tela.
  const titulo = useCallback((el: HTMLLegendElement | null) => { if (el && mudou.current) { mudou.current = false; el.focus({ preventScroll: true }); } }, []);

  const avancar = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validarEtapa(etapa, p);
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) { form.current?.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus(); return; }
    if (etapa < 2) return ir(etapa + 1);
    const link = linkWhatsapp(mensagemOrcamento(p));
    window.open(link, "_blank", "noopener");
    setEnviado(link);
  };

  const campo = (id: Campo, rotulo: string, extra: { ajuda?: string; area?: boolean; auto?: string; opcional?: boolean }) => {
    const Tag = extra.area ? "textarea" : "input";
    const desc = [extra.ajuda && `${id}-ajuda`, erros[id] && `${id}-erro`].filter(Boolean).join(" ") || undefined;
    return (
      <div>
        <label htmlFor={id} className="block font-semibold">{rotulo}{extra.opcional && <span className="font-normal"> (opcional)</span>}</label>
        {extra.ajuda && <p id={`${id}-ajuda`} className="text-nota text-grafite">{extra.ajuda}</p>}
        <Tag id={id} name={id} value={p[id]} rows={extra.area ? 4 : undefined} autoComplete={extra.auto ?? "off"} maxLength={extra.area ? 600 : 80} aria-invalid={!!erros[id]} aria-describedby={desc} aria-required={!extra.opcional}
          onChange={(e: { target: { value: string } }) => mudar(id, e.target.value)} className="campo mt-2" />
        {erros[id] && <p id={`${id}-erro`} className="mt-2 font-semibold text-[#8f1f07]">{erros[id]}</p>}
      </div>
    );
  };

  return (
    <section id="orcamento" className="dobra bg-zinco py-secao">
      <div className="moldura grade gap-y-10">
        <div className="col-span-12 lg:col-span-5">
          <h2 className="text-titulo">Diga a medida. A gente fala do resto.</h2>
          <p className="mt-6 max-w-[30em] text-[1.2rem]">Responda três perguntas. A mensagem chega pronta no WhatsApp da Fonseca, e lá você anexa a foto.</p>
          <a href={empresa.telefoneLink} className="mt-6 inline-flex items-center gap-3 py-2 font-titulo text-subtitulo font-bold tabular-nums hover:underline"><Phone size={26} aria-hidden />{empresa.telefone}</a>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          {enviado ? (
            <div className="bg-cal p-6 md:p-10" role="status">
              <Check size={44} strokeWidth={3} className="text-azul" aria-hidden />
              <h3 className="mt-4 text-subtitulo">Falta só tocar em enviar no WhatsApp.</h3>
              <p className="mt-3">A conversa abriu em outra aba com sua mensagem pronta. Aproveite e anexe uma foto do local ou do portão.</p>
              <div className="mt-7 flex flex-wrap gap-4"><a href={enviado} target="_blank" rel="noopener" className="botao botao-brasa"><MessageCircle size={22} aria-hidden />Abrir a conversa de novo</a>
                <button type="button" className="botao botao-aco" onClick={() => { setEnviado(""); ir(0); }}>Corrigir o pedido</button></div>
            </div>
          ) : (
            <form ref={form} noValidate onSubmit={avancar} className="bg-cal p-5 md:p-10">
              <div className="flex items-center gap-4"><p className="shrink-0 font-semibold">Pergunta {etapa + 1} de 3</p>
                <div className="grid h-2 flex-1 grid-cols-3 gap-1" aria-hidden>{perguntas.map((q, i) => <span key={q} className={i <= etapa ? "bg-azul" : "bg-zinco"} />)}</div></div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.fieldset key={etapa} className="mt-6 min-h-[23rem]"
                  initial={reduz ? { opacity: 0 } : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduz ? { opacity: 0 } : { opacity: 0, x: -24 }} transition={{ duration: 0.18 }}>
                  <legend ref={titulo} tabIndex={-1} className="font-titulo text-subtitulo font-bold outline-none">{perguntas[etapa]}</legend>
                  {etapa === 0 && (
                    <div className="mt-5" aria-describedby={erros.servico && "servico-erro"}>
                      <div className="grid gap-2">
                        {servicos.map((s) => (
                          <label key={s.id} className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 border-2 px-4 text-[1.125rem] transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-azul ${p.servico === s.id ? "border-azul bg-azul font-semibold text-cal" : "border-grafite bg-white hover:border-azul"}`}>
                            <input type="radio" name="servico" value={s.id} checked={p.servico === s.id} onChange={() => mudar("servico", s.id)} className="sr-only" />{s.nome}{p.servico === s.id && <Check size={22} strokeWidth={3} aria-hidden />}
                          </label>
                        ))}
                      </div>
                      {erros.servico && <p id="servico-erro" role="alert" className="mt-3 font-semibold text-[#8f1f07]">{erros.servico}</p>}
                    </div>
                  )}
                  {etapa === 1 && <div className="mt-5 grid gap-6">{campo("bairro", "Bairro", {})}{campo("medida", "Medida aproximada", { opcional: true, ajuda: "Largura e altura do vão. Se não souber, siga em frente." })}</div>}
                  {etapa === 2 && <div className="mt-5 grid gap-6">{campo("descricao", "O que você quer fazer?", { area: true })}{campo("nome", "Seu nome", { auto: "name" })}</div>}
                </motion.fieldset>
              </AnimatePresence>
              {etapa === 2 && <div className="mt-6 border-l-8 border-azul bg-white p-4"><p className="text-nota font-semibold">Sua mensagem vai assim:</p><p className="mt-1 break-words whitespace-pre-line">{mensagemOrcamento(p)}</p></div>}
              <div className="mt-7 flex flex-wrap gap-4 pb-1">
                {etapa > 0 && <button type="button" className="botao botao-zinco" onClick={() => ir(etapa - 1)}>Voltar</button>}
                <button type="submit" className={`botao flex-1 ${etapa === 2 ? "botao-brasa" : "botao-azul"}`}>{etapa === 2 ? <><MessageCircle size={22} aria-hidden className="shrink-0" />Pedir orçamento no WhatsApp</> : "Continuar"}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
