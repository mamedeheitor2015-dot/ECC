/**
 * Geometria do galpão ilustrativo, em metros. É a única fonte de medidas:
 * a cena 3D e os desenhos SVG leem a mesma lista de peças.
 */
export type Vec3 = [number, number, number];
export type Fase = 'fundacao' | 'pilares' | 'trelicas' | 'cobertura';
export type TipoPeca = 'bloco' | 'placa' | 'pilar' | 'contraventamento' | 'trelica' | 'terca' | 'telha';
export type Forma = 'bloco' | 'perfil' | 'barra' | 'telha';

export type Peca = {
  tipo: TipoPeca;
  /** Conjunto selecionável: uma treliça inteira, um pilar, uma telha. */
  grupo: string;
  forma: Forma;
  fase: Fase;
  a: Vec3;
  b: Vec3;
  /** Seção transversal: largura em X local e em Z local. */
  sec: [number, number];
  /** Posição na fila de montagem da fase, de 0 a 1. */
  ordem: number;
  /** Deslocamento de onde a peça chega. */
  chegada: Vec3;
};

export const FASES: Fase[] = ['fundacao', 'pilares', 'trelicas', 'cobertura'];

export const LARGURA = 20;
export const COMPRIMENTO = 30;
export const PE_DIREITO = 6.5;
const BEIRAL = 7.4;
const CUMEEIRA = 9.4;
const PORTICOS = 6;
const PAINEIS = 10;

const meia = LARGURA / 2;
const passo = COMPRIMENTO / (PORTICOS - 1);
const zDe = (i: number) => -COMPRIMENTO / 2 + i * passo;
/** Altura do banzo superior na posição x. */
const topo = (x: number) => CUMEEIRA - (Math.abs(x) / meia) * (CUMEEIRA - BEIRAL);

function criar(): Peca[] {
  const pecas: Peca[] = [];

  for (let i = 0; i < PORTICOS; i++) {
    const z = zDe(i);
    const ordem = i / (PORTICOS - 1);
    for (const lado of [-1, 1]) {
      const x = lado * meia;
      const id = `${i}${lado < 0 ? 'e' : 'd'}`;
      pecas.push(
        { tipo: 'bloco', grupo: `bloco-${id}`, forma: 'bloco', fase: 'fundacao', a: [x, -0.9, z], b: [x, 0.12, z], sec: [1.5, 1.5], ordem: ordem * 0.6, chegada: [0, -2.4, 0] },
        { tipo: 'placa', grupo: `placa-${id}`, forma: 'barra', fase: 'fundacao', a: [x, 0.12, z], b: [x, 0.2, z], sec: [0.8, 0.8], ordem: 0.4 + ordem * 0.6, chegada: [0, 4, 0] },
        { tipo: 'pilar', grupo: `pilar-${id}`, forma: 'perfil', fase: 'pilares', a: [x, 0.2, z], b: [x, BEIRAL, z], sec: [0.42, 0.36], ordem: ordem * 0.75, chegada: [0, 13, 0] },
      );
    }

    // Treliça: banzos, montantes e diagonais.
    const barra = (a: Vec3, b: Vec3, s: number) =>
      pecas.push({ tipo: 'trelica', grupo: `trelica-${i}`, forma: 'barra', fase: 'trelicas', a, b, sec: [s, s], ordem: ordem * 0.7, chegada: [0, 12, 0] });
    barra([-meia, PE_DIREITO, z], [meia, PE_DIREITO, z], 0.2);
    barra([-meia, BEIRAL, z], [0, CUMEEIRA, z], 0.2);
    barra([0, CUMEEIRA, z], [meia, BEIRAL, z], 0.2);
    const painel = LARGURA / PAINEIS;
    for (let n = 1; n < PAINEIS; n++) {
      const x = -meia + n * painel;
      barra([x, PE_DIREITO, z], [x, topo(x), z], 0.12);
    }
    for (let n = 0; n < PAINEIS; n++) {
      const x0 = -meia + n * painel;
      const x1 = x0 + painel;
      if (n < PAINEIS / 2) barra([x0, topo(x0), z], [x1, PE_DIREITO, z], 0.12);
      else barra([x0, PE_DIREITO, z], [x1, topo(x1), z], 0.12);
    }
  }

  // Contraventamento em X nos vãos das pontas.
  for (const vao of [0, PORTICOS - 2]) {
    const z0 = zDe(vao);
    const z1 = zDe(vao + 1);
    for (const lado of [-1, 1]) {
      const x = lado * meia;
      const base = { tipo: 'contraventamento', grupo: `contra-${vao}-${lado}`, forma: 'barra', fase: 'pilares', sec: [0.09, 0.09], ordem: 0.85 + (vao ? 0.15 : 0), chegada: [lado * 7, 0, 0] } as const;
      pecas.push(
        { ...base, sec: [0.09, 0.09], chegada: [lado * 7, 0, 0], a: [x, 0.5, z0], b: [x, 6.2, z1] },
        { ...base, sec: [0.09, 0.09], chegada: [lado * 7, 0, 0], a: [x, 0.5, z1], b: [x, 6.2, z0] },
      );
    }
  }

  // Terças: ligam as treliças e recebem as telhas.
  const linhas = [0.6, 2.6, 4.6, 6.6, 8.6, 9.9];
  linhas.forEach((dist, l) => {
    for (const lado of [-1, 1]) {
      const x = lado * dist;
      const y = topo(x) + 0.2;
      for (let v = 0; v < PORTICOS - 1; v++) {
        pecas.push({ tipo: 'terca', grupo: `terca-${lado}-${l}`, forma: 'barra', fase: 'trelicas', a: [x, y, zDe(v)], b: [x, y, zDe(v + 1)], sec: [0.1, 0.2], ordem: 0.7 + (v / (PORTICOS - 2)) * 0.3, chegada: [0, 5, 9] });
      }
    }
  });

  // Telhas trapezoidais, da frente para o fundo.
  const faixas = 15;
  const largura = (COMPRIMENTO + 1) / faixas;
  for (let n = 0; n < faixas; n++) {
    const z = -(COMPRIMENTO + 1) / 2 + (n + 0.5) * largura;
    for (const lado of [-1, 1]) {
      pecas.push({ tipo: 'telha', grupo: `telha-${lado}-${n}`, forma: 'telha', fase: 'cobertura', a: [lado * (meia + 0.6), topo(meia + 0.6) + 0.34, z], b: [lado * 0.04, CUMEEIRA + 0.34, z], sec: [1, largura], ordem: (n / (faixas - 1)) * 0.9 + (lado > 0 ? 0.1 : 0), chegada: [lado * 5, 7, 0] });
    }
  }
  return pecas;
}

