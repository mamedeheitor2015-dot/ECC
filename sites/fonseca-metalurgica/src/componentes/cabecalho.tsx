"use client";
import { Menu, Phone, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { empresa } from "@/dados/empresa";
import { BotaoOrcamento } from "./botao";

const elos = [
  { href: "/portoes-automaticos/", nome: "Portões" },
  { href: "/portas-de-enrolar/", nome: "Portas de enrolar" },
  { href: "/#inox", nome: "Inox e sob medida" },
  { href: "/estruturas-metalicas/", nome: "Estruturas" },
  { href: "/#conserto", nome: "Conserto" },
  { href: "/#historia", nome: "38 anos" },
];

function CordaoDeSolda() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  useMotionValueEvent(scrollYProgress, "change", (v) => ref.current?.style.setProperty("--p", `${(v * 100).toFixed(2)}%`));
  return <div ref={ref} className="cordao" aria-hidden><div className="cordao-metal" /><div className="cordao-calor" /><div className="cordao-ponta" /></div>;
}

export function Cabecalho() {
  const [aberto, setAberto] = useState(false);
  const caminho = usePathname();
  const reduz = useReducedMotion();
  const gatilho = useRef<HTMLButtonElement>(null), painel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const html = document.documentElement, conteudo = document.querySelectorAll<HTMLElement>("main, footer, [data-fixo]");
    html.style.overflow = "hidden";
    conteudo.forEach((e) => (e.inert = true));
    painel.current?.querySelector("a")?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setAberto(false); gatilho.current?.focus(); } };
    const largo = matchMedia("(min-width: 1280px)"), fechar = () => largo.matches && setAberto(false);
    addEventListener("keydown", tecla); largo.addEventListener("change", fechar);
    return () => { html.style.overflow = ""; conteudo.forEach((e) => (e.inert = false)); removeEventListener("keydown", tecla); largo.removeEventListener("change", fechar); };
  }, [aberto]);

  return (
    <header className="cabecalho fixed inset-x-0 top-0 z-50">
      <div className="moldura relative z-10 flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
        <Link href="/" className="font-titulo text-[1.65rem] leading-none font-bold tracking-tight whitespace-nowrap" aria-label="Fonseca Metalúrgica, página inicial" onClick={() => setAberto(false)}>
          Fonseca <span className="font-semibold text-zinco">Metalúrgica</span>
        </Link>
        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-6 whitespace-nowrap font-titulo 2xl:gap-8 text-[1.25rem] font-semibold">
            {elos.map((e) => (
              <li key={e.href}><Link href={e.href} aria-current={caminho === e.href ? "page" : undefined}
                className="block py-3 decoration-zinco decoration-[3px] underline-offset-8 hover:underline aria-[current=page]:underline">{e.nome}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={empresa.telefoneLink} className="hidden items-center gap-2 px-3 py-3 text-nota font-semibold whitespace-nowrap tabular-nums hover:underline md:flex xl:hidden 2xl:flex"><Phone size={18} aria-hidden />{empresa.telefone}</a>
          <div className="hidden pb-1 md:block"><BotaoOrcamento className="whitespace-nowrap !min-h-11 !px-4 !py-2 !text-[1.15rem]">Pedir orçamento</BotaoOrcamento></div>
          <button ref={gatilho} type="button" aria-expanded={aberto} aria-controls="menu" onClick={() => setAberto(!aberto)}
            className="-mr-2 flex h-12 items-center gap-2 px-2 font-titulo text-[1.25rem] font-semibold xl:hidden">
            {aberto ? "Fechar" : "Menu"}{aberto ? <X size={26} aria-hidden /> : <Menu size={26} aria-hidden />}
          </button>
        </div>
      </div>
      <CordaoDeSolda />
      <AnimatePresence>
        {aberto && (
          <motion.div ref={painel} id="menu" className="escuro absolute inset-x-0 top-0 -z-10 h-dvh overflow-y-auto pt-24 pb-10 xl:hidden"
            initial={reduz ? { opacity: 0 } : { y: "-100%" }} animate={reduz ? { opacity: 1 } : { y: 0 }} exit={reduz ? { opacity: 0 } : { y: "-100%" }} transition={{ duration: 0.42, ease: [0.3, 0, 0.1, 1] }}>
            <nav aria-label="Menu" className="moldura">
              <ul>
                {elos.map((e) => (
                  <li key={e.href} className="border-b border-white/15"><Link href={e.href} onClick={() => setAberto(false)} aria-current={caminho === e.href ? "page" : undefined}
                    className="block py-3.5 font-titulo text-[2.1rem] leading-none font-bold aria-[current=page]:text-zinco">{e.nome}</Link></li>
                ))}
              </ul>
              <div className="mt-8 grid gap-5"><BotaoOrcamento aoClicar={() => setAberto(false)} />
                <a href={empresa.telefoneLink} className="botao botao-zinco"><Phone size={20} aria-hidden />Ligar para {empresa.telefone}</a></div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
