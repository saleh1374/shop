"use client";

import { PrinterIcon } from "@/components/icons";

export default function InvoicePrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
    >
      <PrinterIcon className="w-4 h-4" />
      چاپ / ذخیره PDF فاکتور
    </button>
  );
}
