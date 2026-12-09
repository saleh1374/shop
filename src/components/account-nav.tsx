"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  BoxIcon,
  HeartIcon,
  MapPinIcon,
  CommentIcon,
  SettingsIcon,
  BellIcon,
  TicketIcon,
  TagIcon,
} from "@/components/icons";
import { toFa } from "@/lib/format";

const links = [
  { href: "/account", label: "پیشخوان", icon: HomeIcon, badgeKey: null },
  { href: "/account/orders", label: "سفارش‌های من", icon: BoxIcon, badgeKey: "pendingOrders" as const },
  { href: "/account/tickets", label: "پشتیبانی و تیکت‌ها", icon: TicketIcon, badgeKey: "openTickets" as const },
  { href: "/account/addresses", label: "دفترچه آدرس", icon: MapPinIcon, badgeKey: null },
  { href: "/account/wishlist", label: "علاقه‌مندی‌ها", icon: HeartIcon, badgeKey: "wishlistCount" as const },
  { href: "/account/reviews", label: "نظرات و پرسش‌ها", icon: CommentIcon, badgeKey: null },
  { href: "/account/coupons", label: "کدهای تخفیف", icon: TagIcon, badgeKey: null },
  { href: "/account/notifications", label: "اعلان‌ها", icon: BellIcon, badgeKey: "unread" as const },
  { href: "/account/profile", label: "تنظیمات حساب", icon: SettingsIcon, badgeKey: null },
];

export default function AccountNav({
  wishlistCount,
  unread,
  pendingOrders = 0,
  openTickets = 0,
}: {
  wishlistCount: number;
  unread: number;
  pendingOrders?: number;
  openTickets?: number;
}) {
  const pathname = usePathname();
  const counts = { wishlistCount, unread, pendingOrders, openTickets };

  return (
    <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
      {links.map((l) => {
        const active = l.href === "/account" ? pathname === "/account" : pathname.startsWith(l.href);
        const count = l.badgeKey ? counts[l.badgeKey] : 0;
        const badgeColor =
          l.badgeKey === "unread" || l.badgeKey === "pendingOrders"
            ? "bg-amber-500 text-white"
            : l.badgeKey === "openTickets"
            ? "bg-emerald-600 text-white"
            : "bg-indigo-600 text-white";

        return (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition ${
              active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <l.icon className="w-5 h-5 shrink-0" />
            <span>{l.label}</span>
            {count > 0 && (
              <span className={`mr-auto min-w-5 h-5 px-1.5 rounded-full text-[11px] flex items-center justify-center ${badgeColor}`}>
                {toFa(count)}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
