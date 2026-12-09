import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toFa, toToman, formatDate, orderStatusLabel } from "@/lib/format";
import { BoxIcon, SearchIcon, InvoiceIcon, CreditCardIcon } from "@/components/icons";
import type { OrderStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

const STATUSES = ["ALL", "PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const PER_PAGE = 10;

export default async function AccountOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const session = await requireUser("/account/orders");
  const sp = await searchParams;
  const activeStatus = sp.status && STATUSES.includes(sp.status as (typeof STATUSES)[number]) ? sp.status : "ALL";
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = { userId: session.id };
  if (activeStatus !== "ALL") where.status = activeStatus as OrderStatus;
  if (q) {
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { items: { some: { productName: { contains: q, mode: "insensitive" } } } },
    ];
  }

  const [orders, total, groups] = await Promise.all([
    db.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: { select: { images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.order.count({ where }),
    db.order.groupBy({
      by: ["status"],
      where: { userId: session.id },
      _count: { _all: true },
    }),
  ]);

  const countMap = Object.fromEntries(groups.map((g) => [g.status, g._count._all]));
  const allCount = groups.reduce((s, g) => s + g._count._all, 0);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const buildUrl = (overrides: { status?: string; q?: string; page?: number }) => {
    const params = new URLSearchParams();
    const st = overrides.status ?? activeStatus;
    const query = overrides.q ?? q;
    const p = overrides.page ?? 1;
    if (st !== "ALL") params.set("status", st);
    if (query) params.set("q", query);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/account/orders?${qs}` : "/account/orders";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">سفارش‌های من</h1>
          <p className="text-xs text-slate-500 mt-0.5">پیگیری وضعیت، پرداخت آنلاین، دانلود فاکتور و سفارش مجدد</p>
        </div>
        <form action="/account/orders" method="get" className="relative w-full sm:w-72">
          {activeStatus !== "ALL" && <input type="hidden" name="status" value={activeStatus} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="جستجو شماره سفارش یا نام کالا..."
            className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 bg-white text-xs"
          />
          <SearchIcon className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
        </form>
      </div>

      {/* تب‌های وضعیت */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUSES.map((s) => {
          const count = s === "ALL" ? allCount : countMap[s] ?? 0;
          const label = s === "ALL" ? "همه" : orderStatusLabel(s).label;
          const active = activeStatus === s;
          return (
            <Link
              key={s}
              href={buildUrl({ status: s, page: 1 })}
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

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <BoxIcon className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-700">سفارشی با این فیلتر یافت نشد</div>
          <Link href="/products" className="inline-block bg-indigo-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-indigo-700">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const st = orderStatusLabel(o.status);
            const totalQty = o.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <div key={o.id} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 hover:border-indigo-200 transition">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link href={`/account/orders/${o.id}`} className="font-black text-slate-900 text-sm hover:text-indigo-600">
                      سفارش #{toFa(o.orderNumber)}
                    </Link>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${st.color}`}>{st.label}</span>
                    <span className="text-xs text-slate-400">{formatDate(o.createdAt)}</span>
                  </div>
                  <div className="font-black text-sm text-indigo-700">{toToman(o.total)}</div>
                </div>

                <div className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {o.items.slice(0, 4).map((item) => {
                      const img = item.product?.images[0]?.url;
                      return (
                        <div key={item.id} className="relative w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/60" title={item.productName}>
                          {img ? (
                            <Image src={img} alt={item.productName} fill className="object-cover" sizes="48px" />
                          ) : (
                            <BoxIcon className="w-5 h-5 text-slate-400 m-3.5" />
                          )}
                        </div>
                      );
                    })}
                    {o.items.length > 4 && (
                      <span className="text-xs font-bold text-slate-500 px-2">+{toFa(o.items.length - 4)} مورد</span>
                    )}
                    <div className="text-xs text-slate-500 mr-1">
                      {toFa(totalQty)} کالا
                      {o.trackingCode && (
                        <span className="block text-indigo-600 font-bold mt-0.5" dir="ltr">
                          رهگیری: {o.trackingCode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {o.status === "PENDING" && (
                      <Link
                        href={`/payment/${o.id}`}
                        className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                      >
                        <CreditCardIcon className="w-4 h-4" />
                        پرداخت آنلاین
                      </Link>
                    )}
                    <Link
                      href={`/invoice/${o.orderNumber}`}
                      className="inline-flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition"
                    >
                      <InvoiceIcon className="w-4 h-4" />
                      فاکتور
                    </Link>
                    <Link
                      href={`/account/orders/${o.id}`}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                    >
                      مشاهده جزئیات
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* صفحه‌بندی */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          {page > 1 && (
            <Link href={buildUrl({ page: page - 1 })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold hover:bg-slate-50">
              قبلی
            </Link>
          )}
          <span className="text-xs text-slate-500 font-bold px-2">
            صفحه {toFa(page)} از {toFa(pages)}
          </span>
          {page < pages && (
            <Link href={buildUrl({ page: page + 1 })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold hover:bg-slate-50">
              بعدی
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
