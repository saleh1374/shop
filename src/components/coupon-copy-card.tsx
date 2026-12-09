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
    <div className="bg-white rounded-3xl border border-slate-200 p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <TagIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-base font-black text-slate-900">
              {type === "PERCENT" ? `${toFa(value)}٪ تخفیف` : `${toToman(value)} تخفیف`}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {minAmount ? `حداقل خرید ${toToman(minAmount)}` : "بدون حداقل مبلغ خرید"}
            </div>
          </div>
        </div>
        {remaining !== null && (
          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold">
            {toFa(remaining)} ظرفیت
          </span>
        )}
      </div>

      <div className="text-xs text-slate-500 space-y-1">
        {type === "PERCENT" && maxAmount && <div>سقف تخفیف: <strong className="text-slate-700">{toToman(maxAmount)}</strong></div>}
        {expiresAt && <div>اعتبار تا: <strong className="text-slate-700">{formatDate(expiresAt)}</strong></div>}
      </div>

      <div className="flex items-center justify-between gap-2 bg-slate-50 border border-dashed border-indigo-300 rounded-2xl px-3.5 py-2.5">
        <span className="font-mono font-black text-sm text-indigo-700 tracking-wider" dir="ltr">
          {code}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition"
        >
          <CopyIcon className="w-3.5 h-3.5" />
          کپی کد
        </button>
      </div>
    </div>
  );
}
