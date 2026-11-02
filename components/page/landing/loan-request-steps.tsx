'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';

import StepHelpImage1 from '@/assets/images/illustrations/step1help.png';
import StepHelpImage2 from '@/assets/images/illustrations/step2help.png';
import StepHelpImage3 from '@/assets/images/illustrations/step3help.png';
import StepHelpImage4 from '@/assets/images/illustrations/step4help.png';
import Image from 'next/image';
import { useSiteTemplate } from '@/providers/site-template';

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

export function LoanRequestSteps() {
  const { withBrand } = useSiteTemplate();

  return (
    <section className='container'>
      <hgroup className='mb-6 flex flex-col items-center gap-y-2 md:mb-10 md:gap-y-4'>
        <h3 className='text-center text-xl font-semibold md:text-lg'>
          {withBrand('مراحل دریافت وام از کارالند')}
        </h3>
        <p className='max-w-md text-center text-sm leading-7 text-pretty text-muted-foreground md:text-base md:text-foreground'>
          با طی کردن چند مرحله ساده، می‌توانید وام مورد نیاز خود را به‌سرعت دریافت کنید و از مزایای
          خرید اعتباری بهره‌مند شوید.
        </p>
      </hgroup>

      {/* Mobile timeline — no heavy images */}
      <ol className='space-y-0 md:hidden'>
        {STEPS.map(({ title, description }, index) => (
          <li key={index} className='relative flex gap-3 pb-5 last:pb-0'>
            {index < STEPS.length - 1 ? (
              <span aria-hidden className='absolute start-4 top-10 bottom-0 w-px bg-border' />
            ) : null}
            <div className='relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white'>
              {index + 1}
            </div>
            <div className='min-w-0 flex-1 pt-0.5'>
              <h4 className='text-sm font-bold'>{title}</h4>
              <p className='mt-1 text-xs leading-6 text-muted-foreground'>{description}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Desktop / tablet — original cards */}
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
