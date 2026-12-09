import { db } from "@/lib/db";
import DiscountManager from "@/components/discount-manager";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  const discounts = await db.discountCode.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">مدیریت کدهای تخفیف</h1>
        <p className="text-xs text-slate-500 mt-0.5">ایجاد، ویرایش کامل، فعال/غیرفعال‌سازی سریع و پایش میزان استفاده</p>
      </div>
      <DiscountManager
        discounts={discounts.map((d) => ({
          id: d.id,
          code: d.code,
          type: d.type === "FIXED" ? "FIXED" : "PERCENT",
          value: d.value,
          maxAmount: d.maxAmount,
          minAmount: d.minAmount,
          usageLimit: d.usageLimit,
          usedCount: d.usedCount,
          expiresAt: d.expiresAt?.toISOString() ?? null,
          active: d.active,
        }))}
      />
    </div>
  );
}
