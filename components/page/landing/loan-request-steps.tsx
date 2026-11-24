'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';

import { cn } from '@/lib/utils';
import { SectionActions } from '@/components/mobile/section-actions';
import { StickyProgress } from '@/components/motion';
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
    title: 'خرید از فروشگاه‌ها',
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

function DesktopStickySteps() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start center', 'end center'],
  });

  useMotionValueEvent(scrollYProgress, 'change', v => {
    if (reduce) return;
    const next = Math.min(
      STEPS.length - 1,
      Math.floor(Math.min(Math.max(v, 0), 0.999) * STEPS.length),
    );
    setActive(next);
  });

  useEffect(() => {
    if (!reduce) return;
    setActive(0);
  }, [reduce]);

  const scrollToStep = (index: number) => {
    stepRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setActive(index);
  };

  return (
    <div
      ref={sectionRef}
      className='relative hidden md:grid md:grid-cols-[220px_1fr] md:gap-10 lg:gap-14'
    >
      <div className='sticky top-28 self-start'>
        <StickyProgress
          count={STEPS.length}
          activeIndex={active}
          labels={STEPS.map(s => s.title)}
          onSelect={scrollToStep}
        />
        <div className='mt-6 h-1 overflow-hidden rounded-full bg-border/70'>
          <motion.div
            className='h-full origin-right rounded-full bg-brand'
            style={{
              scaleX: reduce ? (active + 1) / STEPS.length : scrollYProgress,
            }}
          />
        </div>
      </div>

      <ol className='space-y-8 lg:space-y-12'>
        {STEPS.map(({ title, image, description }, index) => {
          const isActive = active === index;
          return (
            <li key={index}>
              <article
                ref={el => {
                  stepRefs.current[index] = el;
                }}
                className={cn(
                  'grid items-center gap-6 rounded-3xl border p-6 transition-all duration-500 lg:grid-cols-[1fr_200px] lg:p-8',
                  isActive
                    ? 'border-brand/30 bg-brand/[0.04] shadow-[0_20px_50px_-28px_color-mix(in_oklab,var(--brand)_35%,transparent)]'
                    : 'border-border/60 bg-card/60 opacity-70',
                )}
              >
                <div>
                  <span className='mb-3 inline-flex size-10 items-center justify-center rounded-xl border border-brand/40 text-sm font-bold tabular-nums text-brand'>
                    {index + 1}
                  </span>
                  <h4 className='text-lg font-bold'>{title}</h4>
                  <p className='mt-2 max-w-md text-sm leading-7 text-muted-foreground'>
                    {description}
                  </p>
                </div>
                <Image
                  src={image}
                  alt={title}
                  width={200}
                  height={200}
                  className={cn(
                    'mx-auto aspect-square w-36 transition duration-500 lg:w-44',
                    isActive ? 'scale-100 opacity-100' : 'scale-95 opacity-70',
                  )}
                />
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function LoanRequestSteps() {
  const { withBrand } = useSiteTemplate();

  return (
    <section className='container'>
      <hgroup className='mb-6 flex flex-col items-center gap-y-2 md:mb-12 md:gap-y-4'>
        <h3 className='text-center text-xl font-bold md:text-2xl'>
          {withBrand('مراحل دریافت اعتبار از کارالند')}
        </h3>
        <p className='hidden max-w-md text-center text-base leading-7 text-muted-foreground text-pretty md:block'>
          با طی کردن چند مرحله ساده، می‌توانید اعتبار مورد نیاز خود را به‌سرعت دریافت کنید و از
          مزایای خرید اعتباری بهره‌مند شوید.
        </p>
        <p className='text-center text-sm text-muted-foreground md:hidden'>
          ۴ مرحله ساده تا اعتبار
        </p>
      </hgroup>

      <MobileSteps />
      <DesktopStickySteps />
    </section>
  );
}
