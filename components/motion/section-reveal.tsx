'use client';

import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';

type SectionRevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger delay in seconds */
  delay?: number;
};

/** Scroll/mount reveal for landing sections — Motion + reduced-motion safe */
export function SectionReveal({ children, className, delay = 0 }: SectionRevealProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: '0px 0px -10% 0px' }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: 'spring', stiffness: 220, damping: 30, mass: 0.85, delay }
      }
    >
      {children}
    </motion.div>
  );
}
