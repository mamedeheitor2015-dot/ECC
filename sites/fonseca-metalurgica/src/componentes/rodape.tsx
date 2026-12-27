import Link from "next/link";
import { empresa, linkRota } from "@/dados/empresa";

const servicos = [["/portoes-automaticos/", "Portões automáticos"], ["/portas-de-enrolar/", "Portas de enrolar"], ["/estruturas-metalicas/", "Estruturas metálicas"], ["/#inox", "Inox, churrasqueiras e lixeiras"], ["/#conserto", "Manutenção e revisão de portões"]];

export function Rodape() {
  return (
    <footer className="escuro dobra pt-16 pb-10 lg:pt-24">
      <div className="moldura">
        <p className="font-titulo text-[clamp(3.2rem,12.4vw,13rem)] leading-[0.82] font-bold tracking-tight">Fonseca <span className="text-zinco-2">Metalúrgica</span></p>
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          <nav aria-label="Serviços" className="lg:col-span-5"><h2 className="text-[1.6rem]">Serviços</h2><ul className="mt-3">{servicos.map(([h, n]) => <li key={h}><Link href={h} className="inline-block py-1.5 hover:underline">{n}</Link></li>)}</ul></nav>
          <div className="lg:col-span-4"><h2 className="text-[1.6rem]">Contato</h2>
            <ul className="mt-3"><li><a href={empresa.telefoneLink} className="inline-block py-1.5 tabular-nums hover:underline">Telefone e WhatsApp: {empresa.telefone}</a></li><li><a href={empresa.instagramLink} target="_blank" rel="noopener" className="inline-block py-1.5 hover:underline">Instagram: {empresa.instagram}</a></li></ul></div>
          <div className="lg:col-span-3"><h2 className="text-[1.6rem]">Endereço</h2>
            <p className="mt-3 py-1.5">{empresa.rua}<br />{empresa.bairro}, {empresa.cidade}, {empresa.uf}<br />CEP {empresa.cep}</p><a href={linkRota} target="_blank" rel="noopener" className="elo inline-block py-1.5">Traçar rota</a></div>
        </div>
        <div className="mt-14 flex flex-wrap justify-between gap-x-10 gap-y-3 border-t border-white/20 pt-6 pb-2 text-nota text-zinco"><p>{empresa.lema.join(" ")} Há 38 anos em Porto Velho.</p><p>As imagens e os modelos 3D deste site são ilustrações.</p></div>
      </div>
    </footer>
  );
}
