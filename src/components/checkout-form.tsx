"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { createOrder, checkDiscount, clearCartCoupon } from "@/app/actions";
import { toFa, toToman } from "@/lib/format";
import { TagIcon, CartIcon } from "@/components/icons";
import ProvinceCityFields from "@/components/province-city-fields";

type SavedAddress = {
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

type SummaryItem = {
  id: string;
  name: string;
  slug: string;
  quantity: number;
  price: number;
};

export default function CheckoutForm({
  subtotal,
  items,
  user,
  addresses = [],
  initialCode = "",
  initialDiscount = 0,
  initialDescription = "",
  shippingFee = 0,
  freeShipping = false,
  freeThreshold = 0,
  codEnabled = true,
}: {
  subtotal: number;
  items: SummaryItem[];
  user: { name?: string; email?: string; phone?: string | null } | null;
  addresses?: SavedAddress[];
  initialCode?: string;
  initialDiscount?: number;
  initialDescription?: string;
  shippingFee?: number;
  freeShipping?: boolean;
  freeThreshold?: number;
  codEnabled?: boolean;
}) {
  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;

  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id ?? "");
  const [discountCode, setDiscountCode] = useState(initialCode);
  const [discount, setDiscount] = useState<{ ok: boolean; amount: number; description?: string; error?: string }>(
    initialDiscount > 0
      ? { ok: true, amount: initialDiscount, description: initialDescription || "کد تخفیف" }
      : { ok: true, amount: 0 }
  );
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");
  const [form, setForm] = useState({
    name: defaultAddr?.receiverName ?? user?.name ?? "",
    phone: defaultAddr?.receiverPhone ?? user?.phone ?? "",
    email: user?.email ?? "",
    province: defaultAddr?.province ?? "",
    city: defaultAddr?.city ?? "",
    postalCode: defaultAddr?.postalCode ?? "",
    address: defaultAddr?.address ?? "",
    note: "",
  });

  function selectAddress(addrId: string) {
    setSelectedAddressId(addrId);
    const addr = addresses.find((a) => a.id === addrId);
    if (!addr) return;
    setForm((f) => ({
      ...f,
      name: addr.receiverName,
      phone: addr.receiverPhone,
      province: addr.province,
      city: addr.city,
      postalCode: addr.postalCode ?? "",
      address: addr.address,
    }));
  }

  function setField(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function applyCode() {
    if (!discountCode.trim()) return;
    const res = await checkDiscount(discountCode.trim(), subtotal);
    if (res.ok) setDiscount({ ok: true, amount: res.amount, description: res.description });
    else setDiscount({ ok: false, amount: 0, error: res.error });
  }

  async function removeCode() {
    setDiscountCode("");
    setDiscount({ ok: true, amount: 0 });
    await clearCartCoupon();
  }

  function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const res = await createOrder({
        name: form.name,
        phone: form.phone,
        email: form.email,
        province: form.province,
        city: form.city,
        postalCode: form.postalCode,
        address: [form.province, form.city, form.address].filter(Boolean).join("، "),
        note: form.note,
        discountCode: discount.ok && discount.amount > 0 ? discountCode : "",
        paymentMethod,
      });
      if (res?.error) setError(res.error);
    });
  }

  const discountAmount = discount.ok ? discount.amount : 0;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  const inputCls = "w-full h-11 rounded-xl border border-slate-200 px-3 text-sm bg-white transition";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={handle} className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-800 mb-4">اطلاعات گیرنده و آدرس تحویل</h2>
          {addresses.length > 0 && (
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-600 mb-1.5">آدرس‌های ذخیره‌شده</label>
              <select
                value={selectedAddressId}
                onChange={(e) => selectAddress(e.target.value)}
                className={inputCls}
              >
                <option value="">وارد کردن آدرس جدید...</option>
                {addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title} {a.isDefault ? "(پیش‌فرض)" : ""} — {a.receiverName} — {a.province}، {a.city}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">نام و نام خانوادگی *</label>
              <input name="name" value={form.name} onChange={(e) => setField("name", e.target.value)} required minLength={3} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">شماره موبایل *</label>
              <input name="phone" value={form.phone} onChange={(e) => setField("phone", e.target.value)} required className={inputCls} placeholder="09121234567" dir="ltr" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">ایمیل</label>
              <input name="email" value={form.email} onChange={(e) => setField("email", e.target.value)} type="email" className={inputCls} dir="ltr" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">کد پستی (۱۰ رقمی)</label>
              <input name="postalCode" value={form.postalCode} onChange={(e) => setField("postalCode", e.target.value)} maxLength={10} className={inputCls} dir="ltr" placeholder="1969814175" />
            </div>
            <ProvinceCityFields
              province={form.province}
              city={form.city}
              onChange={(province, city) => setForm((f) => ({ ...f, province, city }))}
            />
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1.5">آدرس کامل *</label>
              <textarea
                name="address"
                required
                minLength={5}
                value={form.address}
                onChange={(e) => setField("address", e.target.value)}
                rows={2}
                className={`${inputCls} h-auto py-2.5 resize-none`}
                placeholder="خیابان، کوچه، پلاک، واحد"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1.5">توضیحات سفارش</label>
              <input name="note" value={form.note} onChange={(e) => setField("note", e.target.value)} className={inputCls} placeholder="مثلاً: تحویل بعد از ساعت ۶ عصر" />
            </div>
          </div>
        </div>

        {/* کد تخفیف */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-800 mb-3 flex items-center gap-2">
            <TagIcon className="w-5 h-5 text-indigo-600" /> کد تخفیف
          </h2>
          <div className="flex gap-2">
            <input
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
              className={`${inputCls} font-mono uppercase`}
              dir="ltr"
              placeholder="WELCOME10"
            />
            <button type="button" onClick={applyCode} className="h-11 px-5 rounded-xl bg-slate-800 text-white text-sm font-bold hover:bg-slate-700 transition shrink-0">
              اعمال
            </button>
            {discountAmount > 0 && (
              <button type="button" onClick={removeCode} className="h-11 px-3 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50 shrink-0">
                حذف
              </button>
            )}
          </div>
          {discount.ok && discount.amount > 0 && (
            <div className="text-sm text-emerald-600 font-bold mt-2">
              {discount.description} اعمال شد: {toToman(discount.amount)}
            </div>
          )}
          {!discount.ok && discount.error && <div className="text-sm text-red-600 mt-2">{discount.error}</div>}
        </div>

        {/* روش پرداخت */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-800 mb-3">روش پرداخت</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod("online")}
              className={`rounded-xl border-2 p-4 text-right transition ${
                paymentMethod === "online" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="font-bold text-sm text-slate-800">پرداخت آنلاین</div>
              <div className="text-xs text-slate-500 mt-1">پرداخت با کلیه کارت‌های عضو شتاب</div>
            </button>
            {codEnabled && (
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`rounded-xl border-2 p-4 text-right transition ${
                  paymentMethod === "cod" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="font-bold text-sm text-slate-800">پرداخت در محل</div>
                <div className="text-xs text-slate-500 mt-1">پرداخت هنگام تحویل سفارش</div>
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-bold">{error}</div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-5 lg:hidden shadow-sm">
          <div className="flex items-center justify-between font-black text-base mb-3">
            <span>مبلغ قابل پرداخت</span>
            <span className="text-indigo-700">{toToman(total)}</span>
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full h-12 rounded-xl bg-indigo-600 text-white font-extrabold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {pending ? "در حال ثبت سفارش..." : paymentMethod === "online" ? "ثبت سفارش و پرداخت" : "ثبت سفارش"}
          </button>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="hidden lg:block w-full h-12 rounded-xl bg-indigo-600 text-white font-extrabold hover:bg-indigo-700 transition disabled:opacity-60"
        >
          {pending ? "در حال ثبت سفارش..." : paymentMethod === "online" ? "ثبت سفارش و انتقال به درگاه پرداخت" : "تأیید و ثبت نهایی سفارش"}
        </button>
      </form>

      {/* ستون خلاصه همگام‌سازی‌شده زنده */}
      <aside className="hidden lg:block">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-24">
          <h2 className="font-black text-slate-800 mb-4 flex items-center gap-2">
            <CartIcon className="w-5 h-5 text-indigo-600" /> خلاصه سفارش ({toFa(items.length)})
          </h2>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 text-sm">
                <Link href={`/products/${item.slug}`} className="text-slate-600 hover:text-indigo-600 line-clamp-1 font-bold">
                  {item.name}
                </Link>
                <span className="text-slate-500 text-xs shrink-0">
                  {toFa(item.quantity)} × {toToman(item.price)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-dashed border-slate-200 text-sm space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>جمع کالاها</span>
              <span className="font-bold">{toToman(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>تخفیف</span>
                <span>− {toToman(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>هزینه ارسال</span>
              <span className={`font-bold ${freeShipping ? "text-emerald-600" : ""}`}>
                {freeShipping ? "رایگان" : toToman(shippingFee)}
              </span>
            </div>
            {!freeShipping && freeThreshold > 0 && (
              <div className="text-[11px] text-slate-400">
                {toToman(Math.max(0, freeThreshold - subtotal))} دیگر برای ارسال رایگان
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-slate-100 text-base">
              <span className="font-black text-slate-800">قابل پرداخت</span>
              <span className="font-black text-indigo-700">{toToman(total)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
