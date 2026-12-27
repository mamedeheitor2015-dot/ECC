'use client';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  BoxGeometry, BufferGeometry, Color, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, InstancedMesh,
  LineBasicMaterial, LineSegments, Matrix4, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Quaternion, Shape, Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { arestas, FASES, pecas, type Forma, type Peca } from '@/lib/galpao';
import { enquadramento, FOV, posicaoCamera, quadroEm } from '@/lib/camera';
import { estado, type Selecao } from './estado';

const ZARCAO = new Color('#f2560f');
const ACO = new Color('#6f7b84');
const GALVANIZADO = new Color('#7f8c95');
const CONCRETO = new Color('#8d8f8c');
const GRAFITE = new Color('#1c2125');
const CLARO = new Color('#a9b3ba');
const Y = new Vector3(0, 1, 0);

const limitar = (v: number) => Math.min(Math.max(v, 0), 1);
const rampa = (v: number, a: number, b: number) => limitar((v - a) / (b - a));

/** Perfil I com 1 m de lado, centrado, ao longo de Y. A alma fica no plano do pórtico. */
function geometriaPerfil() {
  const f = 0.13;
  const a = 0.06;
  const s = new Shape();
  s.moveTo(-0.5, -0.5);
  for (const [x, z] of [[-0.5 + f, -0.5], [-0.5 + f, -a], [0.5 - f, -a], [0.5 - f, -0.5], [0.5, -0.5], [0.5, 0.5], [0.5 - f, 0.5], [0.5 - f, a], [-0.5 + f, a], [-0.5 + f, 0.5], [-0.5, 0.5]]) s.lineTo(x, z);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -0.5, 0);
}

