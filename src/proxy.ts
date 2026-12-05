import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';
import { isLocale, localeCookie, negotiateLocale } from './i18n/locale';
const intl = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const first = request.nextUrl.pathname.split('/')[1];
  if (isLocale(first)) {
    const response = intl(request);
    return response;
  }
  const preference = request.cookies.get(localeCookie)?.value;
  const locale = isLocale(preference)
    ? preference
    : negotiateLocale(request.headers.get('accept-language'));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === '/' ? '' : url.pathname}`;
  const response = NextResponse.redirect(url, 307);
  if (!isLocale(preference)) {
    response.cookies.set(localeCookie, locale, {
      path: '/',
      sameSite: 'lax',
      maxAge: 31536000,
      secure: request.nextUrl.protocol === 'https:',
    });
  }
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Vary', 'Cookie, Accept-Language');
  return response;
}
export const config = { matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'] };
