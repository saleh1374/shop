import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { toFa } from "@/lib/format";
import { ProductsGrid } from "@/components/products-grid";
import ProductsSidebar from "@/components/products-sidebar";
import MobileFilterDrawer from "@/components/mobile-filter-drawer";
import ActiveFilters from "@/components/active-filters";
import { ChevronIcon, HomeIcon, GridIcon, ListIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(s);

  let title = "همه محصولات";
  let description = `مشاهده و خرید آنلاین تمام محصولات ${storeName} با ضمانت اصالت و ارسال سریع`;
  let canonical = `${baseUrl}/products`;

  if (sp.category) {
    const cat = await db.category.findUnique({ where: { slug: sp.category }, select: { name: true, slug: true } });
    if (cat) {
      title = `خرید ${cat.name}`;
      description = `بهترین قیمت و خرید آنلاین محصولات دسته‌بندی ${cat.name} در ${storeName}`;
      canonical = `${baseUrl}/products?category=${encodeURIComponent(cat.slug)}`;
    }
  } else if (sp.q) {
    title = `جستجو: ${sp.q}`;
  }

  const hasFilterNoise = Boolean(sp.q || sp.min || sp.max || sp.sort || sp.inStock || sp.onSale || sp.view || (sp.page && sp.page !== "1"));

  return {
    title,
    description,
    alternates: { canonical },
    robots: hasFilterNoise ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title, description, url: canonical, type: "website" },
  };
}

const SORTS = [
  { id: "newest", label: "جدیدترین" },
  { id: "cheap", label: "ارزان‌ترین" },
  { id: "expensive", label: "گران‌ترین" },
  { id: "popular", label: "پربازدیدترین" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const category = sp.category;
  const q = sp.q;
  const sort = sp.sort ?? "newest";
  const min = sp.min;
  const max = sp.max;
  const view = sp.view ?? "grid";
  const inStock = sp.inStock === "1";
  const onSale = sp.onSale === "1";

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      children: {
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { products: { where: { active: true }, select: { id: true } } },
      },
      products: { where: { active: true }, select: { id: true } },
    },
  });

  const link = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      category,
      q,
      sort: sort !== "newest" ? sort : undefined,
      min,
      max,
      view: view !== "grid" ? view : undefined,
      inStock: inStock ? "1" : undefined,
      onSale: onSale ? "1" : undefined,
      ...extra,
    };
    for (const [k, v] of Object.entries(merged)) {
      if (v) p.set(k, v);
    }
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  const activeFilters: { key: string; label: string; value: string }[] = [];
  if (q) activeFilters.push({ key: "q", label: "جستجو", value: q });
  if (category) {
    const cat = categories.find((c) => c.slug === category);
    activeFilters.push({ key: "category", label: "دسته", value: cat?.name ?? category });
  }
  if (min) activeFilters.push({ key: "min", label: "حداقل قیمت", value: min });
  if (max) activeFilters.push({ key: "max", label: "حداکثر قیمت", value: max });

  const totalActiveProducts = await db.product.count({ where: { active: true } });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-4">
        <Link href="/" className="hover:text-indigo-600 flex items-center gap-1">
          <HomeIcon className="w-4 h-4" /> خانه
        </Link>
        <ChevronIcon className="w-3 h-3 rotate-180" />
        <Link href="/products" className="font-bold text-slate-700 hover:text-indigo-600">
          محصولات
        </Link>
        {category && (
          <>
            <ChevronIcon className="w-3 h-3 rotate-180" />
            <span className="text-slate-600">{categories.find((c) => c.slug === category)?.name}</span>
          </>
        )}
      </nav>

      <div className="mb-5">
        <h1 className="text-2xl font-black text-slate-900 mb-1">
          {category ? categories.find((c) => c.slug === category)?.name : "همه محصولات"}
        </h1>
        <p className="text-sm text-slate-500">مجموع {toFa(totalActiveProducts)} کالای فعال در فروشگاه</p>
      </div>

      <ActiveFilters filters={activeFilters} category={category} q={q} sort={sort} min={min} max={max} />

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="hidden lg:block lg:w-64 shrink-0">
          <ProductsSidebar categories={categories} category={category} q={q} min={min} max={max} />
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between mb-4 gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <MobileFilterDrawer categories={categories} category={category} q={q} min={min} max={max} />
              <Link
                href={link({ inStock: inStock ? undefined : "1" })}
                className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center border transition ${
                  inStock ? "bg-emerald-600 text-white border-emerald-600" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-400"
                }`}
              >
                فقط موجودها
              </Link>
              <Link
                href={link({ onSale: onSale ? undefined : "1" })}
                className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center border transition ${
                  onSale ? "bg-rose-600 text-white border-rose-600" : "bg-white border-slate-200 text-slate-600 hover:border-indigo-400"
                }`}
              >
                تخفیف‌دارها
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
                <Link
                  href={link({ view: undefined })}
                  className={`w-9 h-9 flex items-center justify-center transition ${
                    view === "grid" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-600"
                  }`}
                  aria-label="نمای شبکه‌ای"
                >
                  <GridIcon className="w-4 h-4" />
                </Link>
                <Link
                  href={link({ view: "list" })}
                  className={`w-9 h-9 flex items-center justify-center transition ${
                    view === "list" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-600"
                  }`}
                  aria-label="نمای لیستی"
                >
                  <ListIcon className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                {SORTS.map((s) => (
                  <Link
                    key={s.id}
                    href={link({ sort: s.id === "newest" ? undefined : s.id })}
                    className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center whitespace-nowrap transition ${
                      sort === s.id ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-indigo-400"
                    }`}
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <ProductsGrid
            category={category}
            q={q}
            sort={sort as "newest" | "cheap" | "expensive" | "popular"}
            min={min}
            max={max}
            inStock={inStock}
            onSale={onSale}
            page={sp.page}
            view={view as "grid" | "list"}
          />
        </div>
      </div>
    </div>
  );
}
