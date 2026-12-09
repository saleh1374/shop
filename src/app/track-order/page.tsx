import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { toEnDigits, toFa, toToman, formatDateTime, orderStatusLabel } from "@/lib/format";
import { TruckIcon, SearchIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(s);
  return {
    title: "پیگیری سفارش",
    description: `پیگیری آنلاین وضعیت و کد رهگیری مرسوله در ${storeName}`,
    alternates: { canonical: `${baseUrl}/track-order` },
  };
}

const STEPS = [
  { key: "PENDING", label: "ثبت سفارش" },
  { key: "PAID", label: "تأیید پرداخت" },
  { key: "SHIPPED", label: "ارسال شده" },
  { key: "DELIVERED", label: "تحویل شده" },
];

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; phone?: string }>;
}) {
  const sp = await searchParams;
  const orderNumber = toEnDigits(sp.order ?? "").trim().replace(/^#/, "");
  const phone = toEnDigits(sp.phone ?? "").trim();

  const searched = Boolean(orderNumber && phone);
  const order = searched
    ? await db.order.findFirst({
        where: { orderNumber, customerPhone: phone },
        include: {
          items: { select: { id: true, productName: true, quantity: true, price: true } },
          statusHistory: { orderBy: { createdAt: "desc" } },
        },
      })
    : null;

  const currentStep = order ? STEPS.findIndex((s) => s.key === order.status) : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
      <div className="text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
          <TruckIcon className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">پیگیری وضعیت سفارش</h1>
        <p className="text-sm text-slate-500 mt-1">
          شماره سفارش و شماره موبایل ثبت‌شده هنگام خرید را وارد کنید
        </p>
      </div>

      <form action="/track-order" method="get" className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">شماره سفارش *</label>
            <input
              name="order"
              required
              dir="ltr"
              defaultValue={orderNumber}
              placeholder="مثلاً: 1001"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">شماره موبایل گیرنده *</label>
            <input
              name="phone"
              required
              dir="ltr"
              defaultValue={phone}
              placeholder="09121234567"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
        >
          <SearchIcon className="w-4 h-4" />
          جستجو و پیگیری سفارش
        </button>
      </form>

      {searched && !order && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm text-center font-bold">
          سفارشی با این شماره و موبایل یافت نشد. لطفاً اطلاعات را بررسی کنید.
        </div>
      )}

      {order && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-sm animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <div className="font-black text-slate-900 text-lg">سفارش #{toFa(order.orderNumber)}</div>
              <div className="text-xs text-slate-500 mt-0.5">{formatDateTime(order.createdAt)}</div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${orderStatusLabel(order.status).color}`}>
              {orderStatusLabel(order.status).label}
            </span>
          </div>

          {order.status !== "CANCELLED" && (
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((st, idx) => (
                <div key={st.key} className="text-center">
                  <div className={`h-2 rounded-full mb-2 ${idx <= currentStep ? "bg-indigo-600" : "bg-slate-200"}`} />
                  <div className={`text-xs font-bold ${idx <= currentStep ? "text-indigo-700" : "text-slate-400"}`}>
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {(order.trackingCode || order.shippingCarrier) && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-indigo-800">
                کد رهگیری {order.shippingCarrier ? `(${order.shippingCarrier})` : ""}:
              </span>
              <span className="font-mono font-black text-indigo-950 text-sm" dir="ltr">
                {order.trackingCode}
              </span>
            </div>
          )}

          <div className="space-y-2 text-xs">
            <div className="font-black text-slate-900 text-sm">اقلام سفارش</div>
            {order.items.map((i) => (
              <div key={i.id} className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
                <span>{i.productName} × {toFa(i.quantity)}</span>
                <span className="font-bold">{toToman(i.price * i.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between font-black text-sm pt-2">
              <span>مبلغ کل</span>
              <span className="text-indigo-700">{toToman(order.total)}</span>
            </div>
          </div>

          {order.statusHistory.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="font-black text-slate-900 text-sm">تاریخچه وضعیت</div>
              {order.statusHistory.map((h) => (
                <div key={h.id} className="text-xs flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-800">{orderStatusLabel(h.toStatus).label}</span>
                    <span className="text-slate-400 mr-2">{formatDateTime(h.createdAt)}</span>
                    {h.note && <div className="text-slate-500 mt-0.5">{h.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center pt-2">
            <Link href="/account/orders" className="text-xs font-bold text-indigo-600 hover:underline">
              ورود به حساب کاربری برای مشاهده فاکتور و جزئیات بیشتر ←
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
