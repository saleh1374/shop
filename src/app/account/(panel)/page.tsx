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
    <div className="space-y-6">
      {/* خوش‌آمدگویی */}
      <div className="bg-gradient-to-l from-indigo-600 to-violet-600 rounded-3xl p-6 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black">سلام {user?.name} عزیز 👋</h1>
          <p className="text-indigo-100 text-sm mt-1">
            عضویت از {user?.createdAt ? formatDate(user.createdAt) : "امروز"} — همه سفارش‌ها، آدرس‌ها و تیکت‌های شما در یک نگاه
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/products"
            className="bg-white text-indigo-700 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-indigo-50 transition"
          >
            ادامه خرید
          </Link>
          <Link
            href="/account/tickets"
            className="bg-white/15 hover:bg-white/25 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition"
          >
            ثبت تیکت پشتیبانی
          </Link>
        </div>
      </div>

      {/* هشدار سفارش در انتظار پرداخت */}
      {pendingOnlineOrder && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <CreditCardIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-amber-900 text-sm">
                سفارش #{toFa(pendingOnlineOrder.orderNumber)} در انتظار پرداخت است
              </div>
              <div className="text-xs text-amber-700 mt-0.5">
                مبلغ قابل پرداخت: {toToman(pendingOnlineOrder.total)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/payment/${pendingOnlineOrder.id}`}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
            >
              پرداخت آنلاین
            </Link>
            <Link
              href={`/account/orders/${pendingOnlineOrder.id}`}
              className="border border-amber-300 text-amber-800 font-bold text-xs px-3 py-2 rounded-xl hover:bg-amber-100 transition"
            >
              جزئیات
            </Link>
          </div>
        </div>
      )}

      {/* هشدار ناقص بودن شماره موبایل */}
      {!user?.phone && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-indigo-900">
            <AlertIcon className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>شماره موبایل شما در پروفایل ثبت نشده است. برای هماهنگی ارسال سفارش‌ها آن را تکمیل کنید.</span>
          </div>
          <Link
            href="/account/profile"
            className="bg-indigo-600 text-white font-bold text-xs px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
          >
            تکمیل پروفایل
          </Link>
        </div>
      )}

      {/* کارت‌های آمار کلیک‌پذیر */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <Link href="/account/orders" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
            <BoxIcon className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-500">کل سفارش‌ها</div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{toFa(totalOrders)}</div>
        </Link>

        <Link href="/account/orders?status=DELIVERED" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-emerald-300 transition">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <MoneyIcon className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-500">مجموع خریدهای موفق</div>
          <div className="text-base sm:text-lg font-black text-slate-900 mt-0.5 truncate">{toToman(totalSpent)}</div>
        </Link>

        <Link href="/account/wishlist" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-rose-300 transition">
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
            <HeartIcon className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-500">علاقه‌مندی‌ها</div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{toFa(wishlistCount)}</div>
        </Link>

        <Link href="/account/tickets" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-amber-300 transition">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
            <TicketIcon className="w-5 h-5" />
          </div>
          <div className="text-xs text-slate-500">تیکت‌های فعال</div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{toFa(openTickets)}</div>
        </Link>
      </div>

      {/* خلاصه وضعیت سفارش‌ها */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { key: "PENDING", label: "در انتظار پرداخت", cls: "bg-amber-50 text-amber-800 border-amber-200" },
          { key: "PAID", label: "در حال آماده‌سازی", cls: "bg-blue-50 text-blue-800 border-blue-200" },
          { key: "SHIPPED", label: "ارسال شده", cls: "bg-indigo-50 text-indigo-800 border-indigo-200" },
          { key: "DELIVERED", label: "تحویل شده", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
        ].map((st) => (
          <Link
            key={st.key}
            href={`/account/orders?status=${st.key}`}
            className={`border rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold hover:opacity-90 transition ${st.cls}`}
          >
            <span>{st.label}</span>
            <span className="text-sm font-black">{toFa(statusMap[st.key] ?? 0)}</span>
          </Link>
        ))}
      </div>

      {/* آخرین سفارش‌ها */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-black text-slate-900 text-base">آخرین سفارش‌ها</h2>
          <Link href="/account/orders" className="text-xs font-bold text-indigo-600 hover:underline">
            مشاهده همه ({toFa(totalOrders)})
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-8 text-sm text-slate-500">
            هنوز سفارشی ثبت نکرده‌اید.{" "}
            <Link href="/products" className="text-indigo-600 font-bold hover:underline">
              شروع خرید
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentOrders.map((o) => {
              const st = orderStatusLabel(o.status);
              const qty = o.items.reduce((s, i) => s + i.quantity, 0);
              const thumb = o.items[0]?.product?.images[0]?.url;
              return (
                <div key={o.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                      {thumb ? (
                        <Image src={thumb} alt="" fill className="object-cover" sizes="48px" />
                      ) : (
                        <BoxIcon className="w-6 h-6 text-slate-400 m-3" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Link href={`/account/orders/${o.id}`} className="font-black text-sm text-slate-900 hover:text-indigo-600">
                          سفارش #{toFa(o.orderNumber)}
                        </Link>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${st.color}`}>{st.label}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {formatDate(o.createdAt)} • {toFa(qty)} کالا
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-slate-900">{toToman(o.total)}</span>
                    {o.status === "PENDING" && (
                      <Link
                        href={`/payment/${o.id}`}
                        className="bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-700"
                      >
                        پرداخت
                      </Link>
                    )}
                    <Link
                      href={`/account/orders/${o.id}`}
                      className="border border-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-slate-50"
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
        <div className="bg-white rounded-3xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
              <BellIcon className="w-4 h-4 text-amber-500" />
              آخرین اعلان‌ها
            </h2>
            <Link href="/account/notifications" className="text-xs font-bold text-indigo-600 hover:underline">
              همه اعلان‌ها
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">اعلانی وجود ندارد.</p>
          ) : (
            <div className="space-y-2.5">
              {recentNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-2xl text-xs ${n.read ? "bg-slate-50 text-slate-600" : "bg-indigo-50/70 text-slate-800 border border-indigo-100"}`}
                >
                  <div className="font-bold">{n.title}</div>
                  <div className="mt-0.5 line-clamp-2 opacity-85">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
                <MapPinIcon className="w-4 h-4 text-indigo-600" />
                آدرس پیش‌فرض تحویل
              </h2>
              <Link href="/account/addresses" className="text-xs font-bold text-indigo-600 hover:underline">
                مدیریت آدرس‌ها
              </Link>
            </div>
            {defaultAddress ? (
              <div className="text-xs text-slate-600 space-y-1 leading-6">
                <div className="font-bold text-slate-900">
                  {defaultAddress.title} — {defaultAddress.receiverName}
                </div>
                <div>
                  {defaultAddress.province}، {defaultAddress.city} — {defaultAddress.address}
                </div>
                <div className="text-slate-400" dir="ltr">
                  {defaultAddress.receiverPhone}
                  {defaultAddress.postalCode ? ` | کد پستی: ${defaultAddress.postalCode}` : ""}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-2">
                آدرسی ثبت نکرده‌اید.{" "}
                <Link href="/account/addresses" className="text-indigo-600 font-bold">
                  افزودن آدرس
                </Link>
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/account/reviews"
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <CommentIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs text-slate-900">نظرات من</div>
                <div className="text-[11px] text-slate-500">{toFa(reviewsCount)} دیدگاه</div>
              </div>
            </Link>
            <Link
              href="/account/profile"
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <SettingsIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xs text-slate-900">تنظیمات حساب</div>
                <div className="text-[11px] text-slate-500">پروفایل و رمز</div>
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
