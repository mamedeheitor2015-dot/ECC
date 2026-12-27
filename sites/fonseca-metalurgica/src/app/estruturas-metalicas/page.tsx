import type { Metadata } from "next";
import { CenaEstrutura } from "@/componentes/cena-estrutura";
import { PaginaServico, Preparar } from "@/componentes/pagina-servico";

export const metadata: Metadata = {
  title: "Estrutura metálica em Porto Velho",
  description: "Estruturas metálicas, fachadas e serralheria em geral em Porto Velho. Veja como colunas, vigas e treliças se encaixam e peça orçamento pelo WhatsApp.",
  alternates: { canonical: "/estruturas-metalicas/" },
};
export default function Pagina() {
  return (
    <PaginaServico rota="/estruturas-metalicas/" servico="estrutura" imagem="estrutura" titulo="Estruturas metálicas em Porto Velho" apoio="Para quem constrói ou amplia. A Fonseca também faz fachadas e serralheria em geral.">
      <CenaEstrutura titulo="Como as peças se encaixam." linkPagina={false} />
      <Preparar titulo="Antes de chamar, separe isto." itens={[
        { nome: "Projeto", texto: "Se você já tem planta ou projeto, envie na conversa. Se não tem, explique o que quer cobrir ou apoiar." },
        { nome: "Área", texto: "Comprimento, largura e altura aproximados do espaço." },
        { nome: "Terreno", texto: "Fotos do local, mostrando o chão, os muros e o que já está construído." },
      ]} />
    </PaginaServico>
  );
}
