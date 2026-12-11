import Link from "next/link";
import { cookies } from "next/headers";
import { getCart } from "@/lib/cart";
import { toFa, toToman } from "@/lib/format";
import { applyDiscount } from "@/lib/discount";
import { shippingFee } from "@/lib/shipping";
import CartItems from "@/components/cart-items";
import CartCoupon from "@/components/cart-coupon";
import { CartIcon, TruckIcon, ShieldIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const { items, subtotal, count } = await getCart();
  const store = await cookies();
  const couponCode = store.get("coupon_code")?.value ?? "";

  const coupon = couponCode ? await applyDiscount(couponCode, subtotal) : null;
  const discountAmount = coupon?.ok ? coupon.amount : 0;
  const couponError = coupon && !coupon.ok ? coupon.error : "";

  const ship = await shippingFee(subtotal);
  const total = Math.max(0, subtotal - discountAmount + ship.fee);
  const freeProgress =
    ship.threshold > 0 ? Math.min(100, Math.round((subtotal / ship.threshold) * 100)) : 100;

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="t-card p-10 sm:p-14 space-y-4">
          <span className="w-16 h-16 mx-auto t-btn t-accent-soft flex items-center justify-center">
            <CartIcon className="w-8 h-8" />
          </span>
          <h1 className="t-section-title t-ink">سبد خرید شما خالی است</h1>
          <p className="text-sm t-muted max-w-sm mx-auto">
            محصولات دلخواه خود را از فروشگاه انتخاب و به سبد خرید اضافه کنید.
          </p>
          <div className="pt-2">
            <Link href="/products" className="t-cta-btn t-cta-primary">
              مشاهده محصولات فروشگاه
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="t-container py-5 sm:py-8 space-y-5 sm:space-y-6">
      {/* نوار مراحل خرید */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="t-section-title t-ink">
            سبد خرید <span className="text-sm sm:text-base font-bold t-muted">({toFa(count)} کالا)</span>
          </h1>
        </div>
        <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold">
          <span className="px-2 sm:px-3 py-1.5 t-btn t-brand-bg text-center truncate">۱. سبد خرید</span>
          <span className="hidden sm:inline t-muted">←</span>
          <span className="px-2 sm:px-3 py-1.5 t-btn t-surface border t-border t-muted text-center truncate">۲. آدرس و تسویه</span>
          <span className="hidden sm:inline t-muted">←</span>
          <span className="px-2 sm:px-3 py-1.5 t-btn t-surface border t-border t-muted text-center truncate">۳. پرداخت</span>
        </div>
      </div>

      {/* نوار پیشرفت ارسال رایگان */}
      {ship.threshold > 0 && (
        <div className="t-card p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 t-ink">
              <TruckIcon className="w-4 h-4 t-brand-text" />
              {ship.free ? (
                <span className="text-emerald-600">تبریک! سفارش شما شامل ارسال رایگان است</span>
              ) : (
                <span>
                  فقط <strong className="t-brand-text">{toToman(Math.max(0, ship.threshold - subtotal))}</strong> دیگر تا ارسال رایگان!
                </span>
              )}
            </span>
            <span className="t-muted">{toFa(freeProgress)}٪</span>
          </div>
          <div className="h-2 t-surface-alt rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${freeProgress}%`,
                backgroundColor: ship.free ? "#10b981" : "var(--brand)",
              }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-5">
          <CartItems items={items} />
          <CartCoupon initialCode={couponCode} discountAmount={discountAmount} error={couponError} />
        </div>

        <aside className="lg:sticky lg:top-24 h-fit">
          <div className="t-card p-5 sm:p-6 space-y-4">
            <h2 className="font-black t-ink text-base">خلاصه سفارش</h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between t-muted">
                <span>جمع کالاها ({toFa(count)})</span>
                <span className="font-bold t-ink">{toToman(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 font-bold">
                  <span>تخفیف ({couponCode})</span>
                  <span>− {toToman(discountAmount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between t-muted">
                <span>هزینه ارسال</span>
                {ship.free ? (
                  <span className="font-bold text-emerald-600">رایگان</span>
                ) : (
                  <span className="font-bold t-ink">{toToman(ship.fee)}</span>
                )}
              </div>
            </div>

            <div className="border-t border-dashed t-border pt-4 flex items-center justify-between">
              <span className="font-black t-ink">مبلغ قابل پرداخت</span>
              <span className="text-xl font-black t-brand-text">{toToman(total)}</span>
            </div>

            <Link href="/checkout" className="w-full t-cta-btn t-cta-primary text-center">
              ادامه فرآیند خرید و انتخاب آدرس
            </Link>

            <div className="flex items-center justify-center gap-1.5 text-[11px] t-muted pt-1">
              <ShieldIcon className="w-3.5 h-3.5" />
              <span>پرداخت امن و ضمانت اصالت کالا</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
