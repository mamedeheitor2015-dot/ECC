import type { Metadata } from "next";
import { CenaEstrutura } from "@/componentes/cena-estrutura";
import { CenaPortao } from "@/componentes/cena-portao";
import { Duvidas, Obras } from "@/componentes/conteudo-cliente";
import { Galeria } from "@/componentes/galeria";
import { Hero } from "@/componentes/hero";
import { Historia } from "@/componentes/historia";
import { Localizacao } from "@/componentes/localizacao";
import { Orcamento } from "@/componentes/orcamento";
import { Portas } from "@/componentes/portas";
import { Seletor } from "@/componentes/seletor";
import { Sinais } from "@/componentes/sinais";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Inicio() {
  return (
    <main id="conteudo">
      <Hero /><Seletor /><CenaPortao /><Sinais /><Portas /><Galeria /><CenaEstrutura /><Historia /><Obras /><Duvidas /><Orcamento /><Localizacao />
    </main>
  );
}
