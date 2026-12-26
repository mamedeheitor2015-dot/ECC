'use client';

import { useRef } from 'react';
import { useRolagem } from '@/lib/movimento';

type Montar = Parameters<typeof useRolagem>[1];

const montar: Montar = (raiz, gsap) => {
  gsap.fromTo(raiz, { '--porta': 0 }, { '--porta': 0.94, ease: 'none', scrollTrigger: { trigger: raiz, start: 'top 75%', end: 'center 42%', scrub: 0.6 } });
};

function Porta({ className, puxador, children }: { className: string; puxador: string; children?: React.ReactNode }) {
  return (
    <div className={`porta ${className}`}>
      <div className="rounded-[1.1rem] bg-gradient-to-br from-white to-geada shadow-[inset_0_0_0_2px_#c3d6e4]">
        <span className={`absolute right-[7%] w-[4.5%] rounded-full bg-[#9db6ca] ${puxador}`} />
      </div>
      <div className="rounded-[1.1rem] bg-geada shadow-[inset_0_0_0_7px_#fff,inset_0_0_0_9px_#a9c2d5]">{children}</div>
    </div>
  );
}

/** Refrigerador em CSS 3D. A porta abre conforme a rolagem. */
export function Geladeira() {
  const ref = useRef<HTMLDivElement>(null);
  useRolagem(ref, montar);
  const prateleira = 'absolute inset-x-[6%] h-[1.6%] rounded-sm bg-corrente/35';
  return (
    <div ref={ref} aria-hidden="true" className="geladeira relative mx-auto aspect-[1/2] w-full">
      <div className="absolute inset-0 rounded-[1.4rem] bg-[#c3d6e4]" />
      <div className="absolute inset-x-[3%] top-[1.5%] h-[25.5%] rounded-[1.1rem] bg-gradient-to-b from-[#a9d2ee] to-[#e4f3fb] shadow-[inset_0_0_30px_#6faad6]">
        <span className={`${prateleira} top-[56%] h-[4%]`} />
      </div>
      <div className="absolute inset-x-[3%] top-[28.5%] h-[69%] rounded-[1.1rem] bg-gradient-to-b from-white via-[#e2f2fb] to-[#b4d6ec] shadow-[inset_0_0_36px_#7fb4db]">
        <span className="absolute top-[3%] left-1/2 h-[1.6%] w-1/3 -translate-x-1/2 rounded-full bg-white shadow-[0_0_40px_18px_#fff]" />
        <span className={`${prateleira} top-[27%]`} />
        <span className={`${prateleira} top-[50%]`} />
        <span className={`${prateleira} top-[71%]`} />
        <span className="absolute inset-x-[6%] top-[77%] bottom-[4%] rounded-lg bg-corrente/20 shadow-[inset_0_0_0_2px_#7fa9ce]" />
      </div>
      <Porta className="top-[1%] h-[26.5%]" puxador="top-[42%] bottom-[12%]" />
      <Porta className="top-[28%] h-[70.5%]" puxador="top-[8%] h-[34%]">
        <span className="absolute inset-x-[10%] top-[22%] h-[9%] rounded-md bg-white/90 shadow-[inset_0_0_0_2px_#a9c2d5]" />
        <span className="absolute inset-x-[10%] top-[46%] h-[9%] rounded-md bg-white/90 shadow-[inset_0_0_0_2px_#a9c2d5]" />
        <span className="absolute inset-x-[10%] top-[72%] h-[13%] rounded-md bg-white/90 shadow-[inset_0_0_0_2px_#a9c2d5]" />
      </Porta>
    </div>
  );
}
