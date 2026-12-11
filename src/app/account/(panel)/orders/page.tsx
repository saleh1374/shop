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
          <h1 className="t-section-title t-ink">سفارش‌های من</h1>
          <p className="text-xs t-muted mt-0.5">پیگیری وضعیت، پرداخت آنلاین، دانلود فاکتور و سفارش مجدد</p>
        </div>
        <form action="/account/orders" method="get" className="relative w-full sm:w-72">
          {activeStatus !== "ALL" && <input type="hidden" name="status" value={activeStatus} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="جستجو شماره سفارش یا نام کالا..."
            className="w-full h-10 pr-9 pl-3 t-btn border t-border t-surface t-ink text-xs"
          />
          <SearchIcon className="w-4 h-4 t-muted absolute right-3 top-1/2 -translate-y-1/2" />
        </form>
      </div>

      {/* تب‌های وضعیت */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATUSES.map((s) => {
          const count = s === "ALL" ? allCount : countMap[s] ?? 0;
          const label = s === "ALL" ? "همه" : orderStatusLabel(s).label;
          const active = activeStatus === s;
          return (
            <Link
              key={s}
              href={buildUrl({ status: s, page: 1 })}
              className={`px-3.5 py-2 t-btn text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
                active ? "t-brand-bg border-transparent" : "t-surface t-border t-muted hover:text-[var(--ink)]"
              }`}
            >
              <span>{label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  active ? "bg-white/20" : "t-surface-alt t-ink"
                }`}
              >
                {toFa(count)}
              </span>
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <div className="t-card p-12 text-center space-y-3">
          <BoxIcon className="w-12 h-12 t-muted opacity-40 mx-auto" />
          <div className="font-bold t-ink">سفارشی با این فیلتر یافت نشد</div>
          <Link href="/products" className="t-cta-btn t-cta-primary text-xs">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const st = orderStatusLabel(o.status);
            const totalQty = o.items.reduce((s, i) => s + i.quantity, 0);
            return (
              <div key={o.id} className="t-card p-4 sm:p-5 hover:border-[var(--brand)] transition">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b t-border">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link href={`/account/orders/${o.id}`} className="font-black t-ink text-sm hover:opacity-75">
                      سفارش #{toFa(o.orderNumber)}
                    </Link>
                    <span className={`px-2.5 py-0.5 t-badge text-[11px] font-bold ${st.color}`}>{st.label}</span>
                    <span className="text-xs t-muted">{formatDate(o.createdAt)}</span>
                  </div>
                  <div className="font-black text-sm t-brand-text">{toToman(o.total)}</div>
                </div>

                <div className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {o.items.slice(0, 4).map((item) => {
                      const img = item.product?.images[0]?.url;
                      return (
                        <div
                          key={item.id}
                          className="relative w-12 h-12 t-img-frame t-surface-alt overflow-hidden shrink-0 border t-border"
                          title={item.productName}
                        >
                          {img ? (
                            <Image src={img} alt={item.productName} fill className="object-cover" sizes="48px" />
                          ) : (
                            <BoxIcon className="w-5 h-5 t-muted m-3.5" />
                          )}
                        </div>
                      );
                    })}
                    {o.items.length > 4 && (
                      <span className="text-xs font-bold t-muted px-2">+{toFa(o.items.length - 4)} مورد</span>
                    )}
                    <div className="text-xs t-muted mr-1">
                      {toFa(totalQty)} کالا
                      {o.trackingCode && (
                        <span className="block t-brand-text font-bold mt-0.5" dir="ltr">
                          رهگیری: {o.trackingCode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {o.status === "PENDING" && (
                      <Link
                        href={`/payment/${o.id}`}
                        className="inline-flex items-center gap-1 t-brand-bg text-xs font-bold px-3.5 py-2 t-btn transition"
                      >
                        <CreditCardIcon className="w-4 h-4" />
                        پرداخت آنلاین
                      </Link>
                    )}
                    <Link
                      href={`/invoice/${o.orderNumber}`}
                      className="inline-flex items-center gap-1 border t-border t-surface hover:bg-[var(--surface-alt)] t-ink text-xs font-bold px-3 py-2 t-btn transition"
                    >
                      <InvoiceIcon className="w-4 h-4" />
                      فاکتور
                    </Link>
                    <Link
                      href={`/account/orders/${o.id}`}
                      className="t-accent-soft text-xs font-bold px-3.5 py-2 t-btn hover:opacity-85 transition"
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

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          {page > 1 && (
            <Link href={buildUrl({ page: page - 1 })} className="px-3.5 py-2 t-btn border t-border t-surface t-ink text-xs font-bold hover:opacity-80">
              قبلی
            </Link>
          )}
          <span className="text-xs t-muted font-bold px-2">
            صفحه {toFa(page)} از {toFa(pages)}
          </span>
          {page < pages && (
            <Link href={buildUrl({ page: page + 1 })} className="px-3.5 py-2 t-btn border t-border t-surface t-ink text-xs font-bold hover:opacity-80">
              بعدی
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
