"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toToman } from "@/lib/format";
import { ClockIcon, ChevronIcon } from "@/components/icons";

type ViewedProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  stock: number;
  images: { url: string }[];
};

export default function RecentlyViewedRail() {
  const [products, setProducts] = useState<ViewedProduct[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("product_views");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const ids = Array.isArray(parsed)
        ? parsed.slice(0, 6)
        : typeof parsed === "object" && parsed
        ? Object.keys(parsed).slice(0, 6)
        : [];
      if (ids.length === 0) return;

      fetch(`/api/products/by-ids?ids=${encodeURIComponent(ids.join(","))}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.products)) setProducts(d.products);
        })
        .catch(() => {});
    } catch {
      // ignore storage error
    }
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="t-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-black t-ink text-base flex items-center gap-2">
          <ClockIcon className="w-4 h-4 t-brand-text" />
          بازدیدهای اخیر شما
        </h2>
        <Link
          href="/products"
          className="text-xs font-bold t-brand-text hover:underline inline-flex items-center gap-1"
        >
          مشاهده همه کالاها
          <ChevronIcon className="w-3.5 h-3.5 rotate-180" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {products.map((p) => {
          const finalPrice =
            p.salePrice && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group border t-border t-surface rounded-2xl p-2 hover:border-[var(--brand)] hover:shadow-sm transition"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden t-surface-alt mb-2">
                {p.images[0] ? (
                  <Image
                    src={p.images[0].url}
                    alt={p.name}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-300"
                    sizes="160px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center t-muted text-[11px]">
                    بدون تصویر
                  </div>
                )}
              </div>
              <div className="text-xs font-bold t-ink line-clamp-2 min-h-[2rem]">{p.name}</div>
              <div className="text-xs font-black t-brand-text mt-1">
                {p.stock > 0 ? toToman(finalPrice) : <span className="t-muted">ناموجود</span>}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
