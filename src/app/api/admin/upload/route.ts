import { NextResponse } from "next/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { requireAdminApi } from "@/lib/auth";
import { optimizeImageToWebp, type ImagePreset } from "@/lib/image-optimizer";

export const dynamic = "force-dynamic";

const ALLOWED_FOLDERS: Record<string, ImagePreset> = {
  products: "product",
  categories: "category",
  banners: "banner",
  branding: "logo",
};
const MAX_SIZE = 10 * 1024 * 1024; // حداکثر ۱۰ مگابایت ورودی، سپس به WebP سبک تبدیل می‌شود

const uploadAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 30;
const RATE_WINDOW = 60_000;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  if (uploadAttempts.size > 500) {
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

export async function POST(req: Request) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  if (!checkRateLimit(admin.id)) {
    return NextResponse.json({ error: "تعداد درخواست‌ها زیاد است. لطفاً کمی صبر کنید." }, { status: 429 });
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
  const folderRaw = String(form.get("folder") ?? "products").trim();
  const folder = folderRaw in ALLOWED_FOLDERS ? folderRaw : "products";
  const preset = ALLOWED_FOLDERS[folder];

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "فایلی ارسال نشده است" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "حجم فایل ورودی حداکثر ۱۰ مگابایت است" }, { status: 400 });
  }

  try {
    const rawBuf = Buffer.from(await file.arrayBuffer());
    const optimized = await optimizeImageToWebp(rawBuf, preset);

    const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
    const dir = join(process.cwd(), "public", "uploads", folder);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, filename), optimized.buffer);

    return NextResponse.json({
      url: `/uploads/${folder}/${filename}`,
      format: "webp",
      width: optimized.width,
      height: optimized.height,
      sizeKb: Math.round((optimized.sizeBytes / 1024) * 10) / 10,
    });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message || "فایل انتخابی تصویر معتبر نیست" },
      { status: 400 }
    );
  }
}
