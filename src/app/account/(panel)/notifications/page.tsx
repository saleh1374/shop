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
          <h1 className="t-section-title t-ink">
            اعلان‌ها{" "}
            {unreadCount > 0 && (
              <span className="text-sm t-brand-text font-bold">({toFa(unreadCount)} خوانده‌نشده)</span>
            )}
          </h1>
          <p className="text-xs t-muted mt-0.5">اطلاع‌رسانی‌های سفارش، تیکت پشتیبانی و تخفیف‌ها</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 && (
            <form action={markAllAction}>
              <button className="t-brand-bg text-xs font-bold px-3.5 py-2 t-btn transition">
                خواندن همه
              </button>
            </form>
          )}
          {readCount > 0 && (
            <form action={clearReadAction}>
              <button className="border t-border t-surface hover:bg-[var(--surface-alt)] t-muted hover:text-[var(--ink)] text-xs font-bold px-3.5 py-2 t-btn transition">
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
            className={`px-3.5 py-2 t-btn text-xs font-bold whitespace-nowrap transition border ${
              activeFilter === t.key
                ? "t-brand-bg border-transparent"
                : "t-surface t-border t-muted hover:text-[var(--ink)]"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="t-card p-12 text-center space-y-2">
          <BellIcon className="w-10 h-10 t-muted opacity-40 mx-auto" />
          <div className="font-bold t-ink text-sm">اعلانی در این بخش وجود ندارد</div>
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
