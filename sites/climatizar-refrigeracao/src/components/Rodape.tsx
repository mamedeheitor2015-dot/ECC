import { empresa, secoes, whatsappGeral } from '@/content/empresa';

export function Rodape({ base = '' }: { base?: string }) {
  return (
    <footer id="rodape" className="overflow-clip bg-abismo text-gelo">
      <div className="faixa grid gap-10 pt-16 pb-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] lg:pt-24">
        <div>
          <p className="max-w-[22ch] text-subtitulo leading-[1.1] font-extrabold tracking-[-0.035em]">
            Conserto de refrigeradores e <span className="whitespace-nowrap">ar-condicionado</span> em Petrolina.
          </p>
          <a href={empresa.telefone.href} className="elo mt-6 inline-block py-1 text-guia font-bold">
            {empresa.telefone.exibicao}
          </a>
          <a href={whatsappGeral} target="_blank" rel="noopener noreferrer" className="elo mt-3 block w-fit py-1 font-bold">
            Chamar no WhatsApp
          </a>
        </div>
        <nav aria-label="Rodapé">
          <ul className="-my-1.5">
            {[...secoes, { id: 'agendamento', rotulo: 'Agendar' }].map(s => (
              <li key={s.id}>
                <a href={`${base}#${s.id}`} className="inline-block py-1.5 font-semibold hover:underline">
                  {s.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-4 text-brisa">
          <address className="not-italic">
            {empresa.endereco.rua}
            <br />
            {empresa.endereco.bairro}, {empresa.endereco.cidade}-{empresa.endereco.uf}
            <br />
            CEP {empresa.endereco.cep}
          </address>
          <p>{empresa.horario.texto}</p>
          <a href="/privacidade" className="elo inline-block py-1 text-gelo">
            Política de privacidade
          </a>
        </div>
      </div>
      <p aria-hidden="true" className="-mb-[0.17em] text-center text-[21.5vw] leading-[0.95] font-extrabold tracking-[-0.07em] text-profundo select-none">
        Climatizar
      </p>
    </footer>
  );
}
