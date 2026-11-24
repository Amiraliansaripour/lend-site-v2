'use client';

import { type ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

import { cn } from '@/lib/utils';

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 280, damping: 26 },
  },
};

type StaggerChildrenProps = {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'ul' | 'ol' | 'section';
};

const containerMap = {
  div: motion.div,
  ul: motion.ul,
  ol: motion.ol,
  section: motion.section,
} as const;

/** Parent that staggers children when scrolled into view */
export function StaggerChildren({ children, className, as = 'div' }: StaggerChildrenProps) {
  const reduce = useReducedMotion();
  const Comp = containerMap[as];

  return (
    <Comp
      className={cn(className)}
      variants={reduce ? undefined : containerVariants}
      initial={reduce ? false : 'hidden'}
      whileInView={reduce ? undefined : 'show'}
      viewport={{ once: true, amount: 0.2, margin: '0px 0px -6% 0px' }}
    >
      {children}
    </Comp>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'li' | 'article';
};

const itemMap = {
  div: motion.div,
  li: motion.li,
  article: motion.article,
} as const;

export function StaggerItem({ children, className, as = 'div' }: StaggerItemProps) {
  const reduce = useReducedMotion();
  const Comp = itemMap[as];

  return (
    <Comp className={cn(className)} variants={reduce ? undefined : itemVariants}>
      {children}
    </Comp>
  );
}
