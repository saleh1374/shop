import { db } from "@/lib/db";

const CACHE_TTL = 60_000;
let cache: { data: Record<string, string>; at: number } | null = null;

const EPHEMERAL_PREFIXES = ["login_fail:", "reset_token:", "reset_rate:", "otp_code:", "otp_rate:"];

export async function getSettings(): Promise<Record<string, string>> {
  if (cache && Date.now() - cache.at < CACHE_TTL) return cache.data;
  const rows = await db.setting.findMany();
  const data: Record<string, string> = {};
  for (const r of rows) {
    if (EPHEMERAL_PREFIXES.some((p) => r.key.startsWith(p))) continue;
    data[r.key] = r.value;
  }
  cache = { data, at: Date.now() };
  return data;
}

export async function setSetting(key: string, value: string) {
  await db.setting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
  cache = null;
}

export function clearSettingsCache() {
  cache = null;
}

export function setting(s: Record<string, string>, key: string, fallback = "") {
  return s[key]?.trim() || fallback;
}

export function getSafeBaseUrl(s: Record<string, string>): string {
  const raw = setting(s, "store_url", process.env.STORE_URL || "http://localhost:3000");
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.origin;
    }
  } catch {
    // fallback below
  }
  return "http://localhost:3000";
}
