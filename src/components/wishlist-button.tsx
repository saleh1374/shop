"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleWishlist } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { HeartIcon } from "@/components/icons";

export default function WishlistButton({
  productId,
  initialWished,
  size = "md",
}: {
  productId: string;
  initialWished: boolean;
  size?: "sm" | "md";
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [wished, setWished] = useState(initialWished);
  const [pending, start] = useTransition();

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !wished;
    setWished(next);
    start(async () => {
      const res = await toggleWishlist(productId);
      if (res?.error) {
        setWished(!next);
        toast(res.error, "error");
        if ("requireAuth" in res && res.requireAuth) {
          router.push("/account/login");
        }
        return;
      }
      toast(res.wished ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد", "info");
      router.refresh();
    });
  };

  const cls =
    size === "sm"
      ? "w-8 h-8 rounded-full"
      : "w-10 h-10 rounded-xl border border-slate-200";

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      title={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      className={`${cls} flex items-center justify-center transition ${
        wished
          ? "bg-rose-50 text-rose-600 border-rose-200"
          : "bg-white/95 text-slate-500 hover:text-rose-500 hover:bg-rose-50"
      }`}
    >
      <HeartIcon className={`w-4 h-4 ${wished ? "fill-rose-500 text-rose-500" : ""}`} />
    </button>
  );
}
