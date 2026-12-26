'use client';

import { domMax, LazyMotion, MotionConfig } from 'motion/react';

export function Movimento({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
