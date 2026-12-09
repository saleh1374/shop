"use client";

import { useTransition } from "react";
import { payOrder } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { CreditCardIcon } from "@/components/icons";

export default function PayButton({ orderId }: { orderId: string }) {
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const handlePay = () => {
    start(async () => {
      const res = await payOrder(orderId);
      if (res?.error) {
        toast(res.error, "error");
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handlePay}
      disabled={pending}
      className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold flex items-center justify-center gap-2 transition"
    >
      <CreditCardIcon className="w-5 h-5" />
      {pending ? "در حال پردازش پرداخت..." : "تأیید و پرداخت آنلاین"}
    </button>
  );
}
