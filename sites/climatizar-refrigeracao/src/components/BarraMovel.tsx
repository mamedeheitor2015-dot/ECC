'use client';

import { CalendarDays, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { empresa, whatsappGeral } from '@/content/empresa';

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
      className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-2 bg-profundo p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-gelo transition-transform duration-300 ease-sopro lg:hidden ${visivel ? '' : 'translate-y-full'}`}
    >
      <a href={empresa.telefone.href} className="botao min-h-14 flex-col gap-1 px-1 py-2 text-[0.9rem] botao-coral">
        <Phone className="size-5" aria-hidden="true" />
        Ligar
      </a>
      <a href={whatsappGeral} target="_blank" rel="noopener noreferrer" className="botao min-h-14 flex-col gap-1 px-1 py-2 text-[0.9rem] botao-linha">
        <MessageCircle className="size-5" aria-hidden="true" />
        WhatsApp
      </a>
      <a href="#agendamento" className="botao min-h-14 flex-col gap-1 px-1 py-2 text-[0.9rem] botao-linha">
        <CalendarDays className="size-5" aria-hidden="true" />
        Agendar
      </a>
    </aside>
  );
}
