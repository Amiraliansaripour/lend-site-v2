import Link from 'next/link';
import Image from 'next/image';

import type { Shop } from './shop-types';
import { getShopImageUrl } from '@/lib/shop-utils';

type ShopCardProps = {
  shop: Shop;
};

export function ShopCard({ shop }: ShopCardProps) {
  const shopImage = getShopImageUrl(shop.attachmentFilePath);

  return (
    <Link
      href={`/shops/${shop.id}`}
      className='border flex flex-col border-border rounded-lg h-[240px] w-full lg:h-[350px] max-w-80 mx-3 lg:mx-0 overflow-hidden hover:shadow-lg transition-shadow bg-card text-card-foreground'
    >
      <div className='flex-1 overflow-hidden pb-1 flex justify-center items-center relative'>
        <div className='absolute flex gap-2 top-3 right-3 z-10'>
          {(shop.status === 1 || shop.status === 2) && (
            <div className='text-xs bg-background/90 text-foreground h-6 w-16 rounded-2xl flex items-center justify-center shadow-sm border border-border'>
              حضوری
            </div>
          )}
          {(shop.status === 0 || shop.status === 2) && (
            <div className='text-xs bg-background/90 text-foreground h-6 w-16 rounded-2xl flex items-center justify-center shadow-sm border border-border'>
              آنلاین
            </div>
          )}
        </div>
        {shopImage ? (
          <Image
            className='w-full h-full object-cover'
            src={shopImage}
            alt={shop.name || 'فروشگاه'}
            width={320}
            height={240}
            unoptimized
          />
        ) : (
          <div className='w-full h-full bg-muted flex items-center justify-center text-muted-foreground'>
            بدون تصویر
          </div>
        )}
      </div>
      <div className='border-t border-border px-3 lg:px-9 py-[18px] flex justify-between'>
        <div className='font-bold text-foreground'>{shop.name}</div>
      </div>
    </Link>
  );
}

export function ShopCardSkeleton() {
  return (
    <div className='border flex flex-col border-border rounded-lg h-[240px] w-full lg:h-[350px] max-w-80 mx-3 lg:mx-0 animate-pulse bg-card'>
      <div className='flex-1 overflow-hidden pb-1 flex justify-center items-center relative bg-muted'>
        <div className='absolute flex gap-2 top-3 right-3'>
          <div className='h-6 w-16 bg-muted-foreground/20 rounded-2xl'></div>
          <div className='h-6 w-16 bg-muted-foreground/20 rounded-2xl'></div>
        </div>
        <div className='w-full h-full bg-muted'></div>
      </div>
      <div className='border-t border-border px-3 lg:px-9 py-[18px] flex justify-between'>
        <div className='h-5 bg-muted rounded w-32'></div>
      </div>
    </div>
  );
}

export function ShopListSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className='flex-1'>
      <div className='flex justify-center lg:justify-start flex-wrap gap-5 mb-16'>
        {Array.from({ length: count }).map((_, index) => (
          <ShopCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
