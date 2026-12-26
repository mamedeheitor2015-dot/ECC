/** Dados publicados no site. Só entra aqui o que a empresa autorizou publicar. */
export const empresa = {
  nome: 'Climatizar Refrigeração',
  telefone: { exibicao: '(87) 98875-0672', href: 'tel:+5587988750672', e164: '+5587988750672' },
  whatsapp: '5587988750672',
  endereco: {
    rua: 'R. Gleicimara Alves Pereira, 31',
    bairro: 'João de Deus',
    cidade: 'Petrolina',
    uf: 'PE',
    cep: '56316-150'
  },
  mapa: 'https://www.google.com/maps/search/?api=1&query=Climatizar+refrigera%C3%A7%C3%A3o+Petrolina&query_place_id=ChIJj2TwkxZkxk0RYz_AtgPgKmo',
  horario: { texto: 'Segunda a sábado, das 7h às 18h', abre: 7, fecha: 18 }
} as const;

export const linkWhatsApp = (texto: string) => `https://wa.me/${empresa.whatsapp}?text=${encodeURIComponent(texto)}`;

export const whatsappGeral = linkWhatsApp('Olá! Vim pelo site e quero agendar um atendimento.');

export const enderecoCompleto = `${empresa.endereco.rua}, ${empresa.endereco.bairro}, ${empresa.endereco.cidade}-${empresa.endereco.uf}, CEP ${empresa.endereco.cep}`;

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '') ||
  'http://localhost:3000'
).replace(/\/$/, '');

export const secoes = [
  { id: 'servicos', rotulo: 'Serviços' },
  { id: 'diagnostico', rotulo: 'Diagnóstico' },
  { id: 'atendimento', rotulo: 'Atendimento' },
  { id: 'cuidados', rotulo: 'Cuidados' },
  { id: 'duvidas', rotulo: 'Dúvidas' },
  { id: 'contato', rotulo: 'Contato' }
] as const;
