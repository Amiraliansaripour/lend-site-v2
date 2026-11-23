import { BasketStatus, BasketStatusCode, type BasketStatusValue } from '@/types/basket';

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
    label: 'در انتظار تأیید ادمین',
    tone: 'pending',
    progress: 25,
  },
  [BasketStatus.AdminApproved]: {
    key: BasketStatus.AdminApproved,
    label: 'تأیید شده توسط ادمین',
    tone: 'success',
    progress: 40,
  },
  [BasketStatus.AdminRejected]: {
    key: BasketStatus.AdminRejected,
    label: 'رد شده توسط ادمین',
    tone: 'error',
    progress: 100,
  },
  [BasketStatus.PendingMerchantApproval]: {
    key: BasketStatus.PendingMerchantApproval,
    label: 'در انتظار تأیید فروشگاه',
    tone: 'pending',
    progress: 55,
  },
  [BasketStatus.MerchantApproved]: {
    key: BasketStatus.MerchantApproved,
    label: 'تأیید شده توسط فروشگاه',
    tone: 'success',
    progress: 75,
  },
  [BasketStatus.MerchantRejected]: {
    key: BasketStatus.MerchantRejected,
    label: 'رد شده توسط فروشگاه',
    tone: 'error',
    progress: 100,
  },
  [BasketStatus.ConvertedToRequest]: {
    key: BasketStatus.ConvertedToRequest,
    label: 'تبدیل شده به درخواست',
    tone: 'success',
    progress: 100,
  },
  [BasketStatus.Cancelled]: {
    key: BasketStatus.Cancelled,
    label: 'لغو شده',
    tone: 'error',
    progress: 100,
  },
  [BasketStatus.Paid]: {
    key: BasketStatus.Paid,
    label: 'پرداخت شده (نقدی)',
    tone: 'success',
    progress: 100,
  },
};

/** Fallback when API serializes status as a numeric enum. */
const STATUS_BY_CODE: Record<number, StatusVisual> = {
  [BasketStatusCode.Draft]: STATUS_BY_NAME[BasketStatus.Draft],
  [BasketStatusCode.PendingAdminApproval]: STATUS_BY_NAME[BasketStatus.PendingAdminApproval],
  [BasketStatusCode.AdminApproved]: STATUS_BY_NAME[BasketStatus.AdminApproved],
  [BasketStatusCode.AdminRejected]: STATUS_BY_NAME[BasketStatus.AdminRejected],
  [BasketStatusCode.PendingMerchantApproval]: STATUS_BY_NAME[BasketStatus.PendingMerchantApproval],
  [BasketStatusCode.MerchantApproved]: STATUS_BY_NAME[BasketStatus.MerchantApproved],
  [BasketStatusCode.MerchantRejected]: STATUS_BY_NAME[BasketStatus.MerchantRejected],
  [BasketStatusCode.ConvertedToRequest]: STATUS_BY_NAME[BasketStatus.ConvertedToRequest],
  [BasketStatusCode.Cancelled]: STATUS_BY_NAME[BasketStatus.Cancelled],
  [BasketStatusCode.Paid]: STATUS_BY_NAME[BasketStatus.Paid],
};

export function getBasketStatusInfo(
  status: number | string | null | undefined,
  statusDisplay?: string | null,
): StatusVisual {
  if (typeof status === 'string' && STATUS_BY_NAME[status]) {
    return STATUS_BY_NAME[status];
  }

  const numericStatus =
    typeof status === 'number'
      ? status
      : typeof status === 'string' && status.trim() !== '' && !Number.isNaN(Number(status))
        ? Number(status)
        : null;

  if (numericStatus !== null && STATUS_BY_CODE[numericStatus]) {
    return STATUS_BY_CODE[numericStatus];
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
