import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings, setting } from "@/lib/settings";
import {
  toFa,
  toToman,
  formatDateTime,
  orderStatusLabel,
  tehranStartOfDay,
  tehranDateKey,
} from "@/lib/format";
import {
  MoneyIcon,
  CartIcon,
  ClockIcon,
  BoxIcon,
  UsersIcon,
  PlusIcon,
  TagIcon,
  TicketIcon,
  MailIcon,
  CommentIcon,
  AlertIcon,
  MegaphoneIcon,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const s = await getSettings();
  const lowThreshold = Math.max(1, Number(setting(s, "low_stock_threshold", "3")) || 3);

  const todayStart = tehranStartOfDay(0);
  const yesterdayStart = tehranStartOfDay(-1);
  const sevenDaysAgo = tehranStartOfDay(-6);

  const [
    paidOrders,
    todayOrders,
    yesterdayOrders,
    pendingPaymentCount,
    productsCount,
    usersCount,
    pendingReviews,
    pendingQuestions,
    openTickets,
    newMessages,
    recentOrders,
    lowStockProducts,
    lowStockTotal,
    last7DaysOrders,
    recentLogs,
  ] = await Promise.all([
    db.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { total: true },
      _count: { _all: true },
    }),
    db.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] }, createdAt: { gte: todayStart } },
      _sum: { total: true },
      _count: { _all: true },
    }),
    db.order.aggregate({
      where: {
        status: { in: ["PAID", "SHIPPED", "DELIVERED"] },
        createdAt: { gte: yesterdayStart, lt: todayStart },
      },
      _sum: { total: true },
    }),
    db.order.count({ where: { status: "PENDING" } }),
    db.product.count(),
    db.user.count({ where: { role: "USER" } }),
    db.review.count({ where: { status: "PENDING" } }),
    db.productQuestion.count({ where: { status: "PENDING" } }),
    db.supportTicket.count({ where: { status: "OPEN" } }),
    db.contactMessage.count({ where: { status: "NEW" } }),
    db.order.findMany({
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    db.product.findMany({
      where: { active: true, stock: { lte: lowThreshold } },
      select: { id: true, name: true, stock: true, price: true },
      orderBy: { stock: "asc" },
      take: 6,
    }),
    db.product.count({ where: { active: true, stock: { lte: lowThreshold } } }),
    db.order.findMany({
      where: {
        status: { in: ["PAID", "SHIPPED", "DELIVERED"] },
        createdAt: { gte: sevenDaysAgo },
      },
      select: { total: true, createdAt: true },
    }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const totalRevenue = paidOrders._sum.total ?? 0;
  const totalPaidCount = paidOrders._count._all;
  const avgOrder = totalPaidCount > 0 ? Math.round(totalRevenue / totalPaidCount) : 0;
  const todayRevenue = todayOrders._sum.total ?? 0;
  const yesterdayRevenue = yesterdayOrders._sum.total ?? 0;

  // محاسبه نمودار ۷ روز اخیر بر اساس تاریخ تهران
  const dayBuckets: { key: string; label: string; revenue: number; count: number }[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const d = new Date(Date.now() + offset * 86_400_000);
    const key = tehranDateKey(d);
    const label = new Intl.DateTimeFormat("fa-IR", { weekday: "short", timeZone: "Asia/Tehran" }).format(d);
    dayBuckets.push({ key, label, revenue: 0, count: 0 });
  }
  const bucketMap = new Map(dayBuckets.map((b) => [b.key, b]));
  for (const o of last7DaysOrders) {
    const b = bucketMap.get(tehranDateKey(o.createdAt));
    if (b) {
      b.revenue += o.total;
      b.count += 1;
    }
  }
  const maxRevenue = Math.max(1, ...dayBuckets.map((b) => b.revenue));

  const alerts = [
    openTickets > 0 && {
      href: "/admin/tickets?status=OPEN",
      text: `${toFa(openTickets)} تیکت پشتیبانی در انتظار پاسخ`,
      cls: "bg-emerald-50 border-emerald-200 text-emerald-800",
      icon: TicketIcon,
    },
    pendingReviews + pendingQuestions > 0 && {
      href: "/admin/reviews",
      text: `${toFa(pendingReviews)} نظر و ${toFa(pendingQuestions)} پرسش در انتظار تایید`,
      cls: "bg-amber-50 border-amber-200 text-amber-800",
      icon: CommentIcon,
    },
    newMessages > 0 && {
      href: "/admin/messages",
      text: `${toFa(newMessages)} پیام جدید در فرم تماس با ما`,
      cls: "bg-indigo-50 border-indigo-200 text-indigo-800",
      icon: MailIcon,
    },
  ].filter(Boolean) as { href: string; text: string; cls: string; icon: typeof TicketIcon }[];

  return (
    <div className="space-y-6">
      {/* سرصفحه و میانبرهای سریع */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">داشبورد مدیریت</h1>
          <p className="text-xs text-slate-500 mt-0.5">نمای کلی فروش، سفارش‌ها، انبار و وضعیت فروشگاه</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
          >
            <PlusIcon className="w-4 h-4" />
            محصول جدید
          </Link>
          <Link
            href="/admin/discounts"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
          >
            <TagIcon className="w-4 h-4" />
            کد تخفیف
          </Link>
          <Link
            href="/admin/notifications"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
          >
            <MegaphoneIcon className="w-4 h-4" />
            اعلان همگانی
          </Link>
        </div>
      </div>

      {/* هشدارهای عملیاتی */}
      {alerts.length > 0 && (
        <div className="grid sm:grid-cols-3 gap-3">
          {alerts.map((a) => (
            <Link key={a.href} href={a.href} className={`border rounded-2xl p-3.5 flex items-center gap-2.5 text-xs font-bold hover:opacity-90 transition ${a.cls}`}>
              <a.icon className="w-4 h-4 shrink-0" />
              <span>{a.text}</span>
            </Link>
          ))}
        </div>
      )}

      {/* کارت‌های KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <MoneyIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded-full">امروز</span>
          </div>
          <div className="text-xs text-slate-500">فروش امروز</div>
          <div className="text-base font-black text-slate-900 mt-0.5 truncate">{toToman(todayRevenue)}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            دیروز: {toToman(yesterdayRevenue)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <MoneyIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-indigo-50 px-2 py-0.5 rounded-full">کل</span>
          </div>
          <div className="text-xs text-slate-500">درآمد کل قطعی</div>
          <div className="text-base font-black text-slate-900 mt-0.5 truncate">{toToman(totalRevenue)}</div>
          <div className="text-[11px] text-slate-400 mt-1">میانگین سبد: {toToman(avgOrder)}</div>
        </div>

        <Link href="/admin/orders" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition">
          <div className="text-blue-600 mb-2"><CartIcon className="w-5 h-5" /></div>
          <div className="text-xs text-slate-500">سفارش‌های موفق</div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{toFa(totalPaidCount)}</div>
          <div className="text-[11px] text-slate-400 mt-1">امروز: {toFa(todayOrders._count._all)} سفارش</div>
        </Link>

        <Link href="/admin/orders?status=PENDING" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-amber-300 transition">
          <div className="text-amber-600 mb-2"><ClockIcon className="w-5 h-5" /></div>
          <div className="text-xs text-slate-500">در انتظار پرداخت</div>
          <div className="text-xl font-black text-amber-600 mt-0.5">{toFa(pendingPaymentCount)}</div>
          <div className="text-[11px] text-slate-400 mt-1">نیازمند پیگیری</div>
        </Link>

        <Link href="/admin/products" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition">
          <div className="text-violet-600 mb-2"><BoxIcon className="w-5 h-5" /></div>
          <div className="text-xs text-slate-500">کل محصولات</div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{toFa(productsCount)}</div>
          <div className="text-[11px] text-rose-500 mt-1">{toFa(lowStockTotal)} کم‌موجود/ناموجود</div>
        </Link>

        <Link href="/admin/users" className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition">
          <div className="text-teal-600 mb-2"><UsersIcon className="w-5 h-5" /></div>
          <div className="text-xs text-slate-500">مشتریان</div>
          <div className="text-xl font-black text-slate-900 mt-0.5">{toFa(usersCount)}</div>
          <div className="text-[11px] text-slate-400 mt-1">کاربران ثبت‌نامی</div>
        </Link>
      </div>

      {/* نمودار ۷ روز اخیر + هشدار موجودی */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-slate-900 text-sm">روند فروش ۷ روز اخیر</h2>
            <Link href="/admin/reports" className="text-xs font-bold text-indigo-600 hover:underline">
              گزارش کامل ←
            </Link>
          </div>
          <div className="h-44 flex items-end gap-2 sm:gap-3 pt-4">
            {dayBuckets.map((b) => {
              const pct = b.revenue > 0 ? Math.max(8, Math.round((b.revenue / maxRevenue) * 100)) : 3;
              return (
                <div key={b.key} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 group">
                  <div className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition truncate max-w-full">
                    {toFa(b.count)} سفارش
                  </div>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      title={`${b.label}: ${toToman(b.revenue)} (${toFa(b.count)} سفارش)`}
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t-xl transition ${
                        b.revenue > 0 ? "bg-indigo-600 group-hover:bg-indigo-700" : "bg-slate-200"
                      }`}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
              <AlertIcon className="w-4 h-4 text-rose-500" />
              هشدار موجودی ({toFa(lowStockTotal)})
            </h2>
            <Link href="/admin/inventory" className="text-xs font-bold text-indigo-600 hover:underline">
              مدیریت موجودی ←
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="text-xs text-emerald-600 font-bold text-center py-10">موجودی همه محصولات مناسب است ✓</div>
          ) : (
            <div className="divide-y divide-slate-100 flex-1">
              {lowStockProducts.map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                  <Link href={`/admin/products/${p.id}/edit`} className="font-bold text-slate-800 hover:text-indigo-600 truncate">
                    {p.name}
                  </Link>
                  <span
                    className={`px-2 py-0.5 rounded-full font-black shrink-0 ${
                      p.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.stock === 0 ? "ناموجود" : `${toFa(p.stock)} عدد`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* آخرین سفارش‌ها + آخرین فعالیت‌های ادمین */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-slate-900 text-sm">آخرین سفارش‌ها</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-indigo-600 hover:underline">
              همه سفارش‌ها ←
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">هنوز سفارشی ثبت نشده است.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentOrders.map((o) => {
                const st = orderStatusLabel(o.status);
                return (
                  <Link
                    key={o.id}
                    href={`/admin/orders/${o.id}`}
                    className="py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-xs text-slate-900">#{toFa(o.orderNumber)}</span>
                        <span className="text-xs text-slate-600">{o.customerName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${st.color}`}>{st.label}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {formatDateTime(o.createdAt)} • {toFa(o._count.items)} ردیف
                      </div>
                    </div>
                    <div className="font-black text-xs text-indigo-700">{toToman(o.total)}</div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-slate-900 text-sm">آخرین فعالیت‌های سیستم</h2>
            <Link href="/admin/audit-logs" className="text-xs font-bold text-indigo-600 hover:underline">
              لاگ کامل ←
            </Link>
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">فعالیتی ثبت نشده است.</p>
          ) : (
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log.id} className="text-xs border-r-2 border-indigo-200 pr-3">
                  <div className="font-bold text-slate-800">{log.details || `${log.action} ${log.entityType}`}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {log.actorName} • {formatDateTime(log.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
