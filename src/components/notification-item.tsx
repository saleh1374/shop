"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteNotification, markNotificationRead } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import {
  BellIcon,
  BoxIcon,
  TicketIcon,
  SparklesIcon,
  MegaphoneIcon,
  TrashIcon,
  CheckIcon,
} from "@/components/icons";
import { formatDateTime } from "@/lib/format";

export default function NotificationItem({
  id,
  title,
  message,
  type,
  orderId,
  read,
  createdAt,
  isAdmin = false,
}: {
  id: string;
  title: string;
  message: string;
  type: string;
  orderId: string | null;
  read: boolean;
  createdAt: string;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const Icon =
    type === "ORDER" || type === "STATUS"
      ? BoxIcon
      : type === "TICKET"
      ? TicketIcon
      : type === "WELCOME"
      ? SparklesIcon
      : type === "PROMO"
      ? MegaphoneIcon
      : BellIcon;

  const iconCls =
    type === "ORDER" || type === "STATUS"
      ? "bg-indigo-50 text-indigo-600"
      : type === "TICKET"
      ? "bg-emerald-50 text-emerald-600"
      : type === "PROMO"
      ? "bg-rose-50 text-rose-600"
      : "bg-amber-50 text-amber-600";

  const orderHref = orderId ? (isAdmin ? `/admin/orders/${orderId}` : `/account/orders/${orderId}`) : null;

  const handleMarkRead = () => {
    if (read) return;
    start(async () => {
      await markNotificationRead(id);
      router.refresh();
    });
  };

  const handleDelete = () => {
    start(async () => {
      await deleteNotification(id);
      toast("اعلان حذف شد", "info");
      router.refresh();
    });
  };

  return (
    <div
      className={`rounded-2xl border p-4 flex items-start gap-3.5 transition ${
        read ? "bg-white border-slate-200" : "bg-indigo-50/50 border-indigo-200"
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconCls}`}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-sm text-slate-900">{title}</span>
          {!read && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
        </div>
        <p className="text-xs text-slate-600 leading-6 mt-1">{message}</p>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-400">
          <span>{formatDateTime(createdAt)}</span>
          {orderHref && (
            <Link href={orderHref} onClick={handleMarkRead} className="text-indigo-600 font-bold hover:underline">
              مشاهده سفارش ←
            </Link>
          )}
          {type === "TICKET" && (
            <Link
              href={isAdmin ? "/admin/tickets" : "/account/tickets"}
              onClick={handleMarkRead}
              className="text-emerald-600 font-bold hover:underline"
            >
              مشاهده تیکت‌ها ←
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {!read && (
          <button
            type="button"
            disabled={pending}
            onClick={handleMarkRead}
            title="علامت به عنوان خوانده‌شده"
            className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-100/70 transition"
          >
            <CheckIcon className="w-4 h-4" />
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={handleDelete}
          title="حذف اعلان"
          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
