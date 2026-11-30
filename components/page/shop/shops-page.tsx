'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpLeft, BadgePercent, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { getShopImageUrl } from '@/lib/shop-utils';
import { ShopsBanner } from './shops-banner';
import { ShopsFilters } from './shops-filters';
import { ShopsMobileFilters } from './shops-mobile-filters';
import { ShopsList } from './shops-list';
import type { HomeCategory, Shop, ShopType } from './shop-types';

type ShopsPageProps = {
  shops: Shop[];
  totalPages: number;
  page: number;
  isLoading?: boolean;
  isFetching?: boolean;
  categories?: HomeCategory[];
  isCategoriesLoading?: boolean;
  selectedType: ShopType;
  selectedCategories: string[];
  onTypeChange: (type: ShopType) => void;
  onCategoriesChange: (categories: string[]) => void;
  onPageChange: (page: number) => void;
};

export function ShopsPage({
  shops,
  totalPages,
  page,
  isLoading,
  isFetching,
  categories = [],
  isCategoriesLoading,
  selectedType,
  selectedCategories,
  onTypeChange,
  onCategoriesChange,
  onPageChange,
}: ShopsPageProps) {
  const listShellRef = useRef<HTMLDivElement>(null);
  const featuredTrackRef = useRef<HTMLDivElement>(null);
  const minHeightRef = useRef(0);

  const scrollFeatured = (direction: -1 | 1) => {
    featuredTrackRef.current?.scrollBy({ left: direction * -340, behavior: 'smooth' });
  };

  // Lock list shell height while refetching so a shorter result set cannot
  // collapse the document and clamp window scroll up to the banner.
  useEffect(() => {
    const el = listShellRef.current;
    if (!el) return;

    if (isFetching) {
      minHeightRef.current = Math.max(minHeightRef.current, el.offsetHeight);
      el.style.minHeight = `${minHeightRef.current}px`;
      return;
    }

    const scrollY = window.scrollY;
    el.style.minHeight = '';
    minHeightRef.current = el.offsetHeight;
    window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
    requestAnimationFrame(() => {
      window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
    });
  }, [isFetching, shops]);

  return (
    <div className='w-full'>
      <ShopsBanner />

      <div className='store-discovery mx-auto max-w-7xl px-4 pt-9 md:px-8 md:pt-12'>
        <div className='mb-6 flex items-end justify-between gap-4'>
          <div>
            <p className='mb-2 inline-flex items-center gap-2 text-sm font-bold text-cyan-800'>
              <Sparkles className='size-4' /> ویترین لند
            </p>
            <h2 className='text-2xl font-bold text-slate-950 md:text-3xl'>
              خریدت را از اینجا شروع کن
            </h2>
          </div>
          <div className='hidden gap-2 sm:flex'>
            <button
              type='button'
              aria-label='فروشگاه‌های قبلی'
              onClick={() => scrollFeatured(-1)}
              className='landing-arrow'
            >
              <ArrowRight className='size-5' />
            </button>
            <button
              type='button'
              aria-label='فروشگاه‌های بعدی'
              onClick={() => scrollFeatured(1)}
              className='landing-arrow'
            >
              <ArrowLeft className='size-5' />
            </button>
          </div>
        </div>

        {categories.length > 0 && (
          <div className='mb-7 flex gap-2 overflow-x-auto pb-2'>
            {categories.slice(0, 8).map(category => (
              <button
                key={category.id}
                type='button'
                onClick={() =>
                  onCategoriesChange(
                    selectedCategories.includes(category.id)
                      ? selectedCategories.filter(id => id !== category.id)
                      : [...selectedCategories, category.id],
                  )
                }
                aria-pressed={selectedCategories.includes(category.id)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-sm transition',
                  selectedCategories.includes(category.id)
                    ? 'border-cyan-900 bg-cyan-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-700 hover:text-cyan-900',
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {shops.length > 0 ? (
          <div
            ref={featuredTrackRef}
            className='store-featured-track flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4'
            aria-label='فروشگاه‌های منتخب'
          >
            {shops.slice(0, 8).map((shop, index) => {
              const image = getShopImageUrl(
                shop.attachmentFilePath ||
                  shop.attachmentBannerFilePath ||
                  shop.attachmentThumbnailFilePath,
              );
              return (
                <Link
                  key={shop.id}
                  href={`/shops/${shop.id}`}
                  className='store-featured-card group relative flex h-56 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl bg-slate-900 p-5 text-white md:h-64 md:p-6'
                >
                  {image && (
                    <Image
                      src={image}
                      alt={shop.name}
                      fill
                      unoptimized
                      sizes='320px'
                      className='absolute inset-0 object-cover transition duration-500 group-hover:scale-105'
                    />
                  )}
                  <div className='absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/15 to-transparent' />
                  <span className='absolute right-4 top-4 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs backdrop-blur'>
                    {index === 0 ? 'پیشنهاد لند' : 'فروشگاه منتخب'}
                  </span>
                  <div className='relative'>
                    <h3 className='text-lg font-bold'>{shop.name}</h3>
                    <span className='mt-2 inline-flex items-center gap-2 text-sm text-white/80'>
                      مشاهده محصولات <ArrowUpLeft className='size-4' />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className='store-promo-card mb-1 flex flex-col justify-between gap-6 rounded-3xl p-6 md:flex-row md:items-center md:p-8'>
            <div>
              <span className='inline-flex items-center gap-2 text-sm font-bold text-cyan-800'>
                <BadgePercent className='size-4' /> فرصت‌های تازه خرید
              </span>
              <h3 className='mt-3 text-xl font-bold text-slate-950'>
                پیشنهاد مناسب خودت را پیدا کن
              </h3>
              <p className='mt-2 max-w-lg text-sm leading-6 text-slate-600'>
                دسته‌بندی‌ها را مرور کن و از میان فروشگاه‌های معتبر انتخاب کن.
              </p>
            </div>
            <span className='shrink-0 rounded-full border border-cyan-950/10 bg-white/70 px-5 py-3 text-sm font-semibold text-cyan-950'>
              فروشگاه‌های آنلاین و حضوری
            </span>
          </div>
        )}

        <div className='store-promo-strip mt-6 flex flex-col items-start justify-between gap-4 rounded-3xl p-5 md:flex-row md:items-center md:px-8 md:py-6'>
          <div>
            <p className='text-sm font-bold text-cyan-800'>یک خرید، انتخاب‌های بیشتر</p>
            <p className='mt-1 text-sm text-slate-600'>
              پیشنهادهای تازه را در میان فروشگاه‌های همکار پیدا کنید.
            </p>
          </div>
          <Link
            href='/'
            className='inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-900'
          >
            با لند بیشتر آشنا شو <ArrowLeft className='size-4' />
          </Link>
        </div>
      </div>

      <div className='max-w-screen-2xl mx-auto px-4 py-8'>
        <div className='block lg:hidden mb-6'>
          <ShopsMobileFilters
            categories={categories}
            isCategoriesLoading={isCategoriesLoading}
            selectedType={selectedType}
            selectedCategories={selectedCategories}
            onTypeChange={onTypeChange}
            onCategoriesChange={onCategoriesChange}
          />
        </div>

        <div className='flex gap-6 items-start'>
          <div className='hidden lg:block'>
            <ShopsFilters
              categories={categories}
              isCategoriesLoading={isCategoriesLoading}
              selectedType={selectedType}
              selectedCategories={selectedCategories}
              onTypeChange={onTypeChange}
              onCategoriesChange={onCategoriesChange}
            />
          </div>

          <div
            ref={listShellRef}
            className={cn(
              'min-w-0 flex-1 transition-opacity',
              isFetching && !isLoading && 'opacity-70',
            )}
          >
            <ShopsList
              shops={shops}
              totalPages={totalPages}
              page={page}
              isLoading={isLoading}
              onPageChange={onPageChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
