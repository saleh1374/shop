import { NextResponse } from "next/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { requireAdminApi } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_FONT_SIZE = 3 * 1024 * 1024; // حداکثر ۳ مگابایت

const uploadAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 15;
const RATE_WINDOW = 60_000;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  if (uploadAttempts.size > 200) {
    for (const [k, v] of uploadAttempts.entries()) {
      if (now > v.resetAt) uploadAttempts.delete(k);
    }
  }
  const entry = uploadAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    uploadAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

function detectFontFormat(buf: Buffer, filename: string): { ext: string; format: string } | null {
  if (buf.length < 4) return null;
  const sig = buf.subarray(0, 4).toString("ascii");
  const lower = filename.toLowerCase();

  if (sig === "wOF2" || (lower.endsWith(".woff2") && sig === "wOF2")) {
    return { ext: "woff2", format: "woff2" };
  }
  if (sig === "wOFF") {
    return { ext: "woff", format: "woff" };
  }
  if (sig === "OTTO") {
    return { ext: "otf", format: "opentype" };
  }
  // TrueType magic bytes: 0x00 0x01 0x00 0x00 or 'true'
  if (
    (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) ||
    sig === "true"
  ) {
    return { ext: "ttf", format: "truetype" };
  }
  return null;
}

export async function POST(req: Request) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  if (!checkRateLimit(admin.id)) {
    return NextResponse.json({ error: "تعداد درخواست‌ها زیاد است. کمی صبر کنید." }, { status: 429 });
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json({ error: "درخواست غیرمجاز" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "درخواست غیرمجاز" }, { status: 403 });
    }
  }

  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "فایل فونتی ارسال نشده است" }, { status: 400 });
  }
  if (file.size > MAX_FONT_SIZE) {
    return NextResponse.json({ error: "حجم فایل فونت حداکثر ۳ مگابایت است" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const detected = detectFontFormat(buf, file.name);
  if (!detected) {
    return NextResponse.json(
      { error: "فرمت فونت معتبر نیست. فقط فایل‌های WOFF2، WOFF، TTF یا OTF پشتیبانی می‌شوند." },
      { status: 400 }
    );
  }

  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${detected.ext}`;
  const dir = join(process.cwd(), "public", "uploads", "fonts");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, filename), buf);

  const cleanLabel = file.name.replace(/\.[^/.]+$/, "").slice(0, 40) || "فونت اختصاصی";

  return NextResponse.json({
    url: `/uploads/fonts/${filename}`,
    format: detected.format,
    name: cleanLabel,
    sizeKb: Math.round((buf.length / 1024) * 10) / 10,
  });
}
