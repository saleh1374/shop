"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { toToman } from "@/lib/format";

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
    <div className="bg-white rounded-3xl border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-black text-slate-900 text-base">بازدیدهای اخیر شما</h2>
        <Link href="/products" className="text-xs font-bold text-indigo-600 hover:underline">
          مشاهده همه کالاها
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {products.map((p) => {
          const finalPrice = p.salePrice && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
          return (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="group border border-slate-100 rounded-2xl p-2 hover:border-indigo-200 hover:shadow-sm transition"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 mb-2">
                {p.images[0] && (
                  <Image
                    src={p.images[0].url}
                    alt={p.name}
                    fill
                    className="object-cover group-hover:scale-105 transition"
                    sizes="160px"
                  />
                )}
              </div>
              <div className="text-xs font-bold text-slate-800 line-clamp-2 min-h-[2rem]">{p.name}</div>
              <div className="text-xs font-black text-indigo-600 mt-1">
                {p.stock > 0 ? toToman(finalPrice) : <span className="text-slate-400">ناموجود</span>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
