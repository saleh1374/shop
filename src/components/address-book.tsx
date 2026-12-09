"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAddress, deleteAddress, setDefaultAddress } from "@/app/actions";
import ProvinceCityFields from "@/components/province-city-fields";
import { useToast } from "@/components/toast-provider";
import { MapPinIcon, PlusIcon, EditIcon, TrashIcon, CheckIcon } from "@/components/icons";

type AddressItem = {
  id: string;
  title: string;
  receiverName: string;
  receiverPhone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string | null;
  isDefault: boolean;
};

export default function AddressBook({
  addresses,
  defaultName = "",
  defaultPhone = "",
}: {
  addresses: AddressItem[];
  defaultName?: string;
  defaultPhone?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AddressItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const openNew = () => {
    setEditing(null);
    setError("");
    setOpen(true);
  };

  const openEdit = (addr: AddressItem) => {
    setEditing(addr);
    setError("");
    setOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await saveAddress(fd);
      if (res?.error) {
        setError(res.error);
        toast(res.error, "error");
        return;
      }
      toast(editing ? "آدرس با موفقیت ویرایش شد" : "آدرس جدید اضافه شد", "success");
      setOpen(false);
      setEditing(null);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    start(async () => {
      const res = await deleteAddress(id);
      if (res?.error) toast(res.error, "error");
      else toast("آدرس حذف شد", "info");
      setConfirmDeleteId(null);
      router.refresh();
    });
  };

  const handleDefault = (id: string) => {
    start(async () => {
      const res = await setDefaultAddress(id);
      if (res?.error) toast(res.error, "error");
      else toast("آدرس پیش‌فرض تغییر کرد", "success");
      router.refresh();
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">دفترچه آدرس‌ها</h1>
          <p className="text-xs text-slate-500 mt-0.5">مدیریت آدرس‌های تحویل سفارش برای خرید سریع‌تر</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
        >
          <PlusIcon className="w-4 h-4" />
          افزودن آدرس جدید
        </button>
      </div>

      {open && (
        <form
          key={editing?.id ?? "new"}
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-indigo-200 p-5 sm:p-6 space-y-4 shadow-sm animate-fade-in"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-black text-slate-900 text-sm">
              {editing ? `ویرایش آدرس «${editing.title}»` : "ثبت آدرس جدید"}
            </h2>
            <button
              type="button"
              onClick={() => { setOpen(false); setEditing(null); }}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              بستن ✕
            </button>
          </div>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">{error}</div>}

          {editing && <input type="hidden" name="id" value={editing.id} />}

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">عنوان آدرس *</label>
              <input
                name="title"
                required
                defaultValue={editing?.title ?? ""}
                placeholder="مثلاً: خانه، محل کار"
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">نام گیرنده *</label>
              <input
                name="receiverName"
                required
                defaultValue={editing?.receiverName ?? defaultName}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">موبایل گیرنده *</label>
              <input
                name="receiverPhone"
                required
                dir="ltr"
                defaultValue={editing?.receiverPhone ?? defaultPhone}
                placeholder="09121234567"
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm text-left"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <ProvinceCityFields
              province={editing?.province ?? ""}
              city={editing?.city ?? ""}
            />
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">کد پستی (۱۰ رقمی)</label>
              <input
                name="postalCode"
                dir="ltr"
                maxLength={10}
                defaultValue={editing?.postalCode ?? ""}
                placeholder="1969814175"
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-sm text-left font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">نشانی کامل *</label>
            <textarea
              name="address"
              required
              rows={2}
              defaultValue={editing?.address ?? ""}
              placeholder="خیابان، کوچه، پلاک، واحد..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={editing?.isDefault ?? addresses.length === 0}
              className="rounded accent-indigo-600"
            />
            تنظیم به عنوان آدرس پیش‌فرض
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => { setOpen(false); setEditing(null); }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={pending}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
            >
              {pending ? "در حال ذخیره..." : "ذخیره آدرس"}
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <MapPinIcon className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-700">هنوز آدرسی ثبت نکرده‌اید</div>
          <p className="text-xs text-slate-500">با ثبت آدرس، هنگام خرید دیگر نیازی به وارد کردن مجدد آن نیست.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {addresses.map((a) => (
            <div
              key={a.id}
              className={`bg-white rounded-3xl border p-5 flex flex-col justify-between gap-4 transition ${
                a.isDefault ? "border-indigo-400 ring-1 ring-indigo-100" : "border-slate-200"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-black text-slate-900 text-sm">{a.title}</span>
                  </div>
                  {a.isDefault && (
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">
                      پیش‌فرض
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-6">
                  {a.province}، {a.city} — {a.address}
                </p>
                <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 pt-1">
                  <span>گیرنده: <strong className="text-slate-700">{a.receiverName}</strong></span>
                  <span dir="ltr">{a.receiverPhone}</span>
                  {a.postalCode && <span dir="ltr">کد پستی: {a.postalCode}</span>}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                {!a.isDefault ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleDefault(a.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline disabled:opacity-50"
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                    انتخاب به عنوان پیش‌فرض
                  </button>
                ) : (
                  <span className="text-[11px] text-emerald-600 font-bold">آدرس فعال تسویه‌حساب</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    <EditIcon className="w-3.5 h-3.5" />
                    ویرایش
                  </button>
                  {confirmDeleteId === a.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDelete(a.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold"
                      >
                        حذف قطعی
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                      >
                        انصراف
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(a.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-100 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                      حذف
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
