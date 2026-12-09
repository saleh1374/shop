import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const ip = getClientIp(req);
    if (!checkRateLimit("product_view", ip, 30, 60_000)) {
      return NextResponse.json({ ok: true });
    }

    const { productId } = await req.json();
    if (!productId || typeof productId !== "string" || productId.length > 50) {
      return NextResponse.json({ error: "Invalid" }, { status: 400 });
    }
    await db.product.updateMany({
      where: { id: productId, active: true },
      data: { views: { increment: 1 } },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
