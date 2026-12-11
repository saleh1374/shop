import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/google-auth";
import { getSettings, setting } from "@/lib/settings";
import { resolveSmsConfig } from "@/lib/sms";
import { safeRedirectPath } from "@/lib/format";
import { cartItemPrice } from "@/lib/price";
import { LoginForm, type AuthShowcaseProduct } from "@/components/auth-forms";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath = safeRedirectPath(next, "/account");
  const [user, googleEnabled, settings, productCount, featuredRows] = await Promise.all([
    getCurrentUser(),
    isGoogleAuthConfigured(),
    getSettings(),
    db.product.count({ where: { active: true } }),
    db.product.findMany({
      where: { active: true, stock: { gt: 0 } },
      include: { images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 } },
      orderBy: [{ featured: "desc" }, { views: "desc" }],
      take: 3,
    }),
  ]);
  if (user) redirect(nextPath);

  const smsCfg = resolveSmsConfig(settings);
  const showcaseProducts: AuthShowcaseProduct[] = featuredRows
    .filter((p) => Boolean(p.images[0]?.url))
    .map((p) => {
      const finalPrice = cartItemPrice(p);
      const hasSale = Boolean(p.salePrice && p.salePrice > 0 && p.salePrice < p.price);
      const discountPct = hasSale ? Math.round(((p.price - finalPrice) / p.price) * 100) : 0;
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: finalPrice,
        discountPct,
        image: p.images[0].url,
      };
    });

  return (
    <LoginForm
      nextPath={nextPath}
      initialError={error}
      googleEnabled={googleEnabled}
      otpEnabled={smsCfg.otpEnabled}
      otpReady={smsCfg.ready}
      storeName={setting(settings, "store_name", "فروشگاه")}
      storeTagline={setting(settings, "store_tagline", "")}
      logoUrl={setting(settings, "store_logo", "")}
      productCount={productCount}
      showcaseProducts={showcaseProducts}
    />
  );
}
