'use client';

import { useQuery } from '@tanstack/react-query';

import { getOrCreateBasket } from '@/api/basket';
import { isAuthenticated } from '@/lib/auth/client';
import { basketKeys } from '@/queries/basket';
import { BasketType } from '@/types/basket';
import { useHydratedCartContext } from '@/hooks/use-cart-context';

/**
 * Item count for the active merchant + active basket type (Cash or Credit).
 */
export function useCartItemCount() {
  const { context, hydrated } = useHydratedCartContext();
  const merchantId = context?.merchantId;
  const type = context?.type ?? BasketType.Cash;
  const enabled = hydrated && !!merchantId && isAuthenticated();

  const { data: basket, isLoading } = useQuery({
    queryKey: basketKeys.byMerchant(merchantId ?? '', type),
    queryFn: () => getOrCreateBasket(merchantId!, type),
    enabled,
    staleTime: 30_000,
  });

  const rawItems = Array.isArray(basket?.items) ? basket.items : [];
  const uniqueCount = new Set(rawItems.map(item => item.id).filter(Boolean)).size;
  const count = basket?.itemCount ?? uniqueCount;

  return {
    count,
    merchantId: merchantId ?? null,
    type,
    isLoading: enabled && isLoading,
  };
}
