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

type PreviousOrderAddress = {
  id: string;
  title: string;
  receiverName: string;
  receiverPhone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string | null;
};

export default function AddressBook({
  addresses,
  previousOrderAddresses = [],
  defaultName = "",
  defaultPhone = "",
}: {
  addresses: AddressItem[];
  previousOrderAddresses?: PreviousOrderAddress[];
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

  const handleSaveFromOrder = (addr: PreviousOrderAddress) => {
    const fd = new FormData();
    fd.set("title", addr.title);
    fd.set("receiverName", addr.receiverName);
    fd.set("receiverPhone", addr.receiverPhone);
    fd.set("province", addr.province || "تهران");
    fd.set("city", addr.city || "تهران");
    fd.set("address", addr.address);
    if (addr.postalCode) fd.set("postalCode", addr.postalCode);
    if (addresses.length === 0) fd.set("isDefault", "on");

    start(async () => {
      const res = await saveAddress(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast("آدرس خرید قبلی در دفترچه آدرس ذخیره شد", "success");
        router.refresh();
      }
    });
  };

  const inputCls = "w-full h-11 t-btn border t-border t-surface t-ink px-3 text-sm transition";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-section-title t-ink">دفترچه آدرس‌ها</h1>
          <p className="text-xs t-muted mt-0.5">
            آدرس‌های ذخیره‌شده و آدرس‌های خریدهای قبلی شما برای انتخاب سریع در تسویه‌حساب
          </p>
        </div>
        <button type="button" onClick={openNew} className="t-cta-btn t-cta-primary text-xs">
          <PlusIcon className="w-4 h-4" />
          افزودن آدرس جدید
        </button>
      </div>

      {open && (
        <form
          key={editing?.id ?? "new"}
          onSubmit={handleSubmit}
          className="t-card p-5 sm:p-6 space-y-4 shadow-sm animate-fade-in"
          style={{ borderColor: "var(--brand)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-black t-ink text-sm">
              {editing ? `ویرایش آدرس «${editing.title}»` : "ثبت آدرس جدید"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
              className="text-xs t-muted hover:text-[var(--ink)]"
            >
              بستن ✕
            </button>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-bold t-btn p-3">
              {error}
            </div>
          )}

          {editing && <input type="hidden" name="id" value={editing.id} />}

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">عنوان آدرس *</label>
              <input
                name="title"
                required
                defaultValue={editing?.title ?? ""}
                placeholder="مثلاً: خانه، محل کار"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">نام گیرنده *</label>
              <input
                name="receiverName"
                required
                defaultValue={editing?.receiverName ?? defaultName}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">موبایل گیرنده *</label>
              <input
                name="receiverPhone"
                required
                dir="ltr"
                defaultValue={editing?.receiverPhone ?? defaultPhone}
                placeholder="09121234567"
                className={`${inputCls} text-left font-mono`}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <ProvinceCityFields province={editing?.province ?? ""} city={editing?.city ?? ""} />
            <div>
              <label className="block text-xs font-bold t-muted mb-1.5">کد پستی (۱۰ رقمی)</label>
              <input
                name="postalCode"
                dir="ltr"
                maxLength={10}
                defaultValue={editing?.postalCode ?? ""}
                placeholder="1969814175"
                className={`${inputCls} text-left font-mono`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold t-muted mb-1.5">نشانی کامل *</label>
            <textarea
              name="address"
              required
              rows={2}
              defaultValue={editing?.address ?? ""}
              placeholder="خیابان، کوچه، پلاک، واحد..."
              className="w-full t-btn border t-border t-surface t-ink p-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs t-ink font-bold cursor-pointer">
            <input
              type="checkbox"
              name="isDefault"
              defaultChecked={editing?.isDefault ?? addresses.length === 0}
              className="rounded accent-[var(--brand)]"
            />
            تنظیم به عنوان آدرس پیش‌فرض
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
              className="px-4 py-2 t-btn border t-border text-xs font-bold t-muted hover:text-[var(--ink)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={pending}
              className="px-5 py-2 t-btn t-brand-bg text-xs font-bold disabled:opacity-50"
            >
              {pending ? "در حال ذخیره..." : "ذخیره آدرس"}
            </button>
          </div>
        </form>
      )}

      {addresses.length === 0 && previousOrderAddresses.length === 0 ? (
        <div className="t-card p-12 text-center space-y-3">
          <MapPinIcon className="w-12 h-12 t-muted opacity-40 mx-auto" />
          <div className="font-bold t-ink">هنوز آدرسی ثبت نکرده‌اید</div>
          <p className="text-xs t-muted">
            با ثبت آدرس (یا ثبت اولین سفارش)، آدرس شما خودکار ذخیره می‌شود تا در خریدهای بعدی با یک کلیک انتخاب شود.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {addresses.length > 0 && (
            <div className="grid md:grid-cols-2 gap-4">
              {addresses.map((a) => (
                <div
                  key={a.id}
                  className="t-card p-5 flex flex-col justify-between gap-4 transition"
                  style={a.isDefault ? { borderColor: "var(--brand)" } : undefined}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MapPinIcon className="w-4 h-4 t-brand-text shrink-0" />
                        <span className="font-black t-ink text-sm">{a.title}</span>
                      </div>
                      {a.isDefault && (
                        <span className="px-2.5 py-0.5 t-badge t-brand-bg text-[11px] font-bold">
                          پیش‌فرض
                        </span>
                      )}
                    </div>
                    <p className="text-xs t-muted leading-6">
                      {a.province}، {a.city} — {a.address}
                    </p>
                    <div className="text-xs t-muted flex flex-wrap gap-x-4 gap-y-1 pt-1">
                      <span>
                        گیرنده: <strong className="t-ink">{a.receiverName}</strong>
                      </span>
                      <span dir="ltr">{a.receiverPhone}</span>
                      {a.postalCode && <span dir="ltr">کد پستی: {a.postalCode}</span>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t t-border">
                    {!a.isDefault ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleDefault(a.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold t-brand-text hover:underline disabled:opacity-50"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 t-btn border t-border text-xs font-bold t-muted hover:text-[var(--ink)]"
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
                            className="px-2.5 py-1.5 t-btn bg-rose-600 text-white text-xs font-bold"
                          >
                            حذف قطعی
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 t-btn border t-border t-muted text-xs"
                          >
                            انصراف
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(a.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 t-btn border border-rose-500/25 text-xs font-bold text-rose-600 hover:bg-rose-500/10"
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

          {previousOrderAddresses.length > 0 && (
            <div className="space-y-3">
              <div>
                <h2 className="font-black t-ink text-sm">آدرس‌های استفاده‌شده در خریدهای قبلی</h2>
                <p className="text-xs t-muted mt-0.5">
                  این آدرس‌ها به‌صورت خودکار در صفحه تسویه‌حساب نیز نمایش داده می‌شوند؛ می‌توانید آن‌ها را در دفترچه آدرس هم ذخیره کنید.
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {previousOrderAddresses.map((oa) => (
                  <div key={oa.id} className="t-card p-5 flex flex-col justify-between gap-3 border-dashed">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black t-ink text-sm">{oa.title}</span>
                        <span className="px-2 py-0.5 t-badge t-surface-alt t-muted text-[10px] font-bold">
                          از خرید قبلی
                        </span>
                      </div>
                      <p className="text-xs t-muted leading-6">
                        {[oa.province, oa.city].filter(Boolean).join("، ")} — {oa.address}
                      </p>
                      <div className="text-xs t-muted flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                          گیرنده: <strong className="t-ink">{oa.receiverName}</strong>
                        </span>
                        <span dir="ltr">{oa.receiverPhone}</span>
                      </div>
                    </div>
                    <div className="pt-2 border-t t-border flex justify-end">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleSaveFromOrder(oa)}
                        className="t-accent-soft t-btn px-3.5 py-1.5 text-xs font-bold hover:opacity-85 disabled:opacity-50 transition"
                      >
                        + ذخیره دائمی در دفترچه آدرس
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
