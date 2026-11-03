'use client';

import { useMemo, useState } from 'react';
import { Ellipsis, LogOut } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

import { cn } from '@/lib/utils';
import { Link, usePathname } from '@/i18n/navigation';
import { AUTH_LOGOUT_EVENT } from '@/lib/auth/events';
import { useUnreadMessageCount } from '@/queries/message';
import { useWalletInfo } from '@/queries/wallet';
import { PANEL_NAV_ITEMS } from '@/components/panel-nav-items';
import {
  BottomNavIcon,
  BottomNavItem,
  BottomNavLinkClass,
  BottomNavShell,
} from '@/components/mobile/bottom-nav-shell';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

function isPathActive(pathname: string, url: string) {
  if (url === '/wallets') {
    return pathname === '/wallets' || pathname.startsWith('/wallets/');
  }
  return pathname === url || pathname.startsWith(`${url}/`);
}

function navItem(url: string) {
  return PANEL_NAV_ITEMS.find(item => item.url === url)!;
}

export function PanelBottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { data: unreadCount = 0 } = useUnreadMessageCount();
  const { data: walletInfo } = useWalletInfo();
  const reduce = useReducedMotion();

  /** Both wallets empty → keep «درخواست» on primary; otherwise promote «فروشگاه» */
  const walletsEmpty = (walletInfo?.cash ?? 0) === 0 && (walletInfo?.credit ?? 0) === 0;

  const primaryUrls = useMemo(() => {
    const swapUrl = walletsEmpty ? '/requests' : '/shops';
    return ['/wallets', swapUrl, '/installments', '/messages'] as const;
  }, [walletsEmpty]);

  const primary = primaryUrls.map(navItem);
  const moreItems = PANEL_NAV_ITEMS.filter(item => {
    if ((primaryUrls as readonly string[]).includes(item.url)) return false;
    // When shops is on primary, requests lives in more (and vice versa via filter)
    return true;
  });

  const moreActive = moreItems.some(item => isPathActive(pathname, item.url));

  return (
    <BottomNavShell
      mode='panel'
      aria-label='منوی پنل'
      hideFrom='md'
      overlay={
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetContent
            side='bottom'
            className='max-h-[80dvh] rounded-t-2xl px-0 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] md:hidden'
          >
            <SheetHeader className='border-b border-border/70 px-4 pe-12 pb-3 text-start'>
              <SheetTitle>منوی بیشتر</SheetTitle>
            </SheetHeader>

            <div className='grid grid-cols-3 gap-2 px-4 pt-4'>
              {moreItems.map((item, i) => {
                const active = isPathActive(pathname, item.url);
                const badge = item.badgeKey === 'messages' ? unreadCount : 0;

                return (
                  <motion.div
                    key={item.url}
                    initial={reduce ? false : { opacity: 0, y: 18, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 28,
                      delay: reduce ? 0 : i * 0.04,
                    }}
                  >
                    <Link
                      href={item.url}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        'relative flex min-h-[5.5rem] flex-col items-center justify-center gap-2 rounded-2xl border px-2 py-3 text-center transition',
                        active
                          ? 'border-brand/40 bg-brand/10 text-brand'
                          : 'border-border/70 bg-card text-foreground hover:bg-muted',
                      )}
                    >
                      <item.icon className='size-6' strokeWidth={1.9} />
                      <span className='text-[11px] font-medium leading-4'>{item.title}</span>
                      {badge > 0 ? (
                        <span className='absolute end-2 top-2 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground'>
                          {badge > 9 ? '۹+' : badge}
                        </span>
                      ) : null}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            <div className='mt-4 border-t border-border/70 px-4 pt-4'>
              <button
                type='button'
                onClick={() => {
                  setMoreOpen(false);
                  dispatchEvent(AUTH_LOGOUT_EVENT);
                }}
                className='inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 text-sm font-semibold text-destructive'
              >
                <LogOut className='size-4' />
                خروج از حساب
              </button>
            </div>
          </SheetContent>
        </Sheet>
      }
    >
      {primary.map((item, index) => {
        const active = isPathActive(pathname, item.url);
        const badge = item.badgeKey === 'messages' ? unreadCount : 0;

        return (
          <BottomNavItem key={item.url} active={active} index={index}>
            <Link href={item.url} className={BottomNavLinkClass(active)}>
              <BottomNavIcon active={active}>
                <span className='relative'>
                  <item.icon className='size-5' strokeWidth={active ? 2.4 : 1.8} />
                  {badge > 0 ? (
                    <span className='absolute -start-1.5 -top-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground'>
                      {badge > 9 ? '۹+' : badge}
                    </span>
                  ) : null}
                </span>
              </BottomNavIcon>
              <span className='max-w-[4.5rem] truncate'>{item.shortTitle}</span>
            </Link>
          </BottomNavItem>
        );
      })}

      <BottomNavItem active={moreActive || moreOpen} index={primary.length}>
        <button
          type='button'
          onClick={() => setMoreOpen(true)}
          className={BottomNavLinkClass(moreActive || moreOpen)}
        >
          <BottomNavIcon active={moreActive || moreOpen}>
            <Ellipsis className='size-5' strokeWidth={moreActive || moreOpen ? 2.4 : 1.8} />
          </BottomNavIcon>
          <span>بیشتر</span>
        </button>
      </BottomNavItem>
    </BottomNavShell>
  );
}
