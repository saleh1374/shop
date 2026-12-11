"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addAllWishlistToCart, clearWishlist } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { CartIcon, TrashIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export default function WishlistBulkActions({ hasAvailable }: { hasAvailable: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirmClear, setConfirmClear] = useState(false);
  const [pending, start] = useTransition();

  const handleAddAll = () => {
    start(async () => {
      const res = await addAllWishlistToCart();
      if (res.added > 0) {
        toast(`${toFa(res.added)} کالای موجود به سبد خرید اضافه شد`, "success");
        router.refresh();
      } else {
        toast("کالای موجودی در لیست علاقه‌مندی‌ها یافت نشد", "info");
      }
    });
  };

  const handleClear = () => {
    start(async () => {
      await clearWishlist();
      toast("لیست علاقه‌مندی‌ها پاک شد", "info");
      setConfirmClear(false);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasAvailable && (
        <button
          type="button"
          disabled={pending}
          onClick={handleAddAll}
          className="inline-flex items-center gap-1.5 t-brand-bg text-xs font-bold px-3.5 py-2 t-btn disabled:opacity-50 transition"
        >
          <CartIcon className="w-4 h-4" />
          افزودن همه موجودها به سبد
        </button>
      )}
      {confirmClear ? (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pending}
            onClick={handleClear}
            className="bg-rose-600 text-white text-xs font-bold px-3 py-2 t-btn"
          >
            پاک کردن قطعی
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(false)}
            className="border t-border t-muted text-xs font-bold px-3 py-2 t-btn"
          >
            انصراف
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          className="inline-flex items-center gap-1.5 border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs font-bold px-3 py-2 t-btn transition"
        >
          <TrashIcon className="w-4 h-4" />
          پاک کردن لیست
        </button>
      )}
    </div>
  );
}
