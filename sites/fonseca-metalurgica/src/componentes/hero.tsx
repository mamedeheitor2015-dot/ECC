"use client";
import { ChevronsUp, Wrench } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EstadoPorta } from "@/cenas/porta-3d";
import { BotaoOrcamento } from "./botao";
import { fontes } from "./imagem";

const Porta3D = dynamic(() => import("@/cenas/porta-3d"), { ssr: false });
const LARGO = "(min-width: 1024px) and (min-aspect-ratio: 4/3)";
const AMARRA = `${LARGO} and (prefers-reduced-motion: no-preference)`;

function Camada({ nome, prioridade }: { nome: "oficina" | "porta"; prioridade?: boolean }) {
  return (
    <picture>
      <source media={LARGO} srcSet={fontes(`${nome}-larga`)} sizes="100vw" />
      <img src={`/img/${nome}-alta.webp`} srcSet={fontes(`${nome}-alta`)} sizes="100vw" alt="" width={900} height={1600} fetchPriority={prioridade ? "high" : undefined} />
    </picture>
  );
}

export function Hero() {
  const secao = useRef<HTMLElement>(null), fundo = useRef<HTMLDivElement>(null);
  const estado = useRef<EstadoPorta>({ p: 0 });
  const [mascara, setMascara] = useState<HTMLImageElement | null>(null);
  const [pintada, setPintada] = useState(false);

  // No computador, a rolagem comanda a porta. GSAP só é baixado nesse caso.
  useEffect(() => {
    let vivo = true, limpar = () => {};
    const mq = matchMedia(AMARRA);
    const ligar = async () => {
      limpar(); limpar = () => {};
      if (!mq.matches) { setMascara(null); setPintada(false); return; }
      const [{ default: gsap }, { ScrollTrigger }, { temWebGL }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("@/cenas/comum")]);
      if (!vivo) return;
      gsap.registerPlugin(ScrollTrigger);
      const el = secao.current!;
      const t = gsap.to(estado.current, {
        p: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.35 },
        onUpdate: () => {
          const { p, pedir } = estado.current;
          el.style.setProperty("--porta", p.toFixed(4));
          fundo.current!.style.transform = `scale(${(1.1 - p * 0.1).toFixed(4)})`;
          pedir?.();
        },
      });
      limpar = () => { t.scrollTrigger?.kill(); t.kill(); };
      if (temWebGL()) {
        const img = new Image();
        img.src = "/img/letreiro-largo.webp";
        await img.decode().catch(() => null);
        if (vivo && img.naturalWidth) setMascara(img);
      }
    };
    ligar();
    mq.addEventListener("change", ligar);
    return () => { vivo = false; mq.removeEventListener("change", ligar); limpar(); };
  }, []);

  const aoPintar = useCallback(() => setPintada(true), []);
  const abrir = useCallback(() => {
    const el = secao.current!;
    if (matchMedia(AMARRA).matches) scrollTo({ top: el.offsetTop + el.offsetHeight - innerHeight, behavior: "smooth" });
  }, []);
  // Quem navega por teclado não pode focar um botão atrás da porta.
  const aoFocar = () => { if (estado.current.p < 0.7) abrir(); };

  return (
    <section ref={secao} id="inicio" className="hero escuro" aria-label="Apresentação">
      <div className="hero-palco">
        <div ref={fundo} className="hero-camada"><Camada nome="oficina" /></div>
        <div className="hero-camada hero-veu" />
        <div className="moldura absolute inset-x-0 bottom-0 pb-28 lg:pb-[9vh]" onFocusCapture={aoFocar}>
          <h1 className="max-w-[9.2em] text-heroi">Aço que abre, fecha e aguenta.</h1>
          <p className="mt-5 max-w-[27em] text-[1.125rem] lg:mt-7 lg:text-[1.3125rem]">Portões automáticos, portas de enrolar, inox e estruturas metálicas em Porto Velho. Há 38 anos.</p>
          <div className="mt-7 flex flex-col gap-4 sm:flex-row lg:mt-9">
            <BotaoOrcamento />
            <a href="#conserto" className="botao botao-zinco"><Wrench size={20} aria-hidden className="shrink-0" />Meu portão está com problema</a>
          </div>
        </div>
        <p className="absolute right-5 bottom-20 hidden text-nota text-zinco lg:right-16 lg:bottom-[9vh] lg:block">Ilustração de oficina</p>
        <div className="hero-camada hero-porta" style={{ opacity: pintada ? 0 : 1 }} aria-hidden><Camada nome="porta" prioridade /></div>
        {mascara && <div className="hero-camada hero-tela pointer-events-none" style={{ opacity: pintada ? 1 : 0 }}><Porta3D estado={estado} mascara={mascara} aoPintar={aoPintar} /></div>}
        <div className="hero-soleira sobre-cena absolute inset-x-0 bottom-0 z-10">
          <div className="moldura flex items-center justify-between gap-8 py-5">
            <p className="max-w-[46em]">Portões automáticos, portas de enrolar, inox e estruturas metálicas em Porto Velho.</p>
            <button type="button" className="botao botao-zinco shrink-0" onClick={abrir}><ChevronsUp size={22} aria-hidden />Abrir a porta</button>
          </div>
        </div>
      </div>
      <noscript><style>{".hero-porta,.hero-soleira{display:none!important}.hero{height:auto!important}"}</style></noscript>
    </section>
  );
}
