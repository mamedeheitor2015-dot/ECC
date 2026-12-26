'use client';

import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { empresa, secoes } from '@/content/empresa';
import { Marca } from './ui/Marca';

export function Cabecalho() {
  const [solido, setSolido] = useState(false);
  const [atual, setAtual] = useState('');
  const menu = useRef<HTMLDialogElement>(null);
  const barra = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let pedido = 0;
    const ler = () => {
      pedido = 0;
      const y = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (barra.current) barra.current.style.transform = `scaleX(${total > 0 ? Math.min(1, y / total) : 0})`;
      const palco = document.getElementById('inicio');
      setSolido(!palco || palco.getBoundingClientRect().bottom < 80);
      let id = '';
      for (const s of secoes) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) id = s.id;
      }
      setAtual(id);
    };
    const agendar = () => (pedido ||= requestAnimationFrame(ler));
    ler();
    addEventListener('scroll', agendar, { passive: true });
    addEventListener('resize', agendar);
    return () => {
      cancelAnimationFrame(pedido);
      removeEventListener('scroll', agendar);
      removeEventListener('resize', agendar);
    };
  }, []);

  // O menu é só do celular: fecha se a janela crescer.
  useEffect(() => {
    const mq = matchMedia('(min-width: 64rem)');
    const f = () => mq.matches && menu.current?.close();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${solido ? 'bg-gelo text-profundo shadow-[0_1px_0_var(--color-geada)]' : 'text-gelo'}`}>
      <div className="faixa flex h-[4.5rem] items-center justify-between gap-6">
        <a href="#inicio" className="rounded-md" aria-label="Climatizar Refrigeração, voltar ao início">
          <Marca />
        </a>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex gap-1">
            {secoes.map(s => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={atual === s.id ? 'location' : undefined}
                  className="block rounded-lg px-3.5 py-2.5 text-[0.95rem] font-semibold transition-colors hover:bg-current/10 aria-[current]:bg-current/10"
                >
                  {s.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={empresa.telefone.href} className="botao botao-coral hidden min-h-12 px-5 lg:inline-flex">
            <Phone className="size-[1.1rem]" aria-hidden="true" />
            {empresa.telefone.exibicao}
          </a>
          <a
            href={empresa.telefone.href}
            aria-label={`Ligar para ${empresa.telefone.exibicao}`}
            className="grid size-12 place-items-center rounded-peca bg-coral text-abismo lg:hidden"
          >
            <Phone className="size-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            aria-label="Abrir menu"
            aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}
            className="grid size-12 place-items-center rounded-peca lg:hidden"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div ref={barra} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-coral" />

      <dialog ref={menu} className="menu bg-profundo text-gelo" aria-label="Menu">
        <div className="faixa flex min-h-full flex-col pb-8">
          <div className="flex h-[4.5rem] items-center justify-between">
            <Marca />
            <button type="button" aria-label="Fechar menu" onClick={() => menu.current?.close()} className="grid size-12 place-items-center rounded-peca">
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Seções" className="flex flex-1 flex-col justify-center py-6">
            <ul>
              {[...secoes.slice(0, 5), { id: 'agendamento', rotulo: 'Agendar' }, secoes[5]].map(s => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={() => menu.current?.close()}
                    className="block py-2 text-[clamp(1.75rem,8.5vw,2.6rem)] leading-tight font-extrabold tracking-[-0.04em]"
                  >
                    {s.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href={empresa.telefone.href} className="botao botao-coral w-full">
            <Phone className="size-5" aria-hidden="true" />
            Ligar {empresa.telefone.exibicao}
          </a>
          <p className="mt-4 text-brisa">{empresa.horario.texto}</p>
        </div>
      </dialog>
    </header>
  );
}
