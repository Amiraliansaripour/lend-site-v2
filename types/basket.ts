export const BasketType = {
  Cash: 'Cash',
  Credit: 'Credit',
} as const;

export type BasketTypeValue = (typeof BasketType)[keyof typeof BasketType];

/** Numeric values as returned by the API (C# enum). */
export const BasketTypeCode = {
  Cash: 1,
  Credit: 2,
} as const;

export const BasketStatus = {
  Draft: 'Draft',
  PendingAdminApproval: 'PendingAdminApproval',
  AdminApproved: 'AdminApproved',
  AdminRejected: 'AdminRejected',
  PendingMerchantApproval: 'PendingMerchantApproval',
  MerchantApproved: 'MerchantApproved',
  MerchantRejected: 'MerchantRejected',
  ConvertedToRequest: 'ConvertedToRequest',
  Cancelled: 'Cancelled',
  Paid: 'Paid',
} as const;

export type BasketStatusValue = (typeof BasketStatus)[keyof typeof BasketStatus];

/** Numeric values as returned by the API (C# enum). */
export const BasketStatusCode = {
  Draft: 0,
  PendingAdminApproval: 1,
  AdminApproved: 2,
  AdminRejected: 3,
  PendingMerchantApproval: 4,
  MerchantApproved: 5,
  MerchantRejected: 6,
  ConvertedToRequest: 7,
  Cancelled: 8,
  Paid: 9,
} as const;

export type BasketItem = {
  id: string;
  basketId: string;
  productId: string;
  productName: string;
  productCode: number;
  productSerial: string | null;
  productDescription: string | null;
  productImage: string | null;
  categoryId: string | null;
  categoryName: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  note: string | null;
  canEdit: boolean;
  canDelete: boolean;
};

export type Basket = {
  id: string;
  basketNumber: number;
  userId: string;
  userFullName: string | null;
  userNationalCode: string | null;
  userPhoneNumber: string | null;
  merchantId: string;
  merchantName: string | null;
  merchantLogo: string | null;
  type: number | string;
  typeDisplay: string | null;
  totalAmount: number;
  status: number | string;
  statusDisplay: string | null;
  userNote: string | null;
  adminNote: string | null;
  merchantNote: string | null;
  createdAt: string;
  submittedAt: string | null;
  adminReviewedAt: string | null;
  merchantReviewedAt: string | null;
  adminReviewedByUserId: string | null;
  adminReviewedByUserName: string | null;
  merchantReviewedByUserId: string | null;
  merchantReviewedByUserName: string | null;
  requestId: string | null;
  requestNumber: number | null;
  items: BasketItem[];
  itemCount: number;
  totalQuantity: number;
  canEdit: boolean;
  canSubmit: boolean;
  canApproveByAdmin: boolean;
  canRejectByAdmin: boolean;
  canApproveByMerchant: boolean;
  canRejectByMerchant: boolean;
  canPayCash: boolean;
  canConvertToRequest: boolean;
  canDelete: boolean;
};

export type BooleanResult = { result: boolean };

export type AddBasketItemPayload = {
  merchantId: string;
  productId: string;
  quantity: number;
  /** Always sent to the API (empty string when unused). */
  note: string;
  type: BasketTypeValue;
};

/** Wire payload for POST /Basket/AddItem — `type` must be the numeric enum. */
export type AddBasketItemRequest = {
  merchantId: string;
  productId: string;
  quantity: number;
  note: string;
  type: (typeof BasketTypeCode)[keyof typeof BasketTypeCode];
};

export type UpdateBasketItemPayload = {
  basketItemId: string;
  quantity: number;
  note?: string;
};

export type SubmitBasketPayload = {
  basketId: string;
  type: BasketTypeValue;
  /** Always sent to the API (empty string when unused). */
  userNote: string;
};

/** Wire payload for POST /Basket/Submit — `type` must be the numeric enum. */
export type SubmitBasketRequest = {
  basketId: string;
  type: (typeof BasketTypeCode)[keyof typeof BasketTypeCode];
  userNote: string;
};

export type BasketReviewPayload = {
  basketId: string;
  note?: string;
};

export function normalizeBasketType(type: number | string | null | undefined): BasketTypeValue {
  if (type === BasketType.Credit || type === BasketTypeCode.Credit || type === '2') {
    return BasketType.Credit;
  }
  return BasketType.Cash;
}

export function toBasketTypeCode(
  type: BasketTypeValue | number | string | null | undefined,
): (typeof BasketTypeCode)[keyof typeof BasketTypeCode] {
  return normalizeBasketType(type) === BasketType.Credit
    ? BasketTypeCode.Credit
    : BasketTypeCode.Cash;
}

export function isBasketType(type: number | string | null | undefined, expected: BasketTypeValue) {
  return normalizeBasketType(type) === expected;
}
