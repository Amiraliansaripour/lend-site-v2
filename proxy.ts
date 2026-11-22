import { NextRequest, NextResponse } from 'next/server';

import createMiddleware from 'next-intl/middleware';

import { routing, isLocale } from '@/i18n/routing';

// * constants
import { ACCESS_TOKEN_KEY } from '@/lib/auth/constants/cookies';
import { isPanelPath } from '@/lib/panel-routes';

const SENTRY_TUNNEL_PATH = '/monitoring';

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Same-origin Sentry tunnel must not be locale-prefixed (HTTPS page → HTTP ingest).
  if (pathname === SENTRY_TUNNEL_PATH || pathname.startsWith(`${SENTRY_TUNNEL_PATH}/`)) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);
  requestHeaders.set('x-search', request.nextUrl.search);
  const requestWithPath = new NextRequest(request, { headers: requestHeaders });

  const i18nProxy = createMiddleware(routing);
  const response = i18nProxy(requestWithPath);

  const [maybeLocale, ...pathSegments] = pathname.split('/').filter(Boolean);

  if (isLocale(maybeLocale)) {
    const localePath = pathSegments.length ? `/${pathSegments.join('/')}` : '/';

    if (!isPanelPath(localePath)) return response;

    const accessToken = request.cookies.get(ACCESS_TOKEN_KEY)?.value;
    if (accessToken !== undefined) return response;

    const callBackUrl = `${localePath}${request.nextUrl.search}`;
    const loginUrl = new URL(`/${maybeLocale}/login`, request.url);
    loginUrl.searchParams.set('callBackUrl', callBackUrl);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  // Keep next-intl off the Sentry tunnel. Next 16 runs this file as proxy.ts.
  matcher: '/((?!api|trpc|_next|_vercel|monitoring|.*\\..*).*)',
};
