"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { quickUpdateProductStockPrice } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";

type InvItem = {
  id: string;
  name: string;
  sku: string | null;
  price: number;
  salePrice: number | null;
  stock: number;
  lowStockThreshold: number;
  active: boolean;
};

function InventoryRow({ item }: { item: InvItem }) {
  const router = useRouter();
  const { toast } = useToast();
  const [stock, setStock] = useState(String(item.stock));
  const [price, setPrice] = useState(String(item.price));
  const [salePrice, setSalePrice] = useState(item.salePrice ? String(item.salePrice) : "");
  const [active, setActive] = useState(item.active);
  const [pending, start] = useTransition();

  const dirty =
    Number(stock) !== item.stock ||
    Number(price) !== item.price ||
    (salePrice.trim() ? Number(salePrice) : null) !== item.salePrice ||
    active !== item.active;

  const save = () => {
    start(async () => {
      const res = await quickUpdateProductStockPrice(item.id, {
        stock: Number(stock) || 0,
        price: Number(price) || 0,
        salePrice: salePrice.trim() ? Number(salePrice) : null,
        active,
      });
      if (res?.error) toast(res.error, "error");
      else {
        toast(`«${item.name}» بروزرسانی شد`, "success");
        router.refresh();
      }
    });
  };

  return (
    <tr className="hover:bg-slate-50/70">
      <td className="p-3">
        <Link href={`/admin/products/${item.id}/edit`} className="font-bold text-slate-900 hover:text-indigo-600">
          {item.name}
        </Link>
        {item.sku && <div className="text-[11px] text-slate-400 font-mono" dir="ltr">{item.sku}</div>}
      </td>
      <td className="p-3">
        <input
          type="number"
          min={0}
          dir="ltr"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className={`w-20 h-9 px-2.5 rounded-xl border text-xs text-center font-bold ${
            Number(stock) === 0
              ? "border-red-300 bg-red-50 text-red-700"
              : Number(stock) <= item.lowStockThreshold
              ? "border-amber-300 bg-amber-50 text-amber-800"
              : "border-slate-200 bg-white"
          }`}
        />
      </td>
      <td className="p-3">
        <input
          type="number"
          min={1}
          dir="ltr"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-32 h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs text-left font-mono"
        />
      </td>
      <td className="p-3">
        <input
          type="number"
          min={1}
          dir="ltr"
          value={salePrice}
          onChange={(e) => setSalePrice(e.target.value)}
          placeholder="—"
          className="w-32 h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs text-left font-mono"
        />
      </td>
      <td className="p-3 text-center">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="w-4 h-4 rounded accent-indigo-600"
        />
      </td>
      <td className="p-3 text-left">
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={save}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl transition"
        >
          {pending ? "..." : "ذخیره"}
        </button>
      </td>
    </tr>
  );
}

export default function AdminInventoryClient({ items }: { items: InvItem[] }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
            <th className="p-3.5 text-right">محصول</th>
            <th className="p-3.5 text-right">موجودی</th>
            <th className="p-3.5 text-right">قیمت (تومان)</th>
            <th className="p-3.5 text-right">قیمت تخفیف</th>
            <th className="p-3.5 text-center">فعال</th>
            <th className="p-3.5 text-left">ذخیره</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <InventoryRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
