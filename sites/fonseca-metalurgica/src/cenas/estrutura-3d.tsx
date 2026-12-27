"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Ambiente, COR, type Painel } from "./comum";

export type EstadoEstrutura = { p: number; pedir?: () => void };
type P3 = THREE.Vector3Tuple;
/** Uma peça: dois pontos, seção, de onde chega e em que trecho da rolagem encaixa. */
type Peca = { a: P3; b: P3; w: number; h: number; de: P3; t: number; d: number; zinco?: boolean };

const PAINEIS: Painel[] = [
  { pos: [-6, 7, 3], tam: [6, 2], forca: 5, cor: "#cfe0ff" },
  { pos: [7, 2, -5], tam: [3, 4], forca: 4, cor: "#ffb285" },
  { pos: [4, 4, 8], tam: [2, 6], forca: 1.4, cor: "#9fbaff" },
];
const PORTICOS = [0, -3.2, -6.4], MEIO = 3.2, ALT = 3.2, CUME = 4.35;

function montar() {
  const pecas: Peca[] = [], pontos: { pos: P3; t: number }[] = [];
  PORTICOS.forEach((z, i) => {
    for (const s of [-1, 1]) {
      const t = 0.01 + i * 0.045 + (s > 0 ? 0.02 : 0);
      for (const k of [-1, 1]) pecas.push({ a: [s * MEIO + k * 0.1, 0, z], b: [s * MEIO + k * 0.1, ALT, z], w: 0.022, h: 0.2, de: [0, 5, 0], t, d: 0.14 });
      pecas.push({ a: [s * MEIO, 0, z], b: [s * MEIO, ALT, z], w: 0.2, h: 0.022, de: [0, 5, 0], t, d: 0.14 });
      pecas.push({ a: [s * MEIO, 0, z], b: [s * MEIO, 0.03, z], w: 0.42, h: 0.42, de: [0, 0.5, 0], t: 0, d: 0.05, zinco: true });
    }
    const v = 0.27 + i * 0.04;
    pecas.push({ a: [-MEIO - 0.12, ALT + 0.06, z], b: [MEIO + 0.12, ALT + 0.06, z], w: 0.12, h: 0.12, de: [0, 0, 5], t: v, d: 0.13 });
    pontos.push({ pos: [-MEIO, ALT, z + 0.12], t: v + 0.14 }, { pos: [MEIO, ALT, z + 0.12], t: v + 0.16 });
    const tr = 0.5 + i * 0.035;
    for (const s of [-1, 1]) {
      pecas.push({ a: [s * (MEIO + 0.12), ALT + 0.16, z], b: [0, CUME, z], w: 0.11, h: 0.11, de: [s * 2.5, 2.6, 0], t: tr, d: 0.12 });
      for (let k = 1; k < 5; k++) {
        const x = s * MEIO * (1 - k / 5), topo = ALT + 0.16 + (CUME - ALT - 0.16) * (k / 5), prox = s * MEIO * (1 - (k + 1) / 5);
        pecas.push({ a: [x, ALT + 0.06, z], b: [x, topo, z], w: 0.05, h: 0.05, de: [0, 1.6, 1.2], t: tr + 0.05 + k * 0.008, d: 0.09 });
        pecas.push({ a: [x, topo, z], b: [prox, ALT + 0.06, z], w: 0.045, h: 0.045, de: [0, 1.8, 1.4], t: tr + 0.06 + k * 0.008, d: 0.09 });
      }
    }
    pecas.push({ a: [0, ALT + 0.06, z], b: [0, CUME, z], w: 0.06, h: 0.06, de: [0, 2, 0], t: tr + 0.05, d: 0.09 });
    pontos.push({ pos: [0, CUME, z + 0.1], t: tr + 0.16 });
  });
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
    const x = s * MEIO * (1 - k / 4.6), y = ALT + 0.26 + (CUME - ALT - 0.1) * (1 - Math.abs(x) / MEIO);
    pecas.push({ a: [x, y, 0.4], b: [x, y, -6.8], w: 0.06, h: 0.1, de: [0, 1.4, -5], t: 0.7 + k * 0.022, d: 0.13, zinco: true });
  }
  return { pecas, pontos };
}

