'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { Calculator, Store } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

import { Link } from '@/i18n/navigation';
import { useSiteTemplate, type SiteTemplateImageKey } from '@/providers/site-template';
import { cn } from '@/lib/utils';

interface BannerProps {
  src?: string;
  mobileSrc?: string;
  imageKey?: SiteTemplateImageKey;
  mobileImageKey?: SiteTemplateImageKey;
  children?: React.ReactNode;
}

function HeroCtas({
  className,
  primaryClassName,
  secondaryClassName,
}: {
  className?: string;
  primaryClassName?: string;
  secondaryClassName?: string;
}) {
  return (
    <div className={cn('grid grid-cols-2 gap-2.5', className)}>
      <a
        href='#calculator'
        className={cn(
          'inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold transition active:scale-[0.99]',
          primaryClassName,
        )}
      >
        <Calculator className='size-4' />
        محاسبه اقساط
      </a>
      <Link
        href='/shops'
        className={cn(
          'inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl text-sm font-bold transition active:scale-[0.99]',
          secondaryClassName,
        )}
      >
        <Store className='size-4' />
        فروشگاه‌ها
      </Link>
    </div>
  );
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

  const heroRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const parallaxScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08]);
  const contentFade = useTransform(scrollYProgress, [0, 0.65], [1, reduce ? 1 : 0.2]);

  return (
    <div
      ref={heroRef}
      className='relative mb-8 max-w-full overflow-x-clip md:mb-20'
      data-landing-hero
    >
      {/* Desktop — full-bleed CMS plane with parallax depth (no overlays on artwork) */}
      {desktopSrc ? (
        <section className='relative hidden max-w-full overflow-hidden md:block'>
          <motion.div
            className='will-change-transform'
            style={{ y: parallaxY, scale: parallaxScale }}
          >
            <Image
              className='h-auto w-full max-w-full object-cover'
              src={desktopSrc}
              alt={`${brandName} banner`}
              width={1920}
              height={600}
              unoptimized
              priority
            />
          </motion.div>
        </section>
      ) : null}

      {/* Mobile: dedicated Res banner — full image, CTAs below */}
      {dedicatedMobileSrc ? (
        <section className='max-w-full overflow-x-clip md:hidden'>
          <div className='relative overflow-hidden'>
            <motion.div style={{ y: reduce ? 0 : parallaxY }}>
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
            </motion.div>
          </div>
          {isLandingHero ? (
            <div className='landing-atmosphere px-4 py-5'>
              <p className='mb-3 text-center text-sm font-bold text-foreground'>{brandName}</p>
              <HeroCtas
                primaryClassName='bg-primary text-primary-foreground shadow-sm'
                secondaryClassName='border border-border bg-background text-foreground'
              />
            </div>
          ) : null}
        </section>
      ) : (
        /* Mobile fallback when Res image is missing — composed hero */
        <section className='relative isolate block min-h-[68dvh] overflow-hidden md:hidden'>
          <motion.div className='absolute inset-0' style={{ y: parallaxY, scale: parallaxScale }}>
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
          </motion.div>
          <div
            aria-hidden
            className='absolute inset-0 bg-gradient-to-b from-black/45 via-brand/55 to-background'
          />

          <motion.div
            style={{ opacity: contentFade }}
            className='relative z-10 flex min-h-[68dvh] flex-col justify-end px-5 pb-8 pt-20'
          >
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
              <p className='mb-4 text-2xl font-bold text-white'>{brandName}</p>
            )}

            <h1 className='max-w-[14ch] text-[1.75rem] font-bold leading-snug tracking-tight text-white'>
              {withBrand('اعتبار خرید، سریع و آنلاین')}
            </h1>
            <p className='mt-2 max-w-[28ch] text-sm leading-6 text-white/85'>
              مبلغ را محاسبه کنید یا از فروشگاه‌های طرف قرارداد شروع کنید.
            </p>

            <HeroCtas
              className='mt-6'
              primaryClassName='bg-white text-brand'
              secondaryClassName='border border-white/40 bg-white/15 text-white backdrop-blur-sm'
            />
          </motion.div>
        </section>
      )}

      {children}
    </div>
  );
}
