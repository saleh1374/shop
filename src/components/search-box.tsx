"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { SearchIcon, XIcon } from "@/components/icons";
import { toToman } from "@/lib/format";

type SearchResult = {
  products: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice: number | null;
    stock: number;
    images: { url: string }[];
  }[];
  categories: { id: string; name: string; slug: string }[];
};

export default function SearchBox() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as SearchResult;
          setResults(data);
        }
      } catch {
        // ignore network abort
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  };

  const hasResults = Boolean(results && (results.products.length > 0 || results.categories.length > 0));

  return (
    <div ref={wrapRef} className="relative flex-1 max-w-xl">
      <form onSubmit={handleSubmit} className="relative">
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="جستجو در محصولات، برندها..."
          className="w-full h-10 pr-10 pl-8 t-btn t-surface-alt border t-border t-ink placeholder:text-[var(--muted)] text-sm transition"
        />
        <button
          type="submit"
          aria-label="جستجو"
          className="absolute right-3 top-1/2 -translate-y-1/2 t-muted hover:text-[var(--ink)]"
        >
          <SearchIcon className="w-4 h-4" />
        </button>
        {query && (
          <button
            type="button"
            aria-label="پاک کردن جستجو"
            onClick={() => {
              setQuery("");
              setResults(null);
            }}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 t-muted hover:text-[var(--ink)]"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </form>

      {open && query.trim().length >= 2 && results && (
        <div className="absolute right-0 left-0 top-full mt-2 t-card shadow-xl z-50 overflow-hidden animate-fade-in">
          {!hasResults ? (
            <div className="p-4 text-center text-xs t-muted">محصولی با این عبارت یافت نشد</div>
          ) : (
            <div className="divide-y max-h-96 overflow-y-auto" style={{ borderColor: "var(--border-color)" }}>
              {results.categories.length > 0 && (
                <div className="p-3 t-surface-alt">
                  <div className="text-[11px] font-bold t-muted mb-1.5">دسته‌بندی‌ها</div>
                  <div className="flex flex-wrap gap-1.5">
                    {results.categories.map((c) => (
                      <Link
                        key={c.id}
                        href={`/products?category=${c.slug}`}
                        onClick={() => setOpen(false)}
                        className="px-2.5 py-1 t-btn t-surface border t-border text-xs font-bold t-ink hover:border-[var(--brand)]"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {results.products.map((p) => {
                const price = p.salePrice && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
                return (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 p-3 hover:bg-[var(--surface-alt)] transition"
                  >
                    <div className="relative w-11 h-11 rounded-lg t-surface-alt overflow-hidden shrink-0">
                      {p.images[0] && (
                        <Image src={p.images[0].url} alt={p.name} fill className="object-cover" sizes="44px" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold t-ink truncate">{p.name}</div>
                      <div className="text-xs font-black t-brand-text mt-0.5">
                        {p.stock > 0 ? toToman(price) : <span className="t-muted">ناموجود</span>}
                      </div>
                    </div>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={handleSubmit}
                className="w-full py-2.5 text-center text-xs font-bold t-brand-text hover:bg-[var(--surface-alt)] transition"
              >
                مشاهده همه نتایج برای «{query.trim()}» ←
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
