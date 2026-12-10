import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { resolveThemeConfig, gridClasses } from "@/lib/theme";
import { toFa } from "@/lib/format";
import ProductCard from "@/components/product-card";
import { ChevronIcon } from "@/components/icons";

type SortKey = "newest" | "cheap" | "expensive" | "popular";

export async function ProductsGrid({
  category,
  q,
  sort,
  min,
  max,
  inStock = false,
  onSale = false,
  page,
  view = "grid",
}: {
  category?: string;
  q?: string;
  sort?: SortKey;
  min?: string;
  max?: string;
  inStock?: boolean;
  onSale?: boolean;
  page?: string;
  view?: string;
}) {
  const perPage = 12;
  const currentPage = Math.max(1, Number(page) || 1);
  const minRaw = min ? Number(min) : NaN;
  const maxRaw = max ? Number(max) : NaN;
  const minPrice = Number.isFinite(minRaw) && minRaw >= 0 ? minRaw : undefined;
  const maxPrice = Number.isFinite(maxRaw) && maxRaw >= 0 ? maxRaw : undefined;

  const categoryObj = category
    ? await db.category.findUnique({ where: { slug: category }, include: { parent: true } })
    : null;
  const categoryIds = categoryObj
    ? [categoryObj.id, ...(await db.category.findMany({ where: { parentId: categoryObj.id } })).map((c) => c.id)]
    : undefined;

  const where: Record<string, unknown> = {
    active: true,
    ...(categoryIds ? { categoryId: { in: categoryIds } } : {}),
    ...(inStock ? { stock: { gt: 0 } } : {}),
    ...(onSale ? { salePrice: { not: null } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { brand: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
    ...(minPrice !== undefined || maxPrice !== undefined
      ? {
          price: {
            ...(minPrice !== undefined ? { gte: minPrice } : {}),
            ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
          },
        }
      : {}),
  };

  const orderBy =
    sort === "cheap"
      ? { price: "asc" as const }
      : sort === "expensive"
      ? { price: "desc" as const }
      : sort === "popular"
      ? { views: "desc" as const }
      : { createdAt: "desc" as const };

  const [session, settings] = await Promise.all([getSession(), getSettings()]);
  const themeCfg = resolveThemeConfig(settings);
  const [total, rawProducts, wishedRows] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      include: {
        images: { select: { url: true }, orderBy: { sortOrder: "asc" } },
        reviews: { select: { rating: true }, where: { status: "APPROVED" } },
      },
      orderBy,
      skip: (currentPage - 1) * perPage,
      take: perPage,
    }),
    session
      ? db.wishlistItem.findMany({ where: { userId: session.id }, select: { productId: true } })
      : Promise.resolve([]),
  ]);

  const wishedSet = new Set(wishedRows.map((w) => w.productId));
  const products = rawProducts.map((p) => ({
    ...p,
    _avg: { rating: p.reviews.length > 0 ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : null },
    _count: { reviews: p.reviews.length },
  }));

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const param = (extra: Record<string, string>) => {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (q) p.set("q", q);
    if (sort && sort !== "newest") p.set("sort", sort);
    if (min) p.set("min", min);
    if (max) p.set("max", max);
    if (inStock) p.set("inStock", "1");
    if (onSale) p.set("onSale", "1");
    if (view && view !== "grid") p.set("view", view);
    for (const [k, v] of Object.entries(extra)) p.set(k, v);
    return p.toString();
  };

  return (
    <div>
      <div className="text-sm text-slate-500 mb-4">{toFa(total)} محصول یافت شد</div>

      {products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          محصولی مطابق فیلترهای انتخابی شما یافت نشد.
        </div>
      ) : view === "list" ? (
        <div className="space-y-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} viewMode="list" initialWished={wishedSet.has(p.id)} />
          ))}
        </div>
      ) : (
        <div className={gridClasses(themeCfg)}>
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              viewMode="grid"
              aspect={themeCfg.cardAspect}
              showBrand={themeCfg.showCardBrand}
              showQuickAdd={themeCfg.showQuickAdd}
              imageInset={themeCfg.imageRadiusPx !== "0px"}
              initialWished={wishedSet.has(p.id)}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {currentPage > 1 && (
            <Link
              href={`/products?${param({ page: String(currentPage - 1) })}`}
              className="w-9 h-9 t-btn border t-border t-surface flex items-center justify-center t-muted hover:text-[var(--ink)] transition"
            >
              <ChevronIcon className="w-4 h-4 rotate-180" />
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === totalPages || Math.abs(n - currentPage) <= 1)
            .map((n, idx, arr) => (
              <span key={n} className="flex items-center gap-2">
                {idx > 0 && arr[idx - 1] !== n - 1 && <span className="t-muted">…</span>}
                <Link
                  href={`/products?${param({ page: String(n) })}`}
                  className={`w-9 h-9 t-btn flex items-center justify-center text-sm font-bold transition ${
                    n === currentPage
                      ? "t-brand-bg"
                      : "border t-border t-surface t-muted hover:text-[var(--ink)]"
                  }`}
                >
                  {toFa(n)}
                </Link>
              </span>
            ))}
          {currentPage < totalPages && (
            <Link
              href={`/products?${param({ page: String(currentPage + 1) })}`}
              className="w-9 h-9 t-btn border t-border t-surface flex items-center justify-center t-muted hover:text-[var(--ink)] transition"
            >
              <ChevronIcon className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
