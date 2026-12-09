"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { saveProduct, type ProductSpecInput } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { UploadIcon, TrashIcon, PlusIcon } from "@/components/icons";

type CategoryOption = { id: string; name: string; parentName?: string | null };
type InitialImage = { url: string; alt?: string | null };

export default function ProductForm({
  categories,
  initial,
}: {
  categories: CategoryOption[];
  initial?: {
    id: string;
    name: string;
    slug: string;
    sku: string | null;
    brand: string | null;
    description: string | null;
    specs: ProductSpecInput[];
    price: number;
    salePrice: number | null;
    stock: number;
    lowStockThreshold: number;
    categoryId: string | null;
    featured: boolean;
    active: boolean;
    images: InitialImage[];
  };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [images, setImages] = useState<{ url: string; alt: string }[]>(
    initial?.images.map((i) => ({ url: i.url, alt: i.alt ?? "" })) ?? []
  );
  const [specs, setSpecs] = useState<ProductSpecInput[]>(
    initial?.specs && initial.specs.length > 0 ? initial.specs : [{ label: "", value: "" }]
  );
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "products");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error ?? "خطا در آپلود تصویر", "error");
        } else if (data.url) {
          setImages((prev) => [...prev, { url: data.url, alt: "" }]);
        }
      }
      toast("تصویر با موفقیت آپلود شد", "success");
    } catch {
      toast("خطا در آپلود تصویر", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    setImages((prev) => {
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);

    start(async () => {
      const res = await saveProduct({
        id: initial?.id,
        name: String(fd.get("name") ?? ""),
        slug: String(fd.get("slug") ?? ""),
        sku: String(fd.get("sku") ?? ""),
        brand: String(fd.get("brand") ?? ""),
        description: String(fd.get("description") ?? ""),
        specs,
        price: Number(fd.get("price") ?? 0),
        salePrice: String(fd.get("salePrice") ?? ""),
        stock: Number(fd.get("stock") ?? 0),
        lowStockThreshold: Number(fd.get("lowStockThreshold") ?? 3),
        categoryId: String(fd.get("categoryId") ?? ""),
        featured: fd.get("featured") === "on",
        active: fd.get("active") === "on",
        images,
      });

      if (res?.error) {
        setError(res.error);
        toast(res.error, "error");
        return;
      }

      toast(initial ? "محصول با موفقیت ویرایش شد" : "محصول جدید ایجاد شد", "success");
      router.push("/admin/products");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl p-4">
          {error}
        </div>
      )}

      {/* اطلاعات پایه */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base">اطلاعات اصلی محصول</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 mb-1.5">نام محصول *</label>
            <input
              name="name"
              required
              defaultValue={initial?.name ?? ""}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">نامک (Slug - اختیاری)</label>
            <input
              name="slug"
              dir="ltr"
              defaultValue={initial?.slug ?? ""}
              placeholder="خودکار از نام ساخته می‌شود"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">دسته‌بندی</label>
            <select
              name="categoryId"
              defaultValue={initial?.categoryId ?? ""}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">بدون دسته‌بندی</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.parentName ? `${c.parentName} ← ${c.name}` : c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">برند</label>
            <input
              name="brand"
              defaultValue={initial?.brand ?? ""}
              placeholder="مثلاً: سامسونگ، اپل، سونی"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">کد کالا (SKU)</label>
            <input
              name="sku"
              dir="ltr"
              defaultValue={initial?.sku ?? ""}
              placeholder="SHP-1001"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">توضیحات کامل</label>
          <textarea
            name="description"
            rows={4}
            defaultValue={initial?.description ?? ""}
            className="w-full rounded-xl border border-slate-200 p-3.5 text-sm leading-7"
          />
        </div>
      </div>

      {/* قیمت و موجودی */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-black text-slate-900 text-base">قیمت‌گذاری و موجودی</h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">قیمت اصلی (تومان) *</label>
            <input
              name="price"
              type="number"
              required
              min={1}
              dir="ltr"
              defaultValue={initial?.price ?? ""}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">قیمت با تخفیف (تومان)</label>
            <input
              name="salePrice"
              type="number"
              min={1}
              dir="ltr"
              defaultValue={initial?.salePrice ?? ""}
              placeholder="اختیاری"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">موجودی انبار *</label>
            <input
              name="stock"
              type="number"
              required
              min={0}
              dir="ltr"
              defaultValue={initial?.stock ?? 0}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">آستانه هشدار موجودی</label>
            <input
              name="lowStockThreshold"
              type="number"
              min={0}
              dir="ltr"
              defaultValue={initial?.lowStockThreshold ?? 3}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              name="active"
              defaultChecked={initial ? initial.active : true}
              className="w-4 h-4 rounded accent-indigo-600"
            />
            محصول فعال (نمایش در فروشگاه)
          </label>
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={initial?.featured ?? false}
              className="w-4 h-4 rounded accent-indigo-600"
            />
            نمایش در محصولات ویژه صفحه اصلی
          </label>
        </div>
      </div>

      {/* مشخصات فنی */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-slate-900 text-base">مشخصات فنی (جدول ویژگی‌ها)</h2>
          <button
            type="button"
            onClick={() => setSpecs((prev) => [...prev, { label: "", value: "" }])}
            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-lg"
          >
            <PlusIcon className="w-4 h-4" />
            افزودن ردیف
          </button>
        </div>
        <div className="space-y-2.5">
          {specs.map((sp, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={sp.label}
                onChange={(e) =>
                  setSpecs((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                }
                placeholder="عنوان ویژگی (مثلاً: حافظه داخلی)"
                className="col-span-5 h-10 px-3 rounded-xl border border-slate-200 text-xs"
              />
              <input
                value={sp.value}
                onChange={(e) =>
                  setSpecs((prev) => prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                }
                placeholder="مقدار (مثلاً: 256 گیگابایت)"
                className="col-span-6 h-10 px-3 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                className="col-span-1 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50"
                title="حذف ردیف"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* گالری تصاویر */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-black text-slate-900 text-base">تصاویر محصول</h2>
            <p className="text-xs text-slate-500 mt-0.5">اولین تصویر به عنوان تصویر شاخص نمایش داده می‌شود</p>
          </div>
          <label className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition">
            <UploadIcon className="w-4 h-4" />
            {uploading ? "در حال آپلود..." : "آپلود تصویر"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {images.map((img, idx) => (
              <div key={`${img.url}-${idx}`} className="border border-slate-200 rounded-2xl p-2 space-y-2 bg-slate-50">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-white">
                  <Image src={img.url} alt={img.alt || "تصویر محصول"} fill className="object-cover" sizes="200px" />
                  {idx === 0 && (
                    <span className="absolute top-2 right-2 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      شاخص
                    </span>
                  )}
                </div>
                <input
                  value={img.alt}
                  onChange={(e) =>
                    setImages((prev) => prev.map((x, i) => (i === idx ? { ...x, alt: e.target.value } : x)))
                  }
                  placeholder="متن جایگزین (Alt)"
                  className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white text-[11px]"
                />
                <div className="flex items-center justify-between gap-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, -1)}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold disabled:opacity-40"
                    >
                      →
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, 1)}
                      className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold disabled:opacity-40"
                    >
                      ←
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                    title="حذف تصویر"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-600 hover:bg-slate-50"
        >
          انصراف
        </button>
        <button
          type="submit"
          disabled={pending || uploading}
          className="px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold transition"
        >
          {pending ? "در حال ذخیره..." : initial ? "ذخیره تغییرات" : "ایجاد محصول"}
        </button>
      </div>
    </form>
  );
}
