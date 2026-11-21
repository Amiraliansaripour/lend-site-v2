import {
  CalendarClock,
  CircleQuestionMark,
  FileText,
  MessagesSquare,
  ShieldCheck,
  ShoppingBasket,
  Store,
  User,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export type PanelNavItem = {
  title: string;
  shortTitle: string;
  url: string;
  icon: LucideIcon;
  badgeKey: 'messages' | null;
};

/** Full panel destinations (desktop sidebar + mobile "more" sheet) */
export const PANEL_NAV_ITEMS: PanelNavItem[] = [
  {
    title: 'کیف پول‌های من',
    shortTitle: 'کیف پول',
    url: '/wallets',
    icon: Wallet,
    badgeKey: null,
  },
  {
    title: 'درخواست های من',
    shortTitle: 'درخواست',
    url: '/requests',
    icon: FileText,
    badgeKey: null,
  },
  {
    title: 'اقساط من',
    shortTitle: 'اقساط',
    url: '/installments',
    icon: CalendarClock,
    badgeKey: null,
  },
  {
    title: 'اطلاعات من',
    shortTitle: 'پروفایل',
    url: '/profile',
    icon: User,
    badgeKey: null,
  },
  {
    title: 'ضمانت',
    shortTitle: 'ضمانت',
    url: '/guarantor',
    icon: ShieldCheck,
    badgeKey: null,
  },
  {
    title: 'راهنما و پشتیبانی',
    shortTitle: 'راهنما',
    url: '/help',
    icon: CircleQuestionMark,
    badgeKey: null,
  },
  {
    title: 'فروشگاه‌ها',
    shortTitle: 'فروشگاه',
    url: '/shops',
    icon: Store,
    badgeKey: null,
  },
  {
    title: 'سبد خرید',
    shortTitle: 'سبد',
    url: '/cart',
    icon: ShoppingBasket,
    badgeKey: null,
  },
  {
    title: 'صندوق پیام',
    shortTitle: 'پیام',
    url: '/messages',
    icon: MessagesSquare,
    badgeKey: 'messages',
  },
];

/**
 * Default primary tabs when both cash + credit balances are 0.
 * If either wallet has balance, `/requests` is swapped for `/shops` in PanelBottomNav.
 */
export const PANEL_BOTTOM_PRIMARY = [
  '/wallets',
  '/requests',
  '/installments',
  '/messages',
] as const;
