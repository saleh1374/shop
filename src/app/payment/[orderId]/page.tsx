import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toFa, toToman } from "@/lib/format";
import { getActiveGateway } from "@/lib/payment";
import PayButton from "@/components/pay-button";
import { CreditCardIcon, ShieldIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireUser(`/payment/${orderId}`);

  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order || order.status !== "PENDING") notFound();
  if (order.userId !== user.id && user.role !== "ADMIN") notFound();

  const gateway = getActiveGateway();

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-gradient-to-l from-indigo-600 to-violet-600 text-white p-6 text-center">
          <span className="w-14 h-14 mx-auto rounded-2xl bg-white/20 flex items-center justify-center mb-3">
            <CreditCardIcon className="w-7 h-7" />
          </span>
          <h1 className="text-xl font-black">پرداخت آنلاین</h1>
          <p className="text-sm text-indigo-100 mt-1">
            درگاه: {gateway.name} — سفارش #{toFa(order.orderNumber)}
          </p>
        </div>

        <div className="p-6">
          <div className="bg-slate-50 rounded-2xl p-4 mb-6 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">جمع کالاها</span>
              <span className="font-bold text-slate-700">{toToman(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">تخفیف</span>
                <span className="font-bold text-emerald-600">− {toToman(order.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-500">هزینه ارسال</span>
              <span className="font-bold text-slate-700">
                {order.shippingCost === 0 ? "رایگان" : toToman(order.shippingCost)}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-2.5 flex items-center justify-between">
              <span className="font-black text-slate-800">مبلغ قابل پرداخت</span>
              <span className="text-2xl font-black text-indigo-700">{toToman(order.total)}</span>
            </div>
          </div>

          <PayButton orderId={order.id} />

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-4">
            <ShieldIcon className="w-4 h-4 shrink-0" />
            <span>درگاه آزمایشی فعال است؛ پس از ثبت مرچنت زرین‌پال در تنظیمات، درگاه واقعی فعال می‌شود.</span>
          </div>

          <Link
            href={`/account/orders/${order.id}`}
            className="block text-center text-sm text-slate-500 hover:text-indigo-600 mt-3"
          >
            بازگشت به جزئیات سفارش
          </Link>
        </div>
      </div>
    </div>
  );
}
