"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { updateProfile, changePassword, updateNotificationPreferences } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { UploadIcon, TrashIcon, EyeIcon, EyeOffIcon, KeyIcon, BellIcon, ShieldIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  hasPassword: boolean;
  isGoogleUser: boolean;
  emailNotifications: boolean;
  orderNotifications: boolean;
  promoNotifications: boolean;
  createdAt: string;
};

export default function ProfileSettings({ user }: { user: UserProfile }) {
  const router = useRouter();
  const { toast } = useToast();
  const [avatar, setAvatar] = useState<string | null>(user.image);
  const [uploading, setUploading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [prefs, setPrefs] = useState({
    emailNotifications: user.emailNotifications,
    orderNotifications: user.orderNotifications,
    promoNotifications: user.promoNotifications,
  });
  const [pendingProfile, startProfile] = useTransition();
  const [pendingPass, startPass] = useTransition();
  const [pendingPrefs, startPrefs] = useTransition();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/account/avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "خطا در آپلود تصویر", "error");
      } else {
        setAvatar(data.url);
        toast("تصویر پروفایل به‌روزرسانی شد", "success");
        router.refresh();
      }
    } catch {
      toast("خطا در ارتباط با سرور", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setUploading(true);
    try {
      const res = await fetch("/api/account/avatar", { method: "DELETE" });
      if (res.ok) {
        setAvatar(null);
        toast("تصویر پروفایل حذف شد", "info");
        router.refresh();
      }
    } finally {
      setUploading(false);
    }
  };

  const handleProfileSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startProfile(async () => {
      const res = await updateProfile(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast("اطلاعات پروفایل با موفقیت ذخیره شد", "success");
        router.refresh();
      }
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    startPass(async () => {
      const res = await changePassword(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast(user.hasPassword ? "رمز عبور با موفقیت تغییر کرد" : "رمز عبور برای حساب شما تنظیم شد", "success");
        formEl.reset();
        router.refresh();
      }
    });
  };

  const handleSavePrefs = () => {
    startPrefs(async () => {
      await updateNotificationPreferences(prefs);
      toast("تنظیمات اعلان‌ها ذخیره شد", "success");
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black text-slate-900">تنظیمات حساب کاربری</h1>
        <p className="text-xs text-slate-500 mt-0.5">عضویت از {formatDate(user.createdAt)}</p>
      </div>

      {/* آواتار و اطلاعات اتصال */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {avatar ? (
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
              <Image src={avatar} alt={user.name} fill className="object-cover" sizes="80px" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black text-2xl flex items-center justify-center shrink-0">
              {user.name.trim().charAt(0)}
            </div>
          )}
          <div>
            <div className="font-black text-slate-900">{user.name}</div>
            <div className="text-xs text-slate-500 mt-0.5" dir="ltr">{user.email}</div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {user.isGoogleUser && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                  <ShieldIcon className="w-3 h-3" /> متصل به گوگل
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                {user.hasPassword ? "ورود با رمز عبور فعال" : "بدون رمز عبور محلی"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition">
            <UploadIcon className="w-4 h-4" />
            {uploading ? "در حال آپلود..." : "تغییر تصویر"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} disabled={uploading} className="hidden" />
          </label>
          {avatar && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              disabled={uploading}
              className="inline-flex items-center gap-1 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold px-3 py-2.5 rounded-xl transition"
            >
              <TrashIcon className="w-4 h-4" />
              حذف
            </button>
          )}
        </div>
      </div>

      {/* اطلاعات شخصی */}
      <form onSubmit={handleProfileSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base">اطلاعات شخصی</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">نام و نام خانوادگی</label>
            <input name="name" required defaultValue={user.name} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">ایمیل</label>
            <input name="email" type="email" required dir="ltr" defaultValue={user.email} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">شماره موبایل</label>
            <input name="phone" dir="ltr" defaultValue={user.phone ?? ""} placeholder="09121234567" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pendingProfile}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition"
          >
            {pendingProfile ? "در حال ذخیره..." : "ذخیره اطلاعات"}
          </button>
        </div>
      </form>

      {/* تنظیمات اعلان‌ها */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base flex items-center gap-2">
          <BellIcon className="w-5 h-5 text-indigo-600" />
          تنظیمات اطلاع‌رسانی
        </h2>
        <div className="space-y-3">
          {[
            { key: "emailNotifications" as const, title: "ارسال ایمیل‌های اطلاع‌رسانی", desc: "دریافت ایمیل هنگام ثبت سفارش و تغییر وضعیت" },
            { key: "orderNotifications" as const, title: "اعلان وضعیت سفارش‌ها", desc: "اطلاع‌رسانی لحظه‌ای پرداخت، ارسال و تحویل سفارش" },
            { key: "promoNotifications" as const, title: "اعلان تخفیف‌ها و جشنواره‌ها", desc: "دریافت کدهای تخفیف و پیشنهادهای ویژه فروشگاه" },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 cursor-pointer">
              <div>
                <div className="text-sm font-bold text-slate-800">{item.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                className="w-5 h-5 rounded accent-indigo-600 shrink-0"
              />
            </label>
          ))}
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            disabled={pendingPrefs}
            onClick={handleSavePrefs}
            className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition"
          >
            {pendingPrefs ? "در حال ذخیره..." : "ذخیره تنظیمات اعلان"}
          </button>
        </div>
      </div>

      {/* تغییر یا تنظیم رمز عبور */}
      <form onSubmit={handlePasswordSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-slate-900 text-base flex items-center gap-2">
            <KeyIcon className="w-5 h-5 text-indigo-600" />
            {user.hasPassword ? "تغییر رمز عبور" : "تنظیم رمز عبور برای حساب گوگل"}
          </h2>
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-600"
          >
            {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
            {showPass ? "مخفی کردن" : "نمایش رمزها"}
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {user.hasPassword && (
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">رمز عبور فعلی</label>
              <input name="current" type={showPass ? "text" : "password"} required dir="ltr" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">رمز عبور جدید</label>
            <input name="next" type={showPass ? "text" : "password"} required minLength={6} dir="ltr" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">تکرار رمز عبور جدید</label>
            <input name="confirm" type={showPass ? "text" : "password"} required minLength={6} dir="ltr" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pendingPass}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition"
          >
            {pendingPass ? "در حال ثبت..." : user.hasPassword ? "تغییر رمز عبور" : "تنظیم رمز عبور"}
          </button>
        </div>
      </form>
    </div>
  );
}
