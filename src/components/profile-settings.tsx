"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { updateProfile, changePassword, updateNotificationPreferences } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import {
  UploadIcon,
  TrashIcon,
  EyeIcon,
  EyeOffIcon,
  KeyIcon,
  BellIcon,
  ShieldIcon,
  PhoneIcon,
  MapPinIcon,
} from "@/components/icons";
import { formatDate, toFa } from "@/lib/format";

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

type ProfileStats = {
  ordersCount: number;
  addressesCount: number;
  defaultAddress: {
    title: string;
    province: string;
    city: string;
    address: string;
    receiverPhone: string;
  } | null;
};

export default function ProfileSettings({
  user,
  stats,
}: {
  user: UserProfile;
  stats?: ProfileStats;
}) {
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

  const isPhoneOnlyEmail = user.email.endsWith("@phone.local");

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
    // اگر حساب با موبایل ساخته شده و کاربر هنوز ایمیل واقعی وارد نکرده، ایمیل داخلی قبلی حفظ شود
    if (isPhoneOnlyEmail && !String(fd.get("email") ?? "").trim()) {
      fd.set("email", user.email);
    }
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

  const inputCls = "w-full h-11 px-3.5 t-btn border t-border t-surface t-ink text-sm transition";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="t-section-title t-ink">پروفایل و تنظیمات حساب</h1>
          <p className="text-xs t-muted mt-0.5">عضویت از {formatDate(user.createdAt)}</p>
        </div>
        {stats && (
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1.5 t-badge t-surface border t-border t-ink">
              {toFa(stats.ordersCount)} سفارش
            </span>
            <span className="px-3 py-1.5 t-badge t-accent-soft">
              {toFa(stats.addressesCount)} آدرس ذخیره‌شده
            </span>
          </div>
        )}
      </div>

      {/* کارت هویت، آواتار و وضعیت اتصال موبایل / گوگل */}
      <div className="t-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {avatar ? (
            <div className="relative w-20 h-20 t-btn overflow-hidden border t-border shrink-0">
              <Image src={avatar} alt={user.name} fill className="object-cover" sizes="80px" />
            </div>
          ) : (
            <div className="w-20 h-20 t-btn t-brand-bg font-black text-2xl flex items-center justify-center shrink-0">
              {user.name.trim().charAt(0)}
            </div>
          )}
          <div>
            <div className="font-black t-ink text-base">{user.name}</div>
            <div className="text-xs t-muted mt-0.5" dir="ltr">
              {isPhoneOnlyEmail ? user.phone : user.email}
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {user.phone ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 t-badge bg-emerald-500/10 text-emerald-700 text-[11px] font-bold">
                  <PhoneIcon className="w-3 h-3" /> موبایل ثبت شده ({user.phone}) — آماده ورود با پیامک
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 t-badge bg-amber-500/10 text-amber-700 text-[11px] font-bold">
                  <PhoneIcon className="w-3 h-3" /> موبایل ثبت نشده
                </span>
              )}
              {user.isGoogleUser && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 t-badge t-accent-soft text-[11px] font-bold">
                  <ShieldIcon className="w-3 h-3" /> متصل به گوگل
                </span>
              )}
              <span className="px-2.5 py-0.5 t-badge t-surface-alt t-muted text-[11px] font-bold">
                {user.hasPassword ? "رمز عبور فعال" : "ورود بدون رمز"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 t-accent-soft hover:opacity-85 text-xs font-bold px-4 py-2.5 t-btn cursor-pointer transition">
            <UploadIcon className="w-4 h-4" />
            {uploading ? "در حال آپلود..." : "تغییر تصویر"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          {avatar && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              disabled={uploading}
              className="inline-flex items-center gap-1 border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-bold px-3 py-2.5 t-btn transition"
            >
              <TrashIcon className="w-4 h-4" />
              حذف
            </button>
          )}
        </div>
      </div>

      {/* اطلاعات شخصی */}
      <form onSubmit={handleProfileSubmit} className="t-card p-6 space-y-4">
        <div>
          <h2 className="font-black t-ink text-base">اطلاعات شخصی و تماس</h2>
          <p className="text-xs t-muted mt-0.5">
            شماره موبایل شما هم برای هماهنگی ارسال سفارش و هم برای ورود سریع با کد تایید (OTP) استفاده می‌شود
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold t-muted mb-1.5">نام و نام خانوادگی</label>
            <input name="name" required defaultValue={user.name} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-bold t-muted mb-1.5">
              شماره موبایل (برای ورود پیامکی و ارسال)
            </label>
            <input
              name="phone"
              dir="ltr"
              defaultValue={user.phone ?? ""}
              placeholder="09121234567"
              className={`${inputCls} text-left font-mono`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold t-muted mb-1.5">
              ایمیل {isPhoneOnlyEmail && <span className="font-normal opacity-75">(اختیاری)</span>}
            </label>
            <input
              name="email"
              type="email"
              required={!isPhoneOnlyEmail}
              dir="ltr"
              defaultValue={isPhoneOnlyEmail ? "" : user.email}
              placeholder="name@example.com"
              className={`${inputCls} text-left`}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={pendingProfile} className="t-cta-btn t-cta-primary text-xs disabled:opacity-50">
            {pendingProfile ? "در حال ذخیره..." : "ذخیره اطلاعات پروفایل"}
          </button>
        </div>
      </form>

      {/* خلاصه دفترچه آدرس‌ها در پروفایل */}
      {stats && (
        <div className="t-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-black t-ink text-base flex items-center gap-2">
              <MapPinIcon className="w-5 h-5 t-brand-text" />
              آدرس پیش‌فرض تحویل سفارش‌ها
            </h2>
            {stats.defaultAddress ? (
              <p className="text-xs t-muted leading-6">
                <strong className="t-ink">{stats.defaultAddress.title}:</strong>{" "}
                {stats.defaultAddress.province}، {stats.defaultAddress.city} — {stats.defaultAddress.address}
              </p>
            ) : (
              <p className="text-xs t-muted">
                هنوز آدرسی ثبت نکرده‌اید. اولین آدرسی که در خرید بعدی وارد کنید به‌صورت خودکار اینجا ذخیره می‌شود.
              </p>
            )}
          </div>
          <Link
            href="/account/addresses"
            className="t-accent-soft t-btn px-4 py-2.5 text-xs font-bold hover:opacity-85 transition shrink-0"
          >
            مدیریت آدرس‌ها ({toFa(stats.addressesCount)}) ←
          </Link>
        </div>
      )}

      {/* تنظیمات اعلان‌ها */}
      <div className="t-card p-6 space-y-4">
        <h2 className="font-black t-ink text-base flex items-center gap-2">
          <BellIcon className="w-5 h-5 t-brand-text" />
          تنظیمات اطلاع‌رسانی
        </h2>
        <div className="space-y-3">
          {[
            {
              key: "emailNotifications" as const,
              title: "ارسال ایمیل‌های اطلاع‌رسانی",
              desc: "دریافت ایمیل هنگام ثبت سفارش و تغییر وضعیت",
            },
            {
              key: "orderNotifications" as const,
              title: "اعلان وضعیت سفارش‌ها",
              desc: "اطلاع‌رسانی لحظه‌ای پرداخت، ارسال و تحویل سفارش",
            },
            {
              key: "promoNotifications" as const,
              title: "اعلان تخفیف‌ها و جشنواره‌ها",
              desc: "دریافت کدهای تخفیف و پیشنهادهای ویژه فروشگاه",
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-4 p-3.5 t-btn t-surface-alt border t-border cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold t-ink">{item.title}</div>
                <div className="text-xs t-muted mt-0.5">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                className="w-5 h-5 rounded accent-[var(--brand)] shrink-0"
              />
            </label>
          ))}
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            disabled={pendingPrefs}
            onClick={handleSavePrefs}
            className="t-brand-bg disabled:opacity-50 text-xs font-bold px-6 py-2.5 t-btn transition"
          >
            {pendingPrefs ? "در حال ذخیره..." : "ذخیره تنظیمات اعلان"}
          </button>
        </div>
      </div>

      {/* تغییر یا تنظیم رمز عبور */}
      <form onSubmit={handlePasswordSubmit} className="t-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black t-ink text-base flex items-center gap-2">
            <KeyIcon className="w-5 h-5 t-brand-text" />
            {user.hasPassword ? "تغییر رمز عبور" : "تنظیم رمز عبور برای حساب"}
          </h2>
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            className="inline-flex items-center gap-1 text-xs t-muted hover:text-[var(--ink)] transition"
          >
            {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
            {showPass ? "مخفی کردن" : "نمایش رمزها"}
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {user.hasPassword && (
            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">رمز عبور فعلی</label>
              <input
                name="current"
                type={showPass ? "text" : "password"}
                required
                dir="ltr"
                className={`${inputCls} text-left`}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold t-muted mb-1.5">رمز عبور جدید</label>
            <input
              name="next"
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              dir="ltr"
              className={`${inputCls} text-left`}
            />
          </div>
          <div>
            <label className="block text-xs font-bold t-muted mb-1.5">تکرار رمز عبور جدید</label>
            <input
              name="confirm"
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              dir="ltr"
              className={`${inputCls} text-left`}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pendingPass}
            className="t-brand-bg disabled:opacity-50 text-xs font-bold px-6 py-2.5 t-btn transition"
          >
            {pendingPass ? "در حال ثبت..." : user.hasPassword ? "تغییر رمز عبور" : "تنظیم رمز عبور"}
          </button>
        </div>
      </form>
    </div>
  );
}
