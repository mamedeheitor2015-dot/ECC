import type { TipoPeca } from '@/lib/galpao';

export type Selecao = { tipo: TipoPeca; grupo: string | null } | null;

/** Estado lido a cada quadro pela cena, fora do React para não renderizar durante a rolagem. */
export const estado = {
  /** 0 = projeto, 1 a 4 = fases da montagem, 5 = peças selecionáveis. */
  s: 0,
  giro: 0,
  selecao: null as Selecao,
  redesenhar: () => {},
};
