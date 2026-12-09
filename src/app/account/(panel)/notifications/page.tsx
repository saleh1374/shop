import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { markNotificationsRead, clearReadNotifications } from "@/app/actions";
import NotificationItem from "@/components/notification-item";
import { toFa } from "@/lib/format";
import { BellIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AccountNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const session = await requireUser("/account/notifications");
  const { filter } = await searchParams;
  const activeFilter = filter ?? "ALL";

  const where: Record<string, unknown> = { userId: session.id };
  if (activeFilter === "UNREAD") where.read = false;
  else if (activeFilter === "ORDER") where.type = { in: ["ORDER", "STATUS"] };
  else if (activeFilter === "TICKET") where.type = "TICKET";
  else if (activeFilter === "PROMO") where.type = { in: ["PROMO", "INFO", "WELCOME"] };

  const [items, unreadCount, readCount] = await Promise.all([
    db.notification.findMany({ where, orderBy: { createdAt: "desc" }, take: 80 }),
    db.notification.count({ where: { userId: session.id, read: false } }),
    db.notification.count({ where: { userId: session.id, read: true } }),
  ]);

  const markAllAction = async () => {
    "use server";
    await markNotificationsRead();
  };

  const clearReadAction = async () => {
    "use server";
    await clearReadNotifications();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">
            اعلان‌ها {unreadCount > 0 && <span className="text-sm text-indigo-600">({toFa(unreadCount)} خوانده‌نشده)</span>}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">اطلاع‌رسانی‌های سفارش، تیکت پشتیبانی و تخفیف‌ها</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 && (
            <form action={markAllAction}>
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition">
                خواندن همه
              </button>
            </form>
          )}
          {readCount > 0 && (
            <form action={clearReadAction}>
              <button className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold px-3.5 py-2 rounded-xl transition">
                پاک کردن خوانده‌شده‌ها
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "ALL", label: "همه" },
          { key: "UNREAD", label: `خوانده‌نشده (${toFa(unreadCount)})` },
          { key: "ORDER", label: "سفارش‌ها" },
          { key: "TICKET", label: "پشتیبانی" },
          { key: "PROMO", label: "سیستمی و تخفیف" },
        ].map((t) => (
          <Link
            key={t.key}
            href={t.key === "ALL" ? "/account/notifications" : `/account/notifications?filter=${t.key}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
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
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <BellIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-700 text-sm">اعلانی در این بخش وجود ندارد</div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <NotificationItem
              key={n.id}
              id={n.id}
              title={n.title}
              message={n.message}
              type={n.type}
              orderId={n.orderId}
              read={n.read}
              createdAt={n.createdAt.toISOString()}
              isAdmin={session.role === "ADMIN"}
            />
          ))}
        </div>
      )}
    </div>
  );
}
