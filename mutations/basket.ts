import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  addBasketItem,
  approveBasketByMerchant,
  cancelBasket,
  deleteBasket,
  payCashBasket,
  rejectBasketByMerchant,
  removeBasketItem,
  submitBasket,
  updateBasketItem,
} from '@/api/basket';
import { basketKeys } from '@/queries/basket';
import { walletKeys } from '@/queries/wallet';
import type {
  AddBasketItemPayload,
  BasketReviewPayload,
  SubmitBasketPayload,
  UpdateBasketItemPayload,
} from '@/types/basket';

const invalidateAllBaskets = { invalidatesQueries: [basketKeys.all] };
const invalidateBasketsAndWallet = {
  invalidatesQueries: [basketKeys.all, walletKeys.all],
};

export const useAddBasketItem = () => {
  return useMutation({
    mutationFn: (payload: AddBasketItemPayload) => addBasketItem(payload),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.success('کالا به سبد اضافه شد');
    },
  });
};

export const useUpdateBasketItem = () => {
  return useMutation({
    mutationFn: (payload: UpdateBasketItemPayload) => updateBasketItem(payload),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.success('آیتم سبد به‌روزرسانی شد');
    },
  });
};

export const useRemoveBasketItem = () => {
  return useMutation({
    mutationFn: (itemId: string) => removeBasketItem(itemId),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.success('آیتم از سبد حذف شد');
    },
  });
};

export const useSubmitBasket = () => {
  return useMutation({
    mutationFn: (payload: SubmitBasketPayload) => submitBasket(payload),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.success('سبد برای تایید ارسال شد');
    },
  });
};

export const usePayCashBasket = () => {
  return useMutation({
    mutationFn: (basketId: string) => payCashBasket(basketId),
    meta: invalidateBasketsAndWallet,
    onSuccess: () => {
      toast.success('پرداخت نقدی با موفقیت انجام شد');
    },
  });
};

export const useCancelBasket = () => {
  return useMutation({
    mutationFn: ({ basketId, note }: { basketId: string; note?: string }) =>
      cancelBasket(basketId, note),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.message('سبد لغو شد');
    },
  });
};

export const useDeleteBasket = () => {
  return useMutation({
    mutationFn: (basketId: string) => deleteBasket(basketId),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.success('سبد حذف شد');
    },
  });
};

export const useApproveBasketByMerchant = () => {
  return useMutation({
    mutationFn: (payload: BasketReviewPayload) => approveBasketByMerchant(payload),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.success('سبد توسط فروشگاه تایید شد');
    },
  });
};

export const useRejectBasketByMerchant = () => {
  return useMutation({
    mutationFn: (payload: BasketReviewPayload) => rejectBasketByMerchant(payload),
    meta: invalidateAllBaskets,
    onSuccess: () => {
      toast.message('سبد توسط فروشگاه رد شد');
    },
  });
};
