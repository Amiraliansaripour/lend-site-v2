'use client';

import Image from 'next/image';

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
  mobileImageKey,
  children,
}: BannerProps) {
  const { getImageUrl, brandName, withBrand } = useSiteTemplate();
  const desktopSrc = src || getImageUrl(imageKey);
  const resolvedMobileSrc =
    mobileSrc || (mobileImageKey ? getImageUrl(mobileImageKey) : '') || desktopSrc;
  const logoUrl = getImageUrl('lightLogo') || getImageUrl('logo');

  return (
    <div className='relative mb-8 overflow-hidden md:mb-[70px]'>
      {/* Desktop — original */}
      {desktopSrc ? (
        <Image
          className='hidden h-auto w-full object-cover md:block'
          src={desktopSrc}
          alt={`${brandName} banner`}
          width={1920}
          height={600}
          unoptimized
          priority
        />
      ) : null}

      {/* Mobile — brand-first hero, one CTA */}
      <section className='relative isolate block min-h-[68dvh] md:hidden'>
        {resolvedMobileSrc ? (
          <Image
            className='absolute inset-0 size-full object-cover'
            src={resolvedMobileSrc}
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

        <div className='relative z-10 flex min-h-[68dvh] flex-col justify-end px-5 pb-9 pt-20'>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={brandName}
              width={140}
              height={36}
              className='mb-5 h-8 w-auto'
              unoptimized
              priority
            />
          ) : (
            <p className='mb-5 text-xl font-bold text-white'>{brandName}</p>
          )}

          <h1 className='max-w-[13ch] text-[1.7rem] font-bold leading-snug tracking-tight text-white'>
            {withBrand('اعتبار خرید، سریع و آنلاین')}
          </h1>
          <p className='mt-2.5 max-w-[26ch] text-sm leading-7 text-white/85'>
            {withBrand('در چند دقیقه درخواست دهید و از فروشگاه‌های طرف قرارداد خرید کنید.')}
          </p>

          <a
            href='#calculator'
            className='mt-7 inline-flex h-12 w-full items-center justify-center rounded-2xl bg-white text-sm font-bold text-brand transition active:scale-[0.99]'
          >
            محاسبه اقساط
          </a>
        </div>
      </section>

      {children}
    </div>
  );
}
