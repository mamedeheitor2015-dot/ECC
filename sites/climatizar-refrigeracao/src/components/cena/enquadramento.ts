/**
 * Posição do aparelho na tela, em frações da área visível.
 * O pôster estático usa os mesmos números em CSS, para a troca pelo 3D não dar salto.
 */
export type Quadro = { cx: number; cy: number; escala: number; giroY: number; giroX: number };

const L = 3.2;

export function quadros(largura: number, altura: number): { montado: Quadro; aberto: Quadro } {
  const retrato = largura < 1024;
  const montado: Quadro = retrato
    ? { cx: 0.54, cy: 0.2, escala: Math.min(largura * 0.96, altura * 0.5) / L, giroY: -0.34, giroX: -0.2 }
    : { cx: 0.63, cy: 0.285, escala: Math.min(largura * 0.62, altura * 1.12) / L, giroY: -0.36, giroX: -0.22 };
  const aberto: Quadro = retrato
    ? { cx: 0.5, cy: 0.27, escala: Math.min(largura / 5.9, (altura * 0.42) / 3.6), giroY: -0.72, giroX: 0.42 }
    : { cx: 0.36, cy: 0.52, escala: Math.min((largura * 0.62) / 5.9, (altura * 0.74) / 3.7), giroY: -0.72, giroX: 0.4 };
  return { montado, aberto };
}
