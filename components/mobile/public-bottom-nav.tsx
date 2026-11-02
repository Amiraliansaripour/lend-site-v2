'use client';

import { CircleHelp, ClipboardPen, CreditCard, Home, Store, User } from 'lucide-react';

import { Link, usePathname } from '@/i18n/navigation';
import { getUserInfo } from '@/lib/auth/client/user-info';
import {
  BottomNavIcon,
  BottomNavItem,
  BottomNavLinkClass,
  BottomNavShell,
} from '@/components/mobile/bottom-nav-shell';

export function PublicBottomNav() {
  const pathname = usePathname();
  const isAuthenticated = !!getUserInfo();
  const profileHref = isAuthenticated ? ('/profile' as const) : ('/login' as const);
  const profileActive =
    pathname.startsWith('/profile') ||
    pathname.startsWith('/wallets') ||
    pathname.startsWith('/login');

  const items = [
    {
      key: 'home',
      title: 'خانه',
      href: '/' as const,
      icon: Home,
      active: pathname === '/',
    },
    {
      key: 'credit',
      title: 'اعتبار',
      href: '/requests' as const,
      icon: CreditCard,
      active: pathname.startsWith('/requests'),
    },
    {
      key: 'shops',
      title: 'فروشگاه',
      href: '/shops' as const,
      icon: Store,
      active: pathname.startsWith('/shops'),
    },
    {
      key: 'help',
      title: 'راهنما',
      href: '/help' as const,
      icon: CircleHelp,
      active: pathname.startsWith('/help'),
    },
    {
      key: 'merchant',
      title: 'ثبت‌نام',
      href: '/merchant-signup' as const,
      icon: ClipboardPen,
      active: pathname.startsWith('/merchant-signup'),
    },
    {
      key: 'profile',
      title: isAuthenticated ? 'پروفایل' : 'ورود',
      href: profileHref,
      icon: User,
      active: profileActive,
    },
  ] as const;

  return (
    <BottomNavShell mode='public' aria-label='منوی پایین' hideFrom='lg'>
      {items.map((item, index) => (
        <BottomNavItem key={item.key} active={item.active} index={index}>
          <Link href={item.href} className={BottomNavLinkClass(item.active)}>
            <BottomNavIcon active={item.active}>
              <item.icon className='size-5 shrink-0' strokeWidth={item.active ? 2.4 : 1.8} />
            </BottomNavIcon>
            <span className='max-w-full truncate'>{item.title}</span>
          </Link>
        </BottomNavItem>
      ))}
    </BottomNavShell>
  );
}
