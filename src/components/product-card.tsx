"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toFa, toToman } from "@/lib/format";
import { cartItemPrice } from "@/lib/price";
import { addToCart } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import WishlistButton from "@/components/wishlist-button";
import { StarIcon, CartIcon } from "@/components/icons";
import type { CardAspectMode } from "@/lib/theme";

type ProductForCard = {
  id: string;
  name: string;
  slug: string;
  brand?: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  views?: number;
  images: { url: string }[];
  _avg?: { rating: number | null };
  _count?: { reviews: number };
};

const ASPECT_CLASS: Record<CardAspectMode, string> = {
  square: "aspect-square",
  portrait: "aspect-[3/4]",
  landscape: "aspect-[4/3]",
};

export default function ProductCard({
  product,
  viewMode = "grid",
  initialWished = false,
  aspect = "square",
  showBrand = true,
  showQuickAdd = true,
  imageInset = false,
}: {
  product: ProductForCard;
  viewMode?: "grid" | "list";
  initialWished?: boolean;
  aspect?: CardAspectMode;
  showBrand?: boolean;
  showQuickAdd?: boolean;
  imageInset?: boolean;
}) {
  const price = cartItemPrice(product);
  const hasSale = product.salePrice && product.salePrice > 0 && product.salePrice < product.price;
  const images = product.images;
  const [hovered, setHovered] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();
  const primaryImage = images[0]?.url;
  const secondaryImage = images[1]?.url;
  const avgRating = product._avg?.rating ?? 0;
  const reviewCount = product._count?.reviews ?? 0;
  const discountPct = hasSale ? Math.round(((product.price - price) / product.price) * 100) : 0;

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      const res = await addToCart(product.id, 1);
      if (res?.error) {
        toast(res.error, "error");
      } else {
        toast(`«${product.name}» به سبد خرید اضافه شد`, "success");
        router.refresh();
      }
    });
  }

  if (viewMode === "list") {
    return (
      <div
        className="group t-card overflow-hidden hover:shadow-md transition-all duration-200 flex flex-row relative"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Link
          href={`/products/${product.slug}`}
          className="relative w-36 sm:w-48 h-36 sm:h-48 shrink-0 t-surface-alt overflow-hidden block"
        >
          {primaryImage ? (
            <Image
              src={hovered && secondaryImage ? secondaryImage : primaryImage}
              alt={product.name}
              fill
              sizes="192px"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center t-muted text-xs">بدون تصویر</div>
          )}
          {hasSale && (
            <span className="absolute top-2.5 right-2.5 bg-rose-600 text-white text-[11px] font-bold px-2 py-0.5 t-badge">
              {toFa(discountPct)}٪−
            </span>
          )}
        </Link>
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                {product.brand && (
                  <div className="text-[11px] font-semibold t-muted mb-0.5">{product.brand}</div>
                )}
                <Link href={`/products/${product.slug}`} className="text-sm font-bold t-ink hover:opacity-75 line-clamp-2 transition">
                  {product.name}
                </Link>
              </div>
              <WishlistButton productId={product.id} initialWished={initialWished} size="sm" />
            </div>
            {avgRating > 0 && (
              <div className="flex items-center gap-1 mt-1.5">
                <div className="flex text-amber-400" dir="ltr">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= Math.round(avgRating) ? "fill-current" : "opacity-25"}`} />
                  ))}
                </div>
                <span className="text-xs t-muted">({toFa(reviewCount)})</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <div>
              {hasSale && <div className="text-xs t-muted line-through">{toToman(product.price)}</div>}
              <div className="text-base font-black t-ink">{toToman(price)}</div>
            </div>
            {product.stock > 0 ? (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={pending}
                className="h-9 px-4 t-btn t-brand-bg text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-60"
              >
                <CartIcon className="w-4 h-4" />
                {pending ? "..." : "افزودن به سبد"}
              </button>
            ) : (
              <span className="text-xs text-rose-600 font-bold">ناموجود</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      className={`group t-product-card overflow-hidden transition-all duration-300 hover:shadow-[0_12px_30px_-14px_rgba(15,23,42,0.18)] flex flex-col relative ${
        imageInset ? "p-2" : ""
      }`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* علاقه‌مندی */}
      <div className={`t-card-wishlist absolute z-10 ${imageInset ? "top-4 left-4" : "top-2.5 left-2.5"}`}>
        <WishlistButton productId={product.id} initialWished={initialWished} size="sm" />
      </div>

      {/* برچسب تخفیف / ناموجود */}
      <div className={`t-card-badges absolute z-10 flex flex-col gap-1 ${imageInset ? "top-4 right-4" : "top-2.5 right-2.5"}`}>
        {hasSale && (
          <span className="bg-rose-600 text-white text-[11px] font-bold px-2 py-0.5 t-badge tracking-tight">
            {toFa(discountPct)}٪−
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-zinc-900/85 text-white text-[11px] font-bold px-2 py-0.5 t-badge">
            ناموجود
          </span>
        )}
      </div>

      {/* قاب تصویر واقعی با نرمی قابل تنظیم و افکت نرم نمایش تصویر دوم */}
      <div className="relative">
        <Link
          href={`/products/${product.slug}`}
          className={`relative ${ASPECT_CLASS[aspect]} t-surface-alt t-img-frame overflow-hidden block`}
        >
          {primaryImage ? (
            <>
              <Image
                src={primaryImage}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className={`t-card-img transition-all duration-500 ease-out ${
                  hovered && secondaryImage ? "opacity-0" : "opacity-100 t-card-img-hover"
                }`}
              />
              {secondaryImage && (
                <Image
                  src={secondaryImage}
                  alt={`${product.name} - نمای دوم`}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className={`t-card-img transition-all duration-500 ease-out ${
                    hovered ? "opacity-100 t-card-img-hover" : "opacity-0"
                  }`}
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center t-muted text-xs">بدون تصویر</div>
          )}
        </Link>

        {/* دکمه خرید سریع شناور روی گوشه تصویر (در حالت overlay فعال می‌شود) */}
        {showQuickAdd && product.stock > 0 && (
          <div className="t-card-btn-overlay-wrap absolute bottom-2.5 left-2.5 z-10">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={pending}
              aria-label="افزودن به سبد خرید"
              title="افزودن به سبد خرید"
              className="t-card-quick-btn-inline t-btn t-cta-primary shadow-md flex items-center justify-center transition disabled:opacity-50"
            >
              <CartIcon className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* جزئیات محصول */}
      <div className={`${imageInset ? "pt-3 px-1.5 pb-1.5" : "p-3.5"} flex flex-col gap-1.5 flex-1`}>
        {showBrand && product.brand && (
          <div className="text-[11px] font-semibold t-muted tracking-wide truncate">{product.brand}</div>
        )}

        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-bold t-ink line-clamp-2 leading-6 min-h-[2.75rem] group-hover:opacity-75 transition">
            {product.name}
          </h3>
        </Link>

        {avgRating > 0 && (
          <div className="flex items-center gap-1">
            <div className="flex text-amber-400" dir="ltr">
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon key={n} className={`w-3 h-3 ${n <= Math.round(avgRating) ? "fill-current" : "opacity-25"}`} />
              ))}
            </div>
            <span className="text-[11px] t-muted">({toFa(reviewCount)})</span>
          </div>
        )}

        <div
          className="mt-auto pt-2.5 border-t flex flex-col gap-2"
          style={{ borderColor: "var(--border-color)" }}
        >
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              {hasSale && <div className="text-[11px] t-muted line-through leading-tight">{toToman(product.price)}</div>}
              <div className="text-sm sm:text-[15px] font-black t-ink truncate">{toToman(price)}</div>
            </div>

            {showQuickAdd && product.stock > 0 && (
              <div className="t-card-btn-inline-wrap shrink-0">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={pending}
                  aria-label="افزودن به سبد خرید"
                  title="افزودن به سبد خرید"
                  className="t-card-quick-btn-inline t-btn t-accent-soft hover:bg-[var(--brand)] hover:text-[var(--brand-fg)] flex items-center justify-center transition disabled:opacity-50"
                >
                  <CartIcon className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {showQuickAdd && product.stock > 0 && (
            <div className="t-card-btn-full-wrap">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={pending}
                className="t-card-quick-btn-full w-full t-btn t-cta-primary text-xs font-bold flex items-center justify-center gap-1.5 px-3 py-2 transition disabled:opacity-50"
              >
                <CartIcon className="w-3.5 h-3.5" />
                {pending ? "..." : "افزودن به سبد"}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
