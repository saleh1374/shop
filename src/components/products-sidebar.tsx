"use client";

import Link from "next/link";
import { useState } from "react";
import { toFa } from "@/lib/format";
import PriceFilter from "@/components/price-filter";
import { ChevronIcon, SearchIcon, XIcon, StarIcon, SlidersIcon } from "@/components/icons";

export type SidebarCategory = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  products: { id: string }[];
  children: {
    id: string;
    name: string;
    slug: string;
    products: { id: string }[];
  }[];
};

export type SidebarBrand = {
  name: string;
  count: number;
};

export type CatalogFilterState = {
  category?: string;
  q?: string;
  brand?: string;
  rating?: string;
  min?: string;
  max?: string;
  inStock?: boolean;
  onSale?: boolean;
  featured?: boolean;
  sort?: string;
  view?: string;
};

function CollapsibleSection({
  title,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string;
  badge?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b t-border last:border-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-3 text-sm font-bold t-ink hover:opacity-80 transition"
      >
        <span className="flex items-center gap-2">
          {title}
          {badge && (
            <span className="text-[10px] font-bold t-accent-soft t-brand-text px-1.5 py-0.5 rounded-md">
              {badge}
            </span>
          )}
        </span>
        <ChevronIcon className={`w-4 h-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="pb-3.5">{children}</div>}
    </div>
  );
}

function ToggleRow({
  href,
  label,
  active,
  accentClass = "bg-[var(--brand)]",
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  accentClass?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center justify-between py-2 px-1 text-xs font-bold t-ink hover:opacity-85 transition"
    >
      <span>{label}</span>
      <span
        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
          active ? accentClass : "t-surface-alt border t-border"
        }`}
      >
        <span
          className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
            active ? "-translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </Link>
  );
}

