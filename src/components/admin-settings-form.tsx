"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import TestEmailButton from "@/components/test-email-button";

export default function AdminSettingsForm({
  settings,
  adminEmail,
  hasSmtpPass,
}: {
  settings: Record<string, string>;
  adminEmail: string;
  hasSmtpPass: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await saveSettings(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast("تنظیمات فروشگاه با موفقیت ذخیره شد", "success");
        router.refresh();
      }
    });
  };

  const s = (k: string, fb = "") => settings[k] ?? fb;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* اطلاعات کلی */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base">اطلاعات فروشگاه و شبکه‌های اجتماعی</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">نام فروشگاه</label>
            <input name="store_name" defaultValue={s("store_name", "فروشگاه نمونه")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">آدرس اینترنتی سایت (STORE URL)</label>
            <input name="store_url" dir="ltr" defaultValue={s("store_url", "http://localhost:3000")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">تلفن پشتیبانی</label>
            <input name="phone" dir="ltr" defaultValue={s("phone")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">ایمیل عمومی پشتیبانی</label>
            <input name="email" dir="ltr" defaultValue={s("email")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">لینک اینستاگرام</label>
            <input name="instagram" dir="ltr" defaultValue={s("instagram")} placeholder="https://instagram.com/..." className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">لینک تلگرام</label>
            <input name="telegram" dir="ltr" defaultValue={s("telegram")} placeholder="https://t.me/..." className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">لینک واتساپ</label>
            <input name="whatsapp" dir="ltr" defaultValue={s("whatsapp")} placeholder="https://wa.me/98912..." className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">شناسه یا لینک اینماد (Enamad)</label>
            <input name="enamad_code" dir="ltr" defaultValue={s("enamad_code")} placeholder="کد عددی اینماد یا لینک کامل https://..." className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">نشانی فیزیکی فروشگاه</label>
          <input name="address" defaultValue={s("address")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">توضیحات سئو و معرفی کوتاه</label>
          <textarea name="store_description" rows={2} defaultValue={s("store_description")} className="w-full rounded-xl border border-slate-200 p-3 text-sm" />
        </div>
      </div>

      {/* ارسال، انبار و پرداخت */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base">تنظیمات ارسال، انبار و پرداخت</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">هزینه ارسال ثابت (تومان)</label>
            <input name="shipping_fee" type="number" min={0} dir="ltr" defaultValue={s("shipping_fee", "35000")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">حداقل خرید ارسال رایگان</label>
            <input name="free_shipping_threshold" type="number" min={0} dir="ltr" defaultValue={s("free_shipping_threshold", "3000000")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">آستانه هشدار کمبود موجودی</label>
            <input name="low_stock_threshold" type="number" min={1} dir="ltr" defaultValue={s("low_stock_threshold", "3")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">لغو خودکار سفارش معلق (ساعت)</label>
            <input name="cod_cancel_hours" type="number" min={1} dir="ltr" defaultValue={s("cod_cancel_hours", "24")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">مرچنت کد درگاه زرین‌پال (اختیاری)</label>
          <input name="zarinpal_merchant" dir="ltr" defaultValue={s("zarinpal_merchant")} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left font-mono" />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input type="checkbox" name="cod_enabled" defaultChecked={s("cod_enabled", "true") !== "false"} className="w-4 h-4 rounded accent-indigo-600" />
            فعال بودن پرداخت در محل (COD)
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-rose-700 cursor-pointer">
            <input type="checkbox" name="maintenance_mode" defaultChecked={s("maintenance_mode", "false") === "true"} className="w-4 h-4 rounded accent-rose-600" />
            نمایش بنر حالت بروزرسانی فروشگاه
          </label>
        </div>
      </div>

      {/* تنظیمات SMTP */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base">تنظیمات ارسال ایمیل (SMTP)</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">SMTP Host</label>
            <input name="smtp_host" dir="ltr" defaultValue={s("smtp_host")} placeholder="smtp.gmail.com" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">SMTP Port</label>
            <input name="smtp_port" dir="ltr" defaultValue={s("smtp_port", "465")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">SMTP User</label>
            <input name="smtp_user" dir="ltr" defaultValue={s("smtp_user")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              SMTP Password {hasSmtpPass && <span className="text-emerald-600">(تنظیم شده — برای تغییر مقدار جدید وارد کنید)</span>}
            </label>
            <input name="smtp_pass" type="password" dir="ltr" placeholder={hasSmtpPass ? "••••••••" : "App Password"} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 mb-1.5">ایمیل فرستنده (From)</label>
            <input name="store_email" dir="ltr" defaultValue={s("store_email", "noreply@shop.ir")} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
          </div>
        </div>

        <TestEmailButton defaultEmail={adminEmail} />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold px-8 py-3 rounded-xl transition"
        >
          {pending ? "در حال ذخیره..." : "ذخیره تمام تنظیمات"}
        </button>
      </div>
    </form>
  );
}
