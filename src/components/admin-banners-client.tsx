"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveBanner, deleteBanner, toggleBannerActive } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { PhotoIcon, UploadIcon, EditIcon, TrashIcon } from "@/components/icons";

type BannerItem = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  linkUrl: string | null;
  buttonText: string | null;
  bgFrom: string;
  bgTo: string;
  position: string;
  sortOrder: number;
  active: boolean;
};

const POS_LABELS: Record<string, string> = {
  HERO: "بنر اصلی بالای صفحه (Hero)",
  MIDDLE: "بنر میانی صفحه اصلی",
  BOTTOM: "بنر تبلیغاتی پایین صفحه",
};

export default function AdminBannersClient({ banners }: { banners: BannerItem[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState<BannerItem | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();

  const startEdit = (b: BannerItem) => {
    setEditing(b);
    setImageUrl(b.imageUrl ?? "");
  };

  const resetForm = () => {
    setEditing(null);
    setImageUrl("");
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "banners");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) toast(data.error ?? "خطا در آپلود تصویر", "error");
      else {
        setImageUrl(data.url);
        toast("تصویر بنر آپلود شد", "success");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    fd.set("imageUrl", imageUrl);
    start(async () => {
      const res = await saveBanner(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast(editing ? "بنر ویرایش شد" : "بنر جدید ساخته شد", "success");
        formEl.reset();
        resetForm();
        router.refresh();
      }
    });
  };

  const toggle = (b: BannerItem) => {
    start(async () => {
      await toggleBannerActive(b.id, !b.active);
      toast(`بنر ${!b.active ? "فعال" : "غیرفعال"} شد`, "info");
      router.refresh();
    });
  };

  const remove = (id: string) => {
    start(async () => {
      await deleteBanner(id);
      toast("بنر حذف شد", "info");
      router.refresh();
    });
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      <form
        key={editing?.id ?? "new-banner"}
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-5 space-y-3.5 sticky top-20"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
            <PhotoIcon className="w-4 h-4 text-indigo-600" />
            {editing ? "ویرایش بنر" : "افزودن بنر جدید"}
          </h2>
          {editing && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-500">
              لغو ویرایش
            </button>
          )}
        </div>

        {editing && <input type="hidden" name="id" value={editing.id} />}

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">عنوان بنر *</label>
          <input name="title" required defaultValue={editing?.title ?? ""} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">زیرعنوان / توضیح</label>
          <textarea name="subtitle" rows={2} defaultValue={editing?.subtitle ?? ""} className="w-full rounded-xl border border-slate-200 p-2.5 text-xs" />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">موقعیت نمایش</label>
            <select name="position" defaultValue={editing?.position ?? "HERO"} className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="HERO">بالای صفحه (Hero)</option>
              <option value="MIDDLE">میانی صفحه اصلی</option>
              <option value="BOTTOM">پایین صفحه اصلی</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">ترتیب</label>
            <input name="sortOrder" type="number" dir="ltr" defaultValue={editing?.sortOrder ?? 0} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">متن دکمه</label>
            <input name="buttonText" defaultValue={editing?.buttonText ?? "مشاهده محصولات"} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">لینک مقصد</label>
            <input name="linkUrl" dir="ltr" defaultValue={editing?.linkUrl ?? "/products"} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">رنگ شروع گرادیان</label>
            <input name="bgFrom" type="color" defaultValue={editing?.bgFrom ?? "#4f46e5"} className="w-full h-10 rounded-xl border border-slate-200 p-1" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">رنگ پایان گرادیان</label>
            <input name="bgTo" type="color" defaultValue={editing?.bgTo ?? "#7c3aed"} className="w-full h-10 rounded-xl border border-slate-200 p-1" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">تصویر پس‌زمینه (اختیاری)</label>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-2 rounded-xl cursor-pointer">
              <UploadIcon className="w-4 h-4" />
              {uploading ? "آپلود..." : "آپلود تصویر"}
              <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="hidden" />
            </label>
            {imageUrl && (
              <button type="button" onClick={() => setImageUrl("")} className="text-xs text-red-600 font-bold">
                حذف تصویر
              </button>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
          <input type="checkbox" name="active" defaultChecked={editing ? editing.active : true} className="w-4 h-4 rounded accent-indigo-600" />
          بنر فعال و قابل نمایش در سایت باشد
        </label>

        <button type="submit" disabled={pending || uploading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold py-2.5 rounded-xl disabled:opacity-50">
          {pending ? "در حال ذخیره..." : editing ? "ذخیره تغییرات" : "ثبت بنر"}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {banners.map((b) => (
          <div key={b.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div
              className="p-6 text-white relative"
              style={{
                background: `linear-gradient(135deg, ${b.bgFrom}, ${b.bgTo})`,
              }}
            >
              <div className="text-[11px] opacity-85 font-bold mb-1">{POS_LABELS[b.position] ?? b.position}</div>
              <div className="text-lg font-black">{b.title}</div>
              {b.subtitle && <p className="text-xs opacity-90 mt-1">{b.subtitle}</p>}
            </div>
            <div className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                disabled={pending}
                onClick={() => toggle(b)}
                className={`px-3 py-1 rounded-full font-bold ${b.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
              >
                {b.active ? "فعال" : "غیرفعال"}
              </button>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => startEdit(b)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-slate-600">
                  <EditIcon className="w-3.5 h-3.5" /> ویرایش
                </button>
                <button type="button" disabled={pending} onClick={() => remove(b.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
