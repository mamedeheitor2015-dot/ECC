import type { Metadata } from "next";
import { Imagem } from "@/componentes/imagem";
import { PaginaServico, Preparar } from "@/componentes/pagina-servico";

export const metadata: Metadata = {
  title: "Porta de enrolar em Porto Velho",
  description: "Porta de enrolar de aço para comércio em Porto Velho. Entenda as partes da porta, saiba o que medir e peça orçamento pelo WhatsApp da Fonseca Metalúrgica.",
  alternates: { canonical: "/portas-de-enrolar/" },
};
const partes = [
  { nome: "Lâminas", texto: "Tiras de aço encaixadas uma na outra. É o encaixe que deixa a porta dobrar para enrolar." },
  { nome: "Guias", texto: "Os trilhos dos dois lados do vão. Seguram as lâminas retas enquanto a porta sobe e desce." },
  { nome: "Eixo", texto: "O tubo no alto, onde a porta se enrola quando está aberta." },
  { nome: "Soleira", texto: "A peça reforçada de baixo, que encosta no chão e fecha a porta." },
];
export default function Pagina() {
  return (
    <PaginaServico rota="/portas-de-enrolar/" servico="porta-de-enrolar" imagem="fachada" titulo="Portas de enrolar em Porto Velho" apoio="Para o comércio que abre cedo e precisa fechar tranquilo.">
      <section className="dobra bg-zinco"><div className="lg:grid lg:grid-cols-2">
        <figure className="overflow-hidden"><Imagem id="porta-alta" alt="Lâminas de aço galvanizado de uma porta de enrolar, com letreiro azul pintado." sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-square h-full w-full object-cover object-[50%_35%] lg:aspect-auto lg:max-h-[60rem]" /></figure>
        <div className="px-5 py-16 md:px-10 lg:px-16 lg:py-24"><h2 className="text-titulo">Quatro partes que sobem juntas.</h2>
          <dl className="mt-10 border-t-2 border-aco">{partes.map((p) => <div key={p.nome} className="border-b-2 border-aco/30 py-5"><dt className="font-titulo text-[1.9rem] leading-none font-bold">{p.nome}</dt><dd className="mt-2 max-w-[34em]">{p.texto}</dd></div>)}</dl><p className="mt-5 text-nota">Imagem: ilustração.</p></div>
      </div></section>
      <Preparar titulo="Antes de chamar, separe isto." itens={[
        { nome: "Vão", texto: "Largura e altura da abertura, de parede a parede e do chão ao teto do vão." },
        { nome: "Alto do vão", texto: "Conte quanto sobra de parede acima da abertura. É ali que a porta enrola." },
        { nome: "Foto", texto: "Uma de frente, da calçada. Se já existe porta no lugar, mostre como ela está." },
      ]} />
    </PaginaServico>
  );
}
