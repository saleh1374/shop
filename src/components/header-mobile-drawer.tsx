"use client";

import { useState } from "react";
import Link from "next/link";
import { MenuIcon, XIcon } from "@/components/icons";

type NavCategory = {
  id: string;
  name: string;
  slug: string;
  children: { id: string; name: string; slug: string }[];
};

export default function HeaderMobileDrawer({
  storeName,
  categories,
  isAdmin,
  isLoggedIn,
}: {
  storeName: string;
  categories: NavCategory[];
  isAdmin: boolean;
  isLoggedIn: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="باز کردن منو"
        className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0"
      >
        <MenuIcon className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-2xl animate-slide-in-right z-10 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-black text-slate-900">{storeName}</span>
              <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <Link href="/products" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700">
                همه محصولات
              </Link>
              <Link href="/track-order" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700">
                پیگیری سفارش
              </Link>
              <Link href="/contact" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700">
                تماس با ما
              </Link>
              <Link href={isLoggedIn ? "/account" : "/account/login"} onClick={() => setOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-bold text-slate-800 hover:bg-indigo-50 hover:text-indigo-700">
                {isLoggedIn ? "حساب کاربری من" : "ورود / ثبت‌نام"}
              </Link>
              {isAdmin && (
                <Link href="/admin" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-xl text-sm font-bold bg-indigo-600 text-white">
                  ورود به پنل مدیریت
                </Link>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="text-xs font-bold text-slate-400 px-3">دسته‌بندی‌ها</div>
              {categories.map((c) => (
                <div key={c.id} className="space-y-1">
                  <Link
                    href={`/products?category=${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="block px-3 py-1.5 rounded-xl text-sm font-bold text-slate-800 hover:bg-slate-50"
                  >
                    {c.name}
                  </Link>
                  {c.children.length > 0 && (
                    <div className="pr-5 space-y-0.5">
                      {c.children.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/products?category=${sub.slug}`}
                          onClick={() => setOpen(false)}
                          className="block px-3 py-1 rounded-lg text-xs text-slate-600 hover:text-indigo-600"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
