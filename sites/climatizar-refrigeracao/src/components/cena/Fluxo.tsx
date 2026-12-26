'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Controle } from './controle';
import { sorteio } from './geometria';

type Trilha = { pontos: THREE.Vector3[]; largura: number; quente: [number, number] };

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Aparelho montado: ar quente entra pela grade de cima, ar frio sai por baixo. */
function trilhasMontado(): Trilha[] {
  const r = sorteio(41);
  const lista: Trilha[] = [];
  for (let i = 0; i < 20; i++) {
    const x = -1.4 + (i / 19) * 2.8;
    const a = (r() - 0.5) * 0.9;
    lista.push({
      pontos: [v(x + a * 1.6, 1.25 + r() * 0.4, 0.9 + r() * 0.6), v(x + a, 1.0 + r() * 0.2, 0.62), v(x + a * 0.3, 0.72, 0.36), v(x, 0.5, 0.28)],
      largura: 0.02 + r() * 0.05,
      quente: [1, 0.85]
    });
  }
  for (let i = 0; i < 34; i++) {
    const x = -1.45 + (i / 33) * 2.9;
    const a = (r() - 0.5) * 0.7;
    const q = 0.75 + r() * 0.5;
    lista.push({
      pontos: [v(x, -0.42, 0.42), v(x + a * 0.1, -0.68 * q, 0.86), v(x + a * 0.5, -1.35 * q, 1.35), v(x + a * 1.1, -2.3 * q, 1.7), v(x + a * 1.9, -3.3 * q, 1.9)],
      largura: 0.02 + r() * 0.09,
      quente: [0, 0]
    });
  }
  return lista;
}

/** Vista explodida: o ar atravessa filtro e serpentina, perde calor e sai pela aleta. */
function trilhasAberto(): Trilha[] {
  const r = sorteio(97);
  const lista: Trilha[] = [];
  for (let i = 0; i < 26; i++) {
    const x = -1.3 + (i / 25) * 2.6;
    const a = (r() - 0.5) * 0.4;
    const y = r() * 0.3;
    lista.push({
      pontos: [
        v(x + a, 1.5 + y, 2.7),
        v(x + a * 0.5, 0.95 + y * 0.5, 1.9),
        v(x, 0.3, 1.1),
        v(x, 0.12, 0),
        v(x, -0.05, -0.75),
        v(x, -0.62, -0.7),
        v(x, -0.92, 0.5),
        v(x + a * 0.4, -1.02, 1.8),
        v(x + a, -1.3 - y, 3.1)
      ],
      largura: 0.03 + r() * 0.07,
      quente: [1, 0]
    });
  }
  return lista;
}

const SEG = 48;

function criarFitas(trilhas: Trilha[], semente: number) {
  const r = sorteio(semente);
  const pos: number[] = [];
  const uv: number[] = [];
  const dado: number[] = [];
  const idx: number[] = [];
  trilhas.forEach((t, k) => {
    const c = new THREE.CatmullRomCurve3(t.pontos, false, 'centripetal');
    const fase = r();
    const vel = 0.7 + r() * 0.6;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      const p = c.getPointAt(u);
      const w = t.largura * (0.5 + u * 0.8);
      const virada = t.quente[0] !== t.quente[1] && t.quente[1] === 0 ? THREE.MathUtils.smoothstep(u, 0.3, 0.45) : u;
      const temp = THREE.MathUtils.lerp(t.quente[0], t.quente[1], virada);
      for (const s of [-1, 1]) {
        pos.push(p.x + s * w, p.y, p.z);
        uv.push(u, (s + 1) / 2);
        dado.push(fase, vel, temp);
      }
      if (i < SEG) {
        const b = (k * (SEG + 1) + i) * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('dado', new THREE.Float32BufferAttribute(dado, 3));
  g.setIndex(idx);
  return g;
}

const vertice = /* glsl */ `
attribute vec3 dado;
varying vec2 vUv;
varying vec3 vDado;
uniform float uTempo;
void main() {
  vUv = uv;
  vDado = dado;
  vec3 p = position;
  p.x += sin(uTempo * 0.9 + uv.x * 5.0 + dado.x * 6.2831) * 0.05 * uv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const fragmento = /* glsl */ `
varying vec2 vUv;
varying vec3 vDado;
uniform float uTempo;
uniform float uForca;
uniform vec3 uQuente;
uniform vec3 uFrio;
void main() {
  float borda = smoothstep(0.0, 0.5, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
  float pontas = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.45, vUv.x);
  float onda = fract(vUv.x * 1.3 - uTempo * 0.34 * vDado.y + vDado.x);
  float pulso = smoothstep(0.0, 0.7, onda) * smoothstep(1.0, 0.86, onda);
  float a = borda * pontas * (0.07 + 0.62 * pulso) * uForca;
  gl_FragColor = vec4(mix(uFrio, uQuente, vDado.z), a);
  #include <colorspace_fragment>
}`;

export function Fluxo({ controle }: { controle: Controle }) {
  const montado = useMemo(() => criarFitas(trilhasMontado(), 7), []);
  const aberto = useMemo(() => criarFitas(trilhasAberto(), 13), []);
  const mats = useMemo(
    () =>
      [0, 1].map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader: vertice,
            fragmentShader: fragmento,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            uniforms: {
              uTempo: { value: 0 },
              uForca: { value: 0 },
              uQuente: { value: new THREE.Color('#ff6a55') },
              uFrio: { value: new THREE.Color('#bfe9ff') }
            }
          })
      ),
    []
  );
  const partida = useRef(0);

  useFrame(({ clock }, dt) => {
    partida.current = THREE.MathUtils.damp(partida.current, clock.elapsedTime > 0.9 ? 1 : 0, 1.6, Math.min(dt, 0.05));
    const e = controle.abertura;
    mats[0].uniforms.uForca.value = partida.current * (1 - THREE.MathUtils.smoothstep(e, 0, 0.35));
    mats[1].uniforms.uForca.value = partida.current * THREE.MathUtils.smoothstep(e, 0.7, 1) * 1.25;
    for (const m of mats) {
      m.uniforms.uTempo.value = clock.elapsedTime;
      m.visible = m.uniforms.uForca.value > 0.004;
    }
  });

  return (
    <>
      <mesh geometry={montado} material={mats[0]} raycast={() => null} frustumCulled={false} renderOrder={2} />
      <mesh geometry={aberto} material={mats[1]} raycast={() => null} frustumCulled={false} renderOrder={2} />
    </>
  );
}
