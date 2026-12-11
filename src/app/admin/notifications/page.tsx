import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { markNotificationsRead, clearReadNotifications } from "@/app/actions";
import AdminBroadcastForm from "@/components/admin-broadcast-form";
import NotificationItem from "@/components/notification-item";
import { toFa } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const admin = await requireAdmin();
  const [notifications, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { userId: admin.id },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    db.notification.count({ where: { userId: admin.id, read: false } }),
  ]);

  const markAll = async () => {
    "use server";
    await markNotificationsRead();
  };

  const clearRead = async () => {
    "use server";
    await clearReadNotifications();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-slate-900">اعلان‌های مدیریت و ارسال همگانی</h1>
        <p className="text-xs text-slate-500 mt-0.5">پیگیری رویدادهای فروشگاه و ارسال پیام تبلیغاتی یا اطلاعیه‌ها به مشتریان</p>
      </div>

      <AdminBroadcastForm />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-black text-slate-900 text-base">
            صندوق اعلان‌های شما {unreadCount > 0 && <span className="text-sm text-indigo-600">({toFa(unreadCount)} خوانده‌نشده)</span>}
          </h2>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <form action={markAll}>
                <button className="bg-indigo-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl">خواندن همه</button>
              </form>
            )}
            <form action={clearRead}>
              <button className="border border-slate-200 bg-white text-slate-600 text-xs font-bold px-3.5 py-2 rounded-xl">
                پاک کردن خوانده‌شده‌ها
              </button>
            </form>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs text-slate-400">
            اعلانی وجود ندارد.
          </div>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <NotificationItem
                key={n.id}
                id={n.id}
                title={n.title}
                message={n.message}
                type={n.type}
                orderId={n.orderId}
                read={n.read}
                createdAt={n.createdAt.toISOString()}
                isAdmin={true}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
