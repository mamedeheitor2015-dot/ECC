import type { Vec3 } from './galpao.ts';

/**
 * Câmera em coordenadas esféricas. A mesma conta posiciona a câmera do Three.js
 * e projeta o desenho SVG, para que os dois coincidam no hero.
 */
export type Quadro = { az: number; el: number; dist: number; alvo: Vec3 };

export const FOV = 28;
const rad = Math.PI / 180;

/** Um quadro por etapa: projeto, fundação, pilares, treliças, cobertura, peças. */
export const quadros: Quadro[] = [
  { az: 38, el: 13, dist: 64, alvo: [0, 4, 0] },
  { az: 52, el: 27, dist: 56, alvo: [0, -0.4, 0] },
  { az: 30, el: 9, dist: 58, alvo: [0, 4, 0] },
  { az: 14, el: 5, dist: 58, alvo: [0, 4.6, 0] },
  { az: 46, el: 24, dist: 66, alvo: [0, 4.4, 0] },
  { az: 32, el: 12, dist: 70, alvo: [0, 4.4, 0] },
];

const suave = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function quadroEm(s: number): Quadro {
  const i = Math.min(Math.max(Math.floor(s), 0), quadros.length - 2);
  const t = suave(Math.min(Math.max(s - i, 0), 1));
  const p = quadros[i];
  const q = quadros[i + 1];
  return {
    az: mix(p.az, q.az, t),
    el: mix(p.el, q.el, t),
    dist: mix(p.dist, q.dist, t),
    alvo: [mix(p.alvo[0], q.alvo[0], t), mix(p.alvo[1], q.alvo[1], t), mix(p.alvo[2], q.alvo[2], t)],
  };
}

export function posicaoCamera({ az, el, dist, alvo }: Quadro): Vec3 {
  return [
    alvo[0] + dist * Math.cos(el * rad) * Math.sin(az * rad),
    alvo[1] + dist * Math.sin(el * rad),
    alvo[2] + dist * Math.cos(el * rad) * Math.cos(az * rad),
  ];
}

/** Projeta um ponto em unidades de altura da tela, com origem no centro e Y para baixo. */
export function projetar(p: Vec3, q: Quadro): [number, number] {
  const c = posicaoCamera(q);
  const a = q.az * rad;
  const e = q.el * rad;
  const d: Vec3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
  const direita = d[0] * Math.cos(a) - d[2] * Math.sin(a);
  const cima = -d[0] * Math.sin(e) * Math.sin(a) + d[1] * Math.cos(e) - d[2] * Math.sin(e) * Math.cos(a);
  const frente = -(d[0] * Math.cos(e) * Math.sin(a) + d[1] * Math.sin(e) + d[2] * Math.cos(e) * Math.cos(a));
  const f = 1 / Math.tan((FOV / 2) * rad) / 2;
  return [(f * direita) / frente, (-f * cima) / frente];
}

/**
 * Enquadramento por formato de tela e etapa. Os números do hero (s = 0) estão também no CSS (.desenho-hero).
 * ref: proporção em que o galpão ocupa a altura toda; abaixo dela, a escala segue a largura.
 */
export function enquadramento(largura: number, altura: number, s: number) {
  const retrato = largura < altura;
  const ref = retrato ? 1.02 : 1.7;
  const t = suave(Math.min(Math.max(s, 0), 1));
  const pecas = suave(Math.min(Math.max(s - 4, 0), 1));
  const zoom = Math.min(1, largura / altura / ref);
  return retrato
    ? { zoom: zoom * (1 - 0.1 * pecas), x: 0, y: -0.2 - 0.06 * pecas }
    : { zoom: zoom * (1 - 0.05 * pecas), x: 0.18 + 0.02 * t + 0.025 * pecas, y: -0.12 + 0.12 * t };
}
