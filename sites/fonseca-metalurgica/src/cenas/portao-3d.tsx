"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Ambiente, COR, semMovimento, type Painel } from "./comum";

export type PecaId = "motor" | "cremalheira" | "trilho" | "roldana";
export type Vista = PecaId | "geral";

const VAO = 4.2, ALTO = 1.95, X0 = -VAO / 2, CURSO = 3.75;
const MOTOR_X = X0 - 0.12, FRENTE = 0.075, PINHAO_R = 0.105;

const PAINEIS: Painel[] = [
  { pos: [-4, 6, 4], tam: [5, 2.5], forca: 5 },
  { pos: [6, 3, 4], tam: [2, 5], forca: 2.2, cor: "#dfe9ff" },
  { pos: [0, 5, -6], tam: [10, 2], forca: 1.8 },
];
/** [alvo, câmera] de cada vista. */
const VISTAS: Record<Vista, [THREE.Vector3Tuple, THREE.Vector3Tuple]> = {
  geral: [[-0.95, 0.95, 0], [1.9, 1.7, 6.5]],
  motor: [[MOTOR_X, 0.34, 0.12], [MOTOR_X + 0.75, 0.95, 1.75]],
  cremalheira: [[MOTOR_X + 0.75, 0.36, 0.05], [MOTOR_X + 1.35, 0.8, 1.6]],
  trilho: [[0.2, 0.06, 0], [1.3, 0.62, 1.9]],
  roldana: [[X0 + 0.55, 0.1, 0], [X0 + 1.05, 0.4, 1.35]],
};
const ANCORAS: Record<PecaId, THREE.Vector3Tuple> = {
  motor: [MOTOR_X, 0.62, 0.22], cremalheira: [0.55, 0.36, FRENTE], trilho: [1.15, 0.03, 0.05], roldana: [X0 + 0.55, 0.1, 0.05],
};

function dentes(raio: number, n: number, altura: number) {
  const f = new THREE.Shape();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, d = (Math.PI * 2) / n;
    [[0, 0], [0.22, 1], [0.5, 1], [0.72, 0]].forEach(([k, alto], j) => {
      const r = raio + (alto - 0.5) * altura, x = r * Math.cos(a + d * k), y = r * Math.sin(a + d * k);
      if (i + j === 0) f.moveTo(x, y); else f.lineTo(x, y);
    });
  }
  f.closePath();
  return new THREE.ExtrudeGeometry(f, { depth: 0.045, bevelEnabled: false });
}
function cremalheira() {
  const f = new THREE.Shape(), n = 106, p = VAO / n;
  f.moveTo(X0, 0.05); f.lineTo(X0, 0);
  for (let i = 0; i < n; i++) { const x = X0 + i * p; f.lineTo(x + p * 0.18, 0); f.lineTo(x + p * 0.38, -0.028); f.lineTo(x + p * 0.62, -0.028); f.lineTo(x + p * 0.82, 0); }
  f.lineTo(X0 + VAO, 0); f.lineTo(X0 + VAO, 0.05); f.closePath();
  return new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: false });
}

type Props = { aberto: boolean; corte: boolean; vista: Vista; leve: boolean; rotulos: RefObject<HTMLDivElement | null>; aoMover: () => void; aoPintar: () => void };

