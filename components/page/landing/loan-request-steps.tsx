'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { SectionActions } from '@/components/mobile/section-actions';
import { useSiteTemplate } from '@/providers/site-template';

import StepHelpImage1 from '@/assets/images/illustrations/step1help.png';
import StepHelpImage2 from '@/assets/images/illustrations/step2help.png';
import StepHelpImage3 from '@/assets/images/illustrations/step3help.png';
import StepHelpImage4 from '@/assets/images/illustrations/step4help.png';

const STEPS = [
  {
    title: 'شارژ کیف پول اعتباری',
    description: 'با استفاده از اعتبار کیف پول خود از فروشگاه های طرف قرارداد خریدکنید.',
    image: StepHelpImage1,
  },
  {
    title: 'آپلود مدارک هویتی',
    description: 'پس از انجام اعتبارسنجی آنلاین مدارک شناسایی و تضامین خود رابارگذاری نمایید.',
    image: StepHelpImage2,
  },
  {
    title: 'ارسال نسخه فیزیکی چک',
    description: 'نسخه فیزیکی چک صیادی خود را در صورت لزوم برای ما ارسال نمایید.',
    image: StepHelpImage3,
  },
  {
    title: 'شارژ کیف پول اعتباری',
    description: 'با استفاده از اعتبار کیف پول خود از فروشگاه های طرف قرارداد خریدکنید.',
    image: StepHelpImage4,
  },
] as const;

function MobileSteps() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className='md:hidden'>
      <ol className='space-y-2'>
        {STEPS.map(({ title, description }, index) => {
          const isOpen = open === index;
          return (
            <li key={index}>
              <button
                type='button'
                onClick={() => setOpen(isOpen ? null : index)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-start transition',
                  isOpen ? 'border-brand/35 bg-brand/5' : 'border-border/70 bg-card',
                )}
              >
                <span className='flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white'>
                  {index + 1}
                </span>
                <span className='min-w-0 flex-1 text-sm font-bold'>{title}</span>
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 text-muted-foreground transition',
                    isOpen && 'rotate-180',
                  )}
                />
              </button>
              {isOpen ? (
                <p className='px-3 pb-2 pt-2 text-xs leading-6 text-muted-foreground'>
                  {description}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      <SectionActions
        actions={[
          { label: 'شروع درخواست', href: '#calculator', variant: 'primary' },
          { label: 'راهنما', href: '/help', variant: 'secondary' },
        ]}
      />
    </div>
  );
}

export function LoanRequestSteps() {
  const { withBrand } = useSiteTemplate();

  return (
    <section className='container'>
      <hgroup className='mb-5 flex flex-col items-center gap-y-2 md:mb-10 md:gap-y-4'>
        <h3 className='text-center text-xl font-semibold md:text-lg'>
          {withBrand('مراحل دریافت وام از کارالند')}
        </h3>
        <p className='hidden max-w-md text-center text-base leading-7 text-pretty md:block'>
          با طی کردن چند مرحله ساده، می‌توانید وام مورد نیاز خود را به‌سرعت دریافت کنید و از مزایای
          خرید اعتباری بهره‌مند شوید.
        </p>
        <p className='text-center text-sm text-muted-foreground md:hidden'>
          ۴ مرحله ساده تا اعتبار
        </p>
      </hgroup>

      <MobileSteps />

      <section className='hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4'>
        {STEPS.map(({ title, image, description }, index) => (
          <Card
            key={index}
            className='gap-y-0 border-brand py-4 shadow-md transition-shadow hover:shadow-none'
          >
            <CardHeader className='px-3'>
              <div className='-mt-1 flex size-10 items-center rounded-sm border border-brand/75 font-semibold text-brand tabular-nums'>
                <span className='mx-auto'>{index + 1}</span>
              </div>
            </CardHeader>
            <CardContent className='flex flex-col items-center gap-y-3 px-4'>
              <Image
                src={image}
                alt={title}
                width={200}
                height={200}
                className='aspect-square w-33'
              />
              <CardTitle className='mt-4 text-center'>{title}</CardTitle>
              <CardDescription className='text-center leading-6'>{description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </section>
    </section>
  );
}
