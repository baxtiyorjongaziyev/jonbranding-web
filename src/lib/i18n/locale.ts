import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';
import type { NextRequest } from 'next/server';
import { translatedBlogSlug } from './blog-slugs';

export const locales = ['uz', 'ru', 'en', 'zh'] as const;
export type Locale = typeof locales[number];
export const defaultLocale: Locale = 'uz';

export const localeNames: Record<Locale, string> = {
  en: 'English',
  ru: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439',
  uz: "O'zbekcha",
  zh: '\u4e2d\u6587',
};

export function getLocalePrefix(locale: Locale) {
  return locale === defaultLocale ? '' : `/${locale}`;
}

export function getLocalizedPath(locale: Locale, path = '') {
  const normalizedPath = !path || path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
  const localizedPath = `${getLocalePrefix(locale)}${normalizedPath}`;

  return localizedPath || '/';
}

/** Switch language without dropping the current page, filters or in-page destination. */
export function switchLocalePath(locale: Locale, pathname: string, search = '', hash = '') {
  const segments = pathname.split('/');
  const first = segments[1];
  const path = locales.includes(first as Locale) ? '/' + segments.slice(2).join('/') : pathname;
  const blog = /^\/blog\/([^/]+)\/?$/.exec(path);
  const localizedPath = blog ? `/blog/${translatedBlogSlug(locale, blog[1])}` : path;
  return getLocalizedPath(locale, localizedPath) + search + hash;
}

export function getLocalizedAbsoluteUrl(baseUrl: string, locale: Locale, path = '') {
  return `${baseUrl}${getLocalizedPath(locale, path)}`;
}

/** Stable alternate set for the locales that are actually indexable at a route. */
export function getAvailableLocaleAlternates(baseUrl: string, path: string, availableLocales: readonly Locale[]) {
  const ordered = locales.filter(locale => availableLocales.includes(locale));
  const xDefaultLocale = ordered[0];
  return Object.fromEntries([
    ...ordered.map(locale => [locale, getLocalizedAbsoluteUrl(baseUrl, locale, path)]),
    ...(xDefaultLocale ? [['x-default', getLocalizedAbsoluteUrl(baseUrl, xDefaultLocale, path)]] : []),
  ]) as Record<string, string>;
}

export function getLocaleAlternates(baseUrl: string, path = '') {
  return getAvailableLocaleAlternates(baseUrl, path, locales) as Record<Locale | 'x-default', string>;
}

export function getLocale(request: NextRequest): Locale {
  // 1. Cookie orqali foydalanuvchi tanlagan tilni tekshiramiz.
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
  if (cookieLocale && locales.includes(cookieLocale as Locale)) {
    return cookieLocale as Locale;
  }

  const country = (
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('x-country-code') ||
    request.headers.get('cf-ipcountry') ||
    request.headers.get('x-appengine-country')
  )?.toUpperCase();

  if (country === 'UZ') {
    return 'uz';
  }

  // 3. Brauzer til sozlamalaridan eng mos locale tanlanadi.
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));

  const languages = new Negotiator({ headers: negotiatorHeaders }).languages();

  try {
    return match(languages, [...locales], defaultLocale) as Locale;
  } catch (e) {
    return defaultLocale;
  }
}

export function setLocaleCookie(locale: Locale) {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}