export default function ProductsSidebar({
  categories,
  brands = [],
  state,
  priceRange,
  activeFilterCount = 0,
  onNavigate,
}: {
  categories: SidebarCategory[];
  brands?: SidebarBrand[];
  state: CatalogFilterState;
  priceRange?: { min: number; max: number } | null;
  activeFilterCount?: number;
  onNavigate?: () => void;
}) {
  const [searchCat, setSearchCat] = useState("");
  const [searchBrand, setSearchBrand] = useState("");

  const filteredCategories = categories.filter((c) => c.name.includes(searchCat));
  const parents = filteredCategories.filter((c) => !c.parentId);
  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(searchBrand.trim().toLowerCase())
  );

  const buildUrl = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      category: state.category,
      q: state.q,
      brand: state.brand,
      rating: state.rating,
      min: state.min,
      max: state.max,
      inStock: state.inStock ? "1" : undefined,
      onSale: state.onSale ? "1" : undefined,
      featured: state.featured ? "1" : undefined,
      sort: state.sort && state.sort !== "newest" ? state.sort : undefined,
      view: state.view && state.view !== "grid" ? state.view : undefined,
      ...extra,
    };
    for (const [k, v] of Object.entries(merged)) {
      if (v) p.set(k, v);
    }
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <div className="t-card p-4 lg:sticky lg:top-24">
      <div className="flex items-center justify-between pb-3 mb-1 border-b t-border">
        <div className="flex items-center gap-2 text-sm font-black t-ink">
          <SlidersIcon className="w-4 h-4 t-brand-text" />
          فیلترهای پیشرفته
        </div>
        {activeFilterCount > 0 && (
          <Link
            href="/products"
            onClick={onNavigate}
            className="text-[11px] font-bold text-rose-600 hover:underline"
          >
            حذف همه ({toFa(activeFilterCount)})
          </Link>
        )}
      </div>

      {/* کلیدهای سریع وضعیت */}
      <div className="py-2 border-b t-border space-y-0.5">
        <ToggleRow
          href={buildUrl({ inStock: state.inStock ? undefined : "1" })}
          label="فقط کالاهای موجود"
          active={Boolean(state.inStock)}
          accentClass="bg-emerald-600"
          onClick={onNavigate}
        />
        <ToggleRow
          href={buildUrl({ onSale: state.onSale ? undefined : "1" })}
          label="فقط تخفیف‌دارها"
          active={Boolean(state.onSale)}
          accentClass="bg-rose-600"
          onClick={onNavigate}
        />
        <ToggleRow
          href={buildUrl({ featured: state.featured ? undefined : "1" })}
          label="فقط پیشنهادهای منتخب"
          active={Boolean(state.featured)}
          onClick={onNavigate}
        />
      </div>

      {/* دسته‌بندی‌ها */}
      <CollapsibleSection title="دسته‌بندی‌ها" defaultOpen={true}>
        {categories.length > 6 && (
          <div className="relative mb-2.5">
            <SearchIcon className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 t-muted" />
            <input
              value={searchCat}
              onChange={(e) => setSearchCat(e.target.value)}
              placeholder="جستجوی دسته..."
              className="w-full h-9 t-btn border t-border t-surface t-ink pr-8 pl-7 text-xs focus:outline-none focus:border-[var(--brand)]"
            />
            {searchCat && (
              <button
                type="button"
                onClick={() => setSearchCat("")}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-0.5"
              >
                <XIcon className="w-3.5 h-3.5 t-muted" />
              </button>
            )}
          </div>
        )}
        <div className="space-y-0.5 max-h-60 overflow-y-auto">
          <Link
            href={buildUrl({ category: undefined })}
            onClick={onNavigate}
            className={`flex items-center justify-between text-xs py-2 px-2.5 t-btn transition ${
              !state.category
                ? "t-accent-soft t-brand-text font-bold"
                : "t-muted hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
            }`}
          >
            <span>همه دسته‌ها</span>
          </Link>
          {parents.map((c) => {
            const totalProducts = c.products.length + c.children.reduce((s, ch) => s + ch.products.length, 0);
            const isActive = state.category === c.slug;
            const hasActiveChild = c.children.some((ch) => state.category === ch.slug);
            return (
              <div key={c.id}>
                <Link
                  href={buildUrl({ category: c.slug })}
                  onClick={onNavigate}
                  className={`flex items-center justify-between text-xs py-2 px-2.5 t-btn transition ${
                    isActive || hasActiveChild
                      ? "t-accent-soft t-brand-text font-bold"
                      : "t-muted hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span className="truncate">{c.name}</span>
                  <span className="text-[11px] t-muted t-surface-alt px-1.5 py-0.5 rounded-md shrink-0">
                    {toFa(totalProducts)}
                  </span>
                </Link>
                {c.children.length > 0 && (isActive || hasActiveChild || searchCat) && (
                  <div className="mr-3 border-r-2 t-border pr-2 mt-0.5 space-y-0.5">
                    {c.children.map((sub) => (
                      <Link
                        key={sub.id}
                        href={buildUrl({ category: sub.slug })}
                        onClick={onNavigate}
                        className={`flex items-center justify-between text-xs py-1.5 px-2 t-btn transition ${
                          state.category === sub.slug
                            ? "t-accent-soft t-brand-text font-bold"
                            : "t-muted hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <span className="truncate">{sub.name}</span>
                        <span className="opacity-75 text-[11px]">{toFa(sub.products.length)}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CollapsibleSection>

      {/* محدوده قیمت */}
      <CollapsibleSection
        title="محدوده قیمت"
        badge={state.min || state.max ? "فعال" : undefined}
        defaultOpen={true}
      >
        <PriceFilter
          key={`${state.min ?? ""}-${state.max ?? ""}`}
          min={state.min}
          max={state.max}
          priceRange={priceRange}
          onNavigate={onNavigate}
        />
      </CollapsibleSection>

      {/* فیلتر برند */}
      {brands.length > 0 && (
        <CollapsibleSection
          title="برند"
          badge={state.brand ? state.brand : undefined}
          defaultOpen={Boolean(state.brand) || brands.length <= 8}
        >
          {brands.length > 5 && (
            <div className="relative mb-2">
              <SearchIcon className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 t-muted" />
              <input
                value={searchBrand}
                onChange={(e) => setSearchBrand(e.target.value)}
                placeholder="جستجوی برند..."
                className="w-full h-9 t-btn border t-border t-surface t-ink pr-8 pl-7 text-xs focus:outline-none focus:border-[var(--brand)]"
              />
              {searchBrand && (
                <button
                  type="button"
                  onClick={() => setSearchBrand("")}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-0.5"
                >
                  <XIcon className="w-3.5 h-3.5 t-muted" />
                </button>
              )}
            </div>
          )}
          <div className="space-y-0.5 max-h-48 overflow-y-auto">
            {filteredBrands.map((b) => {
              const isSelected = state.brand === b.name;
              return (
                <Link
                  key={b.name}
                  href={buildUrl({ brand: isSelected ? undefined : b.name })}
                  onClick={onNavigate}
                  className={`flex items-center justify-between text-xs py-1.5 px-2.5 t-btn transition ${
                    isSelected
                      ? "t-accent-soft t-brand-text font-bold"
                      : "t-muted hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                  }`}
                >
                  <span className="truncate">{b.name}</span>
                  <span className="text-[11px] opacity-75 shrink-0">{toFa(b.count)}</span>
                </Link>
              );
            })}
            {filteredBrands.length === 0 && (
              <div className="text-xs t-muted text-center py-2">برندی یافت نشد</div>
            )}
          </div>
        </CollapsibleSection>
      )}

      {/* فیلتر امتیاز کاربران */}
      <CollapsibleSection
        title="امتیاز خریداران"
        badge={state.rating ? `${toFa(state.rating)}+ ستاره` : undefined}
        defaultOpen={Boolean(state.rating)}
      >
        <div className="space-y-1">
          {[4, 3].map((stars) => {
            const isSelected = state.rating === String(stars);
            return (
              <Link
                key={stars}
                href={buildUrl({ rating: isSelected ? undefined : String(stars) })}
                onClick={onNavigate}
                className={`flex items-center justify-between text-xs py-2 px-2.5 t-btn transition ${
                  isSelected
                    ? "t-accent-soft t-brand-text font-bold"
                    : "t-muted hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span className="flex text-amber-400" dir="ltr">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon
                        key={n}
                        className={`w-3.5 h-3.5 ${n <= stars ? "fill-current" : "opacity-25"}`}
                      />
                    ))}
                  </span>
                  <span>و بالاتر</span>
                </span>
                <span className="text-[11px] font-bold">{toFa(stars)}+</span>
              </Link>
            );
          })}
        </div>
      </CollapsibleSection>
    </div>
  );
}
