import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForTokens, getGoogleUserInfo, getGoogleAuthConfig } from "@/lib/google-auth";
import { createSession } from "@/lib/auth";
import { mergeGuestCartToUser } from "@/lib/cart";
import { notify, notifyAdmins } from "@/lib/notify";
import { safeRedirectPath } from "@/lib/format";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cfg = await getGoogleAuthConfig(url.origin);

  if (!cfg.enabled) {
    return NextResponse.redirect(new URL("/account/login?error=google_not_configured", url.origin));
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  const store = await cookies();
  const savedState = store.get("google_oauth_state")?.value;
  const savedVerifier = store.get("google_oauth_verifier")?.value;
  const redirectTo = safeRedirectPath(store.get("google_oauth_redirect")?.value, "/account");

  store.delete("google_oauth_state");
  store.delete("google_oauth_verifier");
  store.delete("google_oauth_redirect");

  if (error || !code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(new URL("/account/login?error=google_auth_failed", url.origin));
  }

  try {
    const tokens = await exchangeCodeForTokens(cfg, code, savedVerifier);
    const googleUser = await getGoogleUserInfo(tokens.access_token);

    if (!googleUser.email_verified || !googleUser.email) {
      return NextResponse.redirect(new URL("/account/login?error=email_not_verified", url.origin));
    }

    const email = googleUser.email.trim().toLowerCase();

    let user = await db.user.findFirst({
      where: {
        OR: [{ googleId: googleUser.sub }, { email }],
      },
      select: { id: true, name: true, role: true, googleId: true, isBanned: true, image: true, tokenVersion: true },
    });

    if (user?.isBanned) {
      return NextResponse.redirect(new URL("/account/login?error=account_banned", url.origin));
    }

    if (user) {
      if (!user.googleId || (!user.image && googleUser.picture)) {
        await db.user.update({
          where: { id: user.id },
          data: {
            googleId: user.googleId ?? googleUser.sub,
            image: user.image ?? googleUser.picture,
          },
        });
      }
    } else {
      const displayName = (googleUser.name || email.split("@")[0]).trim().slice(0, 80);
      user = await db.user.create({
        data: {
          name: displayName,
          email,
          googleId: googleUser.sub,
          image: googleUser.picture || null,
        },
        select: { id: true, name: true, role: true, googleId: true, isBanned: true, image: true, tokenVersion: true },
      });

      await notify(
        user.id,
        "خوش آمدید 👋",
        "حساب کاربری شما با جیمیل با موفقیت ساخته شد. برای ارسال سریع سفارش‌ها، شماره موبایل و آدرس خود را در پروفایل تکمیل کنید.",
        "WELCOME"
      );
      await notifyAdmins(
        "عضویت جدید با جیمیل 👤",
        `کاربر «${displayName}» (${email}) از طریق حساب گوگل عضو فروشگاه شد.`,
        "INFO"
      );
    }

    await mergeGuestCartToUser(user.id);
    await createSession(user.id, user.role, user.tokenVersion);

    return NextResponse.redirect(new URL(redirectTo, url.origin));
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(new URL("/account/login?error=google_auth_failed", url.origin));
  }
}
