/** Somente dados liberados para publicação. */
export const empresa = {
  nome: 'Metalúrgica Montar Estruturas Metálicas',
  nomeCurto: 'Metalúrgica Montar',
  telefone: '(77) 98802-8739',
  telefoneLink: 'tel:+5577988028739',
  telefoneE164: '+55-77-98802-8739',
  rua: 'R. Francisco Santos, Centro',
  cidade: 'Vitória da Conquista',
  uf: 'BA',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Metal%C3%BArgica+Montar&query_place_id=ChIJY2fCNDQ6RgcRJC_tSYE_D1k',
} as const;

export const enderecoCompleto = `${empresa.rua}, ${empresa.cidade}-${empresa.uf}`;

/** Na Netlify, URL é preenchida sozinha. Em outro host, defina NEXT_PUBLIC_SITE_URL. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? null;

export const navegacao = [
  { href: '#montagem', rotulo: 'Montagem' },
  { href: '#setores', rotulo: 'Setores' },
  { href: '#servicos', rotulo: 'Serviços' },
  { href: '#processo', rotulo: 'Processo' },
  { href: '#contato', rotulo: 'Contato' },
] as const;
