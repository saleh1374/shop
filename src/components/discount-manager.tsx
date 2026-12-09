"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveDiscount, deleteDiscount, toggleDiscountActive } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { toFa, toToman, formatDate } from "@/lib/format";
import { TagIcon, EditIcon, TrashIcon, SparklesIcon } from "@/components/icons";

export type DiscountRow = {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  maxAmount: number | null;
  minAmount: number | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
};

export default function DiscountManager({ discounts }: { discounts: DiscountRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = useState<DiscountRow | null>(null);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [active, setActive] = useState(true);
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const loadForEdit = (d: DiscountRow) => {
    setEditing(d);
    setCode(d.code);
    setType(d.type);
    setValue(String(d.value));
    setMaxAmount(d.maxAmount ? String(d.maxAmount) : "");
    setMinAmount(d.minAmount ? String(d.minAmount) : "");
    setUsageLimit(d.usageLimit ? String(d.usageLimit) : "");
    setExpiresAt(d.expiresAt ? d.expiresAt.slice(0, 16) : "");
    setActive(d.active);
  };

  const resetForm = () => {
    setEditing(null);
    setCode("");
    setType("PERCENT");
    setValue("");
    setMaxAmount("");
    setMinAmount("");
    setUsageLimit("");
    setExpiresAt("");
    setActive(true);
  };

  const generateCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "OFF";
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    setCode(out);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await saveDiscount({
        id: editing?.id,
        code,
        type,
        value: Number(value) || 0,
        maxAmount,
        minAmount,
        usageLimit,
        expiresAt,
        active,
      });
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      toast(editing ? "کد تخفیف ویرایش شد" : "کد تخفیف جدید ساخته شد", "success");
      resetForm();
      router.refresh();
    });
  };

  const handleToggle = (d: DiscountRow) => {
    start(async () => {
      await toggleDiscountActive(d.id, !d.active);
      toast(`کد ${d.code} ${!d.active ? "فعال" : "غیرفعال"} شد`, "info");
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    start(async () => {
      const res = await deleteDiscount(id);
      if (res?.error) toast(res.error, "error");
      else toast("کد تخفیف حذف شد", "info");
      setConfirmDeleteId(null);
      router.refresh();
    });
  };

  const now = Date.now();
  const filtered = search.trim()
    ? discounts.filter((d) => d.code.toLowerCase().includes(search.trim().toLowerCase()))
    : discounts;

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      <form onSubmit={handleSubmit} className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 space-y-3.5 sticky top-20">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
            <TagIcon className="w-4 h-4 text-indigo-600" />
            {editing ? `ویرایش کد ${editing.code}` : "ساخت کد تخفیف جدید"}
          </h2>
          {editing && (
            <button type="button" onClick={resetForm} className="text-xs text-slate-500 hover:text-slate-800">
              انصراف
            </button>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-slate-600">کد تخفیف *</label>
            <button type="button" onClick={generateCode} className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:underline">
              <SparklesIcon className="w-3 h-3" /> تولید خودکار
            </button>
          </div>
          <input
            required
            dir="ltr"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="WELCOME10"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-left font-mono uppercase"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">نوع تخفیف</label>
            <select value={type} onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")} className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs bg-white">
              <option value="PERCENT">درصدی (٪)</option>
              <option value="FIXED">مبلغ ثابت (تومان)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">مقدار *</label>
            <input
              type="number"
              required
              min={1}
              max={type === "PERCENT" ? 100 : undefined}
              dir="ltr"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">حداقل سبد (تومان)</label>
            <input type="number" min={0} dir="ltr" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">سقف تخفیف (تومان)</label>
            <input type="number" min={0} dir="ltr" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} disabled={type === "FIXED"} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left disabled:bg-slate-50" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">سقف تعداد استفاده</label>
            <input type="number" min={1} dir="ltr" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="نامحدود" className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-left" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">تاریخ انقضا</label>
            <input type="datetime-local" dir="ltr" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="w-full h-10 px-2 rounded-xl border border-slate-200 text-[11px] text-left" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pt-1">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="w-4 h-4 rounded accent-indigo-600" />
          کد تخفیف فعال باشد
        </label>

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold py-2.5 rounded-xl transition"
        >
          {pending ? "در حال ذخیره..." : editing ? "ذخیره ویرایش" : "ایجاد کد تخفیف"}
        </button>
      </form>

      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <span className="font-black text-sm text-slate-900">لیست کدها ({toFa(discounts.length)})</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجوی کد..."
            dir="ltr"
            className="h-9 px-3 rounded-xl border border-slate-200 text-xs w-44 text-left"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
                <th className="p-3 text-right">کد</th>
                <th className="p-3 text-right">مقدار</th>
                <th className="p-3 text-center">استفاده</th>
                <th className="p-3 text-right">انقضا</th>
                <th className="p-3 text-center">وضعیت</th>
                <th className="p-3 text-left">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((d) => {
                const expired = Boolean(d.expiresAt && new Date(d.expiresAt).getTime() < now);
                const exhausted = Boolean(d.usageLimit && d.usedCount >= d.usageLimit);
                const badge = !d.active
                  ? { label: "غیرفعال", cls: "bg-slate-200 text-slate-600" }
                  : expired
                  ? { label: "منقضی‌شده", cls: "bg-red-100 text-red-700" }
                  : exhausted
                  ? { label: "تکمیل ظرفیت", cls: "bg-amber-100 text-amber-800" }
                  : { label: "فعال", cls: "bg-emerald-50 text-emerald-700" };

                return (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="p-3">
                      <span className="font-mono font-black text-indigo-700" dir="ltr">{d.code}</span>
                      {d.minAmount && <div className="text-[10px] text-slate-400">حداقل: {toToman(d.minAmount)}</div>}
                    </td>
                    <td className="p-3 font-bold">
                      {d.type === "PERCENT" ? `${toFa(d.value)}٪` : toToman(d.value)}
                      {d.maxAmount && <div className="text-[10px] text-slate-400">سقف: {toToman(d.maxAmount)}</div>}
                    </td>
                    <td className="p-3 text-center">
                      {toFa(d.usedCount)} / {d.usageLimit ? toFa(d.usageLimit) : "∞"}
                    </td>
                    <td className="p-3 text-slate-500 whitespace-nowrap">
                      {d.expiresAt ? formatDate(d.expiresAt) : "بدون انقضا"}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => handleToggle(d)}
                        title="تغییر وضعیت فعال/غیرفعال"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.cls}`}
                      >
                        {badge.label}
                      </button>
                    </td>
                    <td className="p-3 text-left whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => loadForEdit(d)}
                          className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"
                          title="ویرایش کامل"
                        >
                          <EditIcon className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === d.id ? (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => handleDelete(d.id)}
                            className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                          >
                            حذف؟
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(d.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                            title="حذف"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
