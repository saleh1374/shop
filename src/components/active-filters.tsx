"use client";

import Link from "next/link";
import { XIcon } from "@/components/icons";
import type { CatalogFilterState } from "@/components/products-sidebar";

export type ActiveFilterChip = {
  key: keyof CatalogFilterState;
  label: string;
  value: string;
};

export default function ActiveFilters({
  filters,
  state,
}: {
  filters: ActiveFilterChip[];
  state: CatalogFilterState;
}) {
  if (filters.length === 0) return null;

  const buildHref = (removeKey: keyof CatalogFilterState) => {
    const p = new URLSearchParams();
    const entries: [keyof CatalogFilterState, string | undefined][] = [
      ["category", state.category],
      ["q", state.q],
      ["brand", state.brand],
      ["rating", state.rating],
      ["min", state.min],
      ["max", state.max],
      ["inStock", state.inStock ? "1" : undefined],
      ["onSale", state.onSale ? "1" : undefined],
      ["featured", state.featured ? "1" : undefined],
      ["sort", state.sort && state.sort !== "newest" ? state.sort : undefined],
      ["view", state.view && state.view !== "grid" ? state.view : undefined],
    ];
    for (const [k, v] of entries) {
      if (v && k !== removeKey) p.set(k, v);
    }
    const qs = p.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      <span className="text-xs t-muted font-bold">فیلترهای فعال:</span>
      {filters.map((f) => (
        <Link
          key={f.key}
          href={buildHref(f.key)}
          className="inline-flex items-center gap-1.5 t-accent-soft t-brand-text border border-[var(--brand)]/20 text-xs font-bold px-3 py-1.5 t-btn hover:opacity-80 transition"
        >
          <span>
            {f.label}: {f.value}
          </span>
          <XIcon className="w-3.5 h-3.5" />
        </Link>
      ))}
      <Link
        href="/products"
        className="text-xs text-rose-600 hover:underline font-bold px-2 py-1 transition"
      >
        پاک کردن همه
      </Link>
    </div>
  );
}
