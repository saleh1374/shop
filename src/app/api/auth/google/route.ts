import { NextResponse } from "next/server";
import { getGoogleAuthUrl, isGoogleAuthConfigured } from "@/lib/google-auth";
import { safeRedirectPath } from "@/lib/format";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(new URL("/account/login?error=google_not_configured", url.origin));
  }

  const state = crypto.randomBytes(32).toString("hex");
  const redirectTo = safeRedirectPath(url.searchParams.get("redirect"), "/account");

  const res = NextResponse.redirect(getGoogleAuthUrl(state));
  res.cookies.set("google_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  res.cookies.set("google_oauth_redirect", redirectTo, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return res;
}
