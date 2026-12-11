"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toFa, toToman } from "@/lib/format";
import { cartItemPrice } from "@/lib/price";
import { addToCart } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import WishlistButton from "@/components/wishlist-button";
import { XIcon, StarIcon, CartIcon, ChevronIcon, CheckIcon, PlusIcon, MinusIcon } from "@/components/icons";

export type QuickViewProduct = {
  id: string;
  name: string;
  slug: string;
  brand?: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  lowStockThreshold?: number;
  description?: string | null;
  specs?: unknown;
  images: { url: string }[];
  category?: { name: string; slug: string } | null;
  _avg?: { rating: number | null };
  _count?: { reviews: number };
};

export function parseSpecs(specs: unknown): { label: string; value: string }[] {
  if (!Array.isArray(specs)) return [];
  return specs
    .filter(
      (item): item is { label: string; value: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as Record<string, unknown>).label === "string" &&
        typeof (item as Record<string, unknown>).value === "string" &&
        Boolean((item as Record<string, string>).label.trim()) &&
        Boolean((item as Record<string, string>).value.trim())
    )
    .map((item) => ({ label: item.label.trim(), value: item.value.trim() }));
}

export default function QuickViewModal({
  product,
  initialWished = false,
  onClose,
}: {
  product: QuickViewProduct;
  initialWished?: boolean;
  onClose: () => void;
}) {
  const price = cartItemPrice(product);
  const hasSale = Boolean(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
  const discountPct = hasSale ? Math.round(((product.price - price) / product.price) * 100) : 0;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();

  const avgRating = product._avg?.rating ?? 0;
  const reviewCount = product._count?.reviews ?? 0;
  const specs = parseSpecs(product.specs).slice(0, 4);
  const lowStock = product.stock > 0 && product.stock <= (product.lowStockThreshold ?? 3);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  function handleAddToCart() {
    startTransition(async () => {
      const res = await addToCart(product.id, qty);
      if (res?.error) {
        toast(res.error, "error");
      } else {
        toast(`${toFa(qty)} عدد «${product.name}» به سبد خرید اضافه شد`, "success");
        router.refresh();
        onClose();
      }
    });
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5"
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={`نمای سریع ${product.name}`}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/55 backdrop-blur-xs" />
      <div
        className="relative t-surface t-ink border t-border rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2">
          <WishlistButton productId={product.id} initialWished={initialWished} size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن نمای سریع"
            className="w-9 h-9 rounded-full t-surface border t-border shadow-md flex items-center justify-center t-ink hover:opacity-80 transition"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* گالری تصاویر */}
          <div className="relative aspect-square t-surface-alt overflow-hidden rounded-t-3xl md:rounded-tr-3xl md:rounded-br-3xl md:rounded-tl-none">
            {product.images.length > 0 ? (
              <Image
                src={product.images[currentIdx]?.url ?? product.images[0].url}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center t-muted text-sm">بدون تصویر</div>
            )}

            {hasSale && (
              <span className="absolute top-3.5 right-3.5 bg-rose-600 text-white text-xs font-extrabold px-2.5 py-1 t-badge shadow-sm">
                {toFa(discountPct)}٪ تخفیف
              </span>
            )}

            {product.images.length > 1 && (
              <div className="absolute bottom-3 inset-x-3 flex justify-center gap-1.5">
                {product.images.slice(0, 5).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentIdx(i)}
                    aria-label={`تصویر ${toFa(i + 1)}`}
                    className={`w-11 h-11 rounded-xl overflow-hidden border-2 transition shrink-0 bg-white/80 ${
                      i === currentIdx ? "border-[var(--brand)] scale-105 shadow-md" : "border-white/70 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <Image src={img.url} alt="" width={44} height={44} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* اطلاعات محصول */}
          <div className="p-5 sm:p-6 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-2 pl-20 md:pl-0">
              {product.category && (
                <Link
                  href={`/products?category=${product.category.slug}`}
                  onClick={onClose}
                  className="text-[11px] font-bold t-accent-soft t-brand-text px-2.5 py-0.5 t-badge hover:opacity-80 transition"
                >
                  {product.category.name}
                </Link>
              )}
              {product.brand && (
                <Link
                  href={`/products?brand=${encodeURIComponent(product.brand)}`}
                  onClick={onClose}
                  className="text-[11px] font-bold t-surface-alt t-muted px-2.5 py-0.5 t-badge hover:text-[var(--ink)] transition"
                >
                  برند: {product.brand}
                </Link>
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-black t-ink leading-snug mb-2">{product.name}</h2>

            {avgRating > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex text-amber-400" dir="ltr">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon
                      key={n}
                      className={`w-4 h-4 ${n <= Math.round(avgRating) ? "fill-current" : "opacity-25"}`}
                    />
                  ))}
                </div>
                <span className="text-xs t-muted font-medium">
                  {toFa(avgRating.toFixed(1))} از ۵ ({toFa(reviewCount)} دیدگاه)
                </span>
              </div>
            )}

            <div className="t-surface-alt border t-border rounded-2xl p-3.5 mb-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  {hasSale && (
                    <div className="text-xs t-muted line-through mb-0.5">{toToman(product.price)}</div>
                  )}
                  <div className="text-xl sm:text-2xl font-black t-brand-text">{toToman(price)}</div>
                </div>
                {hasSale && (
                  <span className="bg-rose-500/15 text-rose-600 text-xs font-extrabold px-2.5 py-1 t-badge">
                    سود شما: {toToman(product.price - price)}
                  </span>
                )}
              </div>
            </div>

            {product.description && (
              <p className="text-xs sm:text-sm t-muted leading-6 mb-4 line-clamp-3">{product.description}</p>
            )}

            {specs.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                {specs.map((sp, i) => (
                  <div key={i} className="t-surface-alt border t-border rounded-xl px-2.5 py-2">
                    <div className="text-[10px] t-muted truncate">{sp.label}</div>
                    <div className="text-xs font-bold t-ink truncate mt-0.5">{sp.value}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              {product.stock > 0 ? (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    lowStock ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  <CheckIcon className="w-4 h-4" />
                  {lowStock
                    ? `تنها ${toFa(product.stock)} عدد در انبار باقی مانده`
                    : `موجود در انبار (${toFa(product.stock)} عدد)`}
                </span>
              ) : (
                <span className="text-xs text-rose-600 font-bold">در حال حاضر ناموجود است</span>
              )}

              {product.stock > 0 && (
                <div className="flex items-center border t-border t-surface rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    aria-label="کاهش تعداد"
                    className="w-8 h-8 flex items-center justify-center t-ink hover:bg-[var(--surface-alt)] transition"
                  >
                    <MinusIcon className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 h-8 flex items-center justify-center text-xs font-black border-x t-border">
                    {toFa(qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    aria-label="افزایش تعداد"
                    className="w-8 h-8 flex items-center justify-center t-ink hover:bg-[var(--surface-alt)] transition"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-auto flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock === 0 || pending}
                className="flex-1 h-11 t-btn t-cta-primary font-extrabold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CartIcon className="w-4 h-4" />
                {pending ? "در حال افزودن..." : "افزودن به سبد خرید"}
              </button>
              <Link
                href={`/products/${product.slug}`}
                onClick={onClose}
                className="h-11 px-4 t-btn border t-border t-surface t-ink font-bold text-xs flex items-center justify-center gap-1.5 hover:border-[var(--brand)] transition"
              >
                جزئیات کامل
                <ChevronIcon className="w-3.5 h-3.5 rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
