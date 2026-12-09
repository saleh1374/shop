"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { broadcastNotification } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { MegaphoneIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export default function AdminBroadcastForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    start(async () => {
      const res = await broadcastNotification(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast(`اعلان برای ${toFa(res.count ?? 0)} کاربر ارسال شد`, "success");
        formEl.reset();
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3.5">
      <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
        <MegaphoneIcon className="w-4 h-4 text-indigo-600" />
        ارسال اعلان همگانی به کاربران
      </h2>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">گروه هدف</label>
          <select name="audience" defaultValue="ALL" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs bg-white">
            <option value="ALL">همه کاربران فعال</option>
            <option value="BUYERS">فقط مشتریانی که خرید داشته‌اند</option>
            <option value="ADMINS">فقط مدیران</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">نوع اعلان</label>
          <select name="type" defaultValue="PROMO" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs bg-white">
            <option value="PROMO">تخفیف و جشنواره (رعایت تنظیمات کاربر)</option>
            <option value="INFO">اطلاع‌رسانی عمومی / سیستمی</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1">عنوان اعلان *</label>
        <input name="title" required placeholder="مثلاً: کد تخفیف ویژه آخر هفته 🎁" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1">متن پیام *</label>
        <textarea name="message" required rows={3} placeholder="متن کامل اعلان را اینجا بنویسید..." className="w-full rounded-xl border border-slate-200 p-3 text-sm" />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={pending} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl disabled:opacity-50">
          {pending ? "در حال ارسال..." : "ارسال اعلان همگانی"}
        </button>
      </div>
    </form>
  );
}
