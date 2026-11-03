'use client';

import { type ReactNode } from 'react';
import { type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Link } from '@/i18n/navigation';

type Action = {
  label: string;
  href: `/${string}` | `#${string}`;
  icon?: LucideIcon;
  variant?: 'primary' | 'secondary';
};

type SectionActionsProps = {
  actions: Action[];
  className?: string;
  children?: ReactNode;
};

/** Compact CTA row — mobile only */
export function SectionActions({ actions, className, children }: SectionActionsProps) {
  return (
    <div className={cn('mt-5 flex flex-col gap-2 md:hidden', className)}>
      {children}
      <div className={cn('grid gap-2', actions.length > 1 ? 'grid-cols-2' : 'grid-cols-1')}>
        {actions.map(action => {
          const Icon = action.icon;
          const primary = action.variant !== 'secondary';
          const className = cn(
            'inline-flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition active:scale-[0.99]',
            primary ? 'bg-brand text-white' : 'border border-border/80 bg-card text-foreground',
          );

          if (action.href.startsWith('#')) {
            return (
              <a key={action.href + action.label} href={action.href} className={className}>
                {Icon ? <Icon className='size-4' /> : null}
                {action.label}
              </a>
            );
          }

          return (
            <Link
              key={action.href + action.label}
              href={action.href as `/${string}`}
              className={className}
            >
              {Icon ? <Icon className='size-4' /> : null}
              {action.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
