/** Dashboard / panel route prefixes (locale-stripped pathname) */
export const PANEL_ROUTE_PREFIXES = [
  '/wallets',
  '/profile',
  '/installments',
  '/guarantor',
  '/messages',
  '/requests',
  '/cards',
  '/cart',
  '/dashboard',
  '/CallBack',
] as const;

export function isPanelPath(pathname: string): boolean {
  return PANEL_ROUTE_PREFIXES.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}
