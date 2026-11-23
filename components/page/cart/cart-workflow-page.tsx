'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  CircleDashed,
  CreditCard,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingBasket,
  Sparkles,
  Store,
  Trash2,
  XCircle,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  notifyCartContextChanged,
  useHydratedCartContext,
  useSetCartContext,
  useSetCartType,
} from '@/hooks/use-cart-context';
import { getShopImageUrl } from '@/lib/shop-utils';
import { cn } from '@/lib/utils';
import {
  useCancelBasket,
  useDeleteBasket,
  usePayCashBasket,
  useRemoveBasketItem,
  useSubmitBasket,
  useUpdateBasketItem,
} from '@/mutations/basket';
import { useBasket } from '@/queries/basket';
import { useWalletInfo } from '@/queries/wallet';
import { BasketType, type BasketTypeValue, isBasketType } from '@/types/basket';
import { getBasketStatusInfo } from '@/utils/basket-status';
import { setCartContext as persistCartContext } from '@/lib/cart-context';

const TIMELINE_STEPS = [
  { key: 'submit', label: 'ثبت سبد', description: 'تکمیل سبد و ارسال برای تایید' },
  { key: 'admin', label: 'بررسی ادمین', description: 'تایید یا رد توسط ادمین' },
  { key: 'merchant', label: 'بررسی فروشگاه', description: 'تایید نهایی توسط فروشگاه' },
  { key: 'done', label: 'پرداخت / ادامه', description: 'پرداخت نقدی یا تبدیل به درخواست اعتبار' },
] as const;

function toToman(value: number) {
  return value.toLocaleString('fa-IR');
}

function resolveProductImage(path: string | null | undefined) {
  if (!path) return '/images/folderIcon.png';
  if (path.startsWith('http') || path.startsWith('/')) return path;
  return getShopImageUrl(path) ?? '/images/folderIcon.png';
}

function StatusBadge({
  status,
  statusDisplay,
}: {
  status: number | string | null | undefined;
  statusDisplay?: string | null;
}) {
  const info = getBasketStatusInfo(status, statusDisplay);

  if (info.tone === 'success') {
    return (
      <Badge className='bg-emerald-100 text-emerald-700 border border-emerald-300 hover:bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40 dark:hover:bg-emerald-500/20'>
        <CheckCircle2 className='size-3.5' />
        {info.label}
      </Badge>
    );
  }

  if (info.tone === 'error') {
    return (
      <Badge className='bg-rose-100 text-rose-700 border border-rose-300 hover:bg-rose-100 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40 dark:hover:bg-rose-500/20'>
        <XCircle className='size-3.5' />
        {info.label}
      </Badge>
    );
  }

  if (info.tone === 'idle') {
    return (
      <Badge variant='outline'>
        <CircleDashed className='size-3.5' />
        {info.label}
      </Badge>
    );
  }

  return (
    <Badge className='bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-100 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 dark:hover:bg-amber-500/20'>
      <LoaderCircle className='size-3.5 animate-spin' />
      {info.label}
    </Badge>
  );
}

function timelineStepState(
  stepKey: (typeof TIMELINE_STEPS)[number]['key'],
  status: number | string | null | undefined,
  statusDisplay?: string | null,
): 'done' | 'active' | 'pending' {
  const info = getBasketStatusInfo(status, statusDisplay);
  const key = info.key;

  const order = ['submit', 'admin', 'merchant', 'done'] as const;
  const flowIndex =
    key === 'Draft' || key === 'Cancelled' || key === 'Unknown'
      ? -1
      : key === 'PendingAdminApproval' || key === 'AdminRejected'
        ? 1
        : key === 'AdminApproved' || key === 'PendingMerchantApproval' || key === 'MerchantRejected'
          ? 2
          : key === 'MerchantApproved' || key === 'Paid' || key === 'ConvertedToRequest'
            ? 3
            : 0;

  const stepIndex = order.indexOf(stepKey);
  const isRejected = key === 'AdminRejected' || key === 'MerchantRejected' || key === 'Cancelled';

  if (isRejected && stepKey === 'done') return 'pending';
  if (key === 'Draft' && stepKey === 'submit') return 'active';
  if (stepIndex < flowIndex) return 'done';
  if (stepIndex === flowIndex) return 'active';
  if (
    (key === 'MerchantApproved' || key === 'Paid' || key === 'ConvertedToRequest') &&
    stepIndex <= 3
  ) {
    return 'done';
  }
  return 'pending';
}

