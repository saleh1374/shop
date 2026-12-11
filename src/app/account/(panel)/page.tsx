import Link from "next/link";
import Image from "next/image";
import { requireUser, getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toFa, toToman, formatDate, orderStatusLabel } from "@/lib/format";
import RecentlyViewedRail from "@/components/recently-viewed-rail";
import {
  BoxIcon,
  HeartIcon,
  CommentIcon,
  MoneyIcon,
  MapPinIcon,
  SettingsIcon,
  BellIcon,
  TicketIcon,
  AlertIcon,
  CreditCardIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AccountDashboardPage() {
  const session = await requireUser("/account");
  const [
    user,
    recentOrders,
    statusGroups,
    paidSum,
    wishlistCount,
    reviewsCount,
    openTickets,
    defaultAddress,
    recentNotifications,
    pendingOnlineOrder,
  ] = await Promise.all([
    getCurrentUser(),
    db.order.findMany({
      where: { userId: session.id },
      include: {
        items: {
          include: {
            product: { select: { images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 } } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.order.groupBy({
      by: ["status"],
      where: { userId: session.id },
      _count: { _all: true },
    }),
    db.order.aggregate({
      where: { userId: session.id, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { total: true },
    }),
    db.wishlistItem.count({ where: { userId: session.id } }),
    db.review.count({ where: { userId: session.id } }),
    db.supportTicket.count({ where: { userId: session.id, status: { in: ["OPEN", "ANSWERED"] } } }),
    db.address.findFirst({ where: { userId: session.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
    db.notification.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    db.order.findFirst({
      where: { userId: session.id, status: "PENDING" },
      orderBy: { createdAt: "desc" },
      select: { id: true, orderNumber: true, total: true },
    }),
  ]);

  const statusMap = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));
  const totalOrders = statusGroups.reduce((s, g) => s + g._count._all, 0);
  const totalSpent = paidSum._sum.total ?? 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* بنر خوش‌آمدگویی هماهنگ با رنگ برند فروشگاه */}
      <div
        className="p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4 border"
        style={{
          backgroundColor: "var(--brand)",
          color: "var(--brand-fg)",
          borderColor: "var(--brand)",
          borderRadius: "var(--radius-card)",
        }}
      >
        <div>
          <h1 className="t-section-title">سلام {user?.name} عزیز 👋</h1>
          <p className="text-xs sm:text-sm opacity-85 mt-1">
            عضویت از {user?.createdAt ? formatDate(user.createdAt) : "امروز"} — سفارش‌ها، آدرس‌ها و تیکت‌های شما در یک نگاه
          </p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Link
            href="/products"
            className="flex-1 sm:flex-none text-center t-btn font-bold text-xs px-3.5 py-2 transition hover:opacity-90"
            style={{ backgroundColor: "var(--brand-fg)", color: "var(--brand)" }}
          >
            ادامه خرید
          </Link>
          <Link
            href="/account/tickets"
            className="flex-1 sm:flex-none text-center t-btn font-bold text-xs px-3.5 py-2 border transition hover:opacity-85"
            style={{ borderColor: "color-mix(in srgb, var(--brand-fg) 35%, transparent)" }}
          >
            ثبت تیکت پشتیبانی
          </Link>
        </div>
      </div>

      {/* هشدار سفارش در انتظار پرداخت */}
      {pendingOnlineOrder && (
        <div className="bg-amber-500/10 border border-amber-500/30 t-btn p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 t-btn bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
              <CreditCardIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold t-ink text-sm">
                سفارش #{toFa(pendingOnlineOrder.orderNumber)} در انتظار پرداخت است
              </div>
              <div className="text-xs t-muted mt-0.5">
                مبلغ قابل پرداخت: {toToman(pendingOnlineOrder.total)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/payment/${pendingOnlineOrder.id}`}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 t-btn transition"
            >
              پرداخت آنلاین
            </Link>
            <Link
              href={`/account/orders/${pendingOnlineOrder.id}`}
              className="border t-border t-surface t-ink font-bold text-xs px-3 py-2 t-btn hover:opacity-80 transition"
            >
              جزئیات
            </Link>
          </div>
        </div>
      )}

      {/* هشدار ناقص بودن شماره موبایل */}
      {!user?.phone && (
        <div className="t-accent-soft border t-border t-btn p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm t-ink">
            <AlertIcon className="w-5 h-5 t-brand-text shrink-0" />
            <span>شماره موبایل شما در پروفایل ثبت نشده است. برای هماهنگی ارسال و ورود سریع با پیامک آن را تکمیل کنید.</span>
          </div>
          <Link href="/account/profile" className="t-brand-bg font-bold text-xs px-4 py-2 t-btn transition">
            تکمیل پروفایل
          </Link>
        </div>
      )}

      {/* کارت‌های آمار کلیک‌پذیر */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
        <Link href="/account/orders" className="t-card p-3.5 sm:p-4 hover:border-[var(--brand)] transition">
          <div className="w-8 h-8 sm:w-9 sm:h-9 t-btn t-accent-soft flex items-center justify-center mb-2.5">
            <BoxIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="text-xs t-muted">کل سفارش‌ها</div>
          <div className="text-lg sm:text-xl font-black t-ink mt-0.5">{toFa(totalOrders)}</div>
        </Link>

        <Link href="/account/orders?status=DELIVERED" className="t-card p-3.5 sm:p-4 hover:border-[var(--brand)] transition">
          <div className="w-8 h-8 sm:w-9 sm:h-9 t-btn bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2.5">
            <MoneyIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="text-xs t-muted">مجموع خریدهای موفق</div>
          <div className="text-sm sm:text-lg font-black t-ink mt-0.5 truncate">{toToman(totalSpent)}</div>
        </Link>

        <Link href="/account/wishlist" className="t-card p-3.5 sm:p-4 hover:border-[var(--brand)] transition">
          <div className="w-8 h-8 sm:w-9 sm:h-9 t-btn bg-rose-500/10 text-rose-600 flex items-center justify-center mb-2.5">
            <HeartIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="text-xs t-muted">علاقه‌مندی‌ها</div>
          <div className="text-lg sm:text-xl font-black t-ink mt-0.5">{toFa(wishlistCount)}</div>
        </Link>

        <Link href="/account/tickets" className="t-card p-3.5 sm:p-4 hover:border-[var(--brand)] transition">
          <div className="w-8 h-8 sm:w-9 sm:h-9 t-btn bg-amber-500/10 text-amber-600 flex items-center justify-center mb-2.5">
            <TicketIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="text-xs t-muted">تیکت‌های فعال</div>
          <div className="text-lg sm:text-xl font-black t-ink mt-0.5">{toFa(openTickets)}</div>
        </Link>
      </div>

      {/* خلاصه وضعیت سفارش‌ها */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { key: "PENDING", label: "در انتظار پرداخت", dot: "bg-amber-500" },
          { key: "PAID", label: "در حال آماده‌سازی", dot: "bg-blue-500" },
          { key: "SHIPPED", label: "ارسال شده", dot: "bg-indigo-500" },
          { key: "DELIVERED", label: "تحویل شده", dot: "bg-emerald-500" },
        ].map((st) => (
          <Link
            key={st.key}
            href={`/account/orders?status=${st.key}`}
            className="t-card px-3.5 py-3 flex items-center justify-between text-xs font-bold hover:border-[var(--brand)] transition"
          >
            <span className="flex items-center gap-2 t-ink">
              <span className={`w-2 h-2 rounded-full ${st.dot}`} />
              {st.label}
            </span>
            <span className="text-sm font-black t-brand-text">{toFa(statusMap[st.key] ?? 0)}</span>
          </Link>
        ))}
      </div>

      {/* آخرین سفارش‌ها */}
      <div className="t-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-black t-ink text-base">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="text-xs font-bold t-brand-text hover:underline">
            مشاهده همه ({toFa(totalOrders)})
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-8 text-sm t-muted">
            هنوز سفارشی ثبت نکرده‌اید.{" "}
            <Link href="/products" className="t-brand-text font-bold hover:underline">
              شروع خرید
            </Link>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "var(--border-color)" }}>
            {recentOrders.map((o) => {
              const st = orderStatusLabel(o.status);
              const qty = o.items.reduce((s, i) => s + i.quantity, 0);
              const thumb = o.items[0]?.product?.images[0]?.url;
              return (
                <div
                  key={o.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 t-img-frame t-surface-alt overflow-hidden shrink-0 border t-border">
                      {thumb ? (
                        <Image src={thumb} alt="" fill className="object-cover" sizes="48px" />
                      ) : (
                        <BoxIcon className="w-6 h-6 t-muted m-3" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/account/orders/${o.id}`} className="font-black text-sm t-ink hover:opacity-75">
                          سفارش #{toFa(o.orderNumber)}
                        </Link>
                        <span className={`px-2 py-0.5 t-badge text-[11px] font-bold ${st.color}`}>{st.label}</span>
                      </div>
                      <div className="text-xs t-muted mt-0.5">
                        {formatDate(o.createdAt)} • {toFa(qty)} کالا
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm t-ink">{toToman(o.total)}</span>
                    {o.status === "PENDING" && (
                      <Link
                        href={`/payment/${o.id}`}
                        className="t-brand-bg text-xs font-bold px-3 py-1.5 t-btn transition"
                      >
                        پرداخت
                      </Link>
                    )}
                    <Link
                      href={`/account/orders/${o.id}`}
                      className="border t-border t-ink text-xs font-bold px-3 py-1.5 t-btn hover:bg-[var(--surface-alt)] transition"
                    >
                      جزئیات
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* اعلان‌های اخیر + آدرس پیش‌فرض */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="t-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black t-ink text-sm flex items-center gap-2">
              <BellIcon className="w-4 h-4 text-amber-500" />
              آخرین اعلان‌ها
            </h2>
            <Link href="/account/notifications" className="text-xs font-bold t-brand-text hover:underline">
              همه اعلان‌ها
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <p className="text-xs t-muted py-4 text-center">اعلانی وجود ندارد.</p>
          ) : (
            <div className="space-y-2.5">
              {recentNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 t-btn text-xs border ${
                    n.read ? "t-surface-alt t-muted t-border" : "t-accent-soft t-ink t-border"
                  }`}
                >
                  <div className="font-bold t-ink">{n.title}</div>
                  <div className="mt-0.5 line-clamp-2 opacity-85">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="t-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-black t-ink text-sm flex items-center gap-2">
                <MapPinIcon className="w-4 h-4 t-brand-text" />
                آدرس پیش‌فرض تحویل
              </h2>
              <Link href="/account/addresses" className="text-xs font-bold t-brand-text hover:underline">
                مدیریت آدرس‌ها
              </Link>
            </div>
            {defaultAddress ? (
              <div className="text-xs t-muted space-y-1 leading-6">
                <div className="font-bold t-ink">
                  {defaultAddress.title} — {defaultAddress.receiverName}
                </div>
                <div>
                  {defaultAddress.province}، {defaultAddress.city} — {defaultAddress.address}
                </div>
                <div className="opacity-80" dir="ltr">
                  {defaultAddress.receiverPhone}
                  {defaultAddress.postalCode ? ` | کد پستی: ${defaultAddress.postalCode}` : ""}
                </div>
              </div>
            ) : (
              <p className="text-xs t-muted py-2">
                آدرسی ثبت نکرده‌اید.{" "}
                <Link href="/account/addresses" className="t-brand-text font-bold hover:underline">
                  افزودن آدرس
                </Link>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/account/reviews"
              className="t-card p-4 hover:border-[var(--brand)] transition flex items-center gap-3"
            >
              <div className="w-9 h-9 t-btn bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <CommentIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs t-ink">نظرات من</div>
                <div className="text-[11px] t-muted">{toFa(reviewsCount)} دیدگاه</div>
              </div>
            </Link>
            <Link
              href="/account/profile"
              className="t-card p-4 hover:border-[var(--brand)] transition flex items-center gap-3"
            >
              <div className="w-9 h-9 t-btn t-accent-soft flex items-center justify-center shrink-0">
                <SettingsIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs t-ink">تنظیمات حساب</div>
                <div className="text-[11px] t-muted">پروفایل و رمز</div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* بازدیدهای اخیر */}
      <RecentlyViewedRail />
    </div>
  );
}
