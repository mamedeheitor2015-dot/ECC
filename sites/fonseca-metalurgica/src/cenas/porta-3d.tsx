"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Ambiente, type Painel } from "./comum";

export type EstadoPorta = { p: number; pedir?: () => void };

const LARG = 11.6, ALT = 6, LAMINAS = 34, PASSO = ALT / LAMINAS;
const TOPO = 4.62, EIXO = 0.24, ESPESSURA = 0.072;

const PAINEIS: Painel[] = [
  { pos: [-5, 7, 5], tam: [7, 1.6], forca: 9, cor: "#f3f7ff" },
  { pos: [7, 3, 6], tam: [1.4, 6], forca: 2.2, cor: "#8fb0ff" },
  { pos: [-9, 1, 4], tam: [2, 7], forca: 2.6, cor: "#dfe9ff" },
  { pos: [1, 1.5, 10], tam: [16, 7], forca: 0.4, cor: "#dce6f5" },
  { pos: [0, -5, 4], tam: [12, 0.8], forca: 1.4, cor: "#ffb27a" },
];

/** Perfil meia-cana de uma lâmina, extrudado na largura da porta. */
function geometriaLamina() {
  const pontos: [number, number][] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const c = i / n;
    pontos.push([c * 0.87 * PASSO, 0.048 * Math.sqrt(Math.max(0, 1 - (2 * c - 1) ** 2))]);
  }
  pontos.push([0.875 * PASSO, -0.012], [PASSO, -0.012]);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  pontos.forEach(([y, z]) => { for (const l of [0, 1]) { pos.push((l - 0.5) * LARG, y - PASSO / 2, z); uv.push(l, y / PASSO); } });
  for (let i = 0; i < pontos.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.setAttribute("linha", new THREE.InstancedBufferAttribute(new Float32Array(LAMINAS).map((_, i) => i), 1));
  return g;
}

/** Aço galvanizado com o letreiro: cor num mapa, metal e rugosidade em outro (a tinta não é metal). */
function pintar(mascara: HTMLImageElement) {
  const w = 1536, h = 768;
  const nova = () => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const lona = nova(), c = lona.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(mascara, 0, 0, w, h);
  const tinta = c.getImageData(0, 0, w, h), cor = c.createImageData(w, h), orm = c.createImageData(w, h);
  const zinco = [186, 196, 207], azul = [18, 53, 143];
  let semente = 7;
  const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  // Manchas largas da galvanização: ruído pequeno, ampliado com suavização.
  const semear = (lw: number, lh: number) => {
    const l = Object.assign(document.createElement("canvas"), { width: lw, height: lh }), k = l.getContext("2d")!, d = k.createImageData(lw, lh);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = sorte() * 255; d.data[i + 3] = 255; }
    k.putImageData(d, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(l, 0, 0, w, h);
    return c.getImageData(0, 0, w, h).data;
  };
  const largo = semear(120, 80), fino = semear(520, 300);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, t = tinta.data[i] / 255;
    const m = (largo[i] * 0.5 + fino[i] * 0.4) / 255 + sorte() * 0.1;
    for (let k = 0; k < 3; k++) cor.data[i + k] = zinco[k] * (0.9 + m * 0.1) * (1 - t) + azul[k] * t;
    orm.data[i + 1] = 255 * ((0.27 + m * 0.14) * (1 - t) + 0.46 * t);
    orm.data[i + 2] = 255 * (1 - t);
    cor.data[i + 3] = orm.data[i + 3] = 255;
  }
  const textura = (d: ImageData, srgb: boolean) => {
    const l = nova(); l.getContext("2d")!.putImageData(d, 0, 0);
    const tx = new THREE.CanvasTexture(l);
    if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 8;
    return tx;
  };
  return { map: textura(cor, true), orm: textura(orm, false) };
}