function Montagem({ estado, aoPintar }: { estado: RefObject<EstadoEstrutura>; aoPintar: () => void }) {
  const { camera, size, invalidate, clock } = useThree();
  const azuis = useRef<THREE.InstancedMesh>(null), zincos = useRef<THREE.InstancedMesh>(null), faisca = useRef<THREE.Group>(null), luz = useRef<THREE.PointLight>(null);
  const pintado = useRef(false);
  const { pecas, pontos } = useMemo(montar, []);
  const [la, lz] = useMemo(() => [pecas.filter((p) => !p.zinco), pecas.filter((p) => p.zinco)], [pecas]);
  const base = useMemo(() => new Map(pecas.map((p) => {
    const a = new THREE.Vector3(...p.a), b = new THREE.Vector3(...p.b), v = b.clone().sub(a), c = v.length();
    const q = Math.abs(v.y / c) > 0.999 ? new THREE.Quaternion() : new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(b, a, new THREE.Vector3(0, 1, 0)));
    // vertical: comprimento em Y; demais: comprimento em Z do lookAt
    return [p, { meio: a.add(b).multiplyScalar(0.5), q, esc: Math.abs(v.y / c) > 0.999 ? new THREE.Vector3(p.w, c, p.h) : new THREE.Vector3(p.w, p.h, c) }] as const;
  })), [pecas]);
  const fagulhas = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ a: i * 2.4, v: 0.5 + ((i * 37) % 10) / 12 })), []);
  useEffect(() => { estado.current.pedir = invalidate; invalidate(); return () => { estado.current.pedir = undefined; }; }, [estado, invalidate]);

  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const p = estado.current.p;
    for (const [malha, lista] of [[azuis.current!, la], [zincos.current!, lz]] as const) {
      lista.forEach((pc, i) => {
        const b = base.get(pc)!, k = THREE.MathUtils.clamp((p - pc.t) / pc.d, 0, 1), falta = (1 - k) ** 3;
        o.position.set(b.meio.x + pc.de[0] * falta, b.meio.y + pc.de[1] * falta, b.meio.z + pc.de[2] * falta);
        o.quaternion.copy(b.q); o.scale.copy(b.esc).multiplyScalar(k <= 0 ? 0 : 1); o.updateMatrix(); malha.setMatrixAt(i, o.matrix);
      });
      malha.instanceMatrix.needsUpdate = true;
    }
    // Ponto de solda: acende no instante em que a junta fecha e apaga logo depois.
    const vivo = pontos.find((s) => p >= s.t && p < s.t + 0.022);
    faisca.current!.visible = !!vivo;
    luz.current!.intensity = 0;
    if (vivo) {
      const t = clock.getElapsedTime();
      faisca.current!.position.set(...vivo.pos);
      luz.current!.position.set(vivo.pos[0], vivo.pos[1] - 0.1, vivo.pos[2] + 0.35);
      luz.current!.intensity = 9 + 4 * Math.sin(t * 47) * Math.sin(t * 31);
      faisca.current!.children.forEach((c, i) => {
        if (!i) return;
        const f = fagulhas[i - 1], u = (t * 1.7 * f.v + i * 0.13) % 1;
        c.position.set(Math.cos(f.a) * u * 0.42, 0.18 * u - 0.75 * u * u, Math.abs(Math.sin(f.a)) * u * 0.4); c.scale.setScalar(1 - u);
      });
      invalidate();
    }
    const estreito = Math.max(1, 1.08 / (size.width / size.height)), largo = size.width / size.height > 1.3;
    const g = THREE.MathUtils.lerp(-0.62, 0.3, p), r = THREE.MathUtils.lerp(12.2, 13.2, p) * estreito;
    camera.position.set(Math.sin(g) * r, THREE.MathUtils.lerp(1.0, 2.6, p), Math.cos(g) * r - 2.4);
    camera.lookAt(largo ? -2.1 * Math.cos(g) : 0, 2.2, -2.4 + (largo ? 2.1 * Math.sin(g) : 0));
    if (!pintado.current) { pintado.current = true; aoPintar(); }
  });
  return (
    <>
      <instancedMesh ref={azuis} args={[undefined, undefined, la.length]} castShadow receiveShadow frustumCulled={false}><boxGeometry /><meshPhysicalMaterial color="#1c49bd" roughness={0.38} metalness={0.15} clearcoat={0.4} clearcoatRoughness={0.35} /></instancedMesh>
      <instancedMesh ref={zincos} args={[undefined, undefined, lz.length]} castShadow receiveShadow frustumCulled={false}><boxGeometry /><meshStandardMaterial color={COR.zinco} roughness={0.35} metalness={1} /></instancedMesh>
      <group ref={faisca} visible={false}>
        <mesh><sphereGeometry args={[0.035, 12, 12]} /><meshBasicMaterial color={[5, 3.4, 2.4]} toneMapped={false} /></mesh>
        {fagulhas.map((_, i) => <mesh key={i}><sphereGeometry args={[0.011, 6, 6]} /><meshBasicMaterial color={[2.4, 0.9, 0.3]} toneMapped={false} /></mesh>)}
      </group>
      <pointLight ref={luz} color="#ffb48a" distance={5} intensity={0} />
    </>
  );
}

export default function Estrutura3D({ estado, leve, aoPintar }: { estado: RefObject<EstadoEstrutura>; leve: boolean; aoPintar: () => void }) {
  return (
    <Canvas frameloop="demand" dpr={leve ? [1, 1.5] : [1, 1.75]} shadows={leve ? false : "percentage"} gl={{ antialias: true }} camera={{ fov: 32, near: 0.1, far: 60 }} style={{ pointerEvents: "none" }} aria-hidden>
      <color attach="background" args={[COR.aco]} /><fog attach="fog" args={[COR.aco, 17, 34]} />
      <Ambiente paineis={PAINEIS} fundo="#1a2336" intensidade={1.7} />
      <directionalLight position={[-6, 9, 5]} intensity={5} color="#dbe6ff" castShadow={!leve} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.02}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-camera-far={30} />
      <directionalLight position={[7, 3, -8]} intensity={2} color="#ffb98f" />
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#20293a" roughness={0.55} metalness={0.25} /></mesh>
      <Montagem estado={estado} aoPintar={aoPintar} />
    </Canvas>
  );
}
