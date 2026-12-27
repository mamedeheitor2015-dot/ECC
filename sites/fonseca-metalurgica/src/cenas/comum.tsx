"use client";
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import * as THREE from "three";

export const COR = { aco: "#10151f", azul: "#12358f", zinco: "#c9d0d8", cal: "#f4f5f2", brasa: "#ff6a2b" };

export type Painel = { pos: [number, number, number]; tam: [number, number]; forca: number; cor?: string };

/** Ambiente de reflexo feito com painéis de luz, como num estúdio. Dispensa baixar arquivo HDR. */
export function Ambiente({ paineis, fundo, intensidade = 1 }: { paineis: Painel[]; fundo: string; intensidade?: number }) {
  const { gl, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    const estudio = new THREE.Scene();
    estudio.background = new THREE.Color(fundo);
    const lixo: { dispose(): void }[] = [];
    for (const p of paineis) {
      const g = new THREE.PlaneGeometry(...p.tam);
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.cor ?? "#ffffff").multiplyScalar(p.forca), side: THREE.DoubleSide });
      const o = new THREE.Mesh(g, m);
      o.position.set(...p.pos);
      o.lookAt(0, 0, 0);
      estudio.add(o);
      lixo.push(g, m);
    }
    const pmrem = new THREE.PMREMGenerator(gl);
    const alvo = pmrem.fromScene(estudio, 0.02);
    scene.environment = alvo.texture;
    scene.environmentIntensity = intensidade;
    invalidate();
    return () => { scene.environment = null; alvo.dispose(); pmrem.dispose(); lixo.forEach((l) => l.dispose()); };
  }, [gl, scene, invalidate, paineis, fundo, intensidade]);
  return null;
}

/** Sem placa de vídeo (renderização por software) a cena travaria: nesse caso fica a imagem. */
export function temWebGL() {
  try {
    const forcar = new URLSearchParams(location.search).has("forcar3d");
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !forcar });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch { return false; }
}

/** Liga a cena só quando ela chega perto da tela e o aparelho dá conta. */
export function usePerto(ref: RefObject<HTMLElement | null>, permitir: () => boolean = () => true) {
  const [ligar, setLigar] = useState(false);
  useEffect(() => {
    if (!ref.current || ligar) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (permitir() && temWebGL()) setLigar(true);
    }, { rootMargin: "500px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, ligar, permitir]);
  return ligar;
}

export const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const telaLeve = () => matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
