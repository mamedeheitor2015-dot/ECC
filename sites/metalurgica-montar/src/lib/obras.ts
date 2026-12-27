/**
 * Portfólio. Só entra foto real, com autorização da empresa e do cliente.
 * Enquanto a lista estiver vazia, a seção "Obras reais" não aparece no site.
 *
 * Coloque o arquivo em public/obras/ e acrescente, por exemplo:
 * { foto: '/obras/nome.webp', largura: 1600, altura: 1200, alt: 'O que a foto mostra', titulo: 'Tipo de obra', local: 'Cidade' }
 */
export type Obra = {
  foto: string;
  largura: number;
  altura: number;
  alt: string;
  titulo: string;
  local?: string;
};

export const obras: Obra[] = [];
