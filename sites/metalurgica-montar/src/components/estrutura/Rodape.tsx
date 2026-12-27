import { empresa, navegacao } from '@/lib/empresa';

const servicos = ['Projetos', 'Consultoria técnica', 'Fabricação de estruturas metálicas', 'Montagem de estruturas metálicas', 'Serralheria'];

export function Rodape({ base = '' }: { base?: string }) {
  const n = 28;
  const barras = Array.from({ length: n }, (_, i) => `M${i * 50} ${i % 2 ? 6 : 54}L${(i + 1) * 50} ${i % 2 ? 54 : 6}`).join('');
  return (
    <footer data-tom="escuro" className="overflow-hidden bg-grafite text-nevoa">
      <svg viewBox={`0 0 ${n * 50} 60`} preserveAspectRatio="xMinYMid slice" className="block h-[clamp(2.75rem,4.3vw,6rem)] w-full text-aco" aria-hidden="true">
        <path d={`M0 6H${n * 50}M0 54H${n * 50}`} stroke="currentColor" strokeWidth="6" />
        <path d={barras} stroke="currentColor" strokeWidth="3" />
      </svg>
      <div className="conteudo grid gap-12 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-5">
          <p className="titulo-3 max-w-[14em]">{empresa.nome}</p>
          <address className="mt-5 not-italic text-aco-claro">
            {empresa.rua}<br />{empresa.cidade}-{empresa.uf}<br />
            <a href={empresa.telefoneLink} className="link mt-3 inline-block py-1 text-nevoa">{empresa.telefone}</a>
          </address>
        </div>
        <div className="md:col-span-4">
          <h2 className="font-semibold">Serviços</h2>
          <ul className="mt-4 space-y-2 text-aco-claro">{servicos.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <nav className="md:col-span-3" aria-label="Rodapé">
          <h2 className="font-semibold">Nesta página</h2>
          <ul className="mt-3">
            {[...navegacao, { href: '#orcamento', rotulo: 'Orçamento' }].map((l) => (
              <li key={l.href}><a href={base + l.href} className="inline-block py-1.5 text-aco-claro underline-offset-4 hover:text-nevoa hover:underline">{l.rotulo}</a></li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="conteudo flex flex-col gap-2 border-t border-grafite-3 pb-24 pt-6 text-[0.95rem] text-aco-claro md:flex-row md:justify-between">
        <p>Os modelos 3D e desenhos deste site são ilustrativos e não representam obras executadas.</p>
        <a href="#inicio" className="link shrink-0 py-1 text-nevoa">Voltar ao início</a>
      </div>
    </footer>
  );
}
