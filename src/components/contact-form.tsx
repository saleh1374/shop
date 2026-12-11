"use client";

import { useState, useTransition } from "react";
import { submitContactMessage } from "@/app/actions";
import { useToast } from "@/components/toast-provider";

export default function ContactForm() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    start(async () => {
      const res = await submitContactMessage(fd);
      if (res?.error) toast(res.error, "error");
      else {
        toast("پیام شما با موفقیت ارسال شد", "success");
        formEl.reset();
        setSent(true);
      }
    });
  };

  const inputCls =
    "w-full h-11 px-3.5 t-btn border t-border t-surface t-ink text-sm focus:outline-none focus:border-[var(--brand)] transition";

  if (sent) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-8 text-center space-y-3">
        <div className="text-2xl">✅</div>
        <h2 className="font-black text-emerald-700 text-lg">پیام شما با موفقیت ثبت شد</h2>
        <p className="text-sm t-muted">تیم پشتیبانی در اسرع وقت پیام شما را بررسی و پاسخ خواهد داد.</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="bg-emerald-600 text-white text-xs font-bold px-5 py-2.5 t-btn hover:bg-emerald-700 transition"
        >
          ارسال پیام جدید
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="t-card p-6 space-y-4">
      <h2 className="font-black t-ink text-base">ارسال پیام به پشتیبانی</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold t-muted mb-1.5">نام و نام خانوادگی *</label>
          <input name="name" required className={inputCls} />
        </div>
        <div>
          <label className="block text-xs font-bold t-muted mb-1.5">ایمیل *</label>
          <input name="email" type="email" required dir="ltr" className={`${inputCls} text-left`} />
        </div>
        <div>
          <label className="block text-xs font-bold t-muted mb-1.5">شماره تماس (اختیاری)</label>
          <input name="phone" dir="ltr" placeholder="09121234567" className={`${inputCls} text-left font-mono`} />
        </div>
        <div>
          <label className="block text-xs font-bold t-muted mb-1.5">موضوع پیام *</label>
          <input name="subject" required className={inputCls} />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold t-muted mb-1.5">متن پیام *</label>
        <textarea
          name="message"
          required
          rows={5}
          className="w-full t-btn border t-border t-surface t-ink p-3.5 text-sm focus:outline-none focus:border-[var(--brand)] transition"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50 transition"
      >
        {pending ? "در حال ارسال..." : "ارسال پیام"}
      </button>
    </form>
  );
}
