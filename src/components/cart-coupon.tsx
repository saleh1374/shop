"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { applyCartCoupon, clearCartCoupon } from "@/app/actions";
import { TagIcon, XIcon } from "@/components/icons";
import { toToman } from "@/lib/format";

export default function CartCoupon({
  initialCode,
  discountAmount,
  error,
}: {
  initialCode: string;
  discountAmount: number;
  error: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [code, setCode] = useState(initialCode);
  const [msg, setMsg] = useState(error);

  function apply() {
    if (!code.trim()) return;
    startTransition(async () => {
      const res = await applyCartCoupon(code.trim());
      if (res.ok) setMsg("");
      else setMsg(res.error ?? "کد تخفیف معتبر نیست");
      router.refresh();
    });
  }

  function clear() {
    startTransition(async () => {
      await clearCartCoupon();
      setCode("");
      setMsg("");
      router.refresh();
    });
  }

  return (
    <div className="t-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-black text-sm t-ink flex items-center gap-2">
          <TagIcon className="w-4 h-4 t-brand-text" /> کد تخفیف
        </h2>
        {initialCode && (
          <button
            type="button"
            onClick={clear}
            disabled={pending}
            className="flex items-center gap-1 text-xs font-bold text-rose-600 hover:opacity-80 transition"
          >
            <XIcon className="w-3.5 h-3.5" /> حذف کد
          </button>
        )}
      </div>

      {initialCode ? (
        <div
          className={`text-sm font-bold p-3 t-btn ${
            discountAmount > 0
              ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/25"
              : "bg-rose-500/10 text-rose-600 border border-rose-500/25"
          }`}
        >
          {discountAmount > 0
            ? `کد ${initialCode} اعمال شد: ${toToman(discountAmount)} تخفیف`
            : msg || "این کد روی سبد فعلی قابل اعمال نیست"}
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="کد تخفیف خود را وارد کنید"
            dir="ltr"
            className="flex-1 h-11 t-btn border t-border t-surface t-ink px-3.5 text-sm font-mono uppercase text-left transition"
          />
          <button
            type="button"
            onClick={apply}
            disabled={pending}
            className="h-11 px-5 t-btn t-brand-bg text-sm font-bold transition shrink-0 disabled:opacity-60"
          >
            {pending ? "..." : "اعمال"}
          </button>
        </div>
      )}
      {msg && !initialCode && <div className="text-xs font-bold text-rose-600 mt-2">{msg}</div>}
    </div>
  );
}
