'use client';

import { useQuery } from '@tanstack/react-query';

import { getUserBaskets } from '@/api/basket';
import { isAuthenticated } from '@/lib/auth/client';
import { basketKeys } from '@/queries/basket';
import { BasketType, isBasketType } from '@/types/basket';
import { useHydratedCartContext } from '@/hooks/use-cart-context';

/**
 * Item count for the active merchant + active basket type (Cash or Credit).
 * Prefers the editable/draft basket when several exist for the same merchant.
 */
export function useCartItemCount() {
  const { context, hydrated } = useHydratedCartContext();
  const merchantId = context?.merchantId;
  const type = context?.type ?? BasketType.Cash;
  const enabled = hydrated && isAuthenticated();

  const { data: baskets = [], isLoading } = useQuery({
    queryKey: basketKeys.userList(),
    queryFn: getUserBaskets,
    enabled,
    staleTime: 30_000,
  });

  const matching = baskets.filter(basket => {
    if (!isBasketType(basket.type, type)) return false;
    if (merchantId && basket.merchantId !== merchantId) return false;
    return true;
  });

  const preferred =
    matching.find(b => b.canEdit && (b.itemCount ?? b.items?.length ?? 0) > 0) ??
    matching.find(b => (b.itemCount ?? b.items?.length ?? 0) > 0) ??
    matching[0];

  const rawItems = Array.isArray(preferred?.items) ? preferred.items : [];
  const uniqueCount = new Set(rawItems.map(item => item.id).filter(Boolean)).size;
  const count = preferred?.itemCount ?? uniqueCount;

  return {
    count,
    merchantId: preferred?.merchantId ?? merchantId ?? null,
    type,
    isLoading: enabled && isLoading,
  };
}
