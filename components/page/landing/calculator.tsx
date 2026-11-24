'use client';

import { useEffect, useState, useMemo, useRef, startTransition } from 'react';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  calculateLoanSummary,
  CREDIT_AMOUNT_STEP,
  clampAmountToStep,
  filterPlansByAmount,
  getPlansAmountBounds,
} from '@/utils/loan-calculator';
import { formatNumber } from '@/utils/format';
import { type PlanDetail } from '@/api/plan';
import { getFinancierPlansQueryOptions } from '@/queries/plan';
import { Slider } from '@/components/ui/slider';
import { CreditModal } from '@/components/page/landing/credit-modal';
import { ExternalLinkPlanPanel } from '@/components/external-link-plan-panel';
import { toast } from 'sonner';

import { useRouter } from '@/i18n/navigation';
import { useSiteTemplate } from '@/providers/site-template';

interface CalculatorProps {
  onRequestCredit?: (plan: PlanDetail | null, amount: number) => void;
}

export function Calculator({ onRequestCredit }: CalculatorProps) {
  const [value, setValue] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<PlanDetail | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showMobileDetails, setShowMobileDetails] = useState(false);
  const isInitializedRef = useRef(false);
  const { data: financierPlansData } = useQuery(getFinancierPlansQueryOptions());
  const router = useRouter();
  const { brandName, getImageUrl } = useSiteTemplate();
  const logoUrl = getImageUrl('logo');

  const allPlans = useMemo(() => {
    return (financierPlansData?.plans || []).filter(p => p.isActive);
  }, [financierPlansData?.plans]);

  const { min: sliderMin, max: sliderMax } = useMemo(
    () => getPlansAmountBounds(allPlans),
    [allPlans],
  );

  const availablePlans = useMemo(() => filterPlansByAmount(allPlans, value), [allPlans, value]);

  // Initialize amount + plan when data loads
  useEffect(() => {
    if (allPlans.length > 0 && !isInitializedRef.current) {
      const firstPlan = allPlans[allPlans.length - 1];
      const initialAmount = clampAmountToStep(firstPlan.minAmount, sliderMin, sliderMax);

      isInitializedRef.current = true;

      startTransition(() => {
        setValue(initialAmount);
        const matching = filterPlansByAmount(allPlans, initialAmount);
        setSelectedPlan(matching.find(p => p.id === firstPlan.id) ?? matching[0] ?? firstPlan);
      });
    }
  }, [allPlans, sliderMin, sliderMax]);

  // Keep selected plan inside the filtered set as amount changes
  useEffect(() => {
    if (!isInitializedRef.current || allPlans.length === 0) return;

    if (availablePlans.length === 0) {
      if (selectedPlan) setSelectedPlan(null);
      return;
    }

    const stillValid = selectedPlan && availablePlans.some(p => p.id === selectedPlan.id);
    if (!stillValid) {
      setSelectedPlan(availablePlans[0]);
    }
  }, [availablePlans, selectedPlan, allPlans.length]);

  const loanCalculation = useMemo(() => {
    if (!selectedPlan || !value) {
      return null;
    }
    return calculateLoanSummary(value, selectedPlan);
  }, [selectedPlan, value]);

  const setAmount = (next: number) => {
    setValue(clampAmountToStep(next, sliderMin, sliderMax));
  };

  const handleSliderChange = (values: number[]) => {
    setAmount(values[0]);
  };

  const handlePlanClick = (plan: PlanDetail) => {
    setSelectedPlan(plan);
  };

  const prevAmount = value - CREDIT_AMOUNT_STEP;
  const nextAmount = value + CREDIT_AMOUNT_STEP;
  const canDecrease = prevAmount >= sliderMin;
  const canIncrease = nextAmount <= sliderMax;

  const hasExternalLink = Boolean(selectedPlan?.hasLink && selectedPlan?.link);

  const handleExternalLinkRedirect = () => {
    const link = selectedPlan?.link;
    if (!link) {
      toast.error('لینک دریافت اعتبار موجود نیست');
      return;
    }
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  const handleRequestCredit = () => {
    if (hasExternalLink) {
      handleExternalLinkRedirect();
      return;
    }
    setIsModalOpen(true);
  };

  const handleModalConfirm = () => {
    if (onRequestCredit) {
      onRequestCredit(selectedPlan, value);
    }
    router.push('/requests');
  };

  const installmentAmount = loanCalculation?.monthlyInstallment ?? 0;
  const totalPayable = loanCalculation?.totalRepayment ?? 0;
  const totalInterest = loanCalculation?.totalInterest ?? 0;
  const totalRecived = loanCalculation?.netReceived ?? 0;

  return (
    <>
      {/* MOBILE — self-contained, no desktop class leakage */}
      <div className='mb-6 w-full min-w-0 max-w-full space-y-4 overflow-x-hidden md:hidden'>
        <div className='px-1'>
          <h2 className='text-xl font-bold'>محاسبه‌گر اقساط</h2>
          <p className='mt-1 text-sm text-muted-foreground'>
            {hasExternalLink
              ? 'این طرح از طریق لینک اختصاصی ادامه پیدا می‌کند.'
              : 'مبلغ را انتخاب کنید و قسط ماهانه را ببینید'}
          </p>
        </div>

        {allPlans.length > 0 && (
          <div className='rounded-2xl border border-border/70 bg-muted/40 p-3'>
            <div className='flex flex-col gap-5' dir='ltr'>
              <div className='flex items-center justify-between gap-2'>
                <button
                  type='button'
                  disabled={!canDecrease}
                  onClick={() => setAmount(prevAmount)}
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background',
                    !canDecrease && 'pointer-events-none opacity-40',
                  )}
                  aria-label='کاهش مبلغ'
                >
                  <ChevronLeft className='size-5' />
                </button>
                <div className='min-w-0 flex-1 overflow-hidden text-center'>
                  <div className='truncate text-2xl font-bold tabular-nums' dir='rtl'>
                    {formatNumber(value.toString())}
                  </div>
                  <div className='text-xs text-muted-foreground' dir='rtl'>
                    ریال
                  </div>
                </div>
                <button
                  type='button'
                  disabled={!canIncrease}
                  onClick={() => setAmount(nextAmount)}
                  className={cn(
                    'flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background',
                    !canIncrease && 'pointer-events-none opacity-40',
                  )}
                  aria-label='افزایش مبلغ'
                >
                  <ChevronRight className='size-5' />
                </button>
              </div>
              <Slider
                min={sliderMin}
                max={sliderMax}
                step={CREDIT_AMOUNT_STEP}
                value={[value]}
                onValueChange={handleSliderChange}
                className='w-full'
              />
            </div>
          </div>
        )}

        <div className='rounded-2xl border border-border/70 bg-muted/40 p-3'>
          <div className='mb-3 text-xs text-muted-foreground'>طرح‌ها</div>
          <div className='-mx-1 flex gap-2 overflow-x-auto px-1 touch-pan-x [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
            {availablePlans.length === 0 ? (
              <p className='text-sm text-muted-foreground'>طرحی برای این مبلغ نیست.</p>
            ) : (
              availablePlans.map(item => {
                const isLinked = Boolean(item.hasLink && item.link);
                const active = item?.id === selectedPlan?.id;
                return (
                  <button
                    key={item.id}
                    type='button'
                    onClick={() => handlePlanClick(item)}
                    className={cn(
                      'inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-medium',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background text-foreground ring-1 ring-border',
                    )}
                  >
                    {item?.name}
                    {isLinked && <ExternalLink className='size-3.5 opacity-70' aria-hidden />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {hasExternalLink ? (
          <ExternalLinkPlanPanel
            planName={selectedPlan?.name}
            onContinue={handleExternalLinkRedirect}
            variant='landing'
          />
        ) : (
          <div className='rounded-2xl border border-border/70 bg-card p-4'>
            <div className='space-y-3 text-sm'>
              <div className='flex items-center justify-between gap-3'>
                <span className='shrink-0 text-muted-foreground'>قسط ماهانه</span>
                <span className='min-w-0 truncate text-end text-base font-bold tabular-nums text-brand'>
                  {formatNumber(installmentAmount.toString())} ریال
                </span>
              </div>

              {showMobileDetails ? (
                <>
                  <div className='flex items-center justify-between gap-3'>
                    <span className='shrink-0 text-muted-foreground'>اعتبار دریافتی</span>
                    <span className='min-w-0 truncate text-end tabular-nums'>
                      {formatNumber(totalRecived.toString())} ریال
                    </span>
                  </div>
                  <div className='flex items-center justify-between gap-3 border-t border-border/60 pt-3'>
                    <span className='shrink-0 text-muted-foreground'>جمع اقساط</span>
                    <span className='min-w-0 truncate text-end font-semibold tabular-nums'>
                      {formatNumber(totalPayable.toString())} ریال
                    </span>
                  </div>
                </>
              ) : null}

              <button
                type='button'
                onClick={() => setShowMobileDetails(v => !v)}
                className='inline-flex w-full items-center justify-center gap-1 pt-1 text-xs font-medium text-muted-foreground'
              >
                {showMobileDetails ? 'بستن جزئیات' : 'جزئیات بیشتر'}
                <ChevronDown
                  className={cn('size-3.5 transition', showMobileDetails && 'rotate-180')}
                />
              </button>
            </div>
          </div>
        )}

        {!hasExternalLink ? (
          <button
            type='button'
            disabled={!selectedPlan}
            onClick={handleRequestCredit}
            className='inline-flex h-12 w-full items-center justify-center rounded-2xl bg-primary px-3 text-sm font-bold text-primary-foreground shadow-sm disabled:opacity-50'
          >
            <span className='truncate'>
              درخواست اعتبار · {formatNumber(installmentAmount.toString())} ریال / ماه
            </span>
          </button>
        ) : null}
      </div>

      {/* DESKTOP / TABLET — token-aligned layout */}
      <div className='mb-10 hidden gap-8 md:grid md:grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-10'>
        <div className='space-y-5'>
          <div>
            <h2 className='text-2xl font-bold'>محاسبه‌گر اقساط</h2>
            <p className='mt-2 text-base text-muted-foreground'>
              {hasExternalLink
                ? 'این طرح از طریق لینک اختصاصی ادامه پیدا می‌کند؛ مبلغ و اقساط در این صفحه نمایش داده نمی‌شود.'
                : 'مبلغ اعتبار درخواستی خود را مشخص کنید'}
            </p>
          </div>

          {allPlans.length > 0 && (
            <div className='rounded-2xl border border-border/70 bg-muted/40 p-5'>
              <div className='flex flex-col gap-6' dir='ltr'>
                <div className='flex items-center justify-between gap-3'>
                  <button
                    type='button'
                    disabled={!canDecrease}
                    onClick={() => setAmount(prevAmount)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-xl border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition',
                      !canDecrease && 'pointer-events-none opacity-40',
                    )}
                    aria-label='کاهش مبلغ'
                  >
                    <ChevronLeft className='size-4' />
                    <span dir='rtl'>
                      {formatNumber(Math.max(prevAmount, sliderMin).toString())}
                    </span>
                  </button>

                  <div className='min-w-0 text-center'>
                    <div className='truncate text-3xl font-bold tabular-nums' dir='rtl'>
                      {formatNumber(value.toString())}
                    </div>
                    <div className='mt-0.5 text-sm text-muted-foreground' dir='rtl'>
                      ریال
                    </div>
                  </div>

                  <button
                    type='button'
                    disabled={!canIncrease}
                    onClick={() => setAmount(nextAmount)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-xl border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition',
                      !canIncrease && 'pointer-events-none opacity-40',
                    )}
                    aria-label='افزایش مبلغ'
                  >
                    <span dir='rtl'>
                      {formatNumber(Math.min(nextAmount, sliderMax).toString())}
                    </span>
                    <ChevronRight className='size-4' />
                  </button>
                </div>

                <Slider
                  min={sliderMin}
                  max={sliderMax}
                  step={CREDIT_AMOUNT_STEP}
                  value={[value]}
                  onValueChange={handleSliderChange}
                  className='w-full'
                />
                <div className='flex w-full justify-between text-sm text-muted-foreground'>
                  <div dir='rtl'>{formatNumber(sliderMin.toString())} ریال</div>
                  <div dir='rtl'>{formatNumber(sliderMax.toString())} ریال</div>
                </div>
              </div>
            </div>
          )}

          <div className='rounded-2xl border border-border/70 bg-muted/40 p-5'>
            <div className='mb-3 text-sm text-muted-foreground'>طرح‌ها</div>
            <div className='flex flex-wrap gap-2'>
              {availablePlans.length === 0 ? (
                <p className='text-sm text-muted-foreground'>
                  طرحی برای این مبلغ موجود نیست. مبلغ را تغییر دهید.
                </p>
              ) : (
                availablePlans.map(item => {
                  const isLinked = Boolean(item.hasLink && item.link);
                  return (
                    <button
                      key={item.id}
                      type='button'
                      className={cn(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                        item?.id === selectedPlan?.id
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-background text-foreground ring-1 ring-border hover:bg-muted',
                      )}
                      onClick={() => handlePlanClick(item)}
                    >
                      {item?.name}
                      {isLinked && <ExternalLink className='size-3.5 opacity-70' aria-hidden />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className='lg:sticky lg:top-28'>
          {hasExternalLink ? (
            <ExternalLinkPlanPanel
              planName={selectedPlan?.name}
              onContinue={handleExternalLinkRedirect}
              variant='landing'
            />
          ) : (
            <div className='flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-[0_24px_60px_-36px_color-mix(in_oklab,var(--brand)_40%,transparent)]'>
              <div className='mb-10'>
                {logoUrl ? (
                  <Image
                    className='w-36'
                    src={logoUrl}
                    alt={brandName}
                    width={144}
                    height={48}
                    unoptimized
                  />
                ) : (
                  <p className='text-lg font-bold'>{brandName}</p>
                )}
              </div>

              <div className='space-y-4 text-base'>
                <div className='flex justify-between gap-4'>
                  <span className='text-muted-foreground'>مبلغ قسط ماهانه</span>
                  <span className='font-bold tabular-nums text-brand'>
                    {formatNumber(installmentAmount.toString())} ریال
                  </span>
                </div>
                <div className='flex justify-between gap-4 text-muted-foreground'>
                  <span>اعتبار دریافتی شما</span>
                  <span className='tabular-nums'>{formatNumber(totalRecived.toString())} ریال</span>
                </div>
                <div className='flex justify-between gap-4 border-b border-border/70 pb-4 text-muted-foreground'>
                  <span>سود پرداختی</span>
                  <span className='tabular-nums'>
                    {formatNumber(totalInterest.toString())} ریال
                  </span>
                </div>
                <div className='flex justify-between gap-4 pt-1 font-semibold'>
                  <span>جمع کل اقساط</span>
                  <span className='tabular-nums'>{formatNumber(totalPayable.toString())} ریال</span>
                </div>
              </div>

              <button
                type='button'
                className='mt-auto inline-flex h-14 w-full items-center justify-center rounded-2xl bg-primary px-4 text-base font-bold text-primary-foreground shadow-sm transition hover:opacity-95 disabled:opacity-50'
                onClick={handleRequestCredit}
                disabled={!selectedPlan}
              >
                درخواست اعتبار
              </button>
            </div>
          )}
        </div>
      </div>

      <CreditModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        price={selectedPlan?.firstSystemFee}
        onConfirm={handleModalConfirm}
        isCheckRequired={selectedPlan?.guarantees?.includes('چک')}
      />
    </>
  );
}
