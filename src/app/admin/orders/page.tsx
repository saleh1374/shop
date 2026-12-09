import Link from "next/link";
import { db } from "@/lib/db";
import { toFa, toToman, orderStatusLabel } from "@/lib/format";
import AdminOrdersTable, { AdminOrdersHeaderActions } from "@/components/admin-orders-client";
import { SearchIcon } from "@/components/icons";
import type { OrderStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

const STATUSES = ["ALL", "PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const PER_PAGE = 15;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; gateway?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status && STATUSES.includes(sp.status as (typeof STATUSES)[number]) ? sp.status : "ALL";
  const gateway = sp.gateway ?? "ALL";
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (activeStatus !== "ALL") where.status = activeStatus as OrderStatus;
  if (gateway !== "ALL") where.paymentGateway = gateway;
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q, mode: "insensitive" } },
      { trackingCode: { contains: q, mode: "insensitive" } },
    ];
  }

  const paidWhere: Record<string, unknown> = {
    ...where,
    ...(activeStatus === "ALL" ? { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } : {}),
  };

  const [orders, total, groups, filteredAgg] = await Promise.all([
    db.order.findMany({
      where,
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
    db.order.aggregate({ where: paidWhere, _sum: { total: true }, _count: { _all: true } }),
  ]);

  const countMap = Object.fromEntries(groups.map((g) => [g.status, g._count._all]));
  const grandTotalCount = groups.reduce((s, g) => s + g._count._all, 0);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const aggSum = filteredAgg._sum.total ?? 0;
  const aggCount = filteredAgg._count._all;
  const aggAvg = aggCount > 0 ? Math.round(aggSum / aggCount) : 0;

  const buildParams = (overrides: { status?: string; gateway?: string; q?: string; page?: number }) => {
    const params = new URLSearchParams();
    const st = overrides.status ?? activeStatus;
    const gw = overrides.gateway ?? gateway;
    const query = overrides.q ?? q;
    const p = overrides.page ?? 1;
    if (st !== "ALL") params.set("status", st);
    if (gw !== "ALL") params.set("gateway", gw);
    if (query) params.set("q", query);
    if (p > 1) params.set("page", String(p));
    return params.toString();
  };

  const exportQuery = buildParams({ page: 1 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">مدیریت سفارش‌ها ({toFa(total)})</h1>
          <p className="text-xs text-slate-500 mt-0.5">پیگیری، تغییر وضعیت دسته‌ای، ثبت کد رهگیری و خروجی کامل CSV</p>
        </div>
        <AdminOrdersHeaderActions exportQuery={exportQuery} />
      </div>

      {/* تب‌های وضعیت با شمارش دقیق */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUSES.map((s) => {
          const count = s === "ALL" ? grandTotalCount : countMap[s] ?? 0;
          const label = s === "ALL" ? "همه" : orderStatusLabel(s).label;
          const active = activeStatus === s;
          const qs = buildParams({ status: s, page: 1 });
          return (
            <Link
              key={s}
              href={qs ? `/admin/orders?${qs}` : "/admin/orders"}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                active ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{label}</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>
                {toFa(count)}
              </span>
            </Link>
          );
        })}
      </div>

      {/* فیلتر جستجو و روش پرداخت */}
      <form action="/admin/orders" method="get" className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center gap-2.5">
        {activeStatus !== "ALL" && <input type="hidden" name="status" value={activeStatus} />}
        <div className="relative flex-1 min-w-[200px]">
          <input
            name="q"
            defaultValue={q}
            placeholder="جستجو شماره سفارش، نام مشتری، موبایل یا کد رهگیری..."
            className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 text-xs"
          />
          <SearchIcon className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
        </div>
        <select name="gateway" defaultValue={gateway} className="h-10 px-3 rounded-xl border border-slate-200 text-xs bg-white">
          <option value="ALL">همه روش‌های پرداخت</option>
          <option value="simulation">پرداخت آنلاین</option>
          <option value="cod">پرداخت در محل</option>
        </select>
        <button type="submit" className="h-10 px-4 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800">
          فیلتر
        </button>
      </form>

      {/* خلاصه مالی دقیق فیلتر فعلی */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 text-xs">
          <div className="text-slate-500">تعداد سفارش‌های این فیلتر</div>
          <div className="text-lg font-black text-slate-900 mt-0.5">{toFa(total)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 text-xs">
          <div className="text-slate-500">جمع مبلغ (سفارش‌های معتبر)</div>
          <div className="text-lg font-black text-indigo-700 mt-0.5">{toToman(aggSum)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 text-xs">
          <div className="text-slate-500">میانگین مبلغ سفارش</div>
          <div className="text-lg font-black text-emerald-700 mt-0.5">{toToman(aggAvg)}</div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          سفارشی با این فیلتر یافت نشد.
        </div>
      ) : (
        <AdminOrdersTable
          key={`${page}-${activeStatus}-${gateway}-${q}`}
          orders={orders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            status: o.status,
            customerName: o.customerName,
            customerPhone: o.customerPhone,
            paymentGateway: o.paymentGateway,
            trackingCode: o.trackingCode,
            total: o.total,
            itemsCount: o._count.items,
            createdAt: o.createdAt.toISOString(),
          }))}
        />
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={`/admin/orders?${buildParams({ page: page - 1 })}`} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
              قبلی
            </Link>
          )}
          <span className="text-xs font-bold text-slate-500 px-2">
            صفحه {toFa(page)} از {toFa(pages)}
          </span>
          {page < pages && (
            <Link href={`/admin/orders?${buildParams({ page: page + 1 })}`} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
              بعدی
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
