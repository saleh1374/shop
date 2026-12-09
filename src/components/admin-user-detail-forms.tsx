"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateUserDetails, adminResetUserPassword, sendDirectUserNotification } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { KeyIcon, BellIcon } from "@/components/icons";

export default function AdminUserDetailForms({
  user,
}: {
  user: { id: string; name: string; email: string; phone: string | null };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [newPass, setNewPass] = useState("");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMsg, setNotifMsg] = useState("");
  const [pending, start] = useTransition();

  const handleEdit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await updateUserDetails(user.id, fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast("مشخصات کاربر ذخیره شد", "success");
        router.refresh();
      }
    });
  };

  const handleResetPass = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await adminResetUserPassword(user.id, newPass);
      if (res?.error) toast(res.error, "error");
      else {
        toast("رمز عبور جدید برای کاربر تنظیم شد", "success");
        setNewPass("");
      }
    });
  };

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await sendDirectUserNotification(user.id, notifTitle, notifMsg);
      if (res?.error) toast(res.error, "error");
      else {
        toast("اعلان مستقیم به کاربر ارسال شد", "success");
        setNotifTitle("");
        setNotifMsg("");
      }
    });
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleEdit} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-black text-slate-900 text-sm">ویرایش مشخصات کاربر</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">نام</label>
            <input name="name" required defaultValue={user.name} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">ایمیل</label>
            <input name="email" type="email" required dir="ltr" defaultValue={user.email} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">موبایل</label>
            <input name="phone" dir="ltr" defaultValue={user.phone ?? ""} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left" />
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" disabled={pending} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50">
            ذخیره مشخصات
          </button>
        </div>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        <form onSubmit={handleResetPass} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
            <KeyIcon className="w-4 h-4 text-amber-600" />
            تنظیم رمز عبور موقت
          </h2>
          <input
            type="text"
            required
            minLength={6}
            dir="ltr"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="رمز جدید (حداقل ۶ کاراکتر)"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left font-mono"
          />
          <button type="submit" disabled={pending} className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 rounded-xl disabled:opacity-50">
            تغییر رمز کاربر
          </button>
        </form>

        <form onSubmit={handleNotify} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-2.5">
          <h2 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
            <BellIcon className="w-4 h-4 text-indigo-600" />
            ارسال اعلان مستقیم به کاربر
          </h2>
          <input
            required
            value={notifTitle}
            onChange={(e) => setNotifTitle(e.target.value)}
            placeholder="عنوان اعلان"
            className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
          />
          <textarea
            rows={2}
            required
            value={notifMsg}
            onChange={(e) => setNotifMsg(e.target.value)}
            placeholder="متن پیام..."
            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs"
          />
          <button type="submit" disabled={pending} className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl disabled:opacity-50">
            ارسال اعلان
          </button>
        </form>
      </div>
    </div>
  );
}
