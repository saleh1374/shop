"use client";

import { useState } from "react";
import { useToast } from "@/components/toast-provider";
import { MailIcon } from "@/components/icons";

export default function TestEmailButton({ defaultEmail = "" }: { defaultEmail?: string }) {
  const { toast } = useToast();
  const [to, setTo] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);

  const sendTest = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to }),
      });
      const data = await res.json();
      if (!res.ok) toast(data.error ?? "خطا در ارسال ایمیل تست", "error");
      else toast(data.message ?? "ایمیل تست ارسال شد", "success");
    } catch {
      toast("خطا در ارتباط با سرور", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <input
        type="email"
        dir="ltr"
        value={to}
        onChange={(e) => setTo(e.target.value)}
        placeholder="ایمیل گیرنده تست..."
        className="h-10 px-3 rounded-xl border border-slate-200 text-xs text-left w-60"
      />
      <button
        type="button"
        disabled={loading}
        onClick={sendTest}
        className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition"
      >
        <MailIcon className="w-4 h-4" />
        {loading ? "در حال ارسال..." : "ارسال ایمیل تست"}
      </button>
    </div>
  );
}
