'use client';

import { useMemo } from 'react';

import Image from 'next/image';
import { CheckCircle2, MapPin, Store, Zap } from 'lucide-react';

import { useSiteTemplate } from '@/providers/site-template';
import { StaggerChildren, StaggerItem } from '@/components/motion';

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
      <StaggerChildren as='ul' className='grid grid-cols-2 gap-2.5'>
        {MOBILE_FEATURES.map(({ title, description, icon: Icon }) => (
          <StaggerItem
            key={title}
            as='li'
            className='flex flex-col gap-2 rounded-2xl border border-border/60 bg-card/80 p-3.5 backdrop-blur-sm'
          >
            <span className='flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand'>
              <Icon className='size-4' />
            </span>
            <div className='min-w-0'>
              <h4 className='text-[13px] font-bold leading-5'>{title}</h4>
              <p className='mt-0.5 text-[11px] leading-5 text-muted-foreground'>{description}</p>
            </div>
          </StaggerItem>
        ))}
      </StaggerChildren>
    </div>
  );
}

function WhyUsDesktop({ slides }: { slides: Slide[] }) {
  return (
    <div className='hidden lg:block'>
      <StaggerChildren as='section' className='flex gap-4'>
        {slides.map(({ title, description, image }, index) => (
          <StaggerItem
            key={index}
            as='article'
            className='stack group h-80 flex-1 overflow-hidden rounded-2xl transition-all duration-500 ease-out hover:grow-[1.45]'
          >
            {image ? (
              <Image
                width={350}
                height={350}
                alt={title}
                src={image}
                unoptimized
                className='inset-0 h-80 w-full object-cover transition duration-700 group-hover:scale-[1.04]'
              />
            ) : (
              <div className='inset-0 h-80 w-full bg-brand/15' aria-hidden />
            )}
            <div className='inset-0 z-10 flex h-80 w-full items-end bg-gradient-to-t from-black/75 via-black/25 to-transparent p-5 opacity-90 transition-opacity group-hover:opacity-100'>
              <hgroup className='flex translate-y-1 flex-col gap-2 text-white transition duration-500 group-hover:translate-y-0'>
                <h4 className='text-lg font-bold'>{title}</h4>
                <p className='max-w-56 text-sm leading-7 text-white/85 text-pretty opacity-0 transition duration-500 group-hover:opacity-100'>
                  {description}
                </p>
              </hgroup>
            </div>
          </StaggerItem>
        ))}
      </StaggerChildren>
    </div>
  );
}

export function WhyUs() {
  const { withBrand } = useSiteTemplate();
  const slides = useWhyUsSlides();

  return (
    <section className='container max-w-full overflow-x-clip'>
      <hgroup className='mb-6 flex flex-col items-center gap-y-2 md:mb-12 md:gap-y-4'>
        <h3 className='text-center text-xl font-bold md:text-2xl'>{withBrand('چرا کارالند؟')}</h3>
        <p className='hidden max-w-xl text-center text-base leading-7 text-muted-foreground text-pretty md:block'>
          {withBrand(
            'در کارالند مسیر دریافت اعتبار بانکی به شکلی ساده، سریع و شفاف طراحی شده تا همه بتوانند بدون پیچیدگی‌های رایج بانکی از آن استفاده کنند.',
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
