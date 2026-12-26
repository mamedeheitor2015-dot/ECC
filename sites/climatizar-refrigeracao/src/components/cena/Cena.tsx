'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { PecaId } from '@/content/pecas';
import type { Controle } from './controle';
import { quadros } from './enquadramento';
import { Fluxo } from './Fluxo';
import { Modelo } from './Modelo';

const mix = THREE.MathUtils.lerp;
const CENTRO_Z = -0.37;

/** Conduz o aparelho: de baixo, como quem olha para a parede, até a vista alta das camadas. */
function Palco({ controle, aoEscolher }: { controle: Controle; aoEscolher: (id: PecaId) => void }) {
  const raiz = useRef<THREE.Group>(null);
  const parede = useRef<THREE.ShadowMaterial>(null);
  const suave = useRef({ e: controle.abertura, px: 0, py: 0, giro: 0 });
  const size = useThree(s => s.size);
  const viewport = useThree(s => s.viewport);

  useFrame((_, dt) => {
    const g = raiz.current;
    if (!g) return;
    const d = Math.min(dt, 0.05);
    const s = suave.current;
    s.e = controle.abertura;
    s.px = THREE.MathUtils.damp(s.px, controle.ponteiro.x, 3, d);
    s.py = THREE.MathUtils.damp(s.py, controle.ponteiro.y, 3, d);
    s.giro = THREE.MathUtils.damp(s.giro, controle.giro * s.e, 8, d);

    const { montado: a, aberto: b } = quadros(size.width, size.height);
    const e = s.e;
    const arco = Math.sin(e * Math.PI);
    const un = viewport.width / size.width;
    g.position.set((mix(a.cx, b.cx, e) - 0.5) * viewport.width, (0.5 - mix(a.cy, b.cy, e)) * viewport.height, arco * 0.8);
    g.scale.setScalar(mix(a.escala, b.escala, e) * un);
    g.rotation.set(mix(a.giroX, b.giroX, e) + s.py * 0.05, mix(a.giroY, b.giroY, e) - arco * 0.16 + s.px * 0.09 + s.giro, 0);
    if (parede.current) parede.current.opacity = 0.5 * (1 - THREE.MathUtils.smoothstep(e, 0, 0.3));
  });

  return (
    <group ref={raiz}>
      <group position={[0, 0, CENTRO_Z]}>
        <Modelo controle={controle} aoEscolher={aoEscolher} />
        <Fluxo controle={controle} />
        <mesh position={[0, 0, -0.005]} receiveShadow raycast={() => null}>
          <planeGeometry args={[14, 10]} />
          <shadowMaterial ref={parede} transparent color="#020b1f" />
        </mesh>
      </group>
    </group>
  );
}

/** Desiste do 3D quando o aparelho do visitante não acompanha. */
function Vigia({ aoFalhar, ignorar }: { aoFalhar: () => void; ignorar: boolean }) {
  const setDpr = useThree(s => s.setDpr);
  const m = useRef({ quadros: 0, tempo: 0, espera: 1.2, reduziu: false });
  useFrame((_, dt) => {
    if (ignorar) return;
    const s = m.current;
    if (s.espera > 0) {
      s.espera -= dt;
      return;
    }
    if (dt > 0.5) return; // aba voltou do segundo plano
    s.quadros++;
    s.tempo += dt;
    if (s.tempo < 2) return;
    const fps = s.quadros / s.tempo;
    s.quadros = s.tempo = 0;
    if (fps < 40 && !s.reduziu) {
      s.reduziu = true;
      s.espera = 0.4;
      setDpr(1);
    } else if (fps < 20) aoFalhar();
  });
  return null;
}

function Pronto({ aoIniciar, aoFalhar }: { aoIniciar: () => void; aoFalhar: () => void }) {
  const gl = useThree(s => s.gl);
  const n = useRef(0);
  useFrame(() => {
    if (++n.current === 3) aoIniciar();
  });
  useEffect(() => {
    const c = gl.domElement;
    const perdeu = (e: Event) => {
      e.preventDefault();
      aoFalhar();
    };
    c.addEventListener('webglcontextlost', perdeu);
    return () => c.removeEventListener('webglcontextlost', perdeu);
  }, [gl, aoFalhar]);
  return null;
}

type Props = {
  controle: Controle;
  visivel: boolean;
  forcar: boolean;
  aoEscolher: (id: PecaId) => void;
  aoIniciar: () => void;
  aoFalhar: () => void;
};

export default function Cena({ controle, visivel, forcar, aoEscolher, aoIniciar, aoFalhar }: Props) {
  return (
    <Canvas
      shadows="variance"
      frameloop={visivel ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 14], fov: 24, near: 8, far: 22 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
      tabIndex={-1}
    >
      <ambientLight intensity={0.2} color="#9cc8f5" />
      <directionalLight
        position={[-3.5, 6, 7]}
        intensity={2.1}
        color="#f4faff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-radius={9}
        shadow-blurSamples={16}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={22}
      />
      {/* Rebatida coral: o calor do ambiente encosta no aparelho por um lado só */}
      <directionalLight position={[7, 2, 2]} intensity={0.4} color="#ff8a73" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[-2, 5, 4]} scale={[9, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#9fd0ff" position={[-6, 0, 3]} scale={[3, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#ff8f7a" position={[7, 1, 2]} scale={[2, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.7} color="#3f77c8" position={[0, -5, 3]} scale={[10, 3, 1]} target={[0, 0, 0]} />
      </Environment>
      <Palco controle={controle} aoEscolher={aoEscolher} />
      <Vigia aoFalhar={aoFalhar} ignorar={forcar} />
      <Pronto aoIniciar={aoIniciar} aoFalhar={aoFalhar} />
    </Canvas>
  );
}
