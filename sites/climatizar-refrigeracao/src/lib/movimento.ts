'use client';

import { useEffect } from 'react';

export const molas = {
  firme: { type: 'spring', stiffness: 420, damping: 36 },
  suave: { type: 'spring', stiffness: 210, damping: 28 }
} as const;

type Gsap = typeof import('gsap').gsap;
type ST = typeof import('gsap/ScrollTrigger').ScrollTrigger;

let carga: Promise<{ gsap: Gsap; ScrollTrigger: ST }> | null = null;

export function carregarGsap() {
  carga ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    return { gsap, ScrollTrigger };
  });
  return carga;
}

/**
 * Animação ligada à rolagem. Não roda com movimento reduzido: o CSS já deixa cada
 * elemento em um estado final legível. `montar` deve ser estável (fora do componente ou useCallback).
 */
export function useRolagem(ref: React.RefObject<HTMLElement | null>, montar: (raiz: HTMLElement, gsap: Gsap, ST: ST) => void) {
  useEffect(() => {
    const raiz = ref.current;
    if (!raiz) return;
    let ativo = true;
    let mm: gsap.MatchMedia | undefined;
    carregarGsap().then(({ gsap, ScrollTrigger }) => {
      if (!ativo) return;
      mm = gsap.matchMedia(raiz);
      mm.add('(prefers-reduced-motion: no-preference)', () => montar(raiz, gsap, ScrollTrigger));
    });
    return () => {
      ativo = false;
      mm?.revert();
    };
  }, [ref, montar]);
}
