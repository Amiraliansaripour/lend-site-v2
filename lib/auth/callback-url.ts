/** Relative in-app paths only — blocks open redirects. */
export function getSafeCallbackUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;

  let value = raw;
  try {
    value = decodeURIComponent(raw);
  } catch {
    return null;
  }

  if (!value.startsWith('/') || value.startsWith('//')) return null;
  if (value === '/login' || value.startsWith('/login?')) return null;

  return value;
}

export function buildLoginPath(callbackUrl?: string | null): string {
  const safe = getSafeCallbackUrl(callbackUrl ?? null);
  if (!safe) return '/login';
  return `/login?callBackUrl=${encodeURIComponent(safe)}`;
}
