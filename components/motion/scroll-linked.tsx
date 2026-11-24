'use client';

import { type ReactNode, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

import { cn } from '@/lib/utils';

type ScrollTiltProps = {
  children: ReactNode;
  className?: string;
  /** Max rotation in degrees */
  rotate?: number;
  /** Max Y travel in px */
  yOffset?: number;
};

/** Subtle rotate + Y while the element scrolls through the viewport */
export function ScrollTilt({ children, className, rotate = 4, yOffset = 24 }: ScrollTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 0.5, 1], [yOffset, 0, -yOffset * 0.4]);
  const rotateZ = useTransform(scrollYProgress, [0, 0.5, 1], [rotate, 0, -rotate * 0.35]);

  if (reduce) {
    return (
      <div ref={ref} className={cn(className)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} className={cn(className)} style={{ y, rotate: rotateZ }}>
      {children}
    </motion.div>
  );
}

type StickyProgressProps = {
  /** Number of steps (progress segments) */
  count: number;
  activeIndex: number;
  className?: string;
  labels?: readonly string[];
  onSelect?: (index: number) => void;
};

/** Visual progress rail for sticky multi-step storytelling */
export function StickyProgress({
  count,
  activeIndex,
  className,
  labels,
  onSelect,
}: StickyProgressProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)} role='tablist' aria-label='مراحل'>
      {Array.from({ length: count }, (_, i) => {
        const active = i === activeIndex;
        const done = i < activeIndex;
        return (
          <button
            key={i}
            type='button'
            role='tab'
            aria-selected={active}
            onClick={() => onSelect?.(i)}
            className={cn(
              'group flex items-center gap-3 text-start transition',
              !active && 'opacity-55 hover:opacity-80',
            )}
          >
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors',
                active || done
                  ? 'bg-brand text-white'
                  : 'border border-border bg-background text-muted-foreground',
              )}
            >
              {i + 1}
            </span>
            {labels?.[i] ? (
              <span
                className={cn(
                  'text-sm leading-6 transition-colors',
                  active ? 'font-bold text-foreground' : 'text-muted-foreground',
                )}
              >
                {labels[i]}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Maps section scroll progress to an active step index (0..count-1) */
export function useSectionProgress(count: number) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start center', 'end center'],
  });
  const activeIndex = useTransform(scrollYProgress, v => {
    if (count <= 1) return 0;
    const clamped = Math.min(Math.max(v, 0), 0.999);
    return Math.floor(clamped * count);
  });

  return { ref, scrollYProgress, activeIndex };
}
