"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { payOrder, submitCardToCardReceipt } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { CreditCardIcon, CheckIcon } from "@/components/icons";

export default function PayButton({
  orderId,
  mode,
  label,
}: {
  orderId: string;
  mode: "zarinpal" | "test";
  label?: string;
}) {
  const { toast } = useToast();
  const [pending, start] = useTransition();

  const handlePay = () => {
    start(async () => {
      const res = await payOrder(orderId);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      if (res?.redirectUrl) {
        window.location.href = res.redirectUrl;
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handlePay}
      disabled={pending}
      className={`w-full h-12 t-btn font-extrabold flex items-center justify-center gap-2 transition disabled:opacity-60 ${
        mode === "test"
          ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
          : "t-brand-bg"
      }`}
    >
      <CreditCardIcon className="w-5 h-5" />
      {pending
        ? "در حال اتصال به درگاه بانک..."
        : label ?? (mode === "zarinpal" ? "ورود به صفحه امن پرداخت زرین‌پال" : "تایید پرداخت آزمایشی (فقط تست)")}
    </button>
  );
}

export function CardToCardForm({
  orderId,
  cardNumberFormatted,
  cardNumberRaw,
  cardOwner,
  bankName,
  existingRef,
}: {
  orderId: string;
  cardNumberFormatted: string;
  cardNumberRaw: string;
  cardOwner: string;
  bankName: string;
  existingRef?: string | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [trackingCode, setTrackingCode] = useState("");
  const [last4, setLast4] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const alreadySubmitted = Boolean(existingRef && existingRef.startsWith("C2C:"));

  const copyCard = async () => {
    try {
      await navigator.clipboard.writeText(cardNumberRaw.replace(/\D/g, ""));
      setCopied(true);
      toast("شماره کارت کپی شد", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("امکان کپی خودکار نبود؛ شماره کارت را دستی انتخاب کنید", "info");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await submitCardToCardReceipt(orderId, trackingCode, last4);
      if (res?.error) {
        toast(res.error, "error");
      } else {
        toast("کد پیگیری واریز ثبت شد و برای تایید مدیر ارسال گردید", "success");
        router.refresh();
      }
    });
  };

  return (
    <div
      className="border t-border t-surface-alt p-5 space-y-4"
      style={{ borderRadius: "var(--radius-card)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-black text-sm t-ink">پرداخت از طریق کارت‌به‌کارت</h2>
        {bankName && <span className="text-[11px] font-bold t-accent-soft px-2.5 py-1 t-badge">{bankName}</span>}
      </div>

      <div className="t-surface border t-border p-4 space-y-2 text-center" style={{ borderRadius: "var(--radius-btn)" }}>
        <div className="text-[11px] t-muted">شماره کارت مقصد</div>
        <div className="text-lg sm:text-xl font-black font-mono tracking-wider t-ink" dir="ltr">
          {cardNumberFormatted}
        </div>
        {cardOwner && <div className="text-xs font-bold t-muted">به نام: {cardOwner}</div>}
        <button
          type="button"
          onClick={copyCard}
          className="inline-flex items-center gap-1.5 text-xs font-bold t-brand-text hover:underline pt-1"
        >
          {copied ? <CheckIcon className="w-3.5 h-3.5" /> : null}
          {copied ? "کپی شد!" : "کپی شماره کارت"}
        </button>
      </div>

      {alreadySubmitted ? (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 text-xs leading-6 space-y-1">
          <div className="font-black">رسید واریز شما ثبت شده است ✅</div>
          <div>
            اطلاعات ثبت‌شده: <strong className="font-mono" dir="ltr">{existingRef?.replace(/^C2C:/, "")}</strong>
          </div>
          <p className="text-emerald-800">
            سفارش شما پس از بررسی حساب بانکی توسط مدیریت تایید و به مرحله ارسال می‌رود.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-xs t-muted leading-6">
            مبلغ دقیق سفارش را به شماره کارت بالا واریز کنید و سپس کد پیگیری رسید را وارد نمایید. سفارش <strong>فقط پس از تایید واریز توسط مدیریت</strong> ارسال می‌شود.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold t-ink mb-1">شماره پیگیری / ارجاع واریز *</label>
              <input
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                required
                minLength={4}
                maxLength={32}
                dir="ltr"
                placeholder="مثلاً: 482910374"
                className="w-full h-10 px-3 t-btn border t-border t-surface t-ink text-sm text-left font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold t-ink mb-1">۴ رقم آخر کارت شما (اختیاری)</label>
              <input
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
                maxLength={4}
                dir="ltr"
                placeholder="1234"
                className="w-full h-10 px-3 t-btn border t-border t-surface t-ink text-sm text-left font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full h-11 t-btn t-brand-bg text-sm font-extrabold transition disabled:opacity-60"
          >
            {pending ? "در حال ثبت رسید..." : "ثبت اطلاعات واریز برای تایید مدیریت"}
          </button>
        </form>
      )}
    </div>
  );
}
