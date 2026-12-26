import type { PecaId } from '@/content/pecas';

/** Estado lido a cada quadro. Fica fora do React para a rolagem não provocar renderizações. */
export type Controle = {
  /** 0: aparelho montado. 1: vista explodida. */
  abertura: number;
  selecionada: PecaId | null;
  apontada: PecaId | null;
  giro: number;
  ponteiro: { x: number; y: number };
};

export const criarControle = (): Controle => ({ abertura: 0, selecionada: null, apontada: null, giro: 0, ponteiro: { x: 0, y: 0 } });
