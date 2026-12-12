/**
 * Only follow redirects to paths inside this app. Stops "open redirect"
 * tricks such as /login?redirect=https://evil.example or //evil.example.
 */
export function safeRedirect(target: string | null, fallback = '/'): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return fallback;
  return target;
}
