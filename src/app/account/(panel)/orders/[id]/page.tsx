import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toFa, toToman, formatDateTime, orderStatusLabel } from "@/lib/format";
import OrderActions from "@/components/order-actions";
import { ArrowIcon, InvoiceIcon, TruckIcon, TicketIcon, BoxIcon, StarIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const STEPS = [
  { key: "PENDING", label: "ثبت سفارش" },
  { key: "PAID", label: "تأیید پرداخت" },
  { key: "SHIPPED", label: "ارسال مرسوله" },
  { key: "DELIVERED", label: "تحویل به مشتری" },
];

export default async function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireUser("/account/orders");
  const { id } = await params;

  const order = await db.order.findFirst({
    where: { id, userId: session.id },
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
      },
      statusHistory: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();

  const st = orderStatusLabel(order.status);
  const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/account/orders"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50"
            aria-label="بازگشت به سفارش‌ها"
          >
            <ArrowIcon className="w-4 h-4 rotate-180" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-slate-900">سفارش #{toFa(order.orderNumber)}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${st.color}`}>{st.label}</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/invoice/${order.orderNumber}`}
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
          >
            <InvoiceIcon className="w-4 h-4" />
            مشاهده و چاپ فاکتور
          </Link>
          <Link
            href={`/account/tickets?orderId=${order.id}`}
            className="inline-flex items-center gap-1.5 border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-3.5 py-2.5 rounded-xl transition"
          >
            <TicketIcon className="w-4 h-4" />
            پشتیبانی این سفارش
          </Link>
        </div>
      </div>

      {/* وضعیت پیشرفت یا لغو */}
      {order.status === "CANCELLED" ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-800">
          <div className="font-bold">این سفارش لغو شده است.</div>
          {order.cancelReason && <div className="text-xs mt-1">دلیل: {order.cancelReason}</div>}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-5">
          <div className="grid grid-cols-4 gap-2">
            {STEPS.map((step, idx) => {
              const done = idx <= currentStepIdx;
              return (
                <div key={step.key} className="text-center">
                  <div
                    className={`h-2 rounded-full mb-2 transition ${
                      done ? "bg-indigo-600" : "bg-slate-200"
                    }`}
                  />
                  <div className={`text-xs font-bold ${done ? "text-indigo-700" : "text-slate-400"}`}>
                    {step.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* کد رهگیری پستی */}
      {(order.trackingCode || order.shippingCarrier) && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <TruckIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-indigo-700 font-bold">
                اطلاعات ارسال {order.shippingCarrier ? `(${order.shippingCarrier})` : ""}
              </div>
              {order.trackingCode && (
                <div className="text-sm font-black text-indigo-950 font-mono mt-0.5" dir="ltr">
                  {order.trackingCode}
                </div>
              )}
            </div>
          </div>
          {order.shippedAt && (
            <span className="text-xs text-indigo-700">تاریخ ارسال: {formatDateTime(order.shippedAt)}</span>
          )}
        </div>
      )}

      {/* دکمه‌های عملیات */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          روش پرداخت:{" "}
          <strong className="text-slate-800">
            {order.paymentGateway === "cod" ? "پرداخت در محل" : "پرداخت آنلاین"}
          </strong>
          {order.paymentRef && (
            <span className="mr-3">
              کد پیگیری پرداخت: <strong className="font-mono text-slate-800" dir="ltr">{order.paymentRef}</strong>
            </span>
          )}
        </div>
        <OrderActions orderId={order.id} status={order.status} />
      </div>

      {/* اقلام سفارش */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5">
        <h2 className="font-black text-slate-900 text-sm mb-4">اقلام سفارش</h2>
        <div className="divide-y divide-slate-100">
          {order.items.map((item) => {
            const img = item.product?.images[0]?.url;
            return (
              <div key={item.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-14 h-14 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                    {img ? (
                      <Image src={img} alt={item.productName} fill className="object-cover" sizes="56px" />
                    ) : (
                      <BoxIcon className="w-6 h-6 text-slate-400 m-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    {item.product?.slug ? (
                      <Link href={`/products/${item.product.slug}`} className="font-bold text-sm text-slate-900 hover:text-indigo-600">
                        {item.productName}
                      </Link>
                    ) : (
                      <span className="font-bold text-sm text-slate-800">{item.productName}</span>
                    )}
                    <div className="text-xs text-slate-500 mt-0.5">
                      {toToman(item.price)} × {toFa(item.quantity)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="font-black text-sm text-slate-900">{toToman(item.price * item.quantity)}</div>
                  {order.status === "DELIVERED" && item.product?.slug && (
                    <Link
                      href={`/products/${item.product.slug}#reviews`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg"
                    >
                      <StarIcon className="w-3.5 h-3.5" />
                      ثبت نظر
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* اطلاعات تحویل و خلاصه مالی */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-2 text-sm">
          <h2 className="font-black text-slate-900 mb-3">اطلاعات گیرنده</h2>
          <div className="text-slate-600">
            نام گیرنده: <strong className="text-slate-900">{order.customerName}</strong>
          </div>
          <div className="text-slate-600">
            شماره تماس: <strong className="text-slate-900" dir="ltr">{order.customerPhone}</strong>
          </div>
          {(order.province || order.city) && (
            <div className="text-slate-600">
              شهر: <strong className="text-slate-900">{[order.province, order.city].filter(Boolean).join("، ")}</strong>
            </div>
          )}
          {order.postalCode && (
            <div className="text-slate-600">
              کد پستی: <strong className="text-slate-900 font-mono" dir="ltr">{order.postalCode}</strong>
            </div>
          )}
          {order.address && (
            <div className="text-slate-600 leading-6">
              آدرس: <strong className="text-slate-900">{order.address}</strong>
            </div>
          )}
          {order.note && (
            <div className="text-xs bg-slate-50 rounded-xl p-3 text-slate-600 mt-2">
              یادداشت شما: {order.note}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-2.5 text-sm">
          <h2 className="font-black text-slate-900 mb-3">خلاصه مالی</h2>
          <div className="flex justify-between text-slate-600">
            <span>جمع کالاها</span>
            <span>{toToman(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600 font-bold">
              <span>تخفیف {order.discountCode ? `(${order.discountCode})` : ""}</span>
              <span>− {toToman(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>هزینه ارسال</span>
            <span>{order.shippingCost === 0 ? "رایگان" : toToman(order.shippingCost)}</span>
          </div>
          <div className="border-t border-slate-100 pt-3 flex justify-between font-black text-base text-slate-900">
            <span>مبلغ کل</span>
            <span className="text-indigo-700">{toToman(order.total)}</span>
          </div>
        </div>
      </div>

      {/* تاریخچه تغییرات وضعیت */}
      {order.statusHistory.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5">
          <h2 className="font-black text-slate-900 text-sm mb-4">تاریخچه وضعیت سفارش</h2>
          <div className="space-y-3">
            {order.statusHistory.map((h) => {
              const label = orderStatusLabel(h.toStatus);
              return (
                <div key={h.id} className="flex items-start gap-3 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 mt-1 shrink-0" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full font-bold ${label.color}`}>{label.label}</span>
                      <span className="text-slate-400">{formatDateTime(h.createdAt)}</span>
                    </div>
                    {h.note && <p className="text-slate-600 mt-1">{h.note}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
