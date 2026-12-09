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

type ProductForCard = {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  stock: number;
  views?: number;
  images: { url: string }[];
  _avg?: { rating: number | null };
  _count?: { reviews: number };
};

export default function ProductCard({
  product,
  viewMode = "grid",
  initialWished = false,
}: {
  product: ProductForCard;
  viewMode?: "grid" | "list";
  initialWished?: boolean;
}) {
  const price = cartItemPrice(product);
  const hasSale = product.salePrice && product.salePrice > 0 && product.salePrice < product.price;
  const images = product.images;
  const [hovered, setHovered] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();
  const currentImage = hovered && images.length > 1 ? images[1].url : images[0]?.url;
  const avgRating = product._avg?.rating ?? 0;
  const reviewCount = product._count?.reviews ?? 0;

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
        className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-200 flex flex-row relative"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Link href={`/products/${product.slug}`} className="relative w-36 sm:w-48 h-36 sm:h-48 shrink-0 bg-slate-50 overflow-hidden block">
          {currentImage ? (
            <Image src={currentImage} alt={product.name} fill sizes="192px" className="object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm">بدون تصویر</div>
          )}
          {hasSale && (
            <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-lg">
              {toFa(Math.round(((product.price - price) / product.price) * 100))}٪
            </span>
          )}
        </Link>
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <Link href={`/products/${product.slug}`} className="text-sm font-bold text-slate-800 hover:text-indigo-600 line-clamp-2">
                {product.name}
              </Link>
              <WishlistButton productId={product.id} initialWished={initialWished} size="sm" />
            </div>
            {avgRating > 0 && (
              <div className="flex items-center gap-1 mt-1.5">
                <div className="flex text-amber-400" dir="ltr">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= Math.round(avgRating) ? "fill-current" : "text-slate-200"}`} />
                  ))}
                </div>
                <span className="text-xs text-slate-400">({toFa(reviewCount)})</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <div>
              {hasSale && <div className="text-xs text-slate-400 line-through">{toToman(product.price)}</div>}
              <div className="text-lg font-extrabold text-indigo-700">{toToman(price)}</div>
            </div>
            {product.stock > 0 ? (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={pending}
                className="h-9 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-indigo-700 transition disabled:opacity-60"
              >
                <CartIcon className="w-4 h-4" />
                {pending ? "..." : "افزودن به سبد"}
              </button>
            ) : (
              <span className="text-xs text-red-600 font-bold">ناموجود</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* دکمه علاقه‌مندی */}
      <div className="absolute top-2 left-2 z-10">
        <WishlistButton productId={product.id} initialWished={initialWished} size="sm" />
      </div>

      {/* بج تخفیف و ناموجود */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
        {hasSale && (
          <span className="bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-lg shadow-sm">
            {toFa(Math.round(((product.price - price) / product.price) * 100))}٪ تخفیف
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-slate-700 text-white text-[11px] font-bold px-2 py-0.5 rounded-lg shadow-sm">ناموجود</span>
        )}
      </div>

      {/* تصویر */}
      <Link href={`/products/${product.slug}`} className="relative aspect-square bg-slate-50 overflow-hidden block">
        {currentImage ? (
          <Image
            src={currentImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm">بدون تصویر</div>
        )}
      </Link>

      {/* اطلاعات */}
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-6 min-h-10 hover:text-indigo-600 transition">
            {product.name}
          </h3>
        </Link>

        {avgRating > 0 && (
          <div className="flex items-center gap-1">
            <div className="flex text-amber-400" dir="ltr">
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= Math.round(avgRating) ? "fill-current" : "text-slate-200"}`} />
              ))}
            </div>
            <span className="text-xs text-slate-400">({toFa(reviewCount)})</span>
          </div>
        )}

        <div className="mt-auto pt-2 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            {hasSale && <div className="text-[11px] text-slate-400 line-through">{toToman(product.price)}</div>}
            <div className="text-sm sm:text-base font-extrabold text-indigo-700">{toToman(price)}</div>
          </div>
          {product.stock > 0 && (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={pending}
              aria-label="افزودن به سبد خرید"
              title="افزودن به سبد خرید"
              className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition shrink-0 disabled:opacity-50"
            >
              <CartIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
