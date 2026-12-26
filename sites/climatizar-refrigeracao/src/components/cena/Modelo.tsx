'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import type { PecaId } from '@/content/pecas';
import type { Controle } from './controle';
import * as geo from './geometria';

const { L } = geo;
const CORAL = new THREE.Color('#ff6a55');

type V3 = [number, number, number];
type PecaProps = {
  id: PecaId;
  controle: Controle;
  /** Deslocamento na vista explodida. */
  desvio: V3;
  /** Área de clique: centro e tamanho. */
  alvo?: { centro: V3; tamanho: V3 };
  aoEscolher: (id: PecaId) => void;
  children: ReactNode;
};

const semRaio = () => null;

/** Grupo que se afasta na abertura, acende quando escolhido e recebe o clique por uma caixa invisível. */
function Peca({ id, controle, desvio, alvo, aoEscolher, children }: PecaProps) {
  const grupo = useRef<THREE.Group>(null);
  const corpo = useRef<THREE.Group>(null);
  const materiais = useRef<THREE.MeshStandardMaterial[]>([]);
  const brilho = useRef(0);
  const salto = useRef(0);

  useEffect(() => {
    const vistos = new Set<THREE.MeshStandardMaterial>();
    corpo.current?.traverse(o => {
      const m = (o as THREE.Mesh).material;
      if (m instanceof THREE.MeshStandardMaterial) {
        m.emissive.copy(CORAL);
        m.emissiveIntensity = 0;
        // Faces quase de perfil atrás do painel vazavam em pontinhos; o recuo por inclinação resolve.
        m.polygonOffset = id !== 'painel';
        m.polygonOffsetFactor = 1;
        m.polygonOffsetUnits = 1;
        vistos.add(m);
      }
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).raycast = semRaio;
    });
    materiais.current = [...vistos];
  }, [id]);

  useFrame((_, dt) => {
    const e = controle.abertura;
    const d = Math.min(dt, 0.05);
    const ligada = controle.selecionada === id;
    const alvoBrilho = e < 0.6 ? 0 : ligada ? 0.2 : controle.apontada === id ? 0.16 : 0;
    brilho.current = THREE.MathUtils.damp(brilho.current, alvoBrilho, 9, d);
    salto.current = THREE.MathUtils.damp(salto.current, ligada && e > 0.6 ? 0.14 : 0, 7, d);
    for (const m of materiais.current) m.emissiveIntensity = brilho.current;
    grupo.current?.position.set(desvio[0] * e, desvio[1] * e + salto.current, desvio[2] * e);
  });

  const interativo = () => controle.abertura > 0.6;

  return (
    <group ref={grupo}>
      <group ref={corpo}>{children}</group>
      {alvo && (
        <mesh
          visible={false}
          position={alvo.centro}
          onClick={(ev: ThreeEvent<MouseEvent>) => {
            if (!interativo() || ev.delta > 8) return;
            ev.stopPropagation();
            aoEscolher(id);
          }}
          onPointerOver={ev => {
            if (!interativo()) return;
            ev.stopPropagation();
            controle.apontada = id;
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            if (controle.apontada === id) controle.apontada = null;
            document.body.style.cursor = '';
          }}
        >
          <boxGeometry args={alvo.tamanho} />
        </mesh>
      )}
    </group>
  );
}

const Plastico = ({ cor = '#eef4f8' }: { cor?: string }) => <meshPhysicalMaterial color={cor} roughness={0.42} clearcoat={0.9} clearcoatRoughness={0.16} side={THREE.DoubleSide} />;
const Cobre = () => <meshStandardMaterial color="#d08152" metalness={1} roughness={0.24} />;
const Aluminio = () => <meshStandardMaterial color="#d3dee6" metalness={0.9} roughness={0.34} />;

function Instancias({ n, posicionar, children }: { n: number; posicionar: (o: THREE.Object3D, i: number) => void; children: ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => geo.instanciar(ref.current, n, posicionar), [n, posicionar]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow receiveShadow>
      {children}
    </instancedMesh>
  );
}

function Painel() {
  const g = useMemo(geo.criarPainel, []);
  return (
    <>
      <mesh geometry={g} castShadow receiveShadow>
        <Plastico cor="#f6fafc" />
      </mesh>
      {/* Luz de funcionamento */}
      <mesh position={[1.3, -0.12, 0.768]}>
        <capsuleGeometry args={[0.008, 0.05, 4, 8]} />
        <meshBasicMaterial color="#8fe3ff" />
      </mesh>
    </>
  );
}

