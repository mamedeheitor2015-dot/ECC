import { AgendaProvider } from '@/components/Agenda';
import { BarraMovel } from '@/components/BarraMovel';
import { Cabecalho } from '@/components/Cabecalho';
import { Movimento } from '@/components/Movimento';
import { Rodape } from '@/components/Rodape';
import { Agendamento } from '@/components/secoes/Agendamento';
import { Atendimento } from '@/components/secoes/Atendimento';
import { Contato } from '@/components/secoes/Contato';
import { Cuidados } from '@/components/secoes/Cuidados';
import { Diagnostico } from '@/components/secoes/Diagnostico';
import { Duvidas } from '@/components/secoes/Duvidas';
import { Palco } from '@/components/secoes/Palco';
import { Servicos } from '@/components/secoes/Servicos';
import { Persiana } from '@/components/ui/Persiana';
import { duvidas } from '@/content/duvidas';
import { empresa, siteUrl } from '@/content/empresa';
import { temDestino } from '@/lib/envio';

const dadosEstruturados = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'HVACBusiness',
      '@id': `${siteUrl}/#empresa`,
      name: empresa.nome,
      url: siteUrl,
      image: `${siteUrl}/opengraph-image.png`,
      telephone: empresa.telefone.e164,
      description: 'Conserto de refrigeradores e ar-condicionado em Petrolina-PE.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: empresa.endereco.rua,
        addressLocality: empresa.endereco.cidade,
        addressRegion: empresa.endereco.uf,
        postalCode: empresa.endereco.cep,
        addressCountry: 'BR'
      },
      areaServed: { '@type': 'City', name: 'Petrolina' },
      hasMap: empresa.mapa,
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '07:00',
        closes: '18:00'
      }
    },
    { '@type': 'FAQPage', mainEntity: duvidas.map(d => ({ '@type': 'Question', name: d.p, acceptedAnswer: { '@type': 'Answer', text: d.r } })) }
  ]
};

export default function Pagina() {
  return (
    <Movimento>
      <AgendaProvider>
        <a href="#servicos" className="fixed top-3 left-3 z-50 -translate-y-24 rounded-peca bg-gelo px-4 py-3 font-bold text-profundo focus:translate-y-0">
          Pular para os serviços
        </a>
        <Cabecalho />
        <main>
          <Palco />
          <Persiana className="bg-[#082253] text-gelo" />
          <Servicos />
          <Diagnostico />
          <Persiana className="bg-coral text-profundo" />
          <Atendimento />
          <Cuidados />
          <Duvidas />
          <Agendamento envioPeloSite={temDestino()} />
          <Contato />
        </main>
        <Rodape />
        <BarraMovel />
      </AgendaProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados).replace(/</g, '\\u003c') }} />
    </Movimento>
  );
}
