import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCart, cartItemPrice } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { applyDiscount } from "@/lib/discount";
import { shippingFee } from "@/lib/shipping";
import { getSettings, setting } from "@/lib/settings";
import CheckoutForm from "@/components/checkout-form";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [{ items, subtotal }, user, s] = await Promise.all([getCart(), getCurrentUser(), getSettings()]);
  if (!user) redirect("/account/login?next=/checkout");
  if (items.length === 0) redirect("/cart");

  const store = await cookies();
  const couponCode = store.get("coupon_code")?.value ?? "";
  const coupon = couponCode ? await applyDiscount(couponCode, subtotal) : null;
  const initialDiscount = coupon?.ok ? coupon.amount : 0;
  const initialDescription = coupon?.ok ? coupon.description : "";
  const ship = await shippingFee(subtotal);
  const codEnabled = setting(s, "cod_enabled", "false") === "true";

  const addresses = await db.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  const summaryItems = items.map((item) => ({
    id: item.id,
    name: item.product.name,
    slug: item.product.slug,
    quantity: item.quantity,
    price: cartItemPrice(item.product),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-black text-slate-800 mb-6">تسویه حساب</h1>
      <CheckoutForm
        subtotal={subtotal}
        items={summaryItems}
        user={user}
        addresses={addresses}
        initialCode={couponCode}
        initialDiscount={initialDiscount}
        initialDescription={initialDescription}
        shippingFee={ship.fee}
        freeShipping={ship.free}
        freeThreshold={ship.threshold}
        codEnabled={codEnabled}
      />
    </div>
  );
}
