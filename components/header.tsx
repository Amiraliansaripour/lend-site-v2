'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { User, LogIn } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Link, usePathname } from '@/i18n/navigation';
import { getUserInfo } from '@/lib/auth/client/user-info';
import { useSiteTemplate } from '@/providers/site-template';
import { ThemeToggle } from '@/components/theme-toggle';
import { CartHeaderButton } from '@/components/cart-header-button';

type Href = `/${string}`;

type NavItem = {
  title: string;
  href: Href;
};

const NAVBAR: NavItem[] = [
  { title: 'صفحه‌ اصلی', href: '/' },
  { title: 'دریافت اعتبار', href: '/requests' },
  { title: 'فروشگاه‌ها', href: '/shops' },
  { title: 'راهنما و پشتیبانی', href: '/help' },
  { title: 'ثبت نام فروشگاه‌ها', href: '/merchant-signup' },
];

const WITH_INVERTED_HEADERS = new Set<Href>(['/login']);

const mobileIconBtn =
  'inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border/80 bg-background/80 text-foreground/80 shadow-xs backdrop-blur-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40';

export function Header() {
  const pathname = usePathname() as Href;
  const inverted = WITH_INVERTED_HEADERS.has(pathname);
  const transparent = !inverted;
  const { brandName, getImageUrl } = useSiteTemplate();
  const logoUrl = getImageUrl(inverted ? 'darkLogo' : 'lightLogo') || getImageUrl('logo');

  const [visible, setVisible] = useState(true);
  const [hasScrolled, setHasScrolled] = useState(false);

  const deltaYRef = useRef(0);
  const scrollYRef = useRef(0);

  const isAuthenticated = !!getUserInfo();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setHasScrolled(y !== 0);
      deltaYRef.current += y - scrollYRef.current;
      scrollYRef.current = y;
      if (deltaYRef.current >= 150) {
        deltaYRef.current = 0;
        setVisible(false);
      } else if (deltaYRef.current <= -50) {
        deltaYRef.current = 0;
        setVisible(true);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const mobileGhost =
    transparent &&
    !hasScrolled &&
    'border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white';

  return (
    <header
      className={cn(
        'sticky inset-x-0 top-0 z-50 flex h-[58px] w-full items-center justify-between px-4 transition-[color,background-color,box-shadow,backdrop-filter,translate] duration-300 md:h-[78px] md:px-6 lg:px-10',
        inverted ? 'bg-muted font-medium text-brand' : 'absolute bg-transparent text-white',
        !inverted &&
          hasScrolled &&
          'bg-brand/95 shadow-[0_10px_30px_-18px_color-mix(in_oklab,var(--brand)_55%,transparent)] backdrop-blur-md',
        !visible && '-translate-y-full',
      )}
    >
      <div className='relative flex h-full w-full items-center justify-between'>
        <Link href='/' className='h-6 flex-shrink-0'>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={brandName}
              width={120}
              height={24}
              className='h-full w-auto'
              unoptimized
              priority
            />
          ) : null}
        </Link>

        <nav className='hidden gap-5 lg:flex'>
          {NAVBAR.map(item => (
            <NavLink key={item.href} {...item} transparent={transparent} />
          ))}
        </nav>

        <div className='hidden items-center gap-3 lg:flex'>
          <CartHeaderButton
            className={cn(
              transparent &&
                'border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white',
            )}
          />
          <ThemeToggle
            className={cn(
              transparent &&
                'border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white',
            )}
          />
          {!isAuthenticated ? (
            <Link
              href='/login'
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 transition-all',
                transparent
                  ? 'border-white text-white hover:bg-white/10'
                  : 'border-black text-black hover:bg-black/10 dark:border-border dark:text-foreground dark:hover:bg-muted',
              )}
            >
              <User size={18} />
              <span>ورود / ثبت نام</span>
            </Link>
          ) : (
            <Link
              href='/profile'
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border-2 px-4 py-2 transition-all',
                inverted
                  ? 'border-black text-black hover:bg-white/10 dark:border-border dark:text-foreground'
                  : 'border-white text-white hover:bg-white/10',
              )}
            >
              <User size={18} />
              <span>پروفایل</span>
            </Link>
          )}
        </div>

        <div className='flex items-center gap-1.5 lg:hidden'>
          <CartHeaderButton compact className={cn(mobileGhost)} />
          <ThemeToggle compact className={cn(mobileGhost)} />
          {!isAuthenticated ? (
            <Link href='/login' aria-label='ورود' className={cn(mobileIconBtn, mobileGhost)}>
              <LogIn className='size-3.5' />
            </Link>
          ) : (
            <Link href='/profile' aria-label='پروفایل' className={cn(mobileIconBtn, mobileGhost)}>
              <User className='size-3.5' />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({ title, href, transparent }: NavItem & { transparent: boolean }) {
  const pathname = usePathname();
  const isActive = href === pathname;

  return (
    <Link
      href={href}
      className={cn(
        'border-b-2 transition-all hover:font-medium',
        isActive ? 'border-current font-medium' : 'border-transparent hover:border-current',
        transparent
          ? isActive
            ? 'text-white'
            : 'text-gray-300 hover:text-white'
          : isActive
            ? 'text-brand'
            : 'text-muted-foreground hover:text-brand',
      )}
    >
      {title}
    </Link>
  );
}
