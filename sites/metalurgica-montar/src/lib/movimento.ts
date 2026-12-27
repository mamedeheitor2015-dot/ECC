/** Tokens de movimento usados pelas microinterações. */
export const duracao = { rapida: 0.18, normal: 0.35, lenta: 0.6 } as const;
export const curva = [0.22, 1, 0.36, 1] as const;
export const mola = { type: 'spring', stiffness: 300, damping: 30 } as const;

export function movimentoReduzido() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