export const pecas: Peca[] = criar();

export const infoPecas: Record<TipoPeca, { nome: string; plural: string; funcao: string }> = {
  bloco: { nome: 'Bloco de fundação', plural: 'Blocos de fundação', funcao: 'Recebe a carga de cada pilar e distribui no solo.' },
  placa: { nome: 'Placa de base', plural: 'Placas de base', funcao: 'Faz a ligação entre o concreto e o aço. É nela que o pilar é fixado.' },
  pilar: { nome: 'Pilar', plural: 'Pilares', funcao: 'Leva o peso da cobertura até a fundação e define a altura livre do galpão.' },
  contraventamento: { nome: 'Contraventamento', plural: 'Contraventamentos', funcao: 'Barras em X que travam a estrutura contra a força do vento.' },
  trelica: { nome: 'Treliça', plural: 'Treliças', funcao: 'Vence o vão de um pilar ao outro sem apoio no meio.' },
  terca: { nome: 'Terça', plural: 'Terças', funcao: 'Liga uma treliça à outra e serve de apoio para as telhas.' },
  telha: { nome: 'Telha', plural: 'Telhas', funcao: 'Fecha a cobertura e conduz a água da chuva até o beiral.' },
};

export const ordemTipos: TipoPeca[] = ['bloco', 'placa', 'pilar', 'contraventamento', 'trelica', 'terca', 'telha'];

/** Arestas visíveis de cada peça no desenho em linhas. Usadas pelo SVG e pela cena 3D. */
export function arestas(p: Peca): [Vec3, Vec3][] {
  const [w, d] = [p.sec[0] / 2, p.sec[1] / 2];
  const canto = (v: Vec3, sx: number, sz: number): Vec3 => [v[0] + sx * w, v[1], v[2] + sz * d];
  const anel = (c: Vec3[]): [Vec3, Vec3][] => c.map((v, i) => [v, c[(i + 1) % c.length]]);
  if (p.forma === 'telha') {
    const z = (v: Vec3, s: number): Vec3 => [v[0], v[1], v[2] + s * d];
    return anel([z(p.a, -1), z(p.b, -1), z(p.b, 1), z(p.a, 1)]);
  }
  if (p.tipo === 'bloco' || p.tipo === 'pilar') {
    const face = (v: Vec3) => anel([canto(v, -1, -1), canto(v, 1, -1), canto(v, 1, 1), canto(v, -1, 1)]);
    const quinas = [[-1, 1], [1, 1], [1, -1]].map(([x, z]): [Vec3, Vec3] => [canto(p.a, x, z), canto(p.b, x, z)]);
    return p.tipo === 'bloco' ? [...face(p.a), ...face(p.b), ...quinas] : quinas;
  }
  return [[p.a, p.b]];
}
