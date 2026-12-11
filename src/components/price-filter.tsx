"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toToman } from "@/lib/format";

export default function PriceFilter({
  min: defaultMin,
  max: defaultMax,
  priceRange,
  onNavigate,
}: {
  min?: string;
  max?: string;
  priceRange?: { min: number; max: number } | null;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [min, setMin] = useState(defaultMin ?? params.get("min") ?? "");
  const [max, setMax] = useState(defaultMax ?? params.get("max") ?? "");

  function applyValues(nextMin: string, nextMax: string) {
    const p = new URLSearchParams(params.toString());
    p.delete("page");
    if (nextMin.trim()) p.set("min", nextMin.trim());
    else p.delete("min");
    if (nextMax.trim()) p.set("max", nextMax.trim());
    else p.delete("max");
    const qs = p.toString();
    router.push(qs ? `/products?${qs}` : "/products");
    onNavigate?.();
  }

  const presets = [
    { label: "زیر ۱ میلیون", min: "", max: "1000000" },
    { label: "۱ تا ۵ میلیون", min: "1000000", max: "5000000" },
    { label: "۵ تا ۲۰ میلیون", min: "5000000", max: "20000000" },
    { label: "بالای ۲۰ میلیون", min: "20000000", max: "" },
  ];

  const activeMin = params.get("min") ?? "";
  const activeMax = params.get("max") ?? "";

  return (
    <div>
      {priceRange && priceRange.max > priceRange.min && (
        <div className="text-[11px] t-muted mb-2.5 flex items-center justify-between gap-1">
          <span>بازه فروشگاه:</span>
          <span className="font-bold t-ink">
            {toToman(priceRange.min)} تا {toToman(priceRange.max)}
          </span>
        </div>
      )}

      {/* پیش‌فرض‌های قیمت با اعمال فوری */}
      <div className="grid grid-cols-2 gap-1.5 mb-3">
        {presets.map((pr) => {
          const isActive = activeMin === pr.min && activeMax === pr.max;
          return (
            <button
              key={pr.label}
              type="button"
              onClick={() => {
                setMin(pr.min);
                setMax(pr.max);
                applyValues(pr.min, pr.max);
              }}
              className={`text-center text-[11px] py-1.5 px-2 t-btn border transition ${
                isActive
                  ? "t-accent-soft t-brand-text border-[var(--brand)] font-bold"
                  : "t-surface t-border t-muted hover:text-[var(--ink)] hover:border-[var(--brand)]"
              }`}
            >
              {pr.label}
            </button>
          );
        })}
      </div>

      {/* ورودی دستی */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] t-muted mb-1">از (تومان)</label>
          <input
            value={min}
            onChange={(e) => setMin(e.target.value)}
            placeholder="مثلاً ۵۰۰۰۰۰"
            type="number"
            min="0"
            inputMode="numeric"
            className="w-full h-9 t-btn border t-border t-surface t-ink px-2.5 text-xs focus:outline-none focus:border-[var(--brand)]"
          />
        </div>
        <div>
          <label className="block text-[10px] t-muted mb-1">تا (تومان)</label>
          <input
            value={max}
            onChange={(e) => setMax(e.target.value)}
            placeholder="مثلاً ۵۰۰۰۰۰۰"
            type="number"
            min="0"
            inputMode="numeric"
            className="w-full h-9 t-btn border t-border t-surface t-ink px-2.5 text-xs focus:outline-none focus:border-[var(--brand)]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-2.5">
        <button
          type="button"
          onClick={() => applyValues(min, max)}
          className="flex-1 h-9 t-btn t-brand-bg text-xs font-bold hover:opacity-90 transition"
        >
          اعمال بازه قیمت
        </button>
        {(activeMin || activeMax) && (
          <button
            type="button"
            onClick={() => {
              setMin("");
              setMax("");
              applyValues("", "");
            }}
            className="h-9 px-3 t-btn border t-border t-surface text-xs font-bold text-rose-600 hover:bg-rose-500/10 transition"
          >
            پاک
          </button>
        )}
      </div>
    </div>
  );
}
