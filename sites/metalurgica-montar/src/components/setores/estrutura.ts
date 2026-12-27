export type Medidas = { largura: number; comprimento: number; altura: number };
export type Dimensao = keyof Medidas;
export type Cobertura = 'trelica' | 'plana' | 'duasAguas';
type P = [number, number, number];
type Linha = [P, P];

const az = (36 * Math.PI) / 180;
const el = (17 * Math.PI) / 180;

/** Axonometria: X é a largura, Z o comprimento (a frente fica em z = 0), Y a altura. */
export function plano([x, y, z]: P): [number, number] {
  return [x * Math.cos(az) - z * Math.sin(az), -(y * Math.cos(el) - (x * Math.sin(az) + z * Math.cos(az)) * Math.sin(el))];
}

/** Barras principais e secundárias de um pórtico repetido ao longo do comprimento. */
export function montar({ largura: L, comprimento: C, altura: H }: Medidas, tipo: Cobertura) {
  const vaos = Math.max(1, Math.round(C / 5));
  const m = L / 2;
  const caimento = tipo === 'plana' ? 0 : tipo === 'trelica' ? L * 0.09 : L * 0.2;
  const alma = tipo === 'duasAguas' ? 0 : Math.max(0.35, L * 0.045);
  const topo = (x: number) => H + alma + caimento * (1 - Math.abs(x) / m);
  const principais: Linha[] = [];
  const secundarias: Linha[] = [];

  for (let i = 0; i <= vaos; i++) {
    const z = -(C * i) / vaos;
    for (const x of [-m, m]) principais.push([[x, 0, z], [x, topo(x), z]]);
    principais.push([[-m, topo(m), z], [0, topo(0), z]], [[0, topo(0), z], [m, topo(m), z]]);
    if (alma) {
      principais.push([[-m, H, z], [m, H, z]]);
      const paineis = Math.max(4, Math.round(L / 2 / 2) * 2);
      for (let n = 0; n < paineis; n++) {
        const a = -m + (n * L) / paineis;
        const b = a + L / paineis;
        const sobe = n >= paineis / 2;
        secundarias.push([[a, sobe ? H : topo(a), z], [b, sobe ? topo(b) : H, z]]);
        if (n) secundarias.push([[a, H, z], [a, topo(a), z]]);
      }
    }
  }
  const tercas = Math.max(2, Math.round(L / 5));
  for (let n = 0; n <= tercas * 2; n++) {
    const x = -m + (n * m) / tercas;
    secundarias.push([[x, topo(x), 0], [x, topo(x), -C]]);
  }
  return { principais, secundarias, cumeeira: topo(0) };
}

export const formatarMetros = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
