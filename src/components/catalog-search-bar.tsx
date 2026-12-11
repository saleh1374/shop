"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchIcon, XIcon } from "@/components/icons";

export default function CatalogSearchBar({
  initialQuery = "",
  placeholder = "جستجو در این دسته‌بندی (نام کالا، برند یا ویژگی)...",
}: {
  initialQuery?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialQuery);

  function pushQuery(nextQ: string) {
    const p = new URLSearchParams(searchParams.toString());
    p.delete("page");
    const trimmed = nextQ.trim();
    if (trimmed) {
      p.set("q", trimmed);
    } else {
      p.delete("q");
    }
    const qs = p.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushQuery(value);
  }

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <SearchIcon className="w-4 h-4 t-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="جستجو در محصولات"
        className="w-full h-11 t-btn t-surface border t-border pr-10 pl-24 text-xs sm:text-sm t-ink placeholder:opacity-65 focus:outline-none focus:border-[var(--brand)] transition"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            pushQuery("");
          }}
          aria-label="پاک کردن جستجو"
          className="absolute left-[4.6rem] top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center t-muted hover:text-[var(--ink)] transition"
        >
          <XIcon className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="submit"
        className="absolute left-1.5 top-1/2 -translate-y-1/2 h-8 px-3.5 t-btn t-brand-bg text-xs font-bold transition hover:opacity-90"
      >
        جستجو
      </button>
    </form>
  );
}
