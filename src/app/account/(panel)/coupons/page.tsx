import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import CouponCopyCard from "@/components/coupon-copy-card";
import { TagIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AccountCouponsPage() {
  await requireUser("/account/coupons");
  const now = new Date();

  const allActive = await db.discountCode.findMany({
    where: {
      active: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: { createdAt: "desc" },
  });

  const validCoupons = allActive.filter((d) => d.usageLimit === null || d.usedCount < d.usageLimit);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">کدهای تخفیف فعال</h1>
        <p className="text-xs text-slate-500 mt-0.5">کد مورد نظر را کپی کنید و در سبد خرید یا تسویه‌حساب وارد نمایید</p>
      </div>

      {validCoupons.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <TagIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-700 text-sm">در حال حاضر کد تخفیف فعالی وجود ندارد</div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {validCoupons.map((d) => (
            <CouponCopyCard
              key={d.id}
              code={d.code}
              type={d.type}
              value={d.value}
              maxAmount={d.maxAmount}
              minAmount={d.minAmount}
              expiresAt={d.expiresAt?.toISOString() ?? null}
              remaining={d.usageLimit !== null ? Math.max(0, d.usageLimit - d.usedCount) : null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
