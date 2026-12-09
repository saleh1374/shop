import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings, setting } from "@/lib/settings";
import { toFa } from "@/lib/format";
import AdminInventoryClient from "@/components/admin-inventory-client";

export const dynamic = "force-dynamic";

export default async function AdminInventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter } = await searchParams;
  const activeFilter = filter ?? "alerts";
  const s = await getSettings();
  const lowThreshold = Math.max(1, Number(setting(s, "low_stock_threshold", "3")) || 3);

  const where =
    activeFilter === "out"
      ? { stock: 0 }
      : activeFilter === "low"
      ? { stock: { gt: 0, lte: lowThreshold } }
      : activeFilter === "all"
      ? {}
      : { stock: { lte: lowThreshold } };

  const [items, outCount, lowCount, allCount] = await Promise.all([
    db.product.findMany({
      where,
      select: {
        id: true,
        name: true,
        sku: true,
        price: true,
        salePrice: true,
        stock: true,
        lowStockThreshold: true,
        active: true,
      },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 100,
    }),
    db.product.count({ where: { stock: 0 } }),
    db.product.count({ where: { stock: { gt: 0, lte: lowThreshold } } }),
    db.product.count(),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">مدیریت سریع موجودی و قیمت</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          ویرایش مستقیم موجودی انبار، قیمت و وضعیت فعال بدون ورود به صفحه هر محصول
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "alerts", label: `هشدار موجودی (${toFa(outCount + lowCount)})` },
          { key: "out", label: `ناموجود (${toFa(outCount)})` },
          { key: "low", label: `موجودی کم ≤ ${toFa(lowThreshold)} (${toFa(lowCount)})` },
          { key: "all", label: `همه کالاها (${toFa(allCount)})` },
        ].map((t) => (
          <Link
            key={t.key}
            href={t.key === "alerts" ? "/admin/inventory" : `/admin/inventory?filter=${t.key}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
              activeFilter === t.key
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-emerald-600 font-bold">
          کالایی در این دسته یافت نشد ✓
        </div>
      ) : (
        <AdminInventoryClient items={items} />
      )}
    </div>
  );
}
