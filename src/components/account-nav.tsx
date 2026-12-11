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
  { href: "/account", label: "پیشخوان", shortLabel: "پیشخوان", icon: HomeIcon, badgeKey: null },
  { href: "/account/orders", label: "سفارش‌های من", shortLabel: "سفارش‌ها", icon: BoxIcon, badgeKey: "pendingOrders" as const },
  { href: "/account/tickets", label: "پشتیبانی و تیکت‌ها", shortLabel: "تیکت‌ها", icon: TicketIcon, badgeKey: "openTickets" as const },
  { href: "/account/addresses", label: "دفترچه آدرس", shortLabel: "آدرس‌ها", icon: MapPinIcon, badgeKey: null },
  { href: "/account/wishlist", label: "علاقه‌مندی‌ها", shortLabel: "علاقه‌مندی", icon: HeartIcon, badgeKey: "wishlistCount" as const },
  { href: "/account/reviews", label: "نظرات و پرسش‌ها", shortLabel: "نظرات", icon: CommentIcon, badgeKey: null },
  { href: "/account/coupons", label: "کدهای تخفیف", shortLabel: "تخفیف‌ها", icon: TagIcon, badgeKey: null },
  { href: "/account/notifications", label: "اعلان‌ها", shortLabel: "اعلان‌ها", icon: BellIcon, badgeKey: "unread" as const },
  { href: "/account/profile", label: "تنظیمات حساب", shortLabel: "تنظیمات", icon: SettingsIcon, badgeKey: null },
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
    <nav aria-label="منوی پنل کاربری">
      {/* نسخه موبایل و تبلت: شبکه ۳×۳ تمیز و اپ‌مانند با نمایش هم‌زمان همه ۹ بخش بدون بریدگی */}
      <div className="grid grid-cols-3 gap-1.5 lg:hidden">
        {links.map((l) => {
          const active = l.href === "/account" ? pathname === "/account" : pathname.startsWith(l.href);
          const count = l.badgeKey ? counts[l.badgeKey] : 0;
          const badgeColor =
            l.badgeKey === "unread" || l.badgeKey === "pendingOrders"
              ? "bg-amber-500 text-white"
              : l.badgeKey === "openTickets"
              ? "bg-emerald-600 text-white"
              : "t-brand-bg";

          return (
            <Link
              key={l.href}
              href={l.href}
              className={`relative flex flex-col items-center justify-center gap-1 py-2.5 px-1.5 rounded-xl border text-center transition-all active:scale-95 ${
                active
                  ? "t-accent-soft t-brand-text border-[var(--brand)] shadow-xs"
                  : "t-surface-alt t-border t-muted hover:text-[var(--ink)]"
              }`}
            >
              <span className="relative flex items-center justify-center">
                <l.icon className="w-[18px] h-[18px]" />
                {count > 0 && (
                  <span
                    className={`absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center shadow-xs ${badgeColor}`}
                  >
                    {toFa(count)}
                  </span>
                )}
              </span>
              <span className={`text-[11px] leading-tight truncate max-w-full ${active ? "font-black" : "font-bold"}`}>
                {l.shortLabel}
              </span>
            </Link>
          );
        })}
      </div>

      {/* نسخه دسکتاپ: منوی عمودی کامل */}
      <div className="hidden lg:flex lg:flex-col gap-1">
        {links.map((l) => {
          const active = l.href === "/account" ? pathname === "/account" : pathname.startsWith(l.href);
          const count = l.badgeKey ? counts[l.badgeKey] : 0;
          const badgeColor =
            l.badgeKey === "unread" || l.badgeKey === "pendingOrders"
              ? "bg-amber-500 text-white"
              : l.badgeKey === "openTickets"
              ? "bg-emerald-600 text-white"
              : "t-brand-bg";

          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 min-h-[42px] t-btn text-sm font-bold whitespace-nowrap transition ${
                active
                  ? "t-accent-soft t-brand-text"
                  : "t-muted hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
              }`}
            >
              <l.icon className="w-5 h-5 shrink-0" />
              <span>{l.label}</span>
              {count > 0 && (
                <span
                  className={`mr-auto min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${badgeColor}`}
                >
                  {toFa(count)}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
