'use client';

import Image from 'next/image';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, CreditCard, Wallet } from 'lucide-react';

import { cn } from '@/lib/utils';
import { dirFor } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';

import { Tabs, TabsList, TabsContent, TabsTrigger } from '@/components/ui/tabs';
import { useSiteTemplate } from '@/providers/site-template';

type PageParams = Awaited<PageProps<'/[locale]'>['params']>;

const BACK_CARD =
  '-rotate-z-10 sm:-rotate-z-20 -translate-y-5 scale-90 -translate-x-24 z-0 opacity-75 max-md:translate-x-0 max-md:-rotate-z-3 max-md:-translate-y-1 max-md:scale-95';

const COPY = {
  credit: {
    short: 'خرید اقساطی از فروشگاه‌های طرف قرارداد و پرداخت ماهانه.',
    long: 'این سرویس برای کسانی مناسب است که می‌خواهند هزینه خرید خود را در آینده و به صورت اقساطی پرداخت کنند. با استفاده از این کیف پول می‌توانید نسبت به دریافت اعتبار بانکی اقدام نمایید و پس از خرید از فروشگاه‌های طرف قرارداد، اقساط تسهیلات خود را به صورت ماهیانه و در بلندمدت پرداخت کنید.',
  },
  cash: {
    short: 'شارژ نقدی با ۳٪ پاداش همان لحظه برای خرید از فروشگاه‌ها.',
    long: 'این سرویس برای کسانی مناسب است که می‌خواهند در هنگام خرید نقدی تخفیف بگیرند. با شارژ نقدی این کیف پول به هر میزان، همان لحظه ۳ درصد به موجودی کیف پول شما اضافه می‌شود و می‌توانید از تمامی فروشگاه‌های طرف قرارداد خرید کنید.',
  },
} as const;

export function WalletsDescription() {
  const { locale } = useParams<PageParams>();
  const dir = dirFor(locale);
  const { getImageUrl } = useSiteTemplate();
  const creditCardUrl = getImageUrl('creditCard');
  const cashCardUrl = getImageUrl('cashCard');

  const [tab, setTab] = useState('credit');
  const index = tab === 'credit' ? 0 : 1;
  const copy = tab === 'credit' ? COPY.credit : COPY.cash;

  return (
    <section className='container grid max-w-full gap-x-4 overflow-x-clip px-4 md:px-0 lg:grid-cols-2'>
      <Tabs dir={dir} value={tab} onValueChange={setTab} className='h-full justfiy-between'>
        <TabsList className='max-md:grid max-md:h-11 max-md:w-full max-md:grid-cols-2'>
          <TabsTrigger value='credit' className='max-md:h-9'>
            کیف پول اعتباری
          </TabsTrigger>
          <TabsTrigger value='cash' className='max-md:h-9'>
            کیف پول نقدی
          </TabsTrigger>
        </TabsList>

        {/* Mobile: short copy + actions */}
        <div className='mt-5 md:hidden'>
          <p className='text-sm leading-7 text-muted-foreground'>{copy.short}</p>
          <div className='mt-4 grid grid-cols-2 gap-2'>
            {tab === 'credit' ? (
              <>
                <a
                  href='#calculator'
                  className='inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm'
                >
                  <CreditCard className='size-4' />
                  دریافت اعتبار
                </a>
                <Link
                  href='/shops'
                  className='inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-background text-sm font-semibold text-foreground'
                >
                  فروشگاه‌ها
                </Link>
              </>
            ) : (
              <>
                <Link
                  href='/wallets'
                  className='inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm'
                >
                  <Wallet className='size-4' />
                  کیف پول من
                </Link>
                <Link
                  href='/shops'
                  className='inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-background text-sm font-semibold text-foreground'
                >
                  فروشگاه‌ها
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Desktop: full copy */}
        <TabsContent value='credit' className='mt-6 hidden md:block'>
          <p className='leading-7'>{COPY.credit.long}</p>
        </TabsContent>
        <TabsContent value='cash' className='mt-6 hidden md:block'>
          <p className='leading-7'>{COPY.cash.long}</p>
        </TabsContent>

        <TabsList asChild>
          <div className='mt-12 hidden self-end md:block'>
            <TabsTrigger asChild value='credit'>
              <button type='button' className='border rounded-full p-2'>
                <ArrowRight className='w-4' />
              </button>
            </TabsTrigger>
            <TabsTrigger asChild value='cash'>
              <button type='button' className='border rounded-full p-2'>
                <ArrowLeft className='w-4' />
              </button>
            </TabsTrigger>
          </div>
        </TabsList>
      </Tabs>

      {/* Card visuals — compact on mobile */}
      <section className='mt-6 flex items-center justify-center md:mt-16 lg:pl-40'>
        <section className='stack mr-0 scale-90 md:scale-100 md:-mr-45 lg:mr-0'>
          <div
            onClick={() => setTab('credit')}
            className={cn(
              'w-40 origin-bottom-left cursor-pointer transition-all duration-500 md:w-46 lg:w-60',
              index === 0 ? 'z-10' : BACK_CARD,
            )}
          >
            {creditCardUrl ? (
              <Image
                alt='credit card'
                width={200}
                height={400}
                src={creditCardUrl}
                unoptimized
                className='size-full object-cover select-none pointer-events-none'
              />
            ) : null}
          </div>
          <div
            onClick={() => setTab('cash')}
            className={cn(
              'w-40 origin-bottom-left cursor-pointer transition-all duration-500 md:w-46 lg:w-60',
              index === 1 ? 'z-10' : BACK_CARD,
            )}
          >
            {cashCardUrl ? (
              <Image
                alt='cash card'
                width={200}
                height={400}
                src={cashCardUrl}
                unoptimized
                className='size-full object-cover select-none pointer-events-none'
              />
            ) : null}
          </div>
        </section>
      </section>
    </section>
  );
}
