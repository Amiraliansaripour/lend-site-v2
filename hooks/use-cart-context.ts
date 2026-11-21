'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import {
  getCartContext,
  setCartContext as persistCartContext,
  setCartType as persistCartType,
  type CartContext,
} from '@/lib/cart-context';
import type { BasketTypeValue } from '@/types/basket';

const CART_CONTEXT_EVENT = 'lend:cart-context';

let cachedSnapshot: CartContext | null = null;
let cachedSnapshotKey = '';

function snapshotKey(context: CartContext | null) {
  if (!context) return '';
  return `${context.merchantId}|${context.merchantName ?? ''}|${context.type}`;
}

function emitCartContextChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(CART_CONTEXT_EVENT));
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === 'undefined') return () => {};

  window.addEventListener(CART_CONTEXT_EVENT, onStoreChange);
  window.addEventListener('storage', onStoreChange);

  return () => {
    window.removeEventListener(CART_CONTEXT_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function getSnapshot(): CartContext | null {
  const next = getCartContext();
  const nextKey = snapshotKey(next);

  if (nextKey === cachedSnapshotKey) {
    return cachedSnapshot;
  }

  cachedSnapshot = next;
  cachedSnapshotKey = nextKey;
  return cachedSnapshot;
}

function getServerSnapshot(): CartContext | null {
  return null;
}

export function useCartContext() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useSetCartContext() {
  return useCallback((context: Partial<CartContext> & { merchantId: string }) => {
    persistCartContext(context);
    emitCartContextChange();
  }, []);
}

export function useSetCartType() {
  return useCallback((type: BasketTypeValue) => {
    persistCartType(type);
    emitCartContextChange();
  }, []);
}

/** Notify listeners after direct `setCartContext` / `setCartType` calls. */
export function notifyCartContextChanged() {
  emitCartContextChange();
}

export function useHydratedCartContext() {
  const context = useCartContext();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  return { context: hydrated ? context : null, hydrated };
}
