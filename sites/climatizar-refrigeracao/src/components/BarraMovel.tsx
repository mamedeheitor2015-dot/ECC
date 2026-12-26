'use client';

import { CalendarDays, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { empresa } from '@/content/empresa';

/** Ações fixas no celular. Some na abertura, no formulário e no rodapé, onde a ação já está na tela. */
export function BarraMovel() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const cobertos = new Set<Element>();
    const io = new IntersectionObserver(es => {
      for (const e of es) e.isIntersecting ? cobertos.add(e.target) : cobertos.delete(e.target);
      setVisivel(cobertos.size === 0);
    });
    for (const id of ['inicio', 'agendamento', 'contato', 'rodape']) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <aside
      aria-label="Ações rápidas"
      inert={!visivel}
      className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 bg-profundo p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-gelo transition-transform duration-300 ease-sopro lg:hidden ${visivel ? '' : 'translate-y-full'}`}
    >
      <a href={empresa.telefone.href} className="botao botao-coral min-h-12 px-3">
        <Phone className="size-[1.1rem]" aria-hidden="true" />
        Ligar
      </a>
      <a href="#agendamento" className="botao botao-linha min-h-12 px-3">
        <CalendarDays className="size-[1.1rem]" aria-hidden="true" />
        Agendar
      </a>
    </aside>
  );
}
