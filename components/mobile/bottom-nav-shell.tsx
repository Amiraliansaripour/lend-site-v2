'use client';

import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';

type BottomNavShellProps = {
  mode: 'public' | 'panel';
  'aria-label': string;
  children: ReactNode;
  /** Portaled overlays (sheets) — keeps one motion root for AnimatePresence */
  overlay?: ReactNode;
  /** Hide from this breakpoint up (panel: md, public: lg) */
  hideFrom?: 'md' | 'lg';
};

const spring = { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 };

/**
 * Shared fixed chrome for mobile bottom navs (motion-driven enter / stagger).
 */
export function BottomNavShell({
  mode,
  'aria-label': ariaLabel,
  children,
  overlay,
  hideFrom = 'lg',
}: BottomNavShellProps) {
  const reduce = useReducedMotion();

  return (
    <motion.nav
      aria-label={ariaLabel}
      data-bnav-mode={mode}
      layoutId='lend-mobile-bnav'
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur-md',
        hideFrom === 'md' ? 'md:hidden' : 'lg:hidden',
        mode === 'panel' ? 'bnav-shell-panel' : 'bnav-shell-public',
      )}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      initial={reduce ? false : { y: '110%', opacity: 0, filter: 'blur(8px)', scale: 0.94 }}
      animate={{ y: 0, opacity: 1, filter: 'blur(0px)', scale: 1 }}
      exit={reduce ? { opacity: 0 } : { y: '40%', opacity: 0, filter: 'blur(5px)', scale: 0.96 }}
      transition={
        reduce
          ? { duration: 0.15 }
          : { ...spring, opacity: { duration: 0.22 }, filter: { duration: 0.28 } }
      }
    >
      <motion.div
        aria-hidden
        className='pointer-events-none absolute inset-x-[18%] top-0 h-0.5 origin-center rounded-full bg-gradient-to-l from-transparent via-[color-mix(in_oklab,var(--brand)_85%,white)] to-transparent'
        initial={reduce ? false : { scaleX: 0.35, opacity: 0 }}
        animate={{ scaleX: 1, opacity: [0, 1, 0.35, 0] }}
        transition={{ duration: 0.85, ease: 'easeOut', delay: 0.05 }}
      />

      <ul className='mx-auto flex h-14 max-w-lg items-stretch'>{children}</ul>
      {overlay}
    </motion.nav>
  );
}

type BottomNavItemProps = {
  active?: boolean;
  index?: number;
  children: ReactNode;
  className?: string;
};

export function BottomNavItem({ active, index = 0, children, className }: BottomNavItemProps) {
  const reduce = useReducedMotion();

  return (
    <motion.li
      className={cn('relative min-w-0 flex-1', className)}
      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.86 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduce ? { duration: 0 } : { ...spring, delay: 0.06 + index * 0.045 }}
    >
      {children}
      {active ? (
        <motion.span
          layoutId='bnav-active-pip'
          aria-hidden
          className='absolute top-0 left-1/2 h-0.5 w-7 -translate-x-1/2 rounded-full bg-brand'
          transition={spring}
        />
      ) : null}
    </motion.li>
  );
}

export function BottomNavLinkClass(active: boolean) {
  return cn(
    'relative flex h-full min-h-11 w-full flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] font-medium',
    'transition-colors duration-200 active:scale-95',
    active ? 'text-brand' : 'text-muted-foreground',
  );
}

export function BottomNavIcon({ active, children }: { active?: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      className='relative inline-flex'
      animate={reduce ? undefined : active ? { scale: [0.82, 1.16, 1] } : { scale: 1 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.span>
  );
}
