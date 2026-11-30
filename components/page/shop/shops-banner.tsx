'use client';

import Image from 'next/image';

const shopBanner =
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/shop-banner-4BsDe9LfWiqiLmyDPuEMnnyu2GhYpC.jpg';

export function ShopsBanner() {
  return (
    <section
      className='store-banner relative isolate min-h-[260px] overflow-hidden bg-[#06263f] md:min-h-[390px]'
      aria-label='معرفی فروشگاه‌های آنلاین'
    >
      <Image
        src={shopBanner}
        alt='تصویر فروش آنلاین با تلفن همراه، سبد خرید و محصولات'
        fill
        priority
        unoptimized
        sizes='100vw'
        className='-z-20 object-cover object-left'
      />
      <div className='absolute inset-0 -z-10 bg-gradient-to-l from-[#031c32]/90 via-[#062a4e]/35 to-transparent' />
      <div className='mx-auto flex min-h-[260px] max-w-7xl items-center px-5 py-10 md:min-h-[390px] md:px-10'>
        <div className='max-w-lg text-white'>
          <span className='inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm backdrop-blur'>
            ویترین خرید هوشمند
          </span>
          <h1 className='mt-5 text-3xl leading-relaxed font-bold md:text-5xl'>
            فروشگاه‌هایی برای انتخاب‌های بهتر
          </h1>
          <p className='mt-3 max-w-md text-sm leading-7 text-white/80 md:text-base'>
            از میان فروشگاه‌های معتبر جست‌وجو کنید و تجربه خریدتان را با راهکارهای اعتباری لند کامل
            کنید.
          </p>
        </div>
      </div>
    </section>
  );
}
