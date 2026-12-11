"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { CartIcon, CheckIcon, PlusIcon, MinusIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export default function AddToCartButton({
  productId,
  stock = 1,
  disabled: disabledProp = false,
  compact = false,
  showQuantity = false,
}: {
  productId: string;
  stock?: number;
  disabled?: boolean;
  compact?: boolean;
  showQuantity?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [qty, setQty] = useState(1);

  const disabled = disabledProp || stock <= 0 || pending;

  function handle() {
    startTransition(async () => {
      const res = await addToCart(productId, qty);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      setDone(true);
      toast("محصول به سبد خرید اضافه شد", "success");
      setTimeout(() => setDone(false), 2000);
      router.refresh();
    });
  }

  return (
    <div className={`flex items-center gap-2 ${compact ? "" : "w-full"}`}>
      {showQuantity && stock > 1 && (
        <div
          className="flex items-center t-surface-alt t-btn p-1 h-12 shrink-0 border"
          style={{ borderColor: "var(--border-color)" }}
        >
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(stock, q + 1))}
            disabled={qty >= stock}
            aria-label="افزایش تعداد"
            className="w-8 h-10 t-btn t-surface flex items-center justify-center t-ink disabled:opacity-40"
          >
            <PlusIcon className="w-4 h-4" />
          </button>
          <span className="w-8 text-center font-black text-sm t-ink">{toFa(qty)}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="کاهش تعداد"
            className="w-8 h-10 t-btn t-surface flex items-center justify-center t-ink disabled:opacity-40"
          >
            <MinusIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handle}
        disabled={disabled}
        className={`t-btn font-extrabold flex items-center justify-center gap-2 transition ${
          compact ? "h-9 px-3 text-xs w-full" : "flex-1 h-12 text-sm"
        } ${
          disabled
            ? "bg-slate-200 text-slate-400 cursor-not-allowed"
            : done
            ? "bg-emerald-600 text-white"
            : "t-brand-bg active:scale-[0.98]"
        }`}
      >
        {done ? (
          <>
            <CheckIcon className="w-4 h-4" /> اضافه شد
          </>
        ) : (
          <>
            <CartIcon className="w-4 h-4" />
            {stock <= 0 ? "ناموجود" : pending ? "..." : compact ? "افزودن به سبد" : "افزودن به سبد خرید"}
          </>
        )}
      </button>
    </div>
  );
}
