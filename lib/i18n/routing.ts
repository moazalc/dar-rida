import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_COOKIE } from "@/lib/markets";
import { defaultLocale, isLocale, isRoutableLocale, isUnlocalizedPath, LOCALE_COOKIE, LOCALE_HEADER, PATH_HEADER } from "./config";
import { pickLocale } from "./negotiate";

/**
 * The shop's language lives in the address (/ar/collection). A prefixed path is
 * served by the un-prefixed page with the language passed in a header; a path
 * without one is redirected to the visitor's language, so old links keep working.
 * Returns null for paths that don't take a language.
 */
export function routeLocale(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  if (isUnlocalizedPath(pathname)) return null;

  const [, first = "", ...rest] = pathname.split("/");
  const restPath = `/${rest.join("/")}`.replace(/\/+$/, "") || "/";

  if (isLocale(first)) {
    // /en/admin, /ar/api/… and the like must not reach what the proxy hides or skips.
    if (restPath === "/admin" || restPath.startsWith("/admin/") || (restPath !== "/" && isUnlocalizedPath(restPath))) {
      const url = request.nextUrl.clone();
      url.pathname = "/__not-found";
      return NextResponse.rewrite(url, { status: 404 });
    }
    if (!isRoutableLocale(first)) {
      const url = request.nextUrl.clone();
      url.pathname = restPath === "/" ? `/${defaultLocale}` : `/${defaultLocale}${restPath}`;
      return NextResponse.redirect(url, 307);
    }
    const url = request.nextUrl.clone();
    url.pathname = restPath;
    const headers = new Headers(request.headers);
    headers.set(LOCALE_HEADER, first);
    headers.set(PATH_HEADER, restPath);
    return NextResponse.rewrite(url, { request: { headers } });
  }

  const locale = pickLocale({
    cookie: request.cookies.get(LOCALE_COOKIE)?.value,
    acceptLanguage: request.headers.get("accept-language"),
    country: request.cookies.get(COUNTRY_COOKIE)?.value,
  });
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  // The target depends on the visitor's cookie and browser languages.
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

/**
 * Lets a request through unchanged except for the x-dr-* headers, which only
 * the proxy may set: a browser sending its own must not pick the language.
 */
export function passThrough(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers);
  headers.delete(LOCALE_HEADER);
  headers.delete(PATH_HEADER);
  return NextResponse.next({ request: { headers } });
}
