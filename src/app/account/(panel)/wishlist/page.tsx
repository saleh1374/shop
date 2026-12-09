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
          <h1 className="text-xl font-black text-slate-900">علاقه‌مندی‌ها ({toFa(items.length)})</h1>
          <p className="text-xs text-slate-500 mt-0.5">محصولاتی که برای خرید بعدی ذخیره کرده‌اید</p>
        </div>
        {items.length > 0 && <WishlistBulkActions hasAvailable={hasAvailable} />}
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <HeartIcon className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-700">لیست علاقه‌مندی‌های شما خالی است</div>
          <Link href="/products" className="inline-block bg-indigo-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl">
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
              <div key={w.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="relative aspect-square bg-slate-100">
                  <Link href={`/products/${p.slug}`} className="block w-full h-full">
                    {p.images[0] && (
                      <Image
                        src={p.images[0].url}
                        alt={p.name}
                        fill
                        className={`object-cover ${unavailable ? "opacity-50 grayscale" : ""}`}
                        sizes="300px"
                      />
                    )}
                  </Link>
                  {pct > 0 && !unavailable && (
                    <span className="absolute top-3 right-3 bg-rose-600 text-white text-[11px] font-black px-2 py-0.5 rounded-lg">
                      {toFa(pct)}٪ تخفیف
                    </span>
                  )}
                  {unavailable && (
                    <span className="absolute top-3 right-3 bg-slate-800 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg">
                      {!p.active ? "ناموجود / غیرفعال" : "اتمام موجودی"}
                    </span>
                  )}
                  <div className="absolute top-3 left-3">
                    <WishlistButton productId={p.id} initialWished={true} size="sm" />
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <Link href={`/products/${p.slug}`} className="font-bold text-sm text-slate-900 hover:text-indigo-600 line-clamp-2">
                      {p.name}
                    </Link>
                    <div className="mt-2">
                      {pct > 0 && (
                        <div className="text-xs text-slate-400 line-through">{toToman(p.price)}</div>
                      )}
                      <div className="font-black text-indigo-700 text-sm">{toToman(finalPrice)}</div>
                    </div>
                  </div>
                  {!unavailable ? (
                    <AddToCartButton productId={p.id} disabled={false} compact />
                  ) : (
                    <div className="text-center text-xs font-bold text-slate-400 bg-slate-100 py-2 rounded-xl">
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