/** Telha trapezoidal: ondas ao longo de Z, comprimento em Y. */
function geometriaTelha() {
  const ondas = 7;
  const alt = 0.07;
  const perfil: [number, number][] = [];
  for (let i = 0; i < ondas; i++) {
    const z = -0.5 + i / ondas;
    const u = 1 / ondas;
    perfil.push([0, z], [0, z + u * 0.45], [alt, z + u * 0.6], [alt, z + u * 0.85]);
  }
  perfil.push([0, 0.5]);
  const v: number[] = [];
  for (let i = 0; i < perfil.length - 1; i++) {
    const [x0, z0] = perfil[i];
    const [x1, z1] = perfil[i + 1];
    v.push(x0, -0.5, z0, x0, 0.5, z0, x1, 0.5, z1, x0, -0.5, z0, x1, 0.5, z1, x1, -0.5, z1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

type Lote = { forma: Forma; lista: Peca[]; base: { centro: Vector3; q: Quaternion; escala: Vector3 }[] };

function criarLotes(): Lote[] {
  return (['bloco', 'perfil', 'barra', 'telha'] as Forma[]).map((forma) => {
    const lista = pecas.filter((p) => p.forma === forma);
    const base = lista.map((p) => {
      const a = new Vector3(...p.a);
      const b = new Vector3(...p.b);
      const eixo = b.clone().sub(a);
      const comp = eixo.length();
      return {
        centro: a.add(b).multiplyScalar(0.5),
        q: new Quaternion().setFromUnitVectors(Y, eixo.normalize()),
        escala: new Vector3(p.sec[0], comp, p.sec[1]),
      };
    });
    return { forma, lista, base };
  });
}

const m = new Matrix4();
const v = new Vector3();
const e = new Vector3();
const cor = new Color();

function corBase(p: Peca) {
  if (p.tipo === 'bloco') return CONCRETO;
  return p.tipo === 'telha' ? GALVANIZADO : ACO;
}

function atualizarLote(mesh: InstancedMesh, lote: Lote, s: number, sel: Selecao) {
  lote.lista.forEach((p, i) => {
    const k = FASES.indexOf(p.fase) + 1;
    const fila = rampa(s, k - 0.8, k - 0.05);
    const t = rampa(fila, p.ordem * 0.62, p.ordem * 0.62 + 0.38);
    const ease = 1 - (1 - t) ** 3;
    const { centro, q, escala } = lote.base[i];
    v.set(...p.chegada).multiplyScalar(1 - ease).add(centro);
    e.copy(escala).multiplyScalar(limitar(t * 6));
    mesh.setMatrixAt(i, m.compose(v, q, e));

    cor.copy(corBase(p));
    if (sel) {
      if (sel.tipo === p.tipo && (!sel.grupo || sel.grupo === p.grupo)) cor.copy(ZARCAO);
    } else if (p.tipo !== 'bloco') {
      cor.lerp(ZARCAO, 1 - rampa(s, k + 0.2, k + 0.65));
    }
    mesh.setColorAt(i, cor);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.boundingSphere = null;
}

function Galpao({ aoSelecionar }: { aoSelecionar: (s: Selecao) => void }) {
  const lotes = useMemo(criarLotes, []);
  const refs = useRef<(InstancedMesh | null)[]>([]);
  const linhas = useRef<LineSegments>(null);
  const ultimo = useRef({ s: -1, sel: undefined as Selecao | undefined, giro: 0 });
  const invalidate = useThree((t) => t.invalidate);

  const recursos = useMemo(() => {
    const aco = () => new MeshStandardMaterial({ metalness: 0.62, roughness: 0.38 });
    const caixa = new BoxGeometry(1, 1, 1);
    const pontos = pecas.flatMap((p) => arestas(p).flat(2));
    const tracos = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(pontos, 3));
    return {
      geometrias: { bloco: caixa, barra: caixa, perfil: geometriaPerfil(), telha: geometriaTelha() },
      materiais: {
        bloco: new MeshStandardMaterial({ roughness: 0.95 }),
        perfil: aco(),
        barra: aco(),
        telha: new MeshStandardMaterial({ metalness: 0.55, roughness: 0.46, side: DoubleSide, transparent: true }),
      },
      tracos,
      tinta: new LineBasicMaterial({ transparent: true, depthWrite: false }),
    };
  }, []);

  useEffect(() => () => {
    Object.values(recursos.geometrias).forEach((g) => g.dispose());
    Object.values(recursos.materiais).forEach((x) => x.dispose());
    recursos.tracos.dispose();
    recursos.tinta.dispose();
  }, [recursos]);

  useFrame(({ camera, size }) => {
    const { s, selecao } = estado;
    const u = ultimo.current;

    if (Math.abs(s - u.s) > 1e-4 || selecao !== u.sel) {
      lotes.forEach((l, i) => refs.current[i] && atualizarLote(refs.current[i], l, s, s > 4.4 ? selecao : null));
      u.s = s;
      u.sel = selecao;
    }

    // Com uma peça interna selecionada, a cobertura fica translúcida.
    const telha = recursos.materiais.telha;
    const alvo = s > 4.4 && selecao && selecao.tipo !== 'telha' ? 0.13 : 1;
    if (Math.abs(telha.opacity - alvo) > 0.005) {
      telha.opacity += (alvo - telha.opacity) * 0.2;
      telha.depthWrite = telha.opacity > 0.9;
      invalidate();
    } else telha.opacity = alvo;

    // O projeto em linhas dá lugar ao aço.
    recursos.tinta.color.lerpColors(GRAFITE, CLARO, rampa(s, 0.25, 0.75));
    recursos.tinta.opacity = s < 1 ? 1 - 0.62 * rampa(s, 0.3, 1) : 0.38 * (1 - rampa(s, 1.5, 4));
    if (linhas.current) linhas.current.visible = recursos.tinta.opacity > 0.01;

    const alvoGiro = s > 4.4 ? estado.giro : 0;
    if (Math.abs(alvoGiro - u.giro) > 0.02) {
      u.giro += (alvoGiro - u.giro) * 0.16;
      invalidate();
    } else u.giro = alvoGiro;

    const cam = camera as PerspectiveCamera;
    const q = quadroEm(s);
    q.az += u.giro;
    cam.position.set(...posicaoCamera(q));
    cam.lookAt(...q.alvo);
    const { zoom, x, y } = enquadramento(size.width, size.height, s);
    cam.aspect = size.width / size.height;
    cam.zoom = zoom;
    cam.setViewOffset(size.width, size.height, -x * size.width, -y * size.height, size.width, size.height);
  });

  const clicar = (ev: ThreeEvent<MouseEvent>, lote: Lote) => {
    if (estado.s < 4.4 || ev.delta > 6 || ev.instanceId === undefined) return;
    const p = lote.lista[ev.instanceId];
    // A telha translúcida não bloqueia o clique no que está embaixo dela.
    if (p.tipo === 'telha' && estado.selecao && estado.selecao.tipo !== 'telha') return;
    ev.stopPropagation();
    aoSelecionar({ tipo: p.tipo, grupo: p.grupo });
  };

  return (
    <>
      <lineSegments ref={linhas} geometry={recursos.tracos} material={recursos.tinta} frustumCulled={false} />
      {lotes.map((lote, i) => (
        <instancedMesh
          key={lote.forma}
          ref={(r) => void (refs.current[i] = r)}
          args={[recursos.geometrias[lote.forma], recursos.materiais[lote.forma], lote.lista.length]}
          castShadow
          receiveShadow
          frustumCulled={false}
          onClick={(ev) => clicar(ev, lote)}
        />
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.9} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <shadowMaterial opacity={0.55} />
      </mesh>
    </>
  );
}

function Ambiente({ aoPronta }: { aoPronta: () => void }) {
  const { gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.5;
    estado.redesenhar = () => invalidate();
    invalidate();
    const id = requestAnimationFrame(() => requestAnimationFrame(aoPronta));
    return () => {
      cancelAnimationFrame(id);
      estado.redesenhar = () => {};
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, invalidate, aoPronta]);
  return null;
}

export default function Cena({ aoPronta, aoFalhar, aoSelecionar }: { aoPronta: () => void; aoFalhar: () => void; aoSelecionar: (s: Selecao) => void }) {
  const compacto = window.innerWidth < 800;
  return (
    <Canvas
      frameloop="demand"
      shadows="percentage"
      dpr={[1, compacto ? 1.75 : 2]}
      camera={{ fov: FOV, near: 1, far: 220 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', aoFalhar, { once: true })}
      onPointerMissed={() => estado.s > 4.4 && aoSelecionar(null)}
      aria-hidden
    >
      <hemisphereLight args={['#dfe9f0', '#5a5148', 0.6]} />
      <directionalLight
        position={[-24, 34, 26]}
        intensity={3}
        color="#fff1e2"
        castShadow
        shadow-mapSize={compacto ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={110}
        shadow-bias={-0.0006}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[30, 12, -26]} intensity={1.6} color="#bcd6ee" />
      <Galpao aoSelecionar={aoSelecionar} />
      <Ambiente aoPronta={aoPronta} />
    </Canvas>
  );
}
