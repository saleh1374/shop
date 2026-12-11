"use client";

import { createContext, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toFa, toToman } from "@/lib/format";
import { cartItemPrice } from "@/lib/price";
import { addToCart } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { parseSpecs } from "@/components/quick-view-modal";
import { ScaleIcon, XIcon, StarIcon, CartIcon, CheckIcon } from "@/components/icons";

export type CompareProduct = {
  id: string;
  name: string;
  slug: string;
  brand?: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  description?: string | null;
  specs?: unknown;
  images: { url: string }[];
  category?: { name: string; slug: string } | null;
  _avg?: { rating: number | null };
  _count?: { reviews: number };
};

type CompareContextValue = {
  items: CompareProduct[];
  has: (id: string) => boolean;
  toggle: (product: CompareProduct) => void;
  remove: (id: string) => void;
  clear: () => void;
  openModal: () => void;
};

const MAX_COMPARE = 4;
const CompareContext = createContext<CompareContextValue | null>(null);

export function useCompareOptional() {
  return useContext(CompareContext);
}

export function CatalogCompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareProduct[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [onlyDiffs, setOnlyDiffs] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!modalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      has: (id: string) => items.some((i) => i.id === id),
      toggle: (product: CompareProduct) => {
        setItems((prev) => {
          if (prev.some((i) => i.id === product.id)) {
            return prev.filter((i) => i.id !== product.id);
          }
          if (prev.length >= MAX_COMPARE) {
            toast(`حداکثر ${toFa(MAX_COMPARE)} کالا را می‌توانید هم‌زمان مقایسه کنید`, "error");
            return prev;
          }
          return [...prev, product];
        });
      },
      remove: (id: string) => {
        setItems((prev) => {
          const next = prev.filter((i) => i.id !== id);
          if (next.length === 0) setModalOpen(false);
          return next;
        });
      },
      clear: () => {
        setItems([]);
        setModalOpen(false);
      },
      openModal: () => setModalOpen(true),
    }),
    [items, toast]
  );

  // استخراج همه کلیدهای مشخصات فنی برای جدول مقایسه
  const allSpecLabels = useMemo(() => {
    const labels: string[] = [];
    for (const p of items) {
      for (const s of parseSpecs(p.specs)) {
        if (!labels.includes(s.label)) labels.push(s.label);
      }
    }
    return labels;
  }, [items]);

  const minFinalPrice = useMemo(() => {
    if (items.length < 2) return null;
    return Math.min(...items.map((p) => cartItemPrice(p)));
  }, [items]);

  const maxRating = useMemo(() => {
    if (items.length < 2) return null;
    const ratings = items.map((p) => p._avg?.rating ?? 0);
    const best = Math.max(...ratings);
    return best > 0 ? best : null;
  }, [items]);

  function handleQuickAdd(product: CompareProduct) {
    setAddingId(product.id);
    startTransition(async () => {
      const res = await addToCart(product.id, 1);
      setAddingId(null);
      if (res?.error) {
        toast(res.error, "error");
      } else {
        toast(`«${product.name}» به سبد خرید اضافه شد`, "success");
        router.refresh();
      }
    });
  }

  const compareRows = useMemo(() => {
    const rows: { key: string; label: string; values: string[] }[] = [
      {
        key: "brand",
        label: "برند",
        values: items.map((p) => p.brand?.trim() || "—"),
      },
      {
        key: "category",
        label: "دسته‌بندی",
        values: items.map((p) => p.category?.name || "—"),
      },
      {
        key: "stock",
        label: "وضعیت موجودی",
        values: items.map((p) => (p.stock > 0 ? `موجود (${toFa(p.stock)} عدد)` : "ناموجود")),
      },
      ...allSpecLabels.map((label) => ({
        key: `spec-${label}`,
        label,
        values: items.map((p) => {
          const found = parseSpecs(p.specs).find((s) => s.label === label);
          return found ? found.value : "—";
        }),
      })),
    ];

    if (!onlyDiffs || items.length < 2) return rows;
    return rows.filter((row) => new Set(row.values).size > 1);
  }, [items, allSpecLabels, onlyDiffs]);

  const modalNode =
    modalOpen && items.length > 0 && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center p-2.5 sm:p-5"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label="مقایسه محصولات"
            onClick={() => setModalOpen(false)}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" />
            <div
              className="relative t-surface t-ink border t-border rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* هدر مودال مقایسه */}
              <div className="px-4 sm:px-6 py-4 border-b t-border flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl t-accent-soft t-brand-text flex items-center justify-center">
                    <ScaleIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black t-ink">
                      مقایسه محصولات ({toFa(items.length)} کالا)
                    </h2>
                    <p className="text-xs t-muted">مقایسه کنار هم قیمت، امتیاز و مشخصات فنی</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {items.length >= 2 && (
                    <label className="inline-flex items-center gap-2 text-xs font-bold t-ink cursor-pointer select-none px-3 py-1.5 rounded-xl t-surface-alt border t-border">
                      <input
                        type="checkbox"
                        checked={onlyDiffs}
                        onChange={(e) => setOnlyDiffs(e.target.checked)}
                        className="accent-[var(--brand)] w-3.5 h-3.5"
                      />
                      فقط تفاوت‌ها
                    </label>
                  )}
                  <button
                    type="button"
                    onClick={value.clear}
                    className="text-xs font-bold text-rose-600 hover:underline px-2 py-1"
                  >
                    پاک کردن لیست
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="بستن مقایسه"
                    className="w-9 h-9 t-btn t-surface-alt flex items-center justify-center t-ink hover:opacity-80 transition"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* جدول اسکرول‌پذیر مقایسه */}
              <div className="overflow-auto flex-1 p-4 sm:p-6">
                <table className="w-full border-collapse min-w-[540px]">
                  <thead>
                    <tr>
                      <th className="w-32 sm:w-40 text-right align-top p-2.5 text-xs font-bold t-muted border-b t-border">
                        محصول
                      </th>
                      {items.map((p) => {
                        const finalPrice = cartItemPrice(p);
                        const hasSale = Boolean(p.salePrice && p.salePrice > 0 && p.salePrice < p.price);
                        const isLowest = minFinalPrice !== null && finalPrice === minFinalPrice;
                        return (
                          <th key={p.id} className="align-top p-2.5 border-b t-border min-w-[175px]">
                            <div className="t-surface-alt border t-border rounded-2xl p-3 relative text-right flex flex-col h-full">
                              <button
                                type="button"
                                onClick={() => value.remove(p.id)}
                                aria-label={`حذف ${p.name} از مقایسه`}
                                className="absolute top-2 left-2 w-6 h-6 rounded-full t-surface border t-border flex items-center justify-center t-muted hover:text-rose-600 transition z-10"
                              >
                                <XIcon className="w-3.5 h-3.5" />
                              </button>
                              <Link
                                href={`/products/${p.slug}`}
                                onClick={() => setModalOpen(false)}
                                className="relative aspect-square rounded-xl overflow-hidden t-surface mb-2.5 block"
                              >
                                {p.images[0]?.url ? (
                                  <Image
                                    src={p.images[0].url}
                                    alt={p.name}
                                    fill
                                    sizes="180px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center t-muted text-xs">
                                    بدون تصویر
                                  </div>
                                )}
                              </Link>
                              <Link
                                href={`/products/${p.slug}`}
                                onClick={() => setModalOpen(false)}
                                className="text-xs font-extrabold t-ink hover:opacity-75 line-clamp-2 min-h-[2.25rem] mb-2"
                              >
                                {p.name}
                              </Link>
                              <div className="mt-auto space-y-2">
                                <div>
                                  {hasSale && (
                                    <div className="text-[11px] t-muted line-through">{toToman(p.price)}</div>
                                  )}
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-sm font-black t-brand-text">{toToman(finalPrice)}</span>
                                    {isLowest && (
                                      <span className="text-[10px] font-bold bg-emerald-500/15 text-emerald-700 px-1.5 py-0.5 rounded-md">
                                        به‌صرفه‌تر
                                      </span>
                                    )}
                                  </div>
                                </div>
                                {p.stock > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleQuickAdd(p)}
                                    disabled={addingId === p.id}
                                    className="w-full h-8 t-btn t-cta-primary text-[11px] font-bold flex items-center justify-center gap-1 transition disabled:opacity-50"
                                  >
                                    <CartIcon className="w-3.5 h-3.5" />
                                    {addingId === p.id ? "..." : "افزودن به سبد"}
                                  </button>
                                ) : (
                                  <div className="w-full h-8 t-btn t-surface border t-border text-[11px] font-bold text-rose-600 flex items-center justify-center">
                                    ناموجود
                                  </div>
                                )}
                              </div>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {/* ردیف امتیاز */}
                    <tr className="border-b t-border">
                      <td className="p-3 text-xs font-bold t-muted">امتیاز کاربران</td>
                      {items.map((p) => {
                        const r = p._avg?.rating ?? 0;
                        const cnt = p._count?.reviews ?? 0;
                        const isBest = maxRating !== null && r === maxRating;
                        return (
                          <td key={p.id} className="p-3 text-xs">
                            {r > 0 ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 font-bold t-ink">
                                  <StarIcon className="w-3.5 h-3.5 text-amber-400 fill-current" />
                                  {toFa(r.toFixed(1))}
                                </span>
                                <span className="t-muted">({toFa(cnt)} نظر)</span>
                                {isBest && (
                                  <span className="text-[10px] font-bold bg-amber-500/15 text-amber-700 px-1.5 py-0.5 rounded-md">
                                    محبوب‌تر
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="t-muted">بدون امتیاز</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* سایر ردیف‌ها */}
                    {compareRows.map((row) => (
                      <tr key={row.key} className="border-b t-border last:border-0 odd:bg-[var(--surface-alt)]/40">
                        <td className="p-3 text-xs font-bold t-muted">{row.label}</td>
                        {row.values.map((val, idx) => (
                          <td key={`${row.key}-${idx}`} className="p-3 text-xs font-medium t-ink">
                            {row.key === "stock" && val.startsWith("موجود") ? (
                              <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                                <CheckIcon className="w-3.5 h-3.5" />
                                {val}
                              </span>
                            ) : (
                              val
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}

                    {compareRows.length === 0 && (
                      <tr>
                        <td colSpan={items.length + 1} className="p-6 text-center text-xs t-muted">
                          تفاوتی در مشخصات ثبت‌شده بین این کالاها وجود ندارد.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <CompareContext.Provider value={value}>
      {children}

      {/* نوار شناور مقایسه در پایین صفحه (با فاصله امن از منوی شناور موبایل) */}
      {items.length > 0 && (
        <div
          className="fixed bottom-[86px] md:bottom-5 inset-x-3 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 z-[45] max-w-3xl md:w-auto"
          dir="rtl"
        >
          <div className="t-surface/95 backdrop-blur-md border t-border rounded-2xl shadow-[0_12px_36px_-10px_rgba(15,23,42,0.3)] px-3 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 overflow-x-auto no-scrollbar">
              <span className="w-8 h-8 rounded-xl t-accent-soft t-brand-text flex items-center justify-center shrink-0">
                <ScaleIcon className="w-4 h-4" />
              </span>
              <div className="flex items-center gap-1.5">
                {items.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-1.5 t-surface-alt border t-border rounded-xl pl-1.5 pr-1 py-1 shrink-0"
                  >
                    <div className="relative w-7 h-7 rounded-lg overflow-hidden t-surface shrink-0">
                      {p.images[0]?.url && (
                        <Image src={p.images[0].url} alt={p.name} fill sizes="28px" className="object-cover" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold t-ink max-w-[78px] sm:max-w-[110px] truncate hidden xs:inline sm:inline">
                      {p.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => value.remove(p.id)}
                      aria-label={`حذف ${p.name}`}
                      className="w-5 h-5 rounded-md flex items-center justify-center t-muted hover:text-rose-600 transition"
                    >
                      <XIcon className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={value.openModal}
                className="h-9 px-3.5 t-btn t-cta-primary text-xs font-extrabold whitespace-nowrap shadow-sm transition"
              >
                مقایسه ({toFa(items.length)})
              </button>
              <button
                type="button"
                onClick={value.clear}
                aria-label="پاک کردن مقایسه"
                className="w-9 h-9 t-btn t-surface-alt border t-border flex items-center justify-center t-muted hover:text-rose-600 transition"
              >
                <XIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {modalNode}
    </CompareContext.Provider>
  );
}
