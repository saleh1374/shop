"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cancelOrder, reorder } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { BanIcon, RepeatIcon, CreditCardIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export default function OrderActions({
  orderId,
  status,
}: {
  orderId: string;
  status: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");

  const canCancel = status === "PENDING" || status === "PAID";

  const handleReorder = () => {
    start(async () => {
      const res = await reorder(orderId);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      const msg =
        res.skippedCount && res.skippedCount > 0
          ? `${toFa(res.addedCount ?? 0)} کالا به سبد خرید اضافه شد (${toFa(res.skippedCount)} کالا ناموجود بود)`
          : `${toFa(res.addedCount ?? 0)} کالا به سبد خرید اضافه شد`;
      toast(msg, "success");
      router.push("/cart");
    });
  };

  const handleCancel = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await cancelOrder(orderId, reason);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      toast("سفارش با موفقیت لغو شد", "info");
      setCancelOpen(false);
      router.refresh();
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {status === "PENDING" && (
          <Link
            href={`/payment/${orderId}`}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
          >
            <CreditCardIcon className="w-4 h-4" />
            پرداخت آنلاین
          </Link>
        )}

        <button
          type="button"
          onClick={handleReorder}
          disabled={pending}
          className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition disabled:opacity-50"
        >
          <RepeatIcon className="w-4 h-4" />
          سفارش مجدد
        </button>

        {canCancel && (
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            disabled={pending}
            className="inline-flex items-center gap-1.5 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold px-3.5 py-2.5 rounded-xl transition disabled:opacity-50"
          >
            <BanIcon className="w-4 h-4" />
            لغو سفارش
          </button>
        )}
      </div>

      {cancelOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setCancelOpen(false)}>
          <form
            onSubmit={handleCancel}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 p-6 w-full max-w-md space-y-4 shadow-xl animate-fade-in"
          >
            <h3 className="font-black text-slate-900 text-base">تأیید لغو سفارش</h3>
            <p className="text-xs text-slate-600 leading-6">
              آیا از لغو این سفارش مطمئن هستید؟ این عملیات قابل بازگشت نیست.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">دلیل لغو (اختیاری)</label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="مثلاً: انصراف از خرید، تغییر آدرس..."
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                انصراف
              </button>
              <button
                type="submit"
                disabled={pending}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {pending ? "در حال لغو..." : "بله، سفارش لغو شود"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