function BasketPanel({ merchantId, type }: { merchantId: string; type: BasketTypeValue }) {
  const { data: basket, isLoading, isError, refetch } = useBasket(merchantId, type);
  const { data: wallets } = useWalletInfo();
  const updateItem = useUpdateBasketItem();
  const removeItem = useRemoveBasketItem();
  const submitBasket = useSubmitBasket();
  const payCash = usePayCashBasket();
  const cancelBasket = useCancelBasket();
  const deleteBasket = useDeleteBasket();
  const [userNote, setUserNote] = useState('');

  useEffect(() => {
    if (!basket?.merchantId) return;
    persistCartContext({
      merchantId: basket.merchantId,
      merchantName: basket.merchantName,
      type,
    });
    notifyCartContextChanged();
  }, [basket?.merchantId, basket?.merchantName, type]);

  useEffect(() => {
    setUserNote(basket?.userNote ?? '');
  }, [basket?.id, basket?.userNote]);

  const items = useMemo(() => {
    const raw = Array.isArray(basket?.items) ? basket.items : [];
    const seen = new Set<string>();
    return raw.filter(item => {
      if (!item?.id || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }, [basket?.items]);
  const statusInfo = getBasketStatusInfo(basket?.status, basket?.statusDisplay);
  const canMutateItems = Boolean(basket?.canEdit);
  const cashBalance = wallets?.cash ?? 0;
  const hasEnoughCash = cashBalance >= (basket?.totalAmount ?? 0);

  const changeQty = (itemId: string, quantity: number, note?: string | null) => {
    if (!canMutateItems || quantity < 1) return;
    updateItem.mutate({ basketItemId: itemId, quantity, note: note ?? undefined });
  };

  if (isLoading) {
    return (
      <div className='py-16 text-center text-sm text-muted-foreground'>
        <LoaderCircle className='size-5 animate-spin mx-auto mb-2' />
        در حال دریافت سبد خرید...
      </div>
    );
  }

  if (isError || !basket) {
    return (
      <div className='py-16 text-center space-y-3'>
        <p className='text-sm text-muted-foreground'>دریافت سبد با خطا مواجه شد.</p>
        <Button type='button' variant='outline' size='sm' onClick={() => refetch()}>
          تلاش مجدد
        </Button>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]'>
        <Card className='overflow-hidden'>
          <CardHeader className='border-b pb-4'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <CardTitle className='flex items-center gap-2 text-lg'>
                <ShoppingBasket className='size-5 text-primary' />
                سبد {type === BasketType.Cash ? 'نقدی' : 'اعتباری'}
              </CardTitle>
              <div className='flex items-center gap-2'>
                {basket.merchantName && (
                  <Badge variant='outline' className='text-xs gap-1'>
                    <Store className='size-3' />
                    {basket.merchantName}
                  </Badge>
                )}
                <Badge variant='outline' className='text-xs'>
                  {(basket.itemCount ?? items.length).toLocaleString('fa-IR')} کالا
                </Badge>
                {basket.basketNumber != null && (
                  <Badge variant='secondary' className='text-xs'>
                    #{basket.basketNumber.toLocaleString('fa-IR')}
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className='p-0'>
            {items.length === 0 ? (
              <div className='py-14 text-center space-y-2'>
                <ShoppingBasket className='size-10 text-muted-foreground/40 mx-auto' />
                <p className='font-medium'>سبد خرید خالی است</p>
                <p className='text-sm text-muted-foreground'>برای ادامه، کالا به سبد اضافه کنید.</p>
                <Button asChild variant='outline' size='sm' className='mt-2'>
                  <Link href={`/shops/${merchantId}`}>مشاهده محصولات فروشگاه</Link>
                </Button>
              </div>
            ) : (
              <div className='divide-y'>
                {items.map(item => (
                  <div
                    key={item.id}
                    className='p-4 flex items-center gap-3 transition-colors hover:bg-muted/30'
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveProductImage(item.productImage)}
                      alt={item.productName}
                      className='size-16 rounded-xl border bg-muted/20 object-cover shrink-0'
                    />
                    <div className='min-w-0 flex-1 space-y-1'>
                      <p className='font-semibold truncate'>{item.productName}</p>
                      <p className='text-xs text-muted-foreground'>
                        {item.categoryName || '—'}
                        {item.productCode != null ? ` • کد ${item.productCode}` : ''}
                      </p>
                      <p className='text-sm font-medium text-primary'>
                        {toToman(item.unitPrice)} ریال
                      </p>
                    </div>
                    <div className='flex items-center gap-1 rounded-lg border bg-background p-1'>
                      <button
                        type='button'
                        onClick={() => changeQty(item.id, item.quantity - 1, item.note)}
                        disabled={!item.canEdit || !canMutateItems || updateItem.isPending}
                        className='size-7 grid place-items-center rounded-md hover:bg-muted transition-colors disabled:opacity-40'
                      >
                        <Minus className='size-3.5' />
                      </button>
                      <span className='w-7 text-center text-sm font-bold'>
                        {item.quantity.toLocaleString('fa-IR')}
                      </span>
                      <button
                        type='button'
                        onClick={() => changeQty(item.id, item.quantity + 1, item.note)}
                        disabled={!item.canEdit || !canMutateItems || updateItem.isPending}
                        className='size-7 grid place-items-center rounded-md hover:bg-muted transition-colors disabled:opacity-40'
                      >
                        <Plus className='size-3.5' />
                      </button>
                    </div>
                    <button
                      type='button'
                      onClick={() => removeItem.mutate(item.id)}
                      disabled={!item.canDelete || !canMutateItems || removeItem.isPending}
                      className='size-8 grid place-items-center rounded-lg text-rose-500 hover:bg-rose-50 transition-colors disabled:opacity-40'
                    >
                      <Trash2 className='size-4' />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className='h-fit sticky top-5'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-base'>خلاصه سفارش</CardTitle>
          </CardHeader>
          <CardContent className='space-y-3 text-sm'>
            <div className='flex items-center justify-between'>
              <span className='text-muted-foreground'>تعداد اقلام</span>
              <span className='font-medium'>
                {(basket.totalQuantity ?? 0).toLocaleString('fa-IR')}
              </span>
            </div>
            <div className='flex items-center justify-between text-base font-bold'>
              <span>جمع کل</span>
              <span>{toToman(basket.totalAmount ?? 0)} ریال</span>
            </div>

            {type === BasketType.Cash && (
              <div className='rounded-xl bg-muted/40 border p-3 space-y-1'>
                <p className='text-xs text-muted-foreground'>موجودی کیف نقدی</p>
                <p className='font-semibold'>{toToman(cashBalance)} ریال</p>
                {!hasEnoughCash && items.length > 0 && (
                  <p className='text-xs text-rose-600'>موجودی برای پرداخت نقدی کافی نیست.</p>
                )}
              </div>
            )}

            {basket.canSubmit && (
              <div className='space-y-1.5 pt-1'>
                <label htmlFor='basket-user-note' className='text-xs text-muted-foreground'>
                  یادداشت (اختیاری)
                </label>
                <Textarea
                  id='basket-user-note'
                  value={userNote}
                  onChange={e => setUserNote(e.target.value)}
                  placeholder='توضیحات یا یادداشت برای بررسی...'
                  rows={3}
                  className='resize-none text-sm'
                />
              </div>
            )}

            <div className='grid gap-2 mt-4'>
              {basket.canSubmit && (
                <Button
                  type='button'
                  className='w-full'
                  disabled={!items.length || submitBasket.isPending}
                  onClick={() =>
                    submitBasket.mutate({
                      basketId: basket.id,
                      type,
                      userNote: userNote.trim(),
                    })
                  }
                >
                  <Sparkles className='size-4 ml-1' />
                  ثبت نهایی و ارسال برای تایید
                </Button>
              )}

              {type === BasketType.Cash && basket.canPayCash && (
                <Button
                  type='button'
                  variant='outline'
                  className='w-full'
                  disabled={!items.length || !hasEnoughCash || payCash.isPending}
                  onClick={() => payCash.mutate(basket.id)}
                >
                  <CreditCard className='size-4 ml-1' />
                  پرداخت نقدی از کیف پول
                </Button>
              )}

              {basket.canConvertToRequest && basket.requestId && (
                <Button type='button' variant='outline' className='w-full' asChild>
                  <Link href={`/requests/request-credit?requestId=${basket.requestId}`}>
                    ادامه درخواست اعتبار
                  </Link>
                </Button>
              )}

              {(statusInfo.key === 'Draft' ||
                statusInfo.key === 'AdminRejected' ||
                statusInfo.key === 'MerchantRejected') && (
                <Button
                  type='button'
                  variant='ghost'
                  className='w-full text-rose-600'
                  disabled={cancelBasket.isPending}
                  onClick={() => cancelBasket.mutate({ basketId: basket.id, note: 'انصراف کاربر' })}
                >
                  لغو سبد
                </Button>
              )}

              {basket.canDelete && (
                <Button
                  type='button'
                  variant='ghost'
                  className='w-full text-muted-foreground'
                  disabled={deleteBasket.isPending}
                  onClick={() => deleteBasket.mutate(basket.id)}
                >
                  حذف سبد پیش‌نویس
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className='overflow-hidden'>
        <CardHeader className='border-b pb-4'>
          <CardTitle className='text-base'>وضعیت سبد</CardTitle>
        </CardHeader>
        <CardContent className='p-4 space-y-5'>
          <div className='rounded-full h-2 bg-muted overflow-hidden'>
            <div
              className={cn(
                'h-full transition-all duration-500 ease-out',
                statusInfo.tone === 'error' ? 'bg-rose-500' : 'bg-primary',
              )}
              style={{ width: `${statusInfo.progress}%` }}
            />
          </div>

          <div className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]'>
            <div className='rounded-xl border p-4 space-y-3'>
              <div className='flex items-center justify-between gap-2'>
                <div className='font-medium'>وضعیت جاری</div>
                <StatusBadge status={basket.status} statusDisplay={basket.statusDisplay} />
              </div>

              <div
                className={cn(
                  'rounded-lg border p-3 text-sm leading-6',
                  statusInfo.tone === 'success' &&
                    'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-300',
                  statusInfo.tone === 'error' &&
                    'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-300',
                  statusInfo.tone !== 'success' &&
                    statusInfo.tone !== 'error' &&
                    'bg-muted/40 border-border text-muted-foreground',
                )}
              >
                {basket.adminNote ||
                  basket.merchantNote ||
                  basket.statusDisplay ||
                  statusInfo.label}
              </div>
            </div>

            <div className='rounded-xl border p-4 space-y-3 bg-muted/20'>
              <p className='text-sm font-medium'>مراحل پیگیری</p>
              <div className='space-y-3'>
                {TIMELINE_STEPS.map(step => {
                  const state = timelineStepState(step.key, basket.status, basket.statusDisplay);
                  return (
                    <div key={step.key} className='flex items-start gap-2.5'>
                      <div
                        className={cn(
                          'mt-0.5 size-5 rounded-full grid place-items-center shrink-0',
                          state === 'done' && 'bg-emerald-500 text-white',
                          state === 'active' && 'bg-primary text-primary-foreground',
                          state === 'pending' && 'bg-muted border border-border',
                        )}
                      >
                        {state === 'done' ? (
                          <CheckCircle2 className='size-3' />
                        ) : state === 'active' ? (
                          <LoaderCircle className='size-3 animate-spin' />
                        ) : (
                          <span className='size-1.5 rounded-full bg-muted-foreground/40' />
                        )}
                      </div>
                      <div className='min-w-0'>
                        <p
                          className={cn(
                            'text-xs font-medium',
                            state === 'pending' && 'text-muted-foreground',
                          )}
                        >
                          {step.label}
                        </p>
                        <p className='text-[11px] text-muted-foreground leading-5'>
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function CartWorkflowPage() {
  const searchParams = useSearchParams();
  const merchantFromUrl = searchParams.get('merchantId');
  const typeFromUrl = searchParams.get('type');
  const { context: stored } = useHydratedCartContext();
  const setCartContext = useSetCartContext();
  const setCartType = useSetCartType();

  const [merchantId, setMerchantId] = useState<string | null>(null);
  const [merchantName, setMerchantName] = useState<string | null>(null);
  const [type, setType] = useState<BasketTypeValue>(BasketType.Cash);

  useEffect(() => {
    const nextMerchantId = merchantFromUrl || stored?.merchantId || null;
    const nextType =
      typeFromUrl === BasketType.Credit || typeFromUrl === BasketType.Cash
        ? typeFromUrl
        : stored?.type || BasketType.Cash;

    setMerchantId(nextMerchantId);
    setMerchantName(stored?.merchantName ?? null);
    setType(nextType);

    if (nextMerchantId) {
      setCartContext({
        merchantId: nextMerchantId,
        merchantName: stored?.merchantName,
        type: nextType,
      });
    }
  }, [
    merchantFromUrl,
    typeFromUrl,
    stored?.merchantId,
    stored?.merchantName,
    stored?.type,
    setCartContext,
  ]);

  const handleTypeChange = (next: string) => {
    const nextType = isBasketType(next, BasketType.Credit) ? BasketType.Credit : BasketType.Cash;
    setType(nextType);
    setCartType(nextType);
  };

  const emptyState = useMemo(
    () => (
      <Card>
        <CardContent className='py-16 text-center space-y-3'>
          <ShoppingBasket className='size-12 text-muted-foreground/40 mx-auto' />
          <p className='font-medium'>هنوز فروشگاهی برای سبد انتخاب نشده است</p>
          <p className='text-sm text-muted-foreground'>
            از صفحه فروشگاه‌ها کالا را به سبد نقدی یا اعتباری اضافه کنید.
          </p>
          <Button asChild>
            <Link href='/shops'>مشاهده فروشگاه‌ها</Link>
          </Button>
        </CardContent>
      </Card>
    ),
    [],
  );

  if (!merchantId) return emptyState;

  return (
    <div className='space-y-4'>
      {(merchantName || merchantId) && (
        <div className='flex flex-wrap items-center justify-between gap-2 text-sm'>
          <div className='flex items-center gap-2 text-muted-foreground'>
            <Store className='size-4' />
            <span>فروشگاه فعال:</span>
            <span className='font-medium text-foreground'>{merchantName || merchantId}</span>
          </div>
          <Button asChild variant='outline' size='sm'>
            <Link href={`/shops/${merchantId}`}>افزودن کالای بیشتر</Link>
          </Button>
        </div>
      )}

      <Tabs value={type} onValueChange={handleTypeChange}>
        <TabsList>
          <TabsTrigger value={BasketType.Cash}>سبد نقدی</TabsTrigger>
          <TabsTrigger value={BasketType.Credit}>سبد اعتباری</TabsTrigger>
        </TabsList>
        {/* Mount only the active basket so Cash/Credit lists never stack. */}
        <TabsContent value={type}>
          <BasketPanel merchantId={merchantId} type={type} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
