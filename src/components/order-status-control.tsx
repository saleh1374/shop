"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatus } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { ORDER_STATUS } from "@/lib/format";

const OPTIONS = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function OrderStatusControl({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [val, setVal] = useState(status);
  const [pending, start] = useTransition();

  const onChange = (next: string) => {
    if (next === "CANCELLED" && status !== "CANCELLED") {
      if (!window.confirm("آیا از لغو این سفارش و بازگرداندن موجودی مطمئن هستید؟")) return;
    }
    const prev = val;
    setVal(next);
    start(async () => {
      const res = await updateOrderStatus(orderId, next);
      if (res?.error) {
        setVal(prev);
        toast(res.error, "error");
        return;
      }
      toast(`وضعیت سفارش به «${ORDER_STATUS[next]?.label ?? next}» تغییر کرد`, "success");
      router.refresh();
    });
  };

  return (
    <select
      value={val}
      disabled={pending}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 disabled:opacity-50"
    >
      {OPTIONS.map((k) => (
        <option key={k} value={k}>
          {ORDER_STATUS[k]?.label ?? k}
        </option>
      ))}
    </select>
  );
}
