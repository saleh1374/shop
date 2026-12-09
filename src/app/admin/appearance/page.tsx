import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import AdminAppearanceClient from "@/components/admin-appearance-client";

export const dynamic = "force-dynamic";

export default async function AdminAppearancePage() {
  const [settings, products] = await Promise.all([
    getSettings(),
    db.product.findMany({
      where: { active: true },
      select: {
        id: true,
        name: true,
        brand: true,
        price: true,
        salePrice: true,
        images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 60,
    }),
  ]);

  const mapped = products.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    price: p.salePrice && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price,
    imageUrl: p.images[0]?.url ?? "",
  }));

  return <AdminAppearanceClient settings={settings} products={mapped} />;
}
