'use client';

import { ShoppingBasket } from 'lucide-react';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useCartItemCount } from '@/hooks/use-cart-item-count';

type CartHeaderButtonProps = {
  className?: string;
  compact?: boolean;
};

export function CartHeaderButton({ className, compact }: CartHeaderButtonProps) {
  const { count, merchantId, type } = useCartItemCount();
  const href = merchantId ? `/cart?merchantId=${merchantId}&type=${type}` : '/cart';
  const label = count > 0 ? `سبد خرید، ${count.toLocaleString('fa-IR')} کالا` : 'سبد خرید';

  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        'relative inline-flex items-center justify-center rounded-full border border-border/80 bg-background/80 text-foreground/80 shadow-xs backdrop-blur-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
        compact ? 'size-7' : 'size-9',
        className,
      )}
    >
      <ShoppingBasket className={cn(compact ? 'size-3.5' : 'size-4')} />
      {count > 0 && (
        <span
          className={cn(
            'absolute -top-1 -start-1 inline-flex min-w-4 items-center justify-center rounded-md bg-red-600 px-1 font-bold leading-none text-white shadow-sm',
            compact ? 'h-4 text-[9px]' : 'h-[18px] min-w-[18px] text-[10px]',
          )}
        >
          {count > 99 ? '۹۹+' : count.toLocaleString('fa-IR')}
        </span>
      )}
    </Link>
  );
}
