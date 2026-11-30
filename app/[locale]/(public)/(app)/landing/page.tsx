import { redirect } from '@/i18n/navigation';
import { getLocale } from 'next-intl/server';

export default async function LandingPage() {
  const locale = await getLocale();
  redirect({ locale, href: '/' });
}
