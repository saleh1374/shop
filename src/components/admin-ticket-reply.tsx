"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { replyToSupportTicket, updateTicketStatusPriority } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import type { TicketPriority, TicketStatus } from "@/generated/prisma/enums";

export default function AdminTicketControls({
  ticketId,
  status,
  priority,
}: {
  ticketId: string;
  status: TicketStatus;
  priority: TicketPriority;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [st, setSt] = useState<TicketStatus>(status);
  const [pr, setPr] = useState<TicketPriority>(priority);
  const [pending, start] = useTransition();

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    start(async () => {
      const res = await replyToSupportTicket(ticketId, message);
      if (res?.error) toast(res.error, "error");
      else {
        setMessage("");
        toast("پاسخ پشتیبانی ارسال شد و به کاربر اطلاع‌رسانی گردید", "success");
        router.refresh();
      }
    });
  };

  const handleMeta = (nextSt: TicketStatus, nextPr: TicketPriority) => {
    setSt(nextSt);
    setPr(nextPr);
    start(async () => {
      await updateTicketStatusPriority(ticketId, nextSt, nextPr);
      toast("وضعیت/اولویت تیکت بروزرسانی شد", "info");
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-600">وضعیت:</span>
          <select
            value={st}
            disabled={pending}
            onChange={(e) => handleMeta(e.target.value as TicketStatus, pr)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white font-bold"
          >
            <option value="OPEN">باز (در انتظار پاسخ)</option>
            <option value="ANSWERED">پاسخ داده شده</option>
            <option value="CLOSED">بسته شده</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-600">اولویت:</span>
          <select
            value={pr}
            disabled={pending}
            onChange={(e) => handleMeta(st, e.target.value as TicketPriority)}
            className="h-9 px-3 rounded-xl border border-slate-200 bg-white font-bold"
          >
            <option value="LOW">کم</option>
            <option value="NORMAL">عادی</option>
            <option value="HIGH">فوری</option>
          </select>
        </div>
      </div>

      <form onSubmit={handleReply} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <label className="block text-xs font-black text-slate-800">ارسال پاسخ پشتیبانی</label>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="پاسخ خود را برای مشتری بنویسید..."
          className="w-full rounded-xl border border-slate-200 p-3 text-sm"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pending}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl disabled:opacity-50"
          >
            {pending ? "در حال ارسال..." : "ارسال پاسخ و تغییر وضعیت به پاسخ‌داده‌شده"}
          </button>
        </div>
      </form>
    </div>
  );
}
