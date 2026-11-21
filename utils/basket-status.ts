import { BasketStatus, type BasketStatusValue } from '@/types/basket';

type StatusVisual = {
  key: BasketStatusValue | 'Unknown';
  label: string;
  tone: 'idle' | 'pending' | 'success' | 'error';
  progress: number;
};

const STATUS_BY_NAME: Record<string, StatusVisual> = {
  [BasketStatus.Draft]: {
    key: BasketStatus.Draft,
    label: 'پیش‌نویس',
    tone: 'idle',
    progress: 0,
  },
  [BasketStatus.PendingAdminApproval]: {
    key: BasketStatus.PendingAdminApproval,
    label: 'در انتظار تایید ادمین',
    tone: 'pending',
    progress: 35,
  },
  [BasketStatus.AdminRejected]: {
    key: BasketStatus.AdminRejected,
    label: 'رد شده توسط ادمین',
    tone: 'error',
    progress: 100,
  },
  [BasketStatus.PendingMerchantApproval]: {
    key: BasketStatus.PendingMerchantApproval,
    label: 'در انتظار تایید فروشگاه',
    tone: 'pending',
    progress: 65,
  },
  [BasketStatus.MerchantApproved]: {
    key: BasketStatus.MerchantApproved,
    label: 'تایید فروشگاه',
    tone: 'success',
    progress: 85,
  },
  [BasketStatus.MerchantRejected]: {
    key: BasketStatus.MerchantRejected,
    label: 'رد شده توسط فروشگاه',
    tone: 'error',
    progress: 100,
  },
  [BasketStatus.Paid]: {
    key: BasketStatus.Paid,
    label: 'پرداخت شده',
    tone: 'success',
    progress: 100,
  },
  [BasketStatus.Cancelled]: {
    key: BasketStatus.Cancelled,
    label: 'لغو شده',
    tone: 'error',
    progress: 100,
  },
};

/** Fallback when API serializes status as a numeric enum. */
const STATUS_BY_CODE: Record<number, StatusVisual> = {
  0: STATUS_BY_NAME[BasketStatus.Draft],
  1: STATUS_BY_NAME[BasketStatus.PendingAdminApproval],
  2: STATUS_BY_NAME[BasketStatus.AdminRejected],
  3: STATUS_BY_NAME[BasketStatus.PendingMerchantApproval],
  4: STATUS_BY_NAME[BasketStatus.MerchantApproved],
  5: STATUS_BY_NAME[BasketStatus.MerchantRejected],
  6: STATUS_BY_NAME[BasketStatus.Paid],
  7: STATUS_BY_NAME[BasketStatus.Cancelled],
};

export function getBasketStatusInfo(
  status: number | string | null | undefined,
  statusDisplay?: string | null,
): StatusVisual {
  if (typeof status === 'string' && STATUS_BY_NAME[status]) {
    return STATUS_BY_NAME[status];
  }

  if (typeof status === 'number' && STATUS_BY_CODE[status]) {
    return STATUS_BY_CODE[status];
  }

  if (statusDisplay) {
    return {
      key: 'Unknown',
      label: statusDisplay,
      tone: 'pending',
      progress: 50,
    };
  }

  return {
    key: 'Unknown',
    label: 'وضعیت نامشخص',
    tone: 'idle',
    progress: 0,
  };
}
