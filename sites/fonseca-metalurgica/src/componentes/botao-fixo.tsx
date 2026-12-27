"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BotaoOrcamento } from "./botao";

/** Só no celular: aparece depois da abertura e some quando o formulário está na tela. */
export function BotaoFixo() {
  const [ver, setVer] = useState(false);
  const caminho = usePathname();
  useEffect(() => {
    const visiveis = new Set<Element>();
    const io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target))); setVer(visiveis.size === 0); }, { rootMargin: "0px 0px -35% 0px" });
    document.querySelectorAll("#inicio, #orcamento, #onde, footer").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [caminho]);
  return (
    <div data-fixo inert={!ver} className={`fixed inset-x-0 bottom-0 sobre-cena z-40 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-transform duration-300 ease-mecanico md:hidden ${ver ? "" : "translate-y-full"}`}>
      <BotaoOrcamento className="w-full" />
    </div>
  );
}
