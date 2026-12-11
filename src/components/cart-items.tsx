"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { updateCartItem, removeCartItem } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { TrashIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { toFa, toToman } from "@/lib/format";
import { cartItemPrice } from "@/lib/price";

type Item = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice: number | null;
    stock: number;
    images: { url: string }[];
  };
};

export default function CartItems({ items }: { items: Item[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  function run(fn: () => Promise<{ ok?: boolean; error?: string }>, removedMsg?: string) {
    startTransition(async () => {
      const res = await fn();
      if (res?.error) toast(res.error, "error");
      else if (removedMsg) toast(removedMsg, "info");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const price = cartItemPrice(item.product);
        const hasSale = Boolean(
          item.product.salePrice && item.product.salePrice > 0 && item.product.salePrice < item.product.price
        );
        const image = item.product.images[0]?.url;
        return (
          <div key={item.id} className="t-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
            <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
              <Link
                href={`/products/${item.product.slug}`}
                className="relative w-20 h-20 sm:w-24 sm:h-24 t-img-frame overflow-hidden t-surface-alt border t-border shrink-0 block"
              >
                {image ? (
                  <Image src={image} alt={item.product.name} fill sizes="96px" className="object-cover" />
                ) : (
                  <span className="w-full h-full flex items-center justify-center t-muted text-xs">بدون تصویر</span>
                )}
              </Link>

              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.product.slug}`}
                  className="text-sm sm:text-base font-bold t-ink line-clamp-2 hover:opacity-75 transition"
                >
                  {item.product.name}
                </Link>
                <div className="flex flex-wrap items-center gap-2 text-xs t-muted mt-1">
                  <span>
                    {toToman(price)} × {toFa(item.quantity)}
                  </span>
                  {hasSale && <span className="line-through opacity-70">{toToman(item.product.price)}</span>}
                </div>
                <div className="text-sm sm:text-base font-black t-brand-text mt-1.5">
                  {toToman(price * item.quantity)}
                </div>
                {item.quantity >= item.product.stock && item.product.stock > 0 && (
                  <div className="text-[11px] text-amber-600 font-bold mt-1">
                    حداکثر موجودی انبار ({toFa(item.product.stock)} عدد)
                  </div>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 t-border shrink-0">
              <div className="flex items-center gap-1 t-surface-alt border t-border t-btn p-1">
                <button
                  type="button"
                  onClick={() => run(() => updateCartItem(item.id, item.quantity + 1))}
                  disabled={pending || item.quantity >= item.product.stock}
                  className="w-9 h-9 sm:w-8 sm:h-8 t-btn t-surface flex items-center justify-center t-ink hover:opacity-75 disabled:opacity-40 transition"
                  aria-label="افزایش"
                >
                  <PlusIcon className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-black t-ink">{toFa(item.quantity)}</span>
                <button
                  type="button"
                  onClick={() => run(() => updateCartItem(item.id, item.quantity - 1))}
                  disabled={pending || item.quantity <= 1}
                  className="w-9 h-9 sm:w-8 sm:h-8 t-btn t-surface flex items-center justify-center t-ink hover:opacity-75 disabled:opacity-40 transition"
                  aria-label="کاهش"
                >
                  <MinusIcon className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => run(() => removeCartItem(item.id), "کالا از سبد خرید حذف شد")}
                disabled={pending}
                className="text-xs text-rose-600 hover:bg-rose-500/10 flex items-center gap-1.5 font-bold px-3 py-2 t-btn transition"
              >
                <TrashIcon className="w-4 h-4" /> حذف
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
