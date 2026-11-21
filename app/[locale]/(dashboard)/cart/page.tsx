'use client';

import { Suspense } from 'react';

import { Breadcrumbs, PageContainer } from '@/components/page-container';
import { PageContent } from '@/components/page-content';
import { CartWorkflowPage } from '@/components/page/cart/cart-workflow-page';

export default function CartPage() {
  const breadcrumbs: Breadcrumbs = [
    { label: 'کیف پول های من', href: '/wallets' },
    { label: 'سبد خرید', href: '/cart' },
  ];

  return (
    <PageContainer breadcrumbs={breadcrumbs}>
      <PageContent title='سبد خرید کاربر'>
        <Suspense
          fallback={
            <div className='py-16 text-center text-sm text-muted-foreground'>
              در حال بارگذاری سبد خرید...
            </div>
          }
        >
          <CartWorkflowPage />
        </Suspense>
      </PageContent>
    </PageContainer>
  );
}
