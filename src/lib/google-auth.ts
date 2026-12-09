import crypto from "crypto";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";

export interface GoogleUserInfo {
  sub: string;
  email: string;
  name: string;
  picture: string;
  email_verified: boolean;
}

export interface GoogleAuthConfig {
  enabled: boolean;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export async function getGoogleAuthConfig(requestOrigin?: string): Promise<GoogleAuthConfig> {
  const s = await getSettings();
  const dbEnabled = setting(s, "google_auth_enabled", "true") !== "false";
  const clientId = setting(s, "google_client_id", "").trim() || (process.env.GOOGLE_CLIENT_ID ?? "").trim();
  const clientSecret =
    setting(s, "google_client_secret", "").trim() || (process.env.GOOGLE_CLIENT_SECRET ?? "").trim();

  // اولویت با آدرس دامنه ثبت‌شده در تنظیمات؛ در محیط لوکال یا نبود تنظیم از origin درخواست استفاده می‌شود
  const configuredBase = setting(s, "store_url", "").trim();
  let baseUrl = configuredBase ? getSafeBaseUrl(s) : "";
  if (!baseUrl && requestOrigin) {
    try {
      const parsed = new URL(requestOrigin);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        baseUrl = parsed.origin;
      }
    } catch {
      baseUrl = "";
    }
  }
  if (!baseUrl) baseUrl = getSafeBaseUrl(s);

  return {
    enabled: dbEnabled && Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    redirectUri: `${baseUrl.replace(/\/+$/, "")}/api/auth/google/callback`,
  };
}

export async function isGoogleAuthConfigured(requestOrigin?: string): Promise<boolean> {
  const cfg = await getGoogleAuthConfig(requestOrigin);
  return cfg.enabled;
}

export function generatePkcePair(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function getGoogleAuthUrl(cfg: GoogleAuthConfig, state: string, codeChallenge: string): string {
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeCodeForTokens(
  cfg: GoogleAuthConfig,
  code: string,
  codeVerifier?: string
): Promise<{
  access_token: string;
  id_token: string;
  expires_in: number;
}> {
  const body = new URLSearchParams({
    code,
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    redirect_uri: cfg.redirectUri,
    grant_type: "authorization_code",
  });
  if (codeVerifier) {
    body.set("code_verifier", codeVerifier);
  }

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google token exchange failed: ${err}`);
  }

  return res.json();
}

export async function getGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch Google user info");
  }

  return res.json();
}