const grade = (o: THREE.Object3D, i: number) => o.position.set(-L / 2 + 0.09 + (i * (L - 0.18)) / 71, 0.485, 0.27);
const travessa = (o: THREE.Object3D, i: number) => o.position.set(0, 0.482, 0.04 + i * 0.155);

function Gabinete() {
  const lateral = useMemo(geo.criarLateral, []);
  const queixo = useMemo(geo.criarQueixo, []);
  const saida = useMemo(geo.criarFundoSaida, []);
  return (
    <>
      {[-1, 1].map(s => (
        <mesh key={s} geometry={lateral} position={[s * (L / 2 - 0.035), 0, 0]} castShadow receiveShadow>
          <Plastico />
        </mesh>
      ))}
      <mesh geometry={queixo} castShadow receiveShadow>
        <Plastico />
      </mesh>
      <mesh geometry={saida} castShadow receiveShadow>
        <Plastico />
      </mesh>
      <Instancias n={72} posicionar={grade}>
        <boxGeometry args={[0.012, 0.022, 0.5]} />
        <Plastico />
      </Instancias>
      <Instancias n={4} posicionar={travessa}>
        <boxGeometry args={[L - 0.1, 0.03, 0.018]} />
        <Plastico />
      </Instancias>
    </>
  );
}

function Filtros() {
  const tela = useMemo(geo.criarTelaFiltro, []);
  const w = 1.4;
  const h = 0.62;
  return (
    <>
      {[-0.73, 0.73].map(x => (
        <group key={x} position={[x, 0.12, 0.655]} rotation={[-0.08, 0, 0]}>
          <mesh>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial color="#5aa5dc" alphaMap={tela} transparent alphaTest={0.25} side={THREE.DoubleSide} roughness={0.6} />
          </mesh>
          {[-1, 0, 1].map(k => (
            <mesh key={`v${k}`} position={[(k * w) / 2, 0, 0]} castShadow>
              <boxGeometry args={[k ? 0.035 : 0.016, h + 0.03, 0.026]} />
              <meshStandardMaterial color="#3c86c0" roughness={0.45} />
            </mesh>
          ))}
          {[-1, 0, 1].map(k => (
            <mesh key={`h${k}`} position={[0, (k * h) / 2, 0]} castShadow>
              <boxGeometry args={[w, k ? 0.035 : 0.016, 0.026]} />
              <meshStandardMaterial color="#3c86c0" roughness={0.45} />
            </mesh>
          ))}
          <RoundedBox args={[0.26, 0.05, 0.03]} radius={0.012} position={[0, -h / 2 + 0.02, 0.02]}>
            <meshStandardMaterial color="#3c86c0" roughness={0.45} />
          </RoundedBox>
        </group>
      ))}
    </>
  );
}

const N_ALETAS = 130;
const finas = (o: THREE.Object3D, i: number) => o.position.set(-1.38 + (i * 2.76) / (N_ALETAS - 1), 0, 0);
const retos = (o: THREE.Object3D, i: number) => {
  o.position.set(0, -0.2 + Math.floor(i / 2) * 0.1, i % 2 ? 0.03 : -0.03);
  o.rotation.z = Math.PI / 2;
};
const curvasU = (o: THREE.Object3D, i: number) => {
  const lado = i < 5 ? 1 : -1;
  o.position.set(lado * 1.44, -0.2 + (i % 5) * 0.1, 0);
  o.rotation.set(0, lado * (Math.PI / 2), 0);
  o.rotation.z = lado > 0 ? -Math.PI / 2 : -Math.PI / 2;
  o.rotation.order = 'YXZ';
};

function Bloco({ h = 0.54 }: { h?: number }) {
  return (
    <>
      <Instancias n={N_ALETAS} posicionar={finas}>
        <boxGeometry args={[0.007, h, 0.12]} />
        <Aluminio />
      </Instancias>
      <Instancias n={10} posicionar={retos}>
        <cylinderGeometry args={[0.013, 0.013, 2.9, 10]} />
        <Cobre />
      </Instancias>
      <Instancias n={10} posicionar={curvasU}>
        <torusGeometry args={[0.03, 0.013, 8, 14, Math.PI]} />
        <Cobre />
      </Instancias>
    </>
  );
}

