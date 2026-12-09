import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toFa, toToman, formatDateTime, orderStatusLabel } from "@/lib/format";
import { CheckIcon, TruckIcon, XIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderNumber } = await searchParams;
  const user = await requireUser("/account/orders");

  const order = orderNumber
    ? await db.order.findUnique({
        where: { orderNumber },
        include: { items: true },
      })
    : null;

  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-10">
          <span className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
            <XIcon className="w-8 h-8" />
          </span>
          <h1 className="text-xl font-black text-slate-800 mb-2">سفارش یافت نشد</h1>
          <Link href="/products" className="inline-block mt-4 text-indigo-600 font-bold">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  if (order.userId !== user.id && user.role !== "ADMIN") notFound();

  const isCod = order.paymentGateway === "cod";
  const isConfirmed = ["PAID", "SHIPPED", "DELIVERED"].includes(order.status);
  const st = orderStatusLabel(order.status);

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div
          className={`p-8 text-center text-white ${
            isConfirmed ? "bg-gradient-to-l from-emerald-600 to-teal-600" : "bg-gradient-to-l from-amber-500 to-orange-600"
          }`}
        >
          <span className="w-16 h-16 mx-auto rounded-full bg-white/20 flex items-center justify-center mb-4">
            {isConfirmed ? <CheckIcon className="w-9 h-9" /> : <XIcon className="w-9 h-9" />}
          </span>
          <h1 className="text-2xl font-black">
            {isConfirmed
              ? isCod
                ? "سفارش شما با موفقیت ثبت شد"
                : "پرداخت با موفقیت انجام شد"
              : order.status === "CANCELLED"
              ? "سفارش لغو شده است"
              : "سفارش هنوز پرداخت نشده است"}
          </h1>
          <p className="text-sm text-white/85 mt-2">شماره سفارش: #{toFa(order.orderNumber)}</p>
        </div>

        <div className="p-6 space-y-3 text-sm">
          {isCod && isConfirmed && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-3 text-xs leading-6">
              روش پرداخت شما «پرداخت در محل» است؛ مبلغ را هنگام تحویل سفارش بپردازید.
            </div>
          )}
          {!isCod && isConfirmed && order.paymentRef && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs leading-6">
              کد پیگیری پرداخت: <strong className="font-mono" dir="ltr">{order.paymentRef}</strong>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">مبلغ سفارش</span>
            <span className="font-black text-slate-800">{toToman(order.total)}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">وضعیت</span>
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${st.color}`}>{st.label}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">تاریخ ثبت</span>
            <span className="font-bold text-slate-700">{formatDateTime(order.createdAt)}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-slate-500">تعداد اقلام</span>
            <span className="font-bold text-slate-700">
              {toFa(order.items.reduce((s, i) => s + i.quantity, 0))} عدد
            </span>
          </div>

          <div className="flex gap-3 pt-4">
            {!isConfirmed && order.status === "PENDING" ? (
              <Link
                href={`/payment/${order.id}`}
                className="flex-1 h-11 t-btn t-brand-bg font-bold flex items-center justify-center gap-2 transition text-sm"
              >
                پرداخت مجدد سفارش
              </Link>
            ) : (
              <Link
                href={`/account/orders/${order.id}`}
                className="flex-1 h-11 t-btn t-brand-bg font-bold flex items-center justify-center gap-2 transition text-sm"
              >
                <TruckIcon className="w-5 h-5" /> جزئیات و پیگیری
              </Link>
            )}
            <Link
              href="/products"
              className="flex-1 h-11 t-btn border t-border t-ink font-bold flex items-center justify-center hover:opacity-75 transition text-sm"
            >
              ادامه خرید
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
