import Link from "next/link";
import { db } from "@/lib/db";
import { toFa, toToman, orderStatusLabel, tehranDateKey, tehranStartOfDay } from "@/lib/format";
import PrintButton from "@/components/print-button";

export const dynamic = "force-dynamic";

const RANGES = [7, 14, 30, 90] as const;

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days) as (typeof RANGES)[number]) ? Number(sp.days) : 30;
  const since = tehranStartOfDay(-(days - 1));
  const yearAgo = new Date();
  yearAgo.setMonth(yearAgo.getMonth() - 11);
  yearAgo.setDate(1);
  yearAgo.setHours(0, 0, 0, 0);

  const PAID_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;

  const [periodPaidOrders, yearPaidOrders, statusGroups, topProductsRaw, topCustomersRaw] = await Promise.all([
    db.order.findMany({
      where: { status: { in: [...PAID_STATUSES] }, createdAt: { gte: since } },
      select: { total: true, discount: true, shippingCost: true, paymentGateway: true, createdAt: true },
    }),
    db.order.findMany({
      where: { status: { in: [...PAID_STATUSES] }, createdAt: { gte: yearAgo } },
      select: { total: true, createdAt: true },
    }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
    db.orderItem.findMany({
      where: { order: { status: { in: [...PAID_STATUSES] } } },
      select: {
        productId: true,
        productName: true,
        price: true,
        quantity: true,
        product: { select: { category: { select: { name: true } } } },
      },
    }),
    db.order.groupBy({
      by: ["userId"],
      where: { userId: { not: null }, status: { in: [...PAID_STATUSES] } },
      _sum: { total: true },
      _count: { _all: true },
      orderBy: { _sum: { total: "desc" } },
      take: 6,
    }),
  ]);

  const periodRevenue = periodPaidOrders.reduce((s, o) => s + o.total, 0);
  const periodDiscounts = periodPaidOrders.reduce((s, o) => s + o.discount, 0);
  const periodShipping = periodPaidOrders.reduce((s, o) => s + o.shippingCost, 0);
  const periodCount = periodPaidOrders.length;
  const avgCart = periodCount > 0 ? Math.round(periodRevenue / periodCount) : 0;

  // تفکیک درگاه پرداخت
  const codTotal = periodPaidOrders.filter((o) => o.paymentGateway === "cod").reduce((s, o) => s + o.total, 0);
  const onlineTotal = periodRevenue - codTotal;

  // نمودار روزانه
  const dailyBuckets: { key: string; label: string; revenue: number; count: number }[] = [];
  for (let offset = -(days - 1); offset <= 0; offset++) {
    const d = new Date(Date.now() + offset * 86_400_000);
    dailyBuckets.push({
      key: tehranDateKey(d),
      label: new Intl.DateTimeFormat("fa-IR", { month: "short", day: "numeric", timeZone: "Asia/Tehran" }).format(d),
      revenue: 0,
      count: 0,
    });
  }
  const dayMap = new Map(dailyBuckets.map((b) => [b.key, b]));
  for (const o of periodPaidOrders) {
    const b = dayMap.get(tehranDateKey(o.createdAt));
    if (b) {
      b.revenue += o.total;
      b.count += 1;
    }
  }
  const maxDayRev = Math.max(1, ...dailyBuckets.map((b) => b.revenue));

  // نمودار ۱۲ ماهه (با ارتفاع واقعی ستون‌ها!)
  const months: { key: string; label: string; revenue: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("fa-IR", { month: "short" }).format(d);
    months.push({ key, label, revenue: 0 });
  }
  const monthMap = new Map(months.map((m) => [m.key, m]));
  for (const o of yearPaidOrders) {
    const k = `${o.createdAt.getFullYear()}-${String(o.createdAt.getMonth() + 1).padStart(2, "0")}`;
    const m = monthMap.get(k);
    if (m) m.revenue += o.total;
  }
  const maxMonthRev = Math.max(1, ...months.map((m) => m.revenue));

  // پرفروش‌ترین محصولات و دسته‌بندی‌ها
  const productAgg = new Map<string, { id: string | null; name: string; qty: number; rev: number }>();
  const categoryAgg = new Map<string, { name: string; qty: number; rev: number }>();
  for (const item of topProductsRaw) {
    const key = item.productId ?? item.productName;
    const prev = productAgg.get(key) ?? { id: item.productId, name: item.productName, qty: 0, rev: 0 };
    prev.qty += item.quantity;
    prev.rev += item.price * item.quantity;
    productAgg.set(key, prev);

    const catName = item.product?.category?.name ?? "بدون دسته‌بندی";
    const cPrev = categoryAgg.get(catName) ?? { name: catName, qty: 0, rev: 0 };
    cPrev.qty += item.quantity;
    cPrev.rev += item.price * item.quantity;
    categoryAgg.set(catName, cPrev);
  }
  const topProducts = Array.from(productAgg.values()).sort((a, b) => b.rev - a.rev).slice(0, 8);
  const topCategories = Array.from(categoryAgg.values()).sort((a, b) => b.rev - a.rev).slice(0, 6);

  // مشتریان برتر
  const customerIds = topCustomersRaw.map((c) => c.userId).filter(Boolean) as string[];
  const customerUsers =
    customerIds.length > 0
      ? await db.user.findMany({ where: { id: { in: customerIds } }, select: { id: true, name: true, email: true } })
      : [];
  const custMap = new Map(customerUsers.map((u) => [u.id, u]));

  const totalStatusCount = Math.max(1, statusGroups.reduce((s, g) => s + g._count._all, 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">گزارش‌های تحلیلی فروش</h1>
          <p className="text-xs text-slate-500 mt-0.5">محاسبه دقیق فقط بر اساس سفارش‌های قطعی (پرداخت‌شده، ارسال‌شده و تحویل‌شده)</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/admin/reports?days=${r}`}
              className={`px-3 py-2 rounded-xl text-xs font-bold ${
                days === r ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              {toFa(r)} روز اخیر
            </Link>
          ))}
          <PrintButton />
        </div>
      </div>

      {/* کارت‌های شاخص دوره */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">درآمد {toFa(days)} روز اخیر</div>
          <div className="text-base font-black text-indigo-700 mt-1">{toToman(periodRevenue)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">سفارش‌های موفق</div>
          <div className="text-xl font-black text-slate-900 mt-1">{toFa(periodCount)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">میانگین سبد خرید</div>
          <div className="text-base font-black text-emerald-700 mt-1">{toToman(avgCart)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">مجموع تخفیف‌ها</div>
          <div className="text-base font-black text-rose-600 mt-1">{toToman(periodDiscounts)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs text-slate-500">هزینه ارسال دریافتی</div>
          <div className="text-base font-black text-slate-800 mt-1">{toToman(periodShipping)}</div>
        </div>
      </div>

      {/* نمودار ۱۲ ماه اخیر (اصلاح‌شده با h-full) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5">
        <h2 className="font-black text-slate-900 text-sm mb-4">روند فروش ۱۲ ماه اخیر</h2>
        <div className="h-44 flex items-end gap-1.5 sm:gap-2.5">
          {months.map((m) => {
            const pct = m.revenue > 0 ? Math.max(6, Math.round((m.revenue / maxMonthRev) * 100)) : 2;
            return (
              <div key={m.key} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group">
                <div className="w-full flex-1 flex items-end">
                  <div
                    title={`${m.label}: ${toToman(m.revenue)}`}
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-t-lg transition ${m.revenue > 0 ? "bg-indigo-600 group-hover:bg-indigo-700" : "bg-slate-200"}`}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-500 truncate max-w-full">{m.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* نمودار روزانه + تفکیک وضعیت و درگاه */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-900 text-sm mb-4">جزئیات روزانه ({toFa(days)} روز اخیر)</h2>
          <div className="space-y-2 max-h-80 overflow-y-auto pl-1">
            {[...dailyBuckets].reverse().map((b) => {
              const pct = b.revenue > 0 ? Math.max(4, Math.round((b.revenue / maxDayRev) * 100)) : 0;
              return (
                <div key={b.key} className="flex items-center gap-2.5 text-xs">
                  <span className="w-16 text-slate-500 shrink-0">{b.label}</span>
                  <div className="flex-1 h-6 bg-slate-100 rounded-lg overflow-hidden">
                    {pct > 0 && <div style={{ width: `${pct}%` }} className="h-full bg-indigo-500 rounded-lg" />}
                  </div>
                  <span className="w-28 text-left font-bold text-slate-700 shrink-0">
                    {b.revenue > 0 ? toToman(b.revenue) : "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-black text-slate-900 text-sm">تفکیک روش پرداخت ({toFa(days)} روز)</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>پرداخت آنلاین</span>
                <strong className="text-indigo-700">{toToman(onlineTotal)}</strong>
              </div>
              <div className="flex justify-between">
                <span>پرداخت در محل</span>
                <strong className="text-emerald-700">{toToman(codTotal)}</strong>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-black text-slate-900 text-sm">توزیع وضعیت کل سفارش‌ها</h2>
            <div className="space-y-2.5">
              {statusGroups.map((g) => {
                const st = orderStatusLabel(g.status);
                const pct = Math.round((g._count._all / totalStatusCount) * 100);
                return (
                  <div key={g.status} className="text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="font-bold text-slate-700">{st.label}</span>
                      <span className="text-slate-500">{toFa(g._count._all)} ({toFa(pct)}٪)</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${pct}%` }} className="h-full bg-indigo-500 rounded-full" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* پرفروش‌ترین محصولات، دسته‌ها و مشتریان */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-3xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-900 text-sm mb-3">پرفروش‌ترین محصولات (بر اساس درآمد)</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {topProducts.map((p) => (
              <div key={p.name} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  {p.id ? (
                    <Link href={`/admin/products/${p.id}/edit`} className="font-bold text-slate-800 hover:text-indigo-600 block truncate">
                      {p.name}
                    </Link>
                  ) : (
                    <span className="font-bold text-slate-800 block truncate">{p.name}</span>
                  )}
                  <span className="text-[11px] text-slate-400">{toFa(p.qty)} عدد فروش</span>
                </div>
                <span className="font-black text-indigo-700 shrink-0">{toToman(p.rev)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-900 text-sm mb-3">فروش به تفکیک دسته‌بندی</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {topCategories.map((c) => (
              <div key={c.name} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-800">{c.name}</div>
                  <div className="text-[11px] text-slate-400">{toFa(c.qty)} کالا</div>
                </div>
                <span className="font-black text-emerald-700">{toToman(c.rev)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-900 text-sm mb-3">مشتریان برتر</h2>
          <div className="divide-y divide-slate-100 text-xs">
            {topCustomersRaw.map((c) => {
              const u = c.userId ? custMap.get(c.userId) : null;
              return (
                <div key={c.userId ?? "guest"} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    {u ? (
                      <Link href={`/admin/users/${u.id}`} className="font-bold text-slate-800 hover:text-indigo-600 block truncate">
                        {u.name}
                      </Link>
                    ) : (
                      <span className="font-bold text-slate-600">کاربر حذف‌شده</span>
                    )}
                    <span className="text-[11px] text-slate-400">{toFa(c._count._all)} سفارش</span>
                  </div>
                  <span className="font-black text-slate-900 shrink-0">{toToman(c._sum.total ?? 0)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
