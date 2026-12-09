import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getSettings, setting } from "@/lib/settings";
import { getCachedCategoriesTree } from "@/lib/public-cache";
import { getCartSession } from "@/lib/cart";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toFa } from "@/lib/format";
import SearchBox from "@/components/search-box";
import HeaderMobileDrawer from "@/components/header-mobile-drawer";
import { CartIcon, UserIcon, MenuIcon, HeartIcon, BellIcon, TruckIcon } from "@/components/icons";

export default async function Header() {
  const [settings, user, categories] = await Promise.all([
    getSettings(),
    getCurrentUser(),
    getCachedCategoriesTree(),
  ]);
  const storeName = setting(settings, "store_name", "فروشگاه");
  const maintenanceMode = setting(settings, "maintenance_mode", "false") === "true";

  const cartSession = await getCartSession();
  const orFilters: { userId?: string; sessionId?: string }[] = [];
  if (user?.id) orFilters.push({ userId: user.id });
  if (cartSession) orFilters.push({ sessionId: cartSession });

  const [cartAgg, wishlistCount, unreadNotifications] = await Promise.all([
    orFilters.length > 0
      ? db.cartItem.aggregate({ _sum: { quantity: true }, where: { OR: orFilters } })
      : Promise.resolve(null),
    user ? db.wishlistItem.count({ where: { userId: user.id } }) : Promise.resolve(0),
    user ? db.notification.count({ where: { userId: user.id, read: false } }) : Promise.resolve(0),
  ]);

  const count = cartAgg?._sum.quantity ?? 0;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      {maintenanceMode && (
        <div className="bg-amber-500 text-slate-950 text-xs font-bold text-center py-1.5 px-4">
          فروشگاه در حال به‌روزرسانی است — برخی سرویس‌ها ممکن است با تاخیر کوتاه پاسخ دهند.
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-2.5 sm:gap-3 h-16">
          <HeaderMobileDrawer
            storeName={storeName}
            categories={categories}
            isAdmin={user?.role === "ADMIN"}
            isLoggedIn={Boolean(user)}
          />

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg">
              {storeName.charAt(0)}
            </span>
            <span className="font-extrabold text-lg text-slate-800 hidden sm:block">
              {storeName}
            </span>
          </Link>

          <Suspense fallback={<div className="flex-1 max-w-xl h-10 bg-slate-100 rounded-xl" />}>
            <SearchBox />
          </Suspense>

          <div className="flex items-center gap-1 mr-auto shrink-0">
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
              >
                پنل مدیریت
              </Link>
            )}

            <Link
              href={user ? "/account" : "/account/login"}
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100 transition"
            >
              {user?.image ? (
                <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200">
                  <Image src={user.image} alt={user.name} fill className="object-cover" sizes="24px" />
                </div>
              ) : (
                <UserIcon className="w-5 h-5" />
              )}
              <span className="hidden lg:inline">{user ? "حساب من" : "ورود / ثبت‌نام"}</span>
            </Link>

            {user && (
              <Link
                href="/account/notifications"
                className="relative flex items-center p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                aria-label="اعلان‌ها"
              >
                <BellIcon className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {toFa(unreadNotifications)}
                  </span>
                )}
              </Link>
            )}

            {user && (
              <Link
                href="/account/wishlist"
                className="relative hidden sm:flex items-center p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                aria-label="علاقه‌مندی‌ها"
              >
                <HeartIcon className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -left-0.5 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {toFa(wishlistCount)}
                  </span>
                )}
              </Link>
            )}

            <Link
              href="/cart"
              className="relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100 transition"
              aria-label="سبد خرید"
            >
              <CartIcon className="w-5 h-5" />
              <span className="hidden lg:inline">سبد خرید</span>
              {count > 0 && (
                <span className="absolute -top-0.5 -left-0.5 min-w-5 h-5 px-1 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center">
                  {toFa(count)}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* منوی دسته‌بندی دسکتاپ بدون برش Dropdown */}
        <nav className="hidden lg:flex items-center justify-between gap-2 py-2 text-sm border-t border-slate-100">
          <div className="flex items-center gap-1 flex-wrap">
            <Link
              href="/products"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition"
            >
              <MenuIcon className="w-4 h-4" />
              همه محصولات
            </Link>
            {categories.map((c) => (
              <div key={c.id} className="group relative">
                <Link
                  href={`/products?category=${c.slug}`}
                  className="px-3 py-1.5 rounded-lg font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition block"
                >
                  {c.name}
                </Link>
                {c.children.length > 0 && (
                  <div className="absolute right-0 top-full pt-1 hidden group-hover:block z-50">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-xl py-2 min-w-52">
                      {c.children.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/products?category=${sub.slug}`}
                          className="block px-4 py-2 text-xs font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-slate-500 shrink-0">
            <Link href="/track-order" className="inline-flex items-center gap-1 hover:text-indigo-600 transition">
              <TruckIcon className="w-4 h-4" />
              پیگیری سفارش
            </Link>
            <Link href="/contact" className="hover:text-indigo-600 transition">
              تماس با ما
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
