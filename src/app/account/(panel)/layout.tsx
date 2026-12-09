import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { requireUser, getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "حساب کاربری",
  robots: { index: false, follow: false },
};
import { db } from "@/lib/db";
import { logoutUser } from "@/app/actions";
import AccountNav from "@/components/account-nav";
import { LogoutIcon, SettingsIcon } from "@/components/icons";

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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-slate-200 p-4 space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              {user?.image ? (
                <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                  <Image src={user.image} alt={user.name} fill className="object-cover" sizes="48px" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black text-lg flex items-center justify-center shrink-0">
                  {initial}
                </div>
              )}
              <div className="min-w-0">
                <div className="font-black text-slate-900 text-sm truncate">{user?.name}</div>
                <div className="text-xs text-slate-500 truncate" dir="ltr">
                  {user?.email}
                </div>
              </div>
            </div>

            <AccountNav
              wishlistCount={wishlistCount}
              unread={unread}
              pendingOrders={pendingOrders}
              openTickets={openTickets}
            />

            <div className="pt-3 border-t border-slate-100 space-y-1.5">
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition"
                >
                  <SettingsIcon className="w-4 h-4" />
                  ورود به پنل مدیریت
                </Link>
              )}
              <form action={logoutUser}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50 transition"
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
