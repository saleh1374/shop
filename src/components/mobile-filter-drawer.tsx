"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { toFa } from "@/lib/format";
import { XIcon, SlidersIcon } from "@/components/icons";
import ProductsSidebar, {
  type SidebarCategory,
  type SidebarBrand,
  type CatalogFilterState,
} from "@/components/products-sidebar";

export default function MobileFilterDrawer({
  categories,
  brands = [],
  state,
  priceRange,
  activeFilterCount = 0,
}: {
  categories: SidebarCategory[];
  brands?: SidebarBrand[];
  state: CatalogFilterState;
  priceRange?: { min: number; max: number } | null;
  activeFilterCount?: number;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const drawer =
    open && typeof document !== "undefined"
      ? createPortal(
          <div className="fixed inset-0 z-[70] lg:hidden" dir="rtl" onClick={() => setOpen(false)}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" />
            <div
              className="absolute right-0 top-0 bottom-0 w-80 max-w-[88vw] t-surface t-ink shadow-2xl overflow-y-auto animate-slide-in-right border-l t-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 t-surface border-b t-border p-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-2">
                  <h3 className="font-black t-ink">فیلتر محصولات</h3>
                  {activeFilterCount > 0 && (
                    <span className="text-[11px] font-bold t-brand-bg px-2 py-0.5 rounded-full">
                      {toFa(activeFilterCount)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="بستن فیلترها"
                  className="w-9 h-9 t-btn t-surface-alt flex items-center justify-center t-ink hover:opacity-80 transition"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="p-3.5 pb-10">
                <ProductsSidebar
                  categories={categories}
                  brands={brands}
                  state={state}
                  priceRange={priceRange}
                  activeFilterCount={activeFilterCount}
                  onNavigate={() => setOpen(false)}
                />
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden flex items-center gap-2 h-9 px-3.5 t-btn t-surface border t-border text-xs font-bold t-ink hover:border-[var(--brand)] transition"
      >
        <SlidersIcon className="w-4 h-4 t-brand-text" />
        فیلترها
        {activeFilterCount > 0 && (
          <span className="min-w-[1.25rem] h-5 px-1 rounded-full t-brand-bg text-[10px] font-black flex items-center justify-center">
            {toFa(activeFilterCount)}
          </span>
        )}
      </button>
      {drawer}
    </>
  );
}
