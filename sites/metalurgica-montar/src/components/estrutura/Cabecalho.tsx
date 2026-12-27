'use client';
import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { empresa, enderecoCompleto, navegacao } from '@/lib/empresa';
import { Marca } from './Marca';

const tons: Record<string, string> = {
  claro: 'bg-chapa/92 text-grafite',
  nevoa: 'bg-nevoa/92 text-grafite',
  escuro: 'bg-grafite/92 text-nevoa',
  zarcao: 'bg-zarcao text-grafite',
};

export function Cabecalho({ base = '' }: { base?: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const fita = useRef<HTMLSpanElement>(null);
  const [tom, setTom] = useState('claro');
  const [ativo, setAtivo] = useState('');
  const [barra, setBarra] = useState(false);

  useEffect(() => {
    let pedido = 0;
    const alvos = [...navegacao.map((n) => n.href), '#orcamento'].map((h) => document.querySelector<HTMLElement>(h)).filter((n) => n !== null);
    const palco = document.querySelector<HTMLElement>('#inicio');
    const orcamento = document.querySelector<HTMLElement>('#orcamento');
    const ler = () => {
      pedido = 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (fita.current) fita.current.style.transform = `scaleX(${total > 0 ? Math.min(1, window.scrollY / total) : 0})`;
      // A mais interna vence: na versão sem 3D, as etapas têm tom próprio dentro do palco.
      const sob = [...document.querySelectorAll<HTMLElement>('main [data-tom], body > footer')].findLast((n) => { const r = n.getBoundingClientRect(); return r.top <= 34 && r.bottom > 34; });
      if (sob) setTom(sob.dataset.tom!);
      const meio = window.innerHeight * 0.4;
      setAtivo(alvos.map((n) => ({ id: n.id, topo: n.getBoundingClientRect().top })).filter((n) => n.topo <= meio).sort((a, b) => a.topo - b.topo).at(-1)?.id ?? '');
      setBarra(!!palco && !!orcamento && palco.getBoundingClientRect().bottom < window.innerHeight * 0.5 && orcamento.getBoundingClientRect().top > window.innerHeight * 0.7);
    };
    const aoRolar = () => { pedido ||= requestAnimationFrame(ler); };
    ler();
    // O palco troca de tom durante a animação, um pouco depois da rolagem.
    const observador = new MutationObserver(aoRolar);
    if (palco) observador.observe(palco, { attributeFilter: ['data-tom'] });
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', aoRolar);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(pedido);
      window.removeEventListener('scroll', aoRolar);
      window.removeEventListener('resize', aoRolar);
    };
  }, []);

  const fechar = () => menu.current?.close();

  return (
    <>
      <a href="#conteudo" className="botao botao-principal fixed left-4 top-3 z-[70] -translate-y-24 focus:translate-y-0">Pular para o conteúdo</a>
      <header data-tom={tom === 'escuro' ? 'escuro' : 'claro'} className={`fixed inset-x-0 top-0 z-50 h-[var(--topo)] backdrop-blur-md transition-colors duration-300 ${tons[tom]}`}>
        <div className="conteudo flex h-full items-center justify-between gap-6">
          <a href={`${base}#inicio`} className="py-2"><Marca /></a>
          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {navegacao.map((n) => {
              const atual = ativo === n.href.slice(1);
              return (
                <a key={n.href} href={base + n.href} aria-current={atual ? 'location' : undefined} className="group relative px-3 py-3 text-[0.98rem] font-medium">
                  {n.rotulo}
                  <span className={`absolute inset-x-3 bottom-2 h-[3px] origin-left bg-current transition-transform duration-300 ease-montagem ${atual ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </a>
              );
            })}
            <a href={`${base}#orcamento`} className={`botao ml-3 !min-h-11 !py-2 ${tom === 'zarcao' ? 'bg-grafite text-nevoa before:bg-grafite-3' : 'botao-principal'}`}>Pedir orçamento</a>
          </nav>
          <button type="button" onClick={() => menu.current?.showModal()} className="-mr-2 grid size-12 place-items-center lg:hidden" aria-label="Abrir menu" aria-haspopup="dialog"><Menu size={28} aria-hidden /></button>
        </div>
        <div className="trena" aria-hidden="true"><span ref={fita} className={`trena-fita ${tom === 'zarcao' ? '!bg-grafite' : ''}`} /></div>
      </header>

      <dialog ref={menu} className="menu" aria-label="Menu" data-tom="escuro">
        <div className="conteudo flex h-[var(--topo)] w-full shrink-0 items-center justify-between">
          <Marca />
          <button type="button" onClick={fechar} className="-mr-2 grid size-12 place-items-center" aria-label="Fechar menu"><X size={28} aria-hidden /></button>
        </div>
        <nav aria-label="Menu" className="conteudo flex w-full flex-1 flex-col justify-center py-4">
          {navegacao.map((n) => (
            <a key={n.href} href={base + n.href} onClick={fechar} className="border-b border-grafite-3 py-[clamp(0.6rem,2vh,1.1rem)] font-titulo text-[clamp(1.7rem,9vw,3.2rem)] font-bold leading-none tracking-[-0.04em] [font-stretch:115%] active:text-zarcao">{n.rotulo}</a>
          ))}
        </nav>
        <div className="conteudo w-full shrink-0 pb-6">
          <p className="mb-4 text-aco-claro">{enderecoCompleto}</p>
          <div className="grid grid-cols-2 gap-3">
            <a href={empresa.telefoneLink} className="botao botao-linha"><Phone size={18} aria-hidden />Ligar</a>
            <a href={`${base}#orcamento`} onClick={fechar} className="botao botao-principal">Orçamento</a>
          </div>
        </div>
      </dialog>

      <div inert={!barra} className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-[auto_1fr] gap-2 bg-grafite p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-nevoa transition-transform duration-300 ease-montagem lg:hidden ${barra ? '' : 'translate-y-full'}`}>
        <a href={empresa.telefoneLink} className="botao botao-linha" aria-label={`Ligar para ${empresa.telefone}`}><Phone size={20} aria-hidden /></a>
        <a href={`${base}#orcamento`} className="botao botao-principal">Pedir orçamento</a>
      </div>
    </>
  );
}