function Serpentina() {
  const linha = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.44, -0.08, 0.5),
      new THREE.Vector3(1.52, -0.12, 0.42),
      new THREE.Vector3(1.53, -0.3, 0.2),
      new THREE.Vector3(1.4, -0.4, 0.08),
      new THREE.Vector3(1.1, -0.42, 0.06)
    ]);
    return new THREE.TubeGeometry(c, 40, 0.02, 10);
  }, []);
  return (
    <>
      <group position={[0, 0.1, 0.5]} rotation={[-0.32, 0, 0]}>
        <Bloco />
      </group>
      <group position={[0, 0.2, 0.17]} rotation={[0.72, 0, 0]}>
        <Bloco h={0.44} />
      </group>
      <mesh geometry={linha} castShadow>
        <Cobre />
      </mesh>
    </>
  );
}

const N_PAS = 30;
const pas = (o: THREE.Object3D, i: number) => {
  const a = (i / N_PAS) * Math.PI * 2;
  o.position.set(0, Math.sin(a) * 0.12, Math.cos(a) * 0.12);
  o.rotation.x = -a;
};
const discos = (o: THREE.Object3D, i: number) => {
  o.position.x = -1.3 + i * 0.52;
  o.rotation.z = Math.PI / 2;
};

function Turbina({ controle }: { controle: Controle }) {
  const pa = useMemo(geo.criarPa, []);
  const rotor = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (rotor.current) rotor.current.rotation.x -= Math.min(dt, 0.05) * (9 - 6 * controle.abertura);
  });
  return (
    <group position={[0, -0.14, 0.28]}>
      <group ref={rotor}>
        <Instancias n={N_PAS} posicionar={pas}>
          <primitive object={pa} attach="geometry" />
          <meshStandardMaterial color="#4c86d6" roughness={0.42} side={THREE.DoubleSide} />
        </Instancias>
        <Instancias n={6} posicionar={discos}>
          <cylinderGeometry args={[0.172, 0.172, 0.016, 36]} />
          <meshStandardMaterial color="#3568b4" roughness={0.42} />
        </Instancias>
      </group>
      <mesh position={[1.42, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.16, 32]} />
        <Aluminio />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 2.86, 12]} />
        <Aluminio />
      </mesh>
    </group>
  );
}

function Bandeja() {
  const g = useMemo(geo.criarBandeja, []);
  const mangueira = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.4, -0.23, 0.5),
      new THREE.Vector3(1.5, -0.25, 0.44),
      new THREE.Vector3(1.52, -0.3, 0.26),
      new THREE.Vector3(1.4, -0.36, 0.12)
    ]);
    return new THREE.TubeGeometry(c, 30, 0.03, 12);
  }, []);
  return (
    <>
      <mesh geometry={g} position={[0, -0.22, 0.5]} castShadow receiveShadow>
        <Plastico cor="#bcd3e4" />
      </mesh>
      <mesh geometry={mangueira} castShadow>
        <Plastico cor="#bcd3e4" />
      </mesh>
    </>
  );
}

