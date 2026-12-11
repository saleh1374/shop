"use client";

import { useToast } from "@/components/toast-provider";
import { CopyIcon, TagIcon } from "@/components/icons";
import { toFa, toToman, formatDate } from "@/lib/format";

export default function CouponCopyCard({
  code,
  type,
  value,
  maxAmount,
  minAmount,
  expiresAt,
  remaining,
}: {
  code: string;
  type: string;
  value: number;
  maxAmount: number | null;
  minAmount: number | null;
  expiresAt: string | null;
  remaining: number | null;
}) {
  const { toast } = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast(`کد تخفیف ${code} کپی شد`, "success");
    } catch {
      toast("امکان کپی خودکار وجود ندارد", "error");
    }
  };

  return (
    <div className="t-card p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 t-btn t-accent-soft flex items-center justify-center shrink-0">
            <TagIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-base font-black t-ink">
              {type === "PERCENT" ? `${toFa(value)}٪ تخفیف` : `${toToman(value)} تخفیف`}
            </div>
            <div className="text-xs t-muted mt-0.5">
              {minAmount ? `حداقل خرید ${toToman(minAmount)}` : "بدون حداقل مبلغ خرید"}
            </div>
          </div>
        </div>
        {remaining !== null && (
          <span className="px-2.5 py-0.5 t-badge bg-amber-500/15 text-amber-700 text-[11px] font-bold">
            {toFa(remaining)} ظرفیت
          </span>
        )}
      </div>

      <div className="text-xs t-muted space-y-1">
        {type === "PERCENT" && maxAmount && (
          <div>
            سقف تخفیف: <strong className="t-ink">{toToman(maxAmount)}</strong>
          </div>
        )}
        {expiresAt && (
          <div>
            اعتبار تا: <strong className="t-ink">{formatDate(expiresAt)}</strong>
          </div>
        )}
      </div>

      <div
        className="flex items-center justify-between gap-2 t-surface-alt border border-dashed t-btn px-3.5 py-2.5"
        style={{ borderColor: "var(--brand)" }}
      >
        <span className="font-mono font-black text-sm t-brand-text tracking-wider" dir="ltr">
          {code}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 t-brand-bg text-xs font-bold px-3 py-1.5 t-btn transition"
        >
          <CopyIcon className="w-3.5 h-3.5" />
          کپی کد
        </button>
      </div>
    </div>
  );
}
