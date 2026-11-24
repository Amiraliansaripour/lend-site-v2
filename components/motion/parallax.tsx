'use client';

import { type ReactNode, type RefObject, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';

import { cn } from '@/lib/utils';

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /** Vertical travel in px (positive = moves down as you scroll) */
  offset?: number;
  /** Optional scale range [start, end] while scrolling through */
  scaleRange?: [number, number];
};

/** Scroll-linked Y (+ optional scale) for hero / media planes */
export function Parallax({
  children,
  className,
  offset = 80,
  scaleRange = [1, 1.06],
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, offset]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleRange);

  if (reduce) {
    return (
      <div ref={ref} className={cn(className)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} className={cn(className)} style={{ y, scale }}>
      {children}
    </motion.div>
  );
}

/** Opacity that fades out as the element leaves the viewport upward */
export function useScrollFade(target: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollYProgress } = useScroll({
    target,
    offset: ['start start', 'end start'],
  });
  return useTransform(scrollYProgress, [0, 0.55, 1], [1, 0.55, 0]);
}
