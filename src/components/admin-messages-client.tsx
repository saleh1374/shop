"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateContactMessageStatus, deleteContactMessage } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { formatDateTime } from "@/lib/format";
import { TrashIcon } from "@/components/icons";

type ContactMsg = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function AdminMessagesClient({ messages }: { messages: ContactMsg[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const setStatus = (id: string, status: string) => {
    start(async () => {
      await updateContactMessageStatus(id, status);
      toast("وضعیت پیام بروزرسانی شد", "success");
      router.refresh();
    });
  };

  const remove = (id: string) => {
    start(async () => {
      await deleteContactMessage(id);
      toast("پیام حذف شد", "info");
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div key={m.id} className={`rounded-3xl border p-5 space-y-3 ${m.status === "NEW" ? "bg-indigo-50/40 border-indigo-200" : "bg-white border-slate-200"}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-black text-slate-900 text-sm">{m.subject}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    m.status === "NEW"
                      ? "bg-amber-100 text-amber-800"
                      : m.status === "REPLIED"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {m.status === "NEW" ? "جدید" : m.status === "REPLIED" ? "پاسخ داده شده" : "خوانده شده"}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-3">
                <span>فرستنده: <strong className="text-slate-800">{m.name}</strong></span>
                <a href={`mailto:${m.email}`} className="text-indigo-600 hover:underline" dir="ltr">{m.email}</a>
                {m.phone && <span dir="ltr">{m.phone}</span>}
                <span className="text-slate-400">{formatDateTime(m.createdAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {m.status !== "READ" && (
                <button type="button" disabled={pending} onClick={() => setStatus(m.id, "READ")} className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-600">
                  خوانده شد
                </button>
              )}
              {m.status !== "REPLIED" && (
                <button type="button" disabled={pending} onClick={() => setStatus(m.id, "REPLIED")} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
                  پاسخ داده شد
                </button>
              )}
              <button type="button" disabled={pending} onClick={() => remove(m.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          <p className="text-sm text-slate-700 leading-7 whitespace-pre-line">{m.message}</p>
        </div>
      ))}
    </div>
  );
}
