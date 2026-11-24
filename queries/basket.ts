import { useQuery } from '@tanstack/react-query';

import {
  canAccessBasket,
  canEditBasket,
  getBasketItems,
  getMerchantBaskets,
  getOrCreateBasket,
  getUserBaskets,
} from '@/api/basket';
import type { BasketTypeValue } from '@/types/basket';

export const basketKeys = {
  all: ['baskets'] as const,
  byMerchant: (merchantId: string, type: BasketTypeValue) =>
    [...basketKeys.all, 'merchant', merchantId, type] as const,
  items: (basketId: string) => [...basketKeys.all, 'items', basketId] as const,
  canAccess: (basketId: string) => [...basketKeys.all, 'canAccess', basketId] as const,
  canEdit: (basketId: string) => [...basketKeys.all, 'canEdit', basketId] as const,
  merchantList: () => [...basketKeys.all, 'merchant-list'] as const,
  userList: () => [...basketKeys.all, 'user-list'] as const,
};

export const useBasket = (merchantId: string | null | undefined, type: BasketTypeValue) => {
  return useQuery({
    queryKey: basketKeys.byMerchant(merchantId ?? '', type),
    queryFn: () => getOrCreateBasket(merchantId!, type),
    enabled: !!merchantId,
  });
};

export const useBasketItems = (basketId: string | null | undefined) => {
  return useQuery({
    queryKey: basketKeys.items(basketId ?? ''),
    queryFn: () => getBasketItems(basketId!),
    enabled: !!basketId,
  });
};

export const useCanAccessBasket = (basketId: string | null | undefined) => {
  return useQuery({
    queryKey: basketKeys.canAccess(basketId ?? ''),
    queryFn: () => canAccessBasket(basketId!),
    enabled: !!basketId,
  });
};

export const useCanEditBasket = (basketId: string | null | undefined) => {
  return useQuery({
    queryKey: basketKeys.canEdit(basketId ?? ''),
    queryFn: () => canEditBasket(basketId!),
    enabled: !!basketId,
  });
};

export const useMerchantBaskets = (enabled = true) => {
  return useQuery({
    queryKey: basketKeys.merchantList(),
    queryFn: getMerchantBaskets,
    enabled,
  });
};

export const useUserBaskets = (enabled = true) => {
  return useQuery({
    queryKey: basketKeys.userList(),
    queryFn: getUserBaskets,
    enabled,
  });
};
