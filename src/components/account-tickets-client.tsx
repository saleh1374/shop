"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSupportTicket, replyToMyTicket, closeMyTicket } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { PlusIcon, BanIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export function NewTicketForm({
  orders,
  defaultOrderId = "",
}: {
  orders: { id: string; orderNumber: string }[];
  defaultOrderId?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(Boolean(defaultOrderId));
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    start(async () => {
      const res = await createSupportTicket(fd);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      toast("تیکت پشتیبانی شما با موفقیت ثبت شد", "success");
      formEl.reset();
      setOpen(false);
      if (res.id) router.push(`/account/tickets/${res.id}`);
      else router.refresh();
    });
  };

  const inputCls = "w-full h-11 px-3.5 t-btn border t-border t-surface t-ink text-sm transition";

  return (
    <div>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="t-cta-btn t-cta-primary text-xs">
          <PlusIcon className="w-4 h-4" />
          ثبت تیکت جدید
        </button>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="t-card p-5 sm:p-6 space-y-4 shadow-sm animate-fade-in"
          style={{ borderColor: "var(--brand)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-black t-ink text-sm">ارسال تیکت پشتیبانی جدید</h2>
            <button type="button" onClick={() => setOpen(false)} className="text-xs t-muted hover:text-[var(--ink)]">
              بستن ✕
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold t-muted mb-1.5">موضوع تیکت *</label>
              <input
                name="subject"
                required
                placeholder="مثلاً: پیگیری زمان ارسال سفارش"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">دپارتمان</label>
              <select
                name="department"
                defaultValue={defaultOrderId ? "ORDER" : "OTHER"}
                className={inputCls}
              >
                <option value="ORDER">پیگیری سفارش</option>
                <option value="PAYMENT">پرداخت و مالی</option>
                <option value="TECHNICAL">پشتیبانی فنی</option>
                <option value="OTHER">سایر موارد</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">اولویت</label>
              <select name="priority" defaultValue="NORMAL" className={inputCls}>
                <option value="LOW">کم</option>
                <option value="NORMAL">عادی</option>
                <option value="HIGH">فوری</option>
              </select>
            </div>

            {orders.length > 0 && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold t-muted mb-1.5">مرتبط با سفارش (اختیاری)</label>
                <select name="orderId" defaultValue={defaultOrderId} className={inputCls}>
                  <option value="">بدون ارتباط با سفارش خاص</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      سفارش #{toFa(o.orderNumber)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold t-muted mb-1.5">متن پیام *</label>
              <textarea
                name="message"
                required
                rows={4}
                placeholder="توضیحات کامل درخواست یا مشکل خود را بنویسید..."
                className="w-full t-btn border t-border t-surface t-ink p-3 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-4 py-2 t-btn border t-border text-xs font-bold t-muted hover:text-[var(--ink)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={pending}
              className="px-5 py-2 t-btn t-brand-bg text-xs font-bold disabled:opacity-50"
            >
              {pending ? "در حال ارسال..." : "ارسال تیکت"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function TicketReplyBox({ ticketId, status }: { ticketId: string; status: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    start(async () => {
      const res = await replyToMyTicket(ticketId, message);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      setMessage("");
      toast("پاسخ شما ارسال شد", "success");
      router.refresh();
    });
  };

  const handleClose = () => {
    start(async () => {
      const res = await closeMyTicket(ticketId);
      if (res?.error) toast(res.error, "error");
      else toast("تیکت بسته شد", "info");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleReply} className="t-card p-5 space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black t-ink">
          {status === "CLOSED" ? "ارسال پیام جدید (تیکت دوباره باز می‌شود)" : "ارسال پاسخ جدید"}
        </label>
        {status !== "CLOSED" && (
          <button
            type="button"
            disabled={pending}
            onClick={handleClose}
            className="inline-flex items-center gap-1 text-xs font-bold t-muted hover:text-rose-600 transition"
          >
            <BanIcon className="w-3.5 h-3.5" />
            بستن تیکت
          </button>
        )}
      </div>
      <textarea
        rows={3}
        required
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="پیام خود را بنویسید..."
        className="w-full t-btn border t-border t-surface t-ink p-3 text-sm"
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="t-brand-bg text-xs font-bold px-5 py-2.5 t-btn disabled:opacity-50 transition"
        >
          {pending ? "در حال ارسال..." : "ارسال پیام"}
        </button>
      </div>
    </form>
  );
}