function Cena({ aberto, corte, vista, leve, rotulos, aoMover, aoPintar }: Props) {
  const { camera, gl, size, invalidate } = useThree();
  const folha = useRef<THREE.Group>(null), pinhao = useRef<THREE.Group>(null), tampa = useRef<THREE.Mesh>(null), grades = useRef<THREE.InstancedMesh>(null);
  const rodas = useRef<THREE.Group[]>([]);
  const mov = useRef({ x: 0, corte: 0 });
  const orbita = useRef<OrbitControls>(null);
  const pintado = useRef(false);
  const mat = useMemo(() => ({
    azul: new THREE.MeshPhysicalMaterial({ color: COR.azul, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
    zinco: new THREE.MeshStandardMaterial({ color: "#c3cad2", metalness: 1, roughness: 0.32 }),
    aco: new THREE.MeshStandardMaterial({ color: "#5c6673", metalness: 1, roughness: 0.36 }),
    escuro: new THREE.MeshStandardMaterial({ color: "#1d2430", metalness: 0.3, roughness: 0.5 }),
    cobre: new THREE.MeshStandardMaterial({ color: "#b8693a", metalness: 1, roughness: 0.32 }),
    muro: new THREE.MeshStandardMaterial({ color: "#fafbf9", roughness: 0.92 }),
    tampa: new THREE.MeshStandardMaterial({ color: "#1d2430", metalness: 0.2, roughness: 0.42, transparent: true }),
  }), []);
  const geo = useMemo(() => ({ pinhao: dentes(PINHAO_R, 16, 0.03), cremalheira: cremalheira() }), []);
  useEffect(() => () => { Object.values(mat).forEach((m) => m.dispose()); Object.values(geo).forEach((g) => g.dispose()); }, [mat, geo]);

  useEffect(() => {
    const o = new THREE.Object3D(), n = 27;
    for (let i = 0; i < n; i++) { o.position.set(X0 + ((i + 1) * VAO) / (n + 1), 0.16 + ALTO / 2, 0); o.updateMatrix(); grades.current!.setMatrixAt(i, o.matrix); }
    grades.current!.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [invalidate]);

  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    orbita.current = c;
    Object.assign(c, { enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.08, minPolarAngle: 0.75, maxPolarAngle: 1.53, minAzimuthAngle: -1.05, maxAzimuthAngle: 1.05, rotateSpeed: 0.6 });
    gl.domElement.style.touchAction = "pan-y"; // arrastar na vertical continua rolando a página
    const pedir = () => invalidate();
    const mexeu = () => { gsap.killTweensOf([camera.position, c.target]); aoMover(); };
    c.addEventListener("change", pedir); c.addEventListener("start", mexeu);
    return () => { c.dispose(); orbita.current = null; };
  }, [camera, gl, invalidate, aoMover]);

  useEffect(() => {
    const [centro, olho] = VISTAS[vista], c = orbita.current;
    if (!c) return;
    const alvo: THREE.Vector3Tuple = vista === "geral" && size.width < size.height ? [-0.35, 0.95, 0] : centro;
    // Em tela estreita a câmera recua para o portão caber.
    const recuo = vista === "geral" ? Math.max(1, 1.62 / (size.width / size.height)) : Math.max(1, 1.15 / (size.width / size.height));
    const destino = new THREE.Vector3(...olho).sub(new THREE.Vector3(...centro)).multiplyScalar(recuo).add(new THREE.Vector3(...alvo));
    const d = semMovimento() || !pintado.current ? 0 : 1.15;
    const t1 = gsap.to(camera.position, { x: destino.x, y: destino.y, z: destino.z, duration: d, ease: "power3.inOut", onUpdate: invalidate });
    const t2 = gsap.to(c.target, { x: alvo[0], y: alvo[1], z: alvo[2], duration: d, ease: "power3.inOut", onUpdate: invalidate, onComplete: invalidate });
    return () => { t1.kill(); t2.kill(); };
  }, [vista, camera, invalidate, size.width, size.height]);

  useEffect(() => {
    const t = gsap.to(mov.current, { x: aberto ? -CURSO : 0, duration: semMovimento() ? 0 : 3.2, ease: "sine.inOut", onUpdate: invalidate, onComplete: invalidate });
    return () => { t.kill(); };
  }, [aberto, invalidate]);
  useEffect(() => {
    const t = gsap.to(mov.current, { corte: corte ? 1 : 0, duration: semMovimento() ? 0 : 0.7, ease: "power2.inOut", onUpdate: invalidate, onComplete: invalidate });
    return () => { t.kill(); };
  }, [corte, invalidate]);

  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const { x, corte: k } = mov.current;
    orbita.current?.update();
    folha.current!.position.x = x;
    pinhao.current!.rotation.z = -x / PINHAO_R;
    rodas.current.forEach((r) => r && (r.rotation.z = -x / 0.075));
    tampa.current!.position.z = 0.24 + k * 0.42;
    mat.tampa.opacity = 1 - k * 0.86;
    tampa.current!.castShadow = k < 0.5;
    // Rótulos em HTML acompanham as peças.
    rotulos.current?.querySelectorAll<HTMLElement>("[data-peca]").forEach((el) => {
      const id = el.dataset.peca as PecaId, a = ANCORAS[id];
      const px = id === "roldana" ? a[0] + x : id === "cremalheira" ? THREE.MathUtils.lerp(a[0], X0 + 0.55, -x / CURSO) + x : a[0];
      v.set(px, a[1], a[2]).project(camera);
      const sx = (v.x * 0.5 + 0.5) * size.width, sy = (-v.y * 0.5 + 0.5) * size.height;
      const fora = sx < 12 || sx > size.width - 12 || sy < 40 || sy > size.height || (id === "cremalheira" && Math.abs(px - MOTOR_X) < 0.7);
      el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      el.style.opacity = fora ? "0" : "";
    });
    if (!pintado.current) { pintado.current = true; aoPintar(); }
  });

  const s = !leve;
  return (
    <>
      <Ambiente paineis={PAINEIS} fundo="#8f9aa6" intensidade={0.85} />
      <hemisphereLight args={["#ffffff", "#8592a1", 0.7]} />
      <directionalLight position={[-3.5, 6, 5]} intensity={2.4} castShadow={s} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.015}
        shadow-camera-left={-7} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-3} shadow-radius={5} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 40]} /><shadowMaterial opacity={0.26} color="#1c2a48" /></mesh>
      {/* muro e pilar */}
      <mesh position={[-4.35, 1.15, -0.32]} material={mat.muro} castShadow={s} receiveShadow><boxGeometry args={[4.4, 2.3, 0.24]} /></mesh>
      <mesh position={[X0 + VAO + 0.2, 1.2, 0]} material={mat.muro} castShadow={s} receiveShadow><boxGeometry args={[0.3, 2.4, 0.34]} /></mesh>
      {/* trilho */}
      <mesh position={[-1.9, 0.008, 0]} material={mat.aco} receiveShadow><boxGeometry args={[8.2, 0.016, 0.13]} /></mesh>
      <mesh position={[-1.9, 0.022, 0]} rotation-z={Math.PI / 2} material={mat.zinco}><cylinderGeometry args={[0.014, 0.014, 8.2, 12]} /></mesh>
      {/* folha que corre */}
      <group ref={folha}>
        {[0.16, 0.16 + ALTO].map((y) => <mesh key={y} position={[0, y, 0]} material={mat.azul} castShadow={s}><boxGeometry args={[VAO + 0.08, 0.09, 0.07]} /></mesh>)}
        {[X0, X0 + VAO].map((x) => <mesh key={x} position={[x, 0.16 + ALTO / 2, 0]} material={mat.azul} castShadow={s}><boxGeometry args={[0.08, ALTO + 0.09, 0.072]} /></mesh>)}
        <instancedMesh ref={grades} args={[undefined, mat.azul, 27]} castShadow={s}><boxGeometry args={[0.034, ALTO, 0.044]} /></instancedMesh>
        <mesh position={[0, 0.375, FRENTE - 0.03]} geometry={geo.cremalheira} material={mat.zinco} castShadow={s} />
        {[X0 + 0.55, X0 + VAO - 0.55].map((x, i) => (
          <group key={x} position={[x, 0.106, 0]} ref={(g) => { if (g) rodas.current[i] = g; }}>
            <mesh rotation-x={Math.PI / 2} material={mat.zinco}><cylinderGeometry args={[0.078, 0.078, 0.05, 32]} /></mesh>
            <mesh rotation-x={Math.PI / 2} material={mat.escuro}><cylinderGeometry args={[0.024, 0.024, 0.09, 6]} /></mesh>
            {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0.05 * Math.cos(k * Math.PI / 2), 0.05 * Math.sin(k * Math.PI / 2), 0.022]} rotation-x={Math.PI / 2} material={mat.escuro}><cylinderGeometry args={[0.009, 0.009, 0.01, 12]} /></mesh>)}
          </group>
        ))}
      </group>
      {/* motor: base, enrolamento, pinhão e tampa que sai no corte */}
      <group position={[MOTOR_X, 0, 0]}>
        <mesh position={[0, 0.02, 0.24]} material={mat.aco} castShadow={s} receiveShadow><boxGeometry args={[0.44, 0.04, 0.36]} /></mesh>
        <group ref={pinhao} position={[0, 0.375 - 0.014 - PINHAO_R, FRENTE - 0.037]}><mesh geometry={geo.pinhao} material={mat.aco} /><mesh position={[0, 0, 0.12]} rotation-x={Math.PI / 2} material={mat.zinco}><cylinderGeometry args={[0.02, 0.02, 0.22, 20]} /></mesh></group>
        <group position={[0, 0.375 - 0.014 - PINHAO_R, 0.27]} rotation-x={Math.PI / 2}>
          <mesh material={mat.cobre}><cylinderGeometry args={[0.1, 0.1, 0.15, 32]} /></mesh>
          {[-0.09, 0.09].map((y) => <mesh key={y} position={[0, y, 0]} material={mat.aco}><cylinderGeometry args={[0.112, 0.112, 0.03, 32]} /></mesh>)}
        </group>
        <mesh position={[0, 0.5, 0.25]} material={mat.azul}><boxGeometry args={[0.24, 0.012, 0.16]} /></mesh>
        <mesh ref={tampa} position={[0, 0.31, 0.24]} material={mat.tampa}><boxGeometry args={[0.36, 0.54, 0.28]} /></mesh>
      </group>
    </>
  );
}

export default function Portao3D(p: Props) {
  return (
    <Canvas frameloop="demand" dpr={p.leve ? [1, 1.5] : [1, 1.75]} shadows={p.leve ? false : "percentage"} gl={{ antialias: true, alpha: true }} camera={{ fov: 30, near: 0.1, far: 60, position: [1.9, 1.7, 6.5] }}>
      <Cena {...p} />
    </Canvas>
  );
}
