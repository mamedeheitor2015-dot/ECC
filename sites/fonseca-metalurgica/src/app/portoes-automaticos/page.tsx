import type { Metadata } from "next";
import { CenaPortao } from "@/componentes/cena-portao";
import { PaginaServico, Preparar } from "@/componentes/pagina-servico";
import { Sinais } from "@/componentes/sinais";

export const metadata: Metadata = {
  title: "Portão automático em Porto Velho",
  description: "Portão automático novo, automatização, manutenção e revisão em Porto Velho. Veja como o portão funciona e peça orçamento pelo WhatsApp da Fonseca.",
  alternates: { canonical: "/portoes-automaticos/" },
};
export default function Pagina() {
  return (
    <PaginaServico rota="/portoes-automaticos/" servico="portao" imagem="portao" titulo="Portões automáticos em Porto Velho" apoio="Portão novo, automatização, manutenção e revisão. Há 38 anos na cidade.">
      <CenaPortao titulo="Veja o que acontece quando ele abre." />
      <Sinais />
      <Preparar titulo="Antes de chamar, separe isto." itens={[
        { nome: "Medida", texto: "Largura e altura do vão da garagem. Uma medida aproximada já ajuda a começar a conversa." },
        { nome: "Foto", texto: "Uma de frente, mostrando o vão inteiro. Se já existe portão com motor, mande outra do motor." },
        { nome: "Espaço ao lado", texto: "Um portão deslizante precisa de lugar para correr. Conte se há muro livre de um dos lados." },
      ]} />
    </PaginaServico>
  );
}
