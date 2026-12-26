import * as THREE from 'three';

/** Medidas do split em unidades de cena. x: largura, y: altura, z: profundidade a partir da parede. */
export const L = 3.2;
export const A = 1;
export const P = 0.74;

type Ponto = [z: number, y: number];

/** Perfil lateral (z, y) virado para o eixo x e centralizado. */
function extrudarPerfil(forma: THREE.Shape, largura: number, bisel = 0.008, curvas = 10) {
  const g = new THREE.ExtrudeGeometry(forma, {
    depth: largura - bisel * 2,
    bevelEnabled: bisel > 0,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 3,
    curveSegments: curvas
  });
  g.translate(0, 0, bisel);
  g.rotateY(-Math.PI / 2);
  g.translate(largura / 2, 0, 0);
  return g;
}

/** Chapa curva: acompanha uma linha suave e ganha espessura para dentro. */
function chapa(pontos: Ponto[], espessura: number, largura: number) {
  const curva = new THREE.CatmullRomCurve3(
    pontos.map(([z, y]) => new THREE.Vector3(z, y, 0)),
    false,
    'centripetal'
  );
  const n = 40;
  const fora: THREE.Vector2[] = [];
  const dentro: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    const p = curva.getPointAt(i / n);
    const t = curva.getTangentAt(i / n);
    fora.push(new THREE.Vector2(p.x, p.y));
    dentro.push(new THREE.Vector2(p.x + t.y * espessura, p.y - t.x * espessura));
  }
  const g = extrudarPerfil(new THREE.Shape([...fora, ...dentro.reverse()]), largura, 0.006);
  return g;
}

const perfilExterno: Ponto[] = [
  [0, 0.5],
  [0.5, 0.5],
  [0.66, 0.45],
  [0.73, 0.33],
  [0.745, 0.05],
  [0.73, -0.2],
  [0.64, -0.36],
  [0.4, -0.47],
  [0, -0.5]
];

export const criarPainel = () =>
  chapa(
    [
      [0.52, 0.51],
      [0.65, 0.475],
      [0.735, 0.38],
      [0.762, 0.2],
      [0.768, 0],
      [0.755, -0.16],
      [0.735, -0.235]
    ],
    0.03,
    L
  );

export const criarQueixo = () =>
  chapa(
    [
      [0.7, -0.245],
      [0.692, -0.29],
      [0.665, -0.325]
    ],
    0.03,
    L - 0.02
  );

export const criarFundoSaida = () =>
  chapa(
    [
      [0.3, -0.47],
      [0.18, -0.495],
      [0, -0.5]
    ],
    0.03,
    L - 0.02
  );

export function criarLateral() {
  // Um pouco menor que a frente, para o painel vestir por cima sem encostar nas mesmas faces.
  const curva = new THREE.CatmullRomCurve3(
    perfilExterno.map(([z, y]) => new THREE.Vector3(z * 0.945, y * 0.975, 0)),
    false,
    'centripetal'
  );
  const forma = new THREE.Shape(curva.getPoints(64).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)));
  return extrudarPerfil(forma, 0.06, 0.012);
}

export const criarAleta = () =>
  chapa(
    [
      [0, 0],
      [0.13, -0.012],
      [0.26, -0.05],
      [0.36, -0.115]
    ],
    0.018,
    L - 0.16
  );

export function criarBandeja() {
  const s = new THREE.Shape(
    [
      [-0.15, 0.08],
      [-0.15, -0.03],
      [0.15, -0.03],
      [0.15, 0.08],
      [0.13, 0.08],
      [0.13, -0.008],
      [-0.13, -0.008],
      [-0.13, 0.08]
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  return extrudarPerfil(s, L - 0.36, 0.004, 1);
}

export function criarPa() {
  // Pá da turbina: arco fino, extrudado no comprimento do rotor.
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.05, 0, Math.PI * 0.75, false);
  s.absarc(0, 0, 0.043, Math.PI * 0.75, 0, true);
  return extrudarPerfil(s, 2.6, 0, 5);
}

export function criarTelaFiltro() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  x.fillStyle = '#000';
  x.fillRect(0, 0, 64, 64);
  x.strokeStyle = '#fff';
  x.lineWidth = 7;
  for (let i = 0; i <= 64; i += 32) {
    x.beginPath();
    x.moveTo(i, 0);
    x.lineTo(i, 64);
    x.moveTo(0, i);
    x.lineTo(64, i);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(26, 11);
  t.anisotropy = 8;
  return t;
}

/** Aplica uma lista de transformações a um InstancedMesh. */
export function instanciar(m: THREE.InstancedMesh | null, n: number, f: (o: THREE.Object3D, i: number) => void) {
  if (!m) return;
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.set(1, 1, 1);
    f(o, i);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
  m.instanceMatrix.needsUpdate = true;
  m.computeBoundingSphere();
}

/** Sequência determinística: a cena fica igual em toda visita e igual ao pôster. */
export function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
