import { redirect } from '@/i18n/navigation';
import { getLoginRedirectHref } from '@/lib/auth/login-redirect';
import { isAuthenticated } from '@/lib/auth/server';
import { DashboardLayoutClient } from './layout-client';

export default async function DashboardLayout({ params, children }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;

  const authenticated = await isAuthenticated();
  if (!authenticated) {
    redirect({ locale, href: await getLoginRedirectHref(locale) });
  }

  return <DashboardLayoutClient children={children} />;
}
