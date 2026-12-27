import { Phone } from 'lucide-react';
import { empresa } from '@/lib/empresa';
import { DesenhoHero } from './Desenho';

export function Hero() {
  return (
    <div className="hero">
      <div className="recorte"><DesenhoHero /></div>
      <div className="conteudo relative w-full pb-24 pt-[calc(var(--topo)+1rem)] md:pb-28">
        <h1 className="titulo-1">
          <span className="block">Estruturas</span>
          <span className="block">metálicas,</span>
          <span className="block">do projeto</span>
          <span className="block">à montagem</span>
        </h1>
        <div className="mt-6 flex flex-col gap-6 md:mt-8 lg:flex-row lg:items-end lg:justify-between">
          <p className="corrido">Projeto, consultoria técnica, fabricação e montagem para obras industriais, comerciais e residenciais. Em {empresa.cidade}, Bahia.</p>
          <div className="hero-acoes flex flex-wrap gap-3">
            <a href="#orcamento" className="botao botao-principal max-xs:flex-1">Pedir orçamento</a>
            <a href={empresa.telefoneLink} className="botao botao-linha max-xs:flex-1"><Phone size={18} aria-hidden />Ligar</a>
          </div>
        </div>
      </div>
    </div>
  );
}