function Placa() {
  return (
    <group position={[1.47, 0.12, 0.36]} rotation={[0, Math.PI / 2, 0]}>
      <RoundedBox args={[0.42, 0.52, 0.018]} radius={0.008} castShadow receiveShadow>
        <meshStandardMaterial color="#17539f" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0.02, 0.03, 0.022]} castShadow>
        <boxGeometry args={[0.13, 0.13, 0.026]} />
        <meshStandardMaterial color="#101b2c" roughness={0.4} />
      </mesh>
      {[-0.13, -0.04, 0.05].map(x => (
        <mesh key={x} position={[x, -0.18, 0.05]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 0.09, 20]} />
          <meshStandardMaterial color="#26426b" roughness={0.35} metalness={0.3} />
        </mesh>
      ))}
      <mesh position={[0.14, -0.16, 0.04]} castShadow>
        <boxGeometry args={[0.07, 0.1, 0.06]} />
        <meshStandardMaterial color="#e9f1f6" roughness={0.5} />
      </mesh>
      {[-0.12, 0, 0.12].map(x => (
        <mesh key={x} position={[x, 0.2, 0.03]} castShadow>
          <boxGeometry args={[0.085, 0.05, 0.045]} />
          <meshStandardMaterial color="#e9f1f6" roughness={0.5} />
        </mesh>
      ))}
      {[0.02, 0.06, 0.1].map(y => (
        <mesh key={y} position={[-0.14, y, 0.018]}>
          <boxGeometry args={[0.06, 0.018, 0.014]} />
          <meshStandardMaterial color="#d08152" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Aletas({ controle }: { controle: Controle }) {
  const g = useMemo(geo.criarAleta, []);
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    // Abre ao ligar e depois oscila devagar, como em um aparelho em funcionamento.
    const t = clock.elapsedTime;
    const aberta = THREE.MathUtils.smoothstep(t, 0.2, 1.7);
    if (ref.current) ref.current.rotation.x = 0.12 + aberta * (0.5 + Math.sin(t * 0.55) * 0.13 * (1 - controle.abertura));
  });
  return (
    <group ref={ref} position={[0, -0.455, 0.35]}>
      <group rotation={[-0.72, 0, 0]}>
        <mesh geometry={g} castShadow receiveShadow>
          <Plastico cor="#f6fafc" />
        </mesh>
      </group>
    </group>
  );
}

function Fundo() {
  return (
    <>
      <RoundedBox args={[L - 0.06, 0.94, 0.05]} radius={0.024} position={[0, 0, 0.03]} castShadow receiveShadow>
        <Plastico cor="#c9d9e5" />
      </RoundedBox>
      {[-1.1, 0, 1.1].map(x => (
        <RoundedBox key={x} args={[0.32, 0.12, 0.03]} radius={0.012} position={[x, 0.32, 0.065]}>
          <Aluminio />
        </RoundedBox>
      ))}
      {/* Fecha a visão do interior quando o aparelho está montado */}
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[L - 0.12, 0.86]} />
        <meshStandardMaterial color="#8ea9bf" roughness={0.8} />
      </mesh>
    </>
  );
}

export function Modelo({ controle, aoEscolher }: { controle: Controle; aoEscolher: (id: PecaId) => void }) {
  const comum = { controle, aoEscolher };
  return (
    <>
      <Peca {...comum} id="gabinete" desvio={[0, 0, -1.7]}>
        <Fundo />
      </Peca>
      <Peca {...comum} id="turbina" desvio={[0, -0.05, -1.1]} alvo={{ centro: [0, -0.14, 0.28], tamanho: [3.0, 0.42, 0.42] }}>
        <Turbina controle={controle} />
      </Peca>
      <Peca {...comum} id="serpentina" desvio={[0, 0.02, -0.36]} alvo={{ centro: [0, 0.14, 0.34], tamanho: [3.05, 0.66, 0.5] }}>
        <Serpentina />
      </Peca>
      <Peca {...comum} id="bandeja" desvio={[0, -0.55, -0.1]} alvo={{ centro: [0, -0.2, 0.46], tamanho: [3.0, 0.26, 0.4] }}>
        <Bandeja />
      </Peca>
      <Peca {...comum} id="placa" desvio={[0.75, 0.1, 0.1]} alvo={{ centro: [1.5, 0.12, 0.36], tamanho: [0.2, 0.56, 0.46] }}>
        <Placa />
      </Peca>
      <Peca {...comum} id="gabinete" desvio={[0, 0, 0.5]} alvo={{ centro: [0, 0, 0.37], tamanho: [L, 1, 0.7] }}>
        <Gabinete />
      </Peca>
      <Peca {...comum} id="aletas" desvio={[0, -0.42, 1.2]} alvo={{ centro: [0, -0.52, 0.5], tamanho: [L - 0.1, 0.2, 0.42] }}>
        <Aletas controle={controle} />
      </Peca>
      <Peca {...comum} id="filtros" desvio={[0, 0.02, 1.15]} alvo={{ centro: [0, 0.08, 0.66], tamanho: [2.95, 0.72, 0.1] }}>
        <Filtros />
      </Peca>
      <Peca {...comum} id="painel" desvio={[0, 0, 1.8]} alvo={{ centro: [0, 0.13, 0.7], tamanho: [L, 0.78, 0.16] }}>
        <Painel />
      </Peca>
    </>
  );
}
