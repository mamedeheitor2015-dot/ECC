import { Cabecalho } from '@/components/estrutura/Cabecalho';
import { Rodape } from '@/components/estrutura/Rodape';
import { Orcamento } from '@/components/orcamento/Orcamento';
import { PalcoServidor } from '@/components/palco/PalcoServidor';
import { Contato } from '@/components/secoes/Contato';
import { Obras } from '@/components/secoes/Obras';
import { Processo } from '@/components/secoes/Processo';
import { VaoLivre } from '@/components/secoes/VaoLivre';
import { Servicos } from '@/components/servicos/Servicos';
import { Setores } from '@/components/setores/Setores';
import { empresa, siteUrl } from '@/lib/empresa';

const dadosEstruturados = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: empresa.nome,
  ...(siteUrl && { url: siteUrl, image: `${siteUrl}/opengraph-image.png` }),
  telephone: empresa.telefoneE164,
  address: { '@type': 'PostalAddress', streetAddress: empresa.rua, addressLocality: empresa.cidade, addressRegion: empresa.uf, addressCountry: 'BR' },
  hasMap: empresa.mapa,
  makesOffer: ['Projetos de estruturas metálicas', 'Consultoria técnica', 'Fabricação de estruturas metálicas', 'Montagem de estruturas metálicas', 'Serralheria'].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })),
};

export default function Pagina() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEstruturados) }} />
      <Cabecalho />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <PalcoServidor />
        <Setores />
        <Servicos />
        <VaoLivre />
        <Obras />
        <Processo />
        <Orcamento />
        <Contato />
      </main>
      <Rodape />
    </>
  );
}
