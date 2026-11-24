import { api } from '@/lib/api/client';
import type { APIResult } from '@/types/api';
import type {
  AddBasketItemPayload,
  AddBasketItemRequest,
  Basket,
  BasketItem,
  BasketReviewPayload,
  BasketTypeValue,
  BooleanResult,
  SubmitBasketPayload,
  SubmitBasketRequest,
  UpdateBasketItemPayload,
} from '@/types/basket';
import { toBasketTypeCode } from '@/types/basket';

const unwrap = <T>(payload: APIResult<T> | T | null | undefined): T | null => {
  if (payload == null) return null;
  if (typeof payload === 'object' && 'isSuccess' in payload && 'data' in payload) {
    return (payload as APIResult<T>).data ?? null;
  }
  return payload as T;
};

export const getOrCreateBasket = async (merchantId: string, type: BasketTypeValue) => {
  // Query-string enum binding accepts names (Cash|Credit); confirmed by working API calls.
  const resp = await api.get<APIResult<Basket>>(
    `/Basket/GetOrCreate/${merchantId}?type=${encodeURIComponent(type)}`,
  );
  return unwrap(resp.data);
};

export const getUserBaskets = async () => {
  const resp = await api.get<APIResult<Basket[]>>('/Basket/GetUserBaskets');
  return unwrap(resp.data) ?? [];
};

export const addBasketItem = async (payload: AddBasketItemPayload) => {
  const body: AddBasketItemRequest = {
    merchantId: payload.merchantId,
    productId: payload.productId,
    quantity: payload.quantity,
    note: payload.note ?? '',
    // API expects numeric BasketType enum (string "Cash"/"Credit" fails JSON conversion).
    type: toBasketTypeCode(payload.type),
  };

  const resp = await api.post<AddBasketItemRequest, APIResult<BasketItem>>('/Basket/AddItem', body);
  return unwrap(resp.data);
};

export const getBasketItems = async (basketId: string) => {
  const resp = await api.get<APIResult<BasketItem[]>>(`/Basket/GetItems/${basketId}`);
  return unwrap(resp.data) ?? [];
};

export const updateBasketItem = async (payload: UpdateBasketItemPayload) => {
  const resp = await api.put<UpdateBasketItemPayload, APIResult<BasketItem>>(
    '/Basket/UpdateItem',
    payload,
  );
  return unwrap(resp.data);
};

export const canAccessBasket = async (basketId: string) => {
  const resp = await api.get<APIResult<BooleanResult>>(`/Basket/CanAccess/${basketId}`);
  return unwrap(resp.data)?.result ?? false;
};

export const canEditBasket = async (basketId: string) => {
  const resp = await api.get<APIResult<BooleanResult>>(`/Basket/CanEdit/${basketId}`);
  return unwrap(resp.data)?.result ?? false;
};

export const submitBasket = async (payload: SubmitBasketPayload) => {
  const body: SubmitBasketRequest = {
    basketId: payload.basketId,
    type: toBasketTypeCode(payload.type),
    userNote: payload.userNote?.trim() ?? '',
  };

  const resp = await api.post<SubmitBasketRequest, APIResult<Basket>>('/Basket/Submit', body);
  return unwrap(resp.data);
};

export const payCashBasket = async (basketId: string) => {
  const resp = await api.post<Record<string, never>, APIResult<Basket>>(
    `/Basket/PayCash/${basketId}`,
    {},
  );
  return unwrap(resp.data);
};

export const cancelBasket = async (basketId: string, note?: string) => {
  const query = note ? `?note=${encodeURIComponent(note)}` : '';
  const resp = await api.post<Record<string, never>, APIResult<Basket>>(
    `/Basket/Cancel/${basketId}${query}`,
    {},
  );
  return unwrap(resp.data);
};

export const removeBasketItem = async (itemId: string) => {
  const resp = await api.delete<Record<string, never>, APIResult<unknown>>(
    `/Basket/RemoveItem/${itemId}`,
    {},
  );
  return resp.data;
};

export const deleteBasket = async (basketId: string) => {
  const resp = await api.delete<Record<string, never>, APIResult<unknown>>(
    `/Basket/Delete/${basketId}`,
    {},
  );
  return resp.data;
};

export const getMerchantBaskets = async () => {
  const resp = await api.get<APIResult<Basket[]>>('/Basket/GetMerchantBaskets');
  return unwrap(resp.data) ?? [];
};

export const approveBasketByMerchant = async (payload: BasketReviewPayload) => {
  const resp = await api.post<BasketReviewPayload, APIResult<Basket>>(
    '/Basket/ApproveByMerchant',
    payload,
  );
  return unwrap(resp.data);
};

export const rejectBasketByMerchant = async (payload: BasketReviewPayload) => {
  const resp = await api.post<BasketReviewPayload, APIResult<Basket>>(
    '/Basket/RejectByMerchant',
    payload,
  );
  return unwrap(resp.data);
};
