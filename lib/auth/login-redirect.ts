import { headers } from 'next/headers';

import { buildLoginPath } from '@/lib/auth/callback-url';
import { isLocale } from '@/i18n/routing';

/** Resolve a post-login return path from proxy-set request headers. */
export async function getLoginRedirectHref(locale: string): Promise<string> {
  const headerStore = await headers();
  const pathname = headerStore.get('x-pathname');
  const search = headerStore.get('x-search') ?? '';

  if (!pathname) return buildLoginPath(null);

  const [maybeLocale, ...pathSegments] = pathname.split('/').filter(Boolean);
  const localePath =
    isLocale(maybeLocale) && maybeLocale === locale && pathSegments.length
      ? `/${pathSegments.join('/')}`
      : null;

  return buildLoginPath(localePath ? `${localePath}${search}` : null);
}
