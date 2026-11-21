'use client';

import Image from 'next/image';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { ThemeToggle } from '@/components/theme-toggle';
import { CartHeaderButton } from '@/components/cart-header-button';
import { PageEnter } from '@/components/motion/page-enter';
import { DirectionProvider } from '@radix-ui/react-direction';
import { Link } from '@/i18n/navigation';
import { useSiteTemplate } from '@/providers/site-template';

export function DashboardLayoutClient({ children }: { children: React.ReactNode }) {
  const { brandName, getImageUrl } = useSiteTemplate();
  const logoUrl = getImageUrl('logo') || getImageUrl('lightLogo');

  return (
    <DirectionProvider dir='rtl'>
      <SidebarProvider>
        <AppSidebar />

        <SidebarInset className='min-w-0'>
          <header className='sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-3 backdrop-blur-md md:h-12 md:px-4'>
            <div className='flex min-w-0 items-center gap-2'>
              {/* Mobile brand only — desktop collapse lives in PageContainer */}
              <Link
                href='/wallets'
                className='flex min-w-0 items-center gap-2 md:hidden'
                aria-label={brandName}
              >
                {logoUrl ? (
                  <Image
                    src={logoUrl}
                    alt={brandName}
                    width={96}
                    height={28}
                    className='h-7 w-auto max-w-[7rem] object-contain'
                    unoptimized
                  />
                ) : (
                  <span className='truncate text-sm font-bold text-brand'>{brandName}</span>
                )}
              </Link>
              <span className='hidden text-sm font-medium text-muted-foreground md:inline'>
                پنل کاربری
              </span>
            </div>
            <div className='flex items-center gap-1.5'>
              <CartHeaderButton compact />
              <ThemeToggle compact />
            </div>
          </header>

          <PageEnter className='min-w-0 overflow-x-hidden pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] md:pb-0'>
            <main>{children}</main>
          </PageEnter>
        </SidebarInset>
      </SidebarProvider>
    </DirectionProvider>
  );
}
