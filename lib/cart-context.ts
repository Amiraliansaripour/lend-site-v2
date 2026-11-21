import type { BasketTypeValue } from '@/types/basket';
import { BasketType } from '@/types/basket';

const MERCHANT_KEY = 'active-cart-merchant-id';
const MERCHANT_NAME_KEY = 'active-cart-merchant-name';
const TYPE_KEY = 'active-cart-type';

export type CartContext = {
  merchantId: string;
  merchantName?: string | null;
  type: BasketTypeValue;
};

const canUseStorage = () => typeof window !== 'undefined';

export function getCartContext(): CartContext | null {
  if (!canUseStorage()) return null;

  const merchantId = localStorage.getItem(MERCHANT_KEY);
  if (!merchantId) return null;

  const rawType = localStorage.getItem(TYPE_KEY);
  const type = rawType === BasketType.Credit ? BasketType.Credit : BasketType.Cash;

  return {
    merchantId,
    merchantName: localStorage.getItem(MERCHANT_NAME_KEY),
    type,
  };
}

export function setCartContext(context: Partial<CartContext> & { merchantId: string }) {
  if (!canUseStorage()) return;

  localStorage.setItem(MERCHANT_KEY, context.merchantId);

  if (context.merchantName != null) {
    localStorage.setItem(MERCHANT_NAME_KEY, context.merchantName);
  }

  if (context.type) {
    localStorage.setItem(TYPE_KEY, context.type);
  }
}

export function setCartType(type: BasketTypeValue) {
  if (!canUseStorage()) return;
  localStorage.setItem(TYPE_KEY, type);
}

export function clearCartContext() {
  if (!canUseStorage()) return;
  localStorage.removeItem(MERCHANT_KEY);
  localStorage.removeItem(MERCHANT_NAME_KEY);
  localStorage.removeItem(TYPE_KEY);
}
