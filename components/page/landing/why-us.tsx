'use client';

import { useMemo } from 'react';

import Image from 'next/image';
import { CheckCircle2, MapPin, Store, Zap } from 'lucide-react';

import { useSiteTemplate } from '@/providers/site-template';
import { SectionActions } from '@/components/mobile/section-actions';

import FirstWhyUs from '@/assets/images/slider-1.png';
import SecondWhyUs from '@/assets/images/slider-2.png';
import FourthWhyUs from '@/assets/images/slider-4.png';

const MOBILE_FEATURES = [
  { title: 'بدون نیاز به ضامن', description: 'فقط با یک برگ چک صیادی', icon: CheckCircle2 },
  { title: 'فرآیند سریع', description: 'چند مرحلهٔ کاملاً آنلاین', icon: Zap },
  { title: 'فروشگاه‌های متنوع', description: 'خرید کالا و خدمات اقساطی', icon: Store },
  { title: 'سراسر ایران', description: 'بدون مراجعه حضوری', icon: MapPin },
] as const;

type Slide = {
  title: string;
  description: string;
  image: string;
};

function useWhyUsSlides(): Slide[] {
  const { getImageUrl } = useSiteTemplate();
  const slide3 = getImageUrl('slide_3');

  return useMemo(
    () => [
      {
        title: 'بدون نیاز به ضامن',
        description: 'دریافت اعتبار خرید تنها با ارائه یک برگ چک صیادی',
        image: typeof FirstWhyUs === 'string' ? FirstWhyUs : FirstWhyUs.src,
      },
      {
        title: 'فرآیند سریع و آسان',
        description: 'تنها طی بیست دقیقه با طی چند مرحله کاملا آنلاین',
        image: typeof SecondWhyUs === 'string' ? SecondWhyUs : SecondWhyUs.src,
      },
      {
        title: 'تنوع بالای فروشگاه‌ها',
        description: 'خرید انواع کالاها و خدمات از گسترده بالای فروشگاه های اینترنتی',
        image: slide3,
      },
      {
        title: 'بدون محدودیت جغرافیایی',
        description: 'امکان ثبت درخواست و خرید از هر نقطه ایران',
        image: typeof FourthWhyUs === 'string' ? FourthWhyUs : FourthWhyUs.src,
      },
    ],
    [slide3],
  );
}

function WhyUsMobile() {
  return (
    <div className='block lg:hidden'>
      <ul className='grid grid-cols-2 gap-2.5'>
        {MOBILE_FEATURES.map(({ title, description, icon: Icon }) => (
          <li
            key={title}
            className='flex flex-col gap-2 rounded-2xl border border-border/70 bg-card p-3.5'
          >
            <span className='flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand'>
              <Icon className='size-4' />
            </span>
            <div className='min-w-0'>
              <h4 className='text-[13px] font-bold leading-5'>{title}</h4>
              <p className='mt-0.5 text-[11px] leading-5 text-muted-foreground'>{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function WhyUsDesktop({ slides }: { slides: Slide[] }) {
  return (
    <div className='hidden lg:block'>
      <section className='flex space-between gap-4'>
        {slides.map(({ title, description, image }, index) => (
          <article
            key={index}
            className='h-72 stack flex-1 hover:grow-[1.5] transition-all ease-in-out overflow-hidden rounded-xl'
          >
            {image ? (
              <Image
                width={350}
                height={350}
                alt='banner'
                src={image}
                unoptimized
                className='h-72 w-full inset-0 object-cover'
              />
            ) : null}
            <div className='h-72 w-full inset-0 bg-black/15 backdrop-blur-sm text-white z-10 opacity-0 hover:opacity-100 transition-opacity p-4'>
              <hgroup className='flex flex-col items-center justify-center gap-3 size-full'>
                <h4 className='text-lg font-bold'>{title}</h4>
                <p className='max-w-52 text-center leading-7 text-pretty'>{description}</p>
              </hgroup>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export function WhyUs() {
  const { withBrand } = useSiteTemplate();
  const slides = useWhyUsSlides();

  return (
    <section className='container max-w-full overflow-x-clip'>
      <hgroup className='mb-5 flex flex-col items-center gap-y-2 md:mb-10 md:gap-y-4'>
        <h3 className='text-center text-xl font-semibold md:text-lg'>
          {withBrand('چرا کارالند؟')}
        </h3>
        {/* Long copy only on desktop — mobile stays scan-friendly */}
        <p className='hidden max-w-xl text-center text-base leading-7 text-pretty md:block'>
          {withBrand(
            'در کارالند مسیر دریافت اعتبار بانکی به شکلی ساده، سریع و شفاف طراحی شده تا همه بتوانند بدون پیچیدگی‌های رایج بانکی از آن استفاده کنند. از لحظه ثبت درخواست تا خرید از فروشگاه‌های طرف قرارداد، تمام مراحل به ‌صورت آنلاین، در هر نقطه از ایران و بدون نیاز به مراجعه حضوری انجام می‌شود.',
          )}
        </p>
        <p className='max-w-sm text-center text-sm leading-6 text-muted-foreground md:hidden'>
          اعتبار آنلاین، بدون مراجعه حضوری
        </p>
      </hgroup>

      <WhyUsMobile />
      <WhyUsDesktop slides={slides} />
    </section>
  );
}
