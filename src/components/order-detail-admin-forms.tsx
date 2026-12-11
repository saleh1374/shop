"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderTracking, updateOrderAdminNote } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { TruckIcon } from "@/components/icons";

export function OrderTrackingForm({
  orderId,
  initialCode,
  initialCarrier,
  status,
}: {
  orderId: string;
  initialCode: string;
  initialCarrier: string;
  status: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [code, setCode] = useState(initialCode);
  const [carrier, setCarrier] = useState(initialCarrier || "پست پیشتاز");
  const [markShipped, setMarkShipped] = useState(status === "PAID");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await updateOrderTracking(orderId, code, carrier, markShipped);
      if (res?.error) toast(res.error, "error");
      else {
        toast("اطلاعات ارسال و کد رهگیری ذخیره شد", "success");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3.5 no-print">
      <h2 className="font-black text-slate-900 text-sm flex items-center gap-2">
        <TruckIcon className="w-4 h-4 text-indigo-600" />
        اطلاعات ارسال و کد رهگیری مرسوله
      </h2>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">شرکت حمل / روش ارسال</label>
          <select value={carrier} onChange={(e) => setCarrier(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs bg-white">
            <option value="پست پیشتاز">پست پیشتاز</option>
            <option value="تیپاکس">تیپاکس</option>
            <option value="پیک شهری">پیک شهری</option>
            <option value="باربری">باربری</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">کد رهگیری مرسوله</label>
          <input
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="مثلاً: 12847593018475920184"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left font-mono"
          />
        </div>
      </div>
      {status === "PAID" && (
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
          <input type="checkbox" checked={markShipped} onChange={(e) => setMarkShipped(e.target.checked)} className="rounded accent-indigo-600" />
          تغییر همزمان وضعیت سفارش به «ارسال شده» و اطلاع‌رسانی به مشتری
        </label>
      )}
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50">
          {pending ? "در حال ذخیره..." : "ثبت کد رهگیری"}
        </button>
      </div>
    </form>
  );
}

export function OrderAdminNoteForm({ orderId, initialNote }: { orderId: string; initialNote: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [note, setNote] = useState(initialNote);
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await updateOrderAdminNote(orderId, note);
      if (res?.ok) {
        toast("یادداشت داخلی ذخیره شد", "success");
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3 no-print">
      <h2 className="font-black text-slate-900 text-sm">یادداشت داخلی مدیریت (محرمانه)</h2>
      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="یادداشت‌های داخلی تیم پشتیبانی یا انبار (برای مشتری نمایش داده نمی‌شود)..."
        className="w-full rounded-xl border border-slate-200 p-3 text-xs"
      />
      <div className="flex justify-end">
        <button type="submit" disabled={pending} className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50">
          {pending ? "در حال ذخیره..." : "ذخیره یادداشت"}
        </button>
      </div>
    </form>
  );
}
