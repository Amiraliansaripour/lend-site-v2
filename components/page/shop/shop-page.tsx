import { Calculator } from '@/components/page/landing';
import { ShopBanner } from './shop-banner';
import { ShopSteps } from './shop-steps';
import { ShopCatalog } from './shop-catalog';
import type { Shop } from './shop-types';

type ShopPageProps = {
  shop: Shop;
};

export function ShopPage({ shop }: ShopPageProps) {
  return (
    <div className='w-full'>
      <ShopBanner shop={shop} />

      <div className='max-w-screen-2xl mx-auto px-4 py-8'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12'>
          <div className='bg-card text-card-foreground rounded-2xl shadow-md border border-border p-6'>
            <h2 className='text-xl font-bold mb-4 text-right text-foreground'>درباره فروشگاه</h2>
            <p className='text-muted-foreground text-right leading-7'>{shop.description}</p>
          </div>

          <div className='bg-card text-card-foreground rounded-2xl shadow-md border border-border p-6'>
            <h2 className='text-xl font-bold mb-4 text-right text-foreground'>اطلاعات تماس</h2>
            <div className='space-y-3 text-right'>
              {shop.phoneNumber && (
                <div className='flex items-center justify-end gap-2'>
                  <span className='text-foreground'>{shop.phoneNumber}</span>
                  <span className='text-muted-foreground'>:تلفن</span>
                </div>
              )}
              {shop.address && (
                <div className='flex items-start justify-end gap-2'>
                  <span className='text-foreground flex-1'>{shop.address}</span>
                  <span className='text-muted-foreground whitespace-nowrap'>:آدرس</span>
                </div>
              )}
              {shop.url && (
                <div className='flex items-center justify-end gap-2'>
                  <a
                    href={shop.url.startsWith('https://') ? shop.url : `https://${shop.url}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-blue-600 dark:text-blue-400 hover:underline'
                  >
                    {shop.url}
                  </a>
                  <span className='text-muted-foreground'>:وبسایت</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <ShopCatalog merchantId={shop.id} merchantName={shop.name} />

        <ShopSteps />
        <Calculator />
      </div>
    </div>
  );
}