function Porta({ estado, mascara, aoPintar }: { estado: RefObject<EstadoPorta>; mascara: HTMLImageElement; aoPintar: () => void }) {
  const malha = useRef<THREE.InstancedMesh>(null), barra = useRef<THREE.Mesh>(null), eixo = useRef<THREE.Mesh>(null);
  const { camera, size, invalidate } = useThree();
  const quadros = useRef(0);
  const geometria = useMemo(geometriaLamina, []);
  const material = useMemo(() => {
    const { map, orm } = pintar(mascara);
    const m = new THREE.MeshStandardMaterial({ map, metalnessMap: orm, roughnessMap: orm, metalness: 1, roughness: 1, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.vertexShader = "attribute float linha;\n" + s.vertexShader.replace("#include <uv_vertex>",
        `#include <uv_vertex>\n vec2 uvPorta = vec2(uv.x, (linha + uv.y) / ${LAMINAS}.0);\n vMapUv = uvPorta; vMetalnessMapUv = uvPorta; vRoughnessMapUv = uvPorta;`);
      // O verso das lâminas é o que aparece no rolo, e o verso não tem letreiro.
      s.fragmentShader = s.fragmentShader
        .replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.46, 0.52, 0.59);")
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n if (!gl_FrontFacing) metalnessFactor = 1.0;")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n if (!gl_FrontFacing) roughnessFactor = 0.36;");
    };
    return m;
  }, [mascara]);
  useEffect(() => { estado.current.pedir = invalidate; invalidate(); return () => { estado.current.pedir = undefined; }; }, [estado, invalidate]);
  useEffect(() => () => { geometria.dispose(); material.map?.dispose(); material.metalnessMap?.dispose(); material.dispose(); }, [geometria, material]);

  const aux = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const p = estado.current.p;
    const subida = THREE.MathUtils.clamp(p / 0.82, 0, 1) * (TOPO + 0.12);
    // Rolo: o raio externo cresce com o comprimento já enrolado (espiral de passo constante).
    const raio = Math.sqrt(EIXO ** 2 + (ESPESSURA * (subida + ALT - TOPO)) / Math.PI);
    for (let i = 0; i < LAMINAS; i++) {
      const y = (i + 0.5) * PASSO + subida, enrolado = y - TOPO;
      if (enrolado <= 0) { aux.position.set(0, y, 0); aux.rotation.set(0, 0, 0); }
      else {
        const r = Math.sqrt(Math.max(EIXO ** 2 * 0.8, raio ** 2 - (ESPESSURA * enrolado) / Math.PI));
        const ang = ((2 * Math.PI) / ESPESSURA) * (raio - r);
        aux.position.set(0, TOPO + r * Math.sin(ang), raio - r * Math.cos(ang));
        aux.rotation.set(ang, 0, 0);
      }
      aux.updateMatrix();
      malha.current!.setMatrixAt(i, aux.matrix);
    }
    malha.current!.instanceMatrix.needsUpdate = true;
    barra.current!.position.y = subida - 0.05;
    eixo.current!.position.z = raio;

    // Câmera: enquadra a porta inteira e, no fim, atravessa o vão.
    const cam = camera as THREE.PerspectiveCamera, aspecto = size.width / size.height;
    const altura = Math.min(5.05, 9.4 / aspecto), dist = altura / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const entra = THREE.MathUtils.smoothstep(p, 0.45, 1);
    const recua = THREE.MathUtils.smoothstep(p, 0.02, 0.3) * (1 - entra); // recua para mostrar o rolo se formando
    const y = THREE.MathUtils.lerp(2.52, 1.8, entra) + 0.26 * recua;
    cam.position.set(0, y + 0.1 * entra, dist * (1 + 0.2 * recua - 0.5 * entra));
    cam.lookAt(0, y, 0);
    if (++quadros.current === 2) aoPintar(); else if (quadros.current < 2) invalidate();
  });

  return (
    <>
      <instancedMesh ref={malha} args={[geometria, material, LAMINAS]} castShadow receiveShadow frustumCulled={false} />
      <mesh ref={barra} castShadow><boxGeometry args={[LARG, 0.12, 0.11]} /><meshStandardMaterial color="#2a313d" metalness={0.9} roughness={0.4} /></mesh>
      <mesh ref={eixo} position={[0, TOPO, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[EIXO * 0.8, EIXO * 0.8, LARG, 24]} /><meshStandardMaterial color="#2a313d" metalness={0.9} roughness={0.5} /></mesh>
    </>
  );
}

export default function Porta3D({ estado, mascara, aoPintar }: { estado: RefObject<EstadoPorta>; mascara: HTMLImageElement; aoPintar: () => void }) {
  return (
    <Canvas frameloop="demand" dpr={[1, 1.75]} shadows="percentage" gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 32, near: 0.1, far: 40 }} style={{ pointerEvents: "none" }} aria-hidden>
      <Ambiente paineis={PAINEIS} fundo="#141b29" intensidade={1.1} />
      <directionalLight position={[-3, 5.6, 8]} intensity={2.4} color="#f2f6ff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.02}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <Porta estado={estado} mascara={mascara} aoPintar={aoPintar} />
    </Canvas>
  );
}
