import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toFa, toToman } from "@/lib/format";
import { getPaymentSettings, formatBankCard } from "@/lib/payment";
import PayButton, { CardToCardForm } from "@/components/pay-button";
import { CreditCardIcon, ShieldIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireUser(`/payment/${orderId}`);

  const [order, payCfg] = await Promise.all([
    db.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    }),
    getPaymentSettings(),
  ]);

  if (!order || order.status !== "PENDING") notFound();
  if (order.userId !== user.id && user.role !== "ADMIN") notFound();

  const hasAnyMethod = payCfg.zarinpalEnabled || payCfg.cardToCardEnabled || payCfg.allowTestPayment;

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="t-card overflow-hidden">
        <div
          className="p-6 text-center border-b t-border"
          style={{ backgroundColor: "var(--surface-alt)" }}
        >
          <span className="w-12 h-12 mx-auto t-btn t-brand-bg flex items-center justify-center mb-3">
            <CreditCardIcon className="w-6 h-6" />
          </span>
          <h1 className="text-xl font-black t-ink">تسویه و پرداخت سفارش</h1>
          <p className="text-xs t-muted mt-1">
            شماره سفارش #{toFa(order.orderNumber)} — در انتظار تایید پرداخت
          </p>
        </div>

        <div className="p-6 space-y-5">
          {/* خلاصه مبلغ */}
          <div
            className="t-surface-alt border t-border p-4 space-y-2 text-sm"
            style={{ borderRadius: "var(--radius-btn)" }}
          >
            <div className="flex items-center justify-between">
              <span className="t-muted">جمع کالاها</span>
              <span className="font-bold t-ink">{toToman(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex items-center justify-between">
                <span className="t-muted">تخفیف</span>
                <span className="font-bold text-emerald-600">− {toToman(order.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="t-muted">هزینه ارسال</span>
              <span className="font-bold t-ink">
                {order.shippingCost === 0 ? "رایگان" : toToman(order.shippingCost)}
              </span>
            </div>
            <div
              className="border-t pt-2.5 flex items-center justify-between"
              style={{ borderColor: "var(--border-color)" }}
            >
              <span className="font-black t-ink">مبلغ قابل پرداخت</span>
              <span className="text-xl font-black t-brand-text">{toToman(order.total)}</span>
            </div>
          </div>

          {/* درگاه واقعی زرین‌پال */}
          {payCfg.zarinpalEnabled && (
            <div className="space-y-2">
              <PayButton
                orderId={order.id}
                mode="zarinpal"
                label={
                  payCfg.zarinpalSandbox
                    ? "ورود به درگاه آزمایشی زرین‌پال (Sandbox)"
                    : "پرداخت آنلاین امن از طریق درگاه زرین‌پال"
                }
              />
              <div className="flex items-center justify-center gap-1.5 text-[11px] t-muted">
                <ShieldIcon className="w-3.5 h-3.5 shrink-0" />
                <span>اتصال مستقیم به شبکه شاپرک با تایید خودکار سمت سرور</span>
              </div>
            </div>
          )}

          {/* کارت‌به‌کارت با تایید دستی ادمین */}
          {payCfg.cardToCardEnabled && (
            <CardToCardForm
              orderId={order.id}
              cardNumberFormatted={formatBankCard(payCfg.bankCardNumber)}
              cardNumberRaw={payCfg.bankCardNumber}
              cardOwner={payCfg.bankCardOwner}
              bankName={payCfg.bankName}
              existingRef={order.paymentRef}
            />
          )}

          {/* پرداخت آزمایشی (فقط در صورت فعال‌سازی صریح توسط مدیر) */}
          {!payCfg.zarinpalEnabled && payCfg.allowTestPayment && (
            <div className="space-y-2 border border-amber-300 bg-amber-50 rounded-2xl p-4">
              <div className="text-xs font-black text-amber-900 text-center">
                حالت تست فعال است (برای فروشگاه واقعی این گزینه را در تنظیمات خاموش کنید)
              </div>
              <PayButton orderId={order.id} mode="test" />
            </div>
          )}

          {/* قفل امنیتی وقتی هیچ درگاهی تنظیم نشده باشد */}
          {!hasAnyMethod && (
            <div className="border border-rose-200 bg-rose-50 text-rose-900 rounded-2xl p-5 space-y-2.5 text-center">
              <div className="font-black text-sm">درگاه پرداخت آنلاین هنوز متصل نشده است</div>
              <p className="text-xs leading-6 text-rose-800">
                برای حفظ امنیت فروشگاه، ثبت سفارش بدون پرداخت واقعی غیرفعال است. لطفاً با پشتیبانی تماس بگیرید یا پس از فعال‌سازی درگاه، از صفحه «سفارش‌های من» اقدام به پرداخت کنید.
              </p>
              {user.role === "ADMIN" && (
                <Link
                  href="/admin/settings#payment"
                  className="inline-block mt-2 bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                >
                  تنظیم درگاه زرین‌پال یا شماره کارت در پنل مدیریت ←
                </Link>
              )}
            </div>
          )}

          <Link
            href={`/account/orders/${order.id}`}
            className="block text-center text-xs font-bold t-muted hover:text-[var(--ink)] pt-1"
          >
            مشاهده جزئیات و پیگیری سفارش
          </Link>
        </div>
      </div>
    </div>
  );
}
