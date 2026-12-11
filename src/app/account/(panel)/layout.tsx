import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { requireUser, getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logoutUser } from "@/app/actions";
import AccountNav from "@/components/account-nav";
import { LogoutIcon, SettingsIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "حساب کاربری",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser("/account");
  const [user, wishlistCount, unread, pendingOrders, openTickets] = await Promise.all([
    getCurrentUser(),
    db.wishlistItem.count({ where: { userId: session.id } }),
    db.notification.count({ where: { userId: session.id, read: false } }),
    db.order.count({ where: { userId: session.id, status: "PENDING" } }),
    db.supportTicket.count({ where: { userId: session.id, status: { in: ["OPEN", "ANSWERED"] } } }),
  ]);

  const initial = user?.name?.trim().charAt(0) ?? "ک";
  const displayIdentity =
    user?.email && !user.email.endsWith("@phone.local") ? user.email : user?.phone ?? user?.email ?? "";

  return (
    <div className="t-container py-8">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 min-w-0">
          <div className="t-card p-4 space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b t-border">
              {user?.image ? (
                <div className="relative w-12 h-12 t-btn overflow-hidden border t-border shrink-0">
                  <Image src={user.image} alt={user.name} fill className="object-cover" sizes="48px" />
                </div>
              ) : (
                <div
                  className="w-12 h-12 t-btn t-brand-bg font-black text-lg flex items-center justify-center shrink-0"
                >
                  {initial}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-black t-ink text-sm truncate">{user?.name}</div>
                <div className="text-xs t-muted truncate" dir="ltr">
                  {displayIdentity}
                </div>
              </div>
            </div>

            <AccountNav
              wishlistCount={wishlistCount}
              unread={unread}
              pendingOrders={pendingOrders}
              openTickets={openTickets}
            />

            <div className="pt-3 border-t t-border space-y-1.5">
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 t-btn text-sm font-bold t-brand-bg transition"
                >
                  <SettingsIcon className="w-4 h-4" />
                  ورود به پنل مدیریت
                </Link>
              )}
              <form action={logoutUser}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 t-btn text-sm font-bold text-rose-600 hover:bg-rose-500/10 transition"
                >
                  <LogoutIcon className="w-4 h-4" />
                  خروج از حساب
                </button>
              </form>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </div>
  );
}
