import type { Metadata } from 'next';
import { Rodape } from '@/components/Rodape';
import { Marca } from '@/components/ui/Marca';
import { empresa } from '@/content/empresa';

export const metadata: Metadata = {
  title: 'Política de privacidade | Climatizar Refrigeração',
  description: 'Quais dados o formulário da Climatizar Refrigeração recolhe e para que são usados.',
  alternates: { canonical: '/privacidade' }
};

const blocos = [
  ['O que é recolhido', 'O formulário de agendamento pede aparelho, sintoma, bairro, período e telefone. O site não pede nome, CPF nem dados de pagamento.'],
  ['Para que serve', 'Os dados são usados para retornar o contato e combinar o atendimento que você pediu.'],
  [
    'Como chega à empresa',
    'Pelo WhatsApp, a mensagem sai da sua própria conta e segue as regras desse aplicativo. Quando o envio é feito sem WhatsApp, o pedido passa pelo servidor do site e por serviços de envio de mensagens até a caixa de entrada da empresa. O endereço IP é usado por alguns minutos, só na memória do servidor, para evitar envios em massa.'
  ],
  ['Cookies', 'O site não usa cookies de publicidade nem ferramentas de rastreamento. O botão do Google Maps abre o site do Google, que tem regras próprias.']
];

export default function Privacidade() {
  return (
    <>
      <header className="bg-profundo text-gelo">
        <div className="faixa flex h-[4.5rem] items-center justify-between">
          <a href="/" aria-label="Climatizar Refrigeração, página inicial">
            <Marca />
          </a>
          <a href="/" className="elo py-2 font-semibold">
            Voltar ao site
          </a>
        </div>
      </header>
      <main className="faixa respiro">
        <h1 className="text-titulo text-profundo">Política de privacidade</h1>
        <div className="mt-12 max-w-[44rem] space-y-10 text-[1.0625rem]">
          {blocos.map(([t, d]) => (
            <section key={t}>
              <h2 className="text-2xl text-profundo">{t}</h2>
              <p className="mt-3">{d}</p>
            </section>
          ))}
          <section>
            <h2 className="text-2xl text-profundo">Seus direitos</h2>
            <p className="mt-3">
              A Lei Geral de Proteção de Dados (Lei 13.709/2018) garante a você pedir acesso, correção ou exclusão dos seus dados. Para isso, ligue para{' '}
              <a href={empresa.telefone.href} className="elo font-bold whitespace-nowrap">
                {empresa.telefone.exibicao}
              </a>
              , {empresa.horario.texto.toLowerCase()}.
            </p>
          </section>
        </div>
      </main>
      <Rodape base="/" />
    </>
  );
}
