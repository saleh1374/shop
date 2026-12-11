import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toFa, toToman } from "@/lib/format";
import { effectivePrice, discountPercent } from "@/lib/price";
import WishlistButton from "@/components/wishlist-button";
import WishlistBulkActions from "@/components/wishlist-actions";
import AddToCartButton from "@/components/add-to-cart-button";
import { HeartIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AccountWishlistPage() {
  const session = await requireUser("/account/wishlist");
  const items = await db.wishlistItem.findMany({
    where: { userId: session.id },
    include: {
      product: {
        include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const hasAvailable = items.some((w) => w.product.active && w.product.stock > 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-section-title t-ink">علاقه‌مندی‌ها ({toFa(items.length)})</h1>
          <p className="text-xs t-muted mt-0.5">محصولاتی که برای خرید بعدی ذخیره کرده‌اید</p>
        </div>
        {items.length > 0 && <WishlistBulkActions hasAvailable={hasAvailable} />}
      </div>

      {items.length === 0 ? (
        <div className="t-card p-12 text-center space-y-3">
          <HeartIcon className="w-12 h-12 t-muted opacity-40 mx-auto" />
          <div className="font-bold t-ink">لیست علاقه‌مندی‌های شما خالی است</div>
          <Link href="/products" className="t-cta-btn t-cta-primary text-xs">
            مشاهده محصولات
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((w) => {
            const p = w.product;
            const finalPrice = effectivePrice(p.price, p.salePrice);
            const pct = discountPercent(p.price, p.salePrice);
            const unavailable = !p.active || p.stock <= 0;

            return (
              <div key={w.id} className="t-product-card overflow-hidden flex flex-col">
                <div className="relative aspect-square t-surface-alt t-img-frame overflow-hidden">
                  <Link href={`/products/${p.slug}`} className="block w-full h-full">
                    {p.images[0] && (
                      <Image
                        src={p.images[0].url}
                        alt={p.name}
                        fill
                        className={`t-card-img ${unavailable ? "opacity-50 grayscale" : ""}`}
                        sizes="300px"
                      />
                    )}
                  </Link>
                  {pct > 0 && !unavailable && (
                    <span className="absolute top-3 right-3 bg-rose-600 text-white text-[11px] font-black px-2 py-0.5 t-badge">
                      {toFa(pct)}٪ تخفیف
                    </span>
                  )}
                  {unavailable && (
                    <span className="absolute top-3 right-3 bg-zinc-900/85 text-white text-[11px] font-bold px-2.5 py-0.5 t-badge">
                      {!p.active ? "ناموجود / غیرفعال" : "اتمام موجودی"}
                    </span>
                  )}
                  <div className="absolute top-3 left-3">
                    <WishlistButton productId={p.id} initialWished={true} size="sm" />
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <Link href={`/products/${p.slug}`} className="font-bold text-sm t-ink hover:opacity-75 line-clamp-2">
                      {p.name}
                    </Link>
                    <div className="mt-2">
                      {pct > 0 && <div className="text-xs t-muted line-through">{toToman(p.price)}</div>}
                      <div className="font-black t-brand-text text-sm">{toToman(finalPrice)}</div>
                    </div>
                  </div>
                  {!unavailable ? (
                    <AddToCartButton productId={p.id} disabled={false} compact />
                  ) : (
                    <div className="text-center text-xs font-bold t-muted t-surface-alt py-2 t-btn">
                      در حال حاضر ناموجود
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
