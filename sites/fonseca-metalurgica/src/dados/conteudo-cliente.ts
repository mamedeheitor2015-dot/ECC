/**
 * Conteúdo que depende do cliente. Enquanto as listas estiverem vazias, as seções não aparecem no site.
 * Obras: fotos cedidas pela empresa, em public/obras. Dúvidas: somente respostas dadas pelo cliente.
 */
export type Obra = { foto: string; largura: number; altura: number; descricao: string; servico: string };
export const obras: Obra[] = [];

export type Duvida = { pergunta: string; resposta: string };
export const duvidas: Duvida[] = [];
