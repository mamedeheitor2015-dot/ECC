"use client";
import { useEffect, useRef } from "react";
import { empresa } from "@/dados/empresa";

/** Uma trena que se estica com a rolagem: cada marca grande é um ano de atividade. */
export function Historia() {
  const trena = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = trena.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let quadro = 0;
    const medir = () => { quadro = 0; const r = el.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * 0.98 - r.top) / (innerHeight * 0.62))); el.style.setProperty("--fita", `${((1 - p) * 100).toFixed(2)}%`); };
    const rolar = () => { quadro ||= requestAnimationFrame(medir); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { medir(); addEventListener("scroll", rolar, { passive: true }); } else removeEventListener("scroll", rolar); }, { rootMargin: "60px" });
    io.observe(el);
    return () => { io.disconnect(); removeEventListener("scroll", rolar); cancelAnimationFrame(quadro); };
  }, []);
  const anos = Array.from({ length: empresa.anos }, (_, i) => i + 1);
  return (
    <section id="historia" className="dobra overflow-clip bg-cal py-secao">
      <div className="moldura grade gap-y-8">
        <h2 className="col-span-12 text-titulo lg:col-span-7">Começou com trabalho. Continua assim.</h2>
        <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:pt-3">
          <p className="text-[1.25rem] leading-[1.5]">São 38 anos de metalúrgica em Porto Velho, com oficina na {empresa.rua}, no bairro {empresa.bairro}.</p>
        </div>
      </div>
      <div ref={trena} className="mt-14 [clip-path:inset(0_var(--fita,0%)_0_0)] lg:mt-20" role="img" aria-label="Trena com 38 marcas, uma para cada ano de atividade">
        <div className="relative flex h-28 bg-zinco lg:h-40" aria-hidden>
          <div className="absolute inset-x-0 bottom-0 h-2 bg-azul" />
          {anos.map((n) => {
            const cheio = n === 1 || n % 5 === 0 || n === empresa.anos;
            return (
              <div key={n} className="relative flex-1" style={{ backgroundImage: "linear-gradient(90deg, var(--color-aco) 1.5px, transparent 1.5px)", backgroundSize: "25% 14%", backgroundRepeat: "repeat-x" }}>
                <span className={`absolute top-0 right-0 bg-aco ${cheio ? "h-[42%] w-[3px]" : "h-[26%] w-[2px]"}`} />
                {cheio && <span className={`absolute right-1.5 bottom-4 font-titulo leading-none font-bold tabular-nums ${n === empresa.anos ? "bg-azul px-2 py-1 text-[2rem] text-cal lg:text-[4rem]" : `text-[1.3rem] lg:text-[2.2rem] ${n === 35 || n % 10 ? "max-lg:hidden" : ""}`}`}>{n}</span>}
              </div>
            );
          })}
          <span className="absolute inset-y-0 right-0 w-[3px] bg-aco" />
        </div>
      </div>
      <p className="moldura mt-14 font-titulo text-subtitulo font-bold text-azul lg:mt-20">{empresa.lema.join(" ")}</p>
    </section>
  );
}
