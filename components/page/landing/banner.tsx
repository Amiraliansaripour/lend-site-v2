'use client';

import Image from 'next/image';
import { Calculator, Store } from 'lucide-react';

import { Link } from '@/i18n/navigation';
import { useSiteTemplate, type SiteTemplateImageKey } from '@/providers/site-template';

interface BannerProps {
  src?: string;
  mobileSrc?: string;
  imageKey?: SiteTemplateImageKey;
  mobileImageKey?: SiteTemplateImageKey;
  children?: React.ReactNode;
}

export function Banner({
  src,
  mobileSrc,
  imageKey = 'homeBanner',
  mobileImageKey = 'homeBanner_Res',
  children,
}: BannerProps) {
  const { getImageUrl, brandName, withBrand } = useSiteTemplate();
  const desktopSrc = src || getImageUrl(imageKey);
  /** Dedicated mobile asset from API (e.g. homeBanner_Res) — not a desktop fallback */
  const dedicatedMobileSrc = mobileSrc || getImageUrl(mobileImageKey);
  const logoUrl = getImageUrl('lightLogo') || getImageUrl('logo');
  const isLandingHero = imageKey === 'homeBanner';

  return (
    <div className='relative mb-6 max-w-full overflow-x-clip md:mb-[70px]'>
      {/* Desktop — unchanged */}
      {desktopSrc ? (
        <Image
          className='hidden h-auto w-full max-w-full object-cover md:block'
          src={desktopSrc}
          alt={`${brandName} banner`}
          width={1920}
          height={600}
          unoptimized
          priority
        />
      ) : null}

      {/* Mobile: dedicated Res banner — full image, no crop / no text overlay on artwork */}
      {dedicatedMobileSrc ? (
        <section className='max-w-full overflow-x-clip md:hidden'>
          <Image
            className='block h-auto w-full max-w-full object-contain'
            src={dedicatedMobileSrc}
            alt={`${brandName} banner`}
            width={768}
            height={1200}
            unoptimized
            priority
            sizes='100%'
          />
          {isLandingHero ? (
            <div className='grid grid-cols-2 gap-2.5 px-4 py-4'>
              <a
                href='#calculator'
                className='inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-primary text-sm font-bold text-primary-foreground shadow-sm transition active:scale-[0.99]'
              >
                <Calculator className='size-4' />
                محاسبه اقساط
              </a>
              <Link
                href='/shops'
                className='inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-border bg-background text-sm font-bold text-foreground transition active:scale-[0.99]'
              >
                <Store className='size-4' />
                فروشگاه‌ها
              </Link>
            </div>
          ) : null}
        </section>
      ) : (
        /* Mobile fallback when Res image is missing — composed hero */
        <section className='relative isolate block min-h-[62dvh] md:hidden'>
          {desktopSrc ? (
            <Image
              className='absolute inset-0 size-full object-cover'
              src={desktopSrc}
              alt=''
              width={768}
              height={900}
              unoptimized
              priority
              aria-hidden
            />
          ) : (
            <div className='absolute inset-0 bg-brand' aria-hidden />
          )}
          <div
            aria-hidden
            className='absolute inset-0 bg-gradient-to-b from-black/45 via-brand/50 to-background'
          />

          <div className='relative z-10 flex min-h-[62dvh] flex-col justify-end px-5 pb-8 pt-20'>
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={brandName}
                width={140}
                height={36}
                className='mb-4 h-8 w-auto'
                unoptimized
                priority
              />
            ) : (
              <p className='mb-4 text-xl font-bold text-white'>{brandName}</p>
            )}

            <h1 className='max-w-[14ch] text-[1.65rem] font-bold leading-snug tracking-tight text-white'>
              {withBrand('اعتبار خرید، سریع و آنلاین')}
            </h1>
            <p className='mt-2 max-w-[28ch] text-sm leading-6 text-white/85'>
              مبلغ را محاسبه کنید یا از فروشگاه‌های طرف قرارداد شروع کنید.
            </p>

            <div className='mt-6 grid grid-cols-2 gap-2.5'>
              <a
                href='#calculator'
                className='inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-white text-sm font-bold text-brand transition active:scale-[0.99]'
              >
                <Calculator className='size-4' />
                محاسبه اقساط
              </a>
              <Link
                href='/shops'
                className='inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-white/40 bg-white/15 text-sm font-bold text-white backdrop-blur-sm transition active:scale-[0.99]'
              >
                <Store className='size-4' />
                فروشگاه‌ها
              </Link>
            </div>
          </div>
        </section>
      )}

      {children}
    </div>
  );
}
