import { NextResponse } from "next/server";
import { mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { requireUserApi } from "@/lib/auth";
import { optimizeImageToWebp } from "@/lib/image-optimizer";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const MAX_SIZE = 5 * 1024 * 1024;

function verifySameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "درخواست غیرمجاز" }, { status: 403 });
  }

  const user = await requireUserApi();
  if (!user) return NextResponse.json({ error: "لطفاً وارد حساب خود شوید" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "فایلی انتخاب نشده است" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "حداکثر حجم تصویر ورودی ۵ مگابایت است" }, { status: 400 });
  }

  try {
    const rawBuf = Buffer.from(await file.arrayBuffer());
    const optimized = await optimizeImageToWebp(rawBuf, "avatar");

    const current = await db.user.findUnique({ where: { id: user.id }, select: { image: true } });
    const filename = `${user.id}-${Date.now()}.webp`;
    const dir = join(process.cwd(), "public", "uploads", "avatars");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, filename), optimized.buffer);

    const url = `/uploads/avatars/${filename}`;
    await db.user.update({ where: { id: user.id }, data: { image: url } });

    if (current?.image && current.image.startsWith("/uploads/avatars/")) {
      try {
        unlinkSync(join(process.cwd(), "public", current.image));
      } catch {
        // ignore missing file
      }
    }

    return NextResponse.json({ url, format: "webp", sizeKb: Math.round((optimized.sizeBytes / 1024) * 10) / 10 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "فرمت تصویر مجاز نیست" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "درخواست غیرمجاز" }, { status: 403 });
  }

  const user = await requireUserApi();
  if (!user) return NextResponse.json({ error: "لطفاً وارد حساب خود شوید" }, { status: 401 });

  const current = await db.user.findUnique({ where: { id: user.id }, select: { image: true } });
  await db.user.update({ where: { id: user.id }, data: { image: null } });

  if (current?.image && current.image.startsWith("/uploads/avatars/")) {
    try {
      unlinkSync(join(process.cwd(), "public", current.image));
    } catch {
      // ignore
    }
  }

  return NextResponse.json({ ok: true });
}
