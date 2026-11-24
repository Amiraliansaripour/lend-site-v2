'use client';

import Image from 'next/image';

import { Link } from '@/i18n/navigation';
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useSiteTemplate } from '@/providers/site-template';

export function Footer() {
  const { brandName, email, phone, address, getImageUrl, withBrand } = useSiteTemplate();
  const logoUrl = getImageUrl('logo');
  const mailto = email ? `mailto:${email}` : undefined;
  const tel = phone ? `tel:${phone}` : undefined;

  return (
    <footer className='mt-6 border-t border-border/60 md:mt-10'>
      <section className='landing-atmosphere pb-10 pt-8 md:pb-14 md:pt-12'>
        <div className='container flex flex-col justify-between gap-x-6 gap-y-8 md:flex-row md:gap-y-10'>
          <section className='grid min-w-0 basis-1/3 gap-4 md:min-w-67.5'>
            <Link href='/'>
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={brandName}
                  width={200}
                  height={100}
                  className='w-40 md:w-52'
                  unoptimized
                />
              ) : (
                <span className='text-xl font-bold'>{brandName}</span>
              )}
            </Link>

            <p className='line-clamp-3 text-sm leading-7 text-balance text-muted-foreground md:line-clamp-none md:text-base'>
              {withBrand(
                'کارالند به دنبال آن است تا با بهره‌گیری از روندهای نوظهور در حوزه فناوری مالی و با اتکاء به تیمی مجرب، تجربه‌ای متفاوت از ارائه خدمات مالی برخط را برای کاربران خود رقم بزند. رسالت ما توانمندسازی افراد و کسب‌وکارها از طریق ارائه راه‌حل‌های وام‌دهی شفاف، سریع و امن، با تمرکز بر تسهیل دسترسی همگانی به خدمات مالی است.',
              )}
            </p>
          </section>

          <section className='basis-7/12 md:hidden'>
            <Accordion type='multiple' className='w-full'>
              <AccordionItem value='brand'>
                <AccordionTrigger className='text-sm font-bold'>{brandName}</AccordionTrigger>
                <AccordionContent>
                  <ul className='space-y-2 text-sm'>
                    <li>
                      <Link href='#about-us'>درباره ما</Link>
                    </li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value='guide'>
                <AccordionTrigger className='text-sm font-bold'>راهنمای مشتریان</AccordionTrigger>
                <AccordionContent>
                  <ul className='space-y-2 text-sm'>
                    <li>
                      <a href={tel || '#'}>راهنما و پشتیبانی</a>
                    </li>
                    <li>
                      <a href={mailto || '#'}>خرید اقساطی</a>
                    </li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value='contact'>
                <AccordionTrigger className='text-sm font-bold'>ارتباط با ما</AccordionTrigger>
                <AccordionContent>
                  <ul className='space-y-2 text-sm'>
                    {phone ? (
                      <li>
                        <a href={tel}>تلفن: {phone}</a>
                      </li>
                    ) : null}
                    {email ? (
                      <li>
                        <a href={mailto}>ایمیل: {email}</a>
                      </li>
                    ) : null}
                    {address ? <li>آدرس: {address}</li> : null}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>

          <section className='hidden basis-7/12 md:block'>
            <div className='grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-6 gap-y-8'>
              <section>
                <h5 className='font-bold'>{brandName}</h5>
                <nav className='text-sm'>
                  <ul className='mt-3 space-y-2'>
                    <li>
                      <Link href='#about-us'>درباره ما</Link>
                    </li>
                  </ul>
                </nav>
              </section>
              <section>
                <h5 className='font-bold'>راهنمای مشتریان</h5>
                <nav className='text-sm'>
                  <ul className='mt-3 space-y-2'>
                    <li>
                      <a href={tel || '#'}>راهنما و پشتیبانی</a>
                    </li>
                    <li>
                      <a href={mailto || '#'}>خرید اقساطی</a>
                    </li>
                  </ul>
                </nav>
              </section>
              <section>
                <h5 className='font-bold'>ارتباط با ما</h5>
                <nav className='text-sm'>
                  <ul className='mt-3 space-y-2'>
                    {phone ? (
                      <li>
                        <a href={tel}>تلفن: {phone}</a>
                      </li>
                    ) : null}
                    {email ? (
                      <li>
                        <a href={mailto}>ایمیل: {email}</a>
                      </li>
                    ) : null}
                    {address ? <li>آدرس: {address}</li> : null}
                  </ul>
                </nav>
              </section>
            </div>
            <div className='mt-12 flex justify-end'>
              <Card className='py-0'>
                <CardContent className='grid place-items-center p-3'>
                  <img src='#' alt='trust seal' className='size-20' />
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </section>

      <section className='bg-brand py-3 text-sm text-background'>
        <div className='container flex flex-wrap items-center justify-between gap-x-4 gap-y-2'>
          <div className='flex items-center gap-x-2'>
            <span className='-mb-1 text-lg'>&copy;</span>
            <span>{new Date().getFullYear()}</span>
            <p className='text-left text-xs rtl:text-right md:text-sm'>
              {withBrand('کلیه حقوق این سایت متعلق به کارالند می باشد.')}
            </p>
          </div>
          {email ? (
            <a href={mailto} className='-mb-1 text-xs md:text-sm'>
              {email}
            </a>
          ) : null}
        </div>
      </section>
    </footer>
  );
}
