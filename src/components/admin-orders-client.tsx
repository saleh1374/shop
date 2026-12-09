"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { bulkUpdateOrderStatus, cancelStaleCodOrders } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { toFa, toToman, formatDateTime, orderStatusLabel } from "@/lib/format";
import { DownloadIcon, ClockIcon, InvoiceIcon } from "@/components/icons";

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string;
  customerPhone: string;
  paymentGateway: string;
  trackingCode: string | null;
  total: number;
  itemsCount: number;
  createdAt: string;
};

export function AdminOrdersHeaderActions({ exportQuery }: { exportQuery: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const handleCancelStale = () => {
    start(async () => {
      const res = await cancelStaleCodOrders();
      if (res?.ok) {
        toast(
          res.cancelled > 0
            ? `${toFa(res.cancelled)} سفارش معلق منقضی‌شده لغو شد`
            : "سفارش معلق منقضی‌شده‌ای یافت نشد",
          "info"
        );
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={handleCancelStale}
        className="inline-flex items-center gap-1.5 border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold px-3.5 py-2.5 rounded-xl transition disabled:opacity-50"
      >
        <ClockIcon className="w-4 h-4" />
        {pending ? "در حال بررسی..." : "لغو معلق‌های منقضی"}
      </button>
      <a
        href={`/api/admin/orders/export${exportQuery ? `?${exportQuery}` : ""}`}
        className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
      >
        <DownloadIcon className="w-4 h-4" />
        خروجی کامل CSV
      </a>
    </div>
  );
}

export default function AdminOrdersTable({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState("SHIPPED");
  const [pending, start] = useTransition();

  const allSelected = orders.length > 0 && selected.length === orders.length;

  const toggleAll = () => setSelected(allSelected ? [] : orders.map((o) => o.id));
  const toggleOne = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const applyBulk = () => {
    if (selected.length === 0) return;
    start(async () => {
      const res = await bulkUpdateOrderStatus(selected, bulkStatus);
      if (res?.error) toast(res.error, "error");
      else {
        toast(`وضعیت ${toFa(res.updated ?? selected.length)} سفارش به‌روزرسانی شد`, "success");
        setSelected([]);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-3">
      {selected.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 animate-fade-in">
          <span className="text-xs font-black text-indigo-900">
            {toFa(selected.length)} سفارش انتخاب شده
          </span>
          <div className="flex items-center gap-2">
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="h-9 px-3 rounded-xl border border-indigo-200 bg-white text-xs font-bold"
            >
              <option value="PAID">تغییر به: پرداخت شده</option>
              <option value="SHIPPED">تغییر به: ارسال شده</option>
              <option value="DELIVERED">تغییر به: تحویل شده</option>
              <option value="CANCELLED">تغییر به: لغو شده</option>
            </select>
            <button
              type="button"
              disabled={pending}
              onClick={applyBulk}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50"
            >
              {pending ? "در حال اعمال..." : "اعمال دسته‌ای"}
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
              <th className="p-3.5 text-center w-10">
                <input type="checkbox" checked={allSelected} onChange={toggleAll} className="rounded accent-indigo-600" />
              </th>
              <th className="p-3.5 text-right">شماره سفارش</th>
              <th className="p-3.5 text-right">مشتری</th>
              <th className="p-3.5 text-center">پرداخت</th>
              <th className="p-3.5 text-center">اقلام</th>
              <th className="p-3.5 text-right">مبلغ کل</th>
              <th className="p-3.5 text-center">وضعیت</th>
              <th className="p-3.5 text-right">تاریخ</th>
              <th className="p-3.5 text-left">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => {
              const st = orderStatusLabel(o.status);
              return (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5 text-center">
                    <input
                      type="checkbox"
                      checked={selected.includes(o.id)}
                      onChange={() => toggleOne(o.id)}
                      className="rounded accent-indigo-600"
                    />
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <Link href={`/admin/orders/${o.id}`} className="font-black text-indigo-700 hover:underline">
                      #{toFa(o.orderNumber)}
                    </Link>
                    {o.trackingCode && (
                      <div className="text-[10px] text-slate-400 font-mono" dir="ltr">
                        {o.trackingCode}
                      </div>
                    )}
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <div className="font-bold text-slate-900">{o.customerName}</div>
                    <div className="text-[11px] text-slate-400" dir="ltr">{o.customerPhone}</div>
                  </td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[11px]">
                      {o.paymentGateway === "cod" ? "در محل" : "آنلاین"}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">{toFa(o.itemsCount)}</td>
                  <td className="p-3.5 font-black text-slate-900 whitespace-nowrap">{toToman(o.total)}</td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${st.color}`}>{st.label}</span>
                  </td>
                  <td className="p-3.5 text-slate-500 whitespace-nowrap">{formatDateTime(o.createdAt)}</td>
                  <td className="p-3.5 text-left whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/invoice/${o.orderNumber}`}
                        title="فاکتور"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                      >
                        <InvoiceIcon className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg"
                      >
                        مدیریت
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
