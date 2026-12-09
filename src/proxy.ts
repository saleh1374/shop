import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ACCOUNT = ["/account/login", "/account/register", "/account/reset-password"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = request.cookies.get("session")?.value;

  // صفحات عمومی حساب کاربری — نیاز به لاگین ندارن
  if (PUBLIC_ACCOUNT.includes(pathname)) {
    return NextResponse.next();
  }

  // مسیرهای نیازمند ورود
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/invoice")
  ) {
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = "/account/login";
      url.searchParams.set("next", pathname + search);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/checkout", "/checkout/:path*", "/payment/:path*", "/invoice/:path*"],
};
