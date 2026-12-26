'use client';

import { useRef } from 'react';
import { useRolagem } from '@/lib/movimento';

type Montar = Parameters<typeof useRolagem>[1];

const montar: Montar = (raiz, gsap) => {
  gsap.fromTo(
    raiz.children,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      stagger: { each: 0.09, from: 'end' },
      scrollTrigger: { trigger: raiz, start: 'top bottom', end: 'bottom 45%', scrub: 0.4 }
    }
  );
};

/** Lâminas que se fecham com a rolagem. `className` define a cor de saída (bg) e a de chegada (text). */
export function Persiana({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useRolagem(ref, montar);
  return (
    <div ref={ref} aria-hidden="true" className={`persiana ${className}`}>
      {Array.from({ length: 7 }, (_, n) => (
        <i key={n} style={{ '--n': n } as React.CSSProperties} />
      ))}
    </div>
  );
}
