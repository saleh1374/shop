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

  if (sent) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-3">
        <div className="text-2xl">✅</div>
        <h2 className="font-black text-emerald-900 text-lg">پیام شما با موفقیت ثبت شد</h2>
        <p className="text-sm text-emerald-700">تیم پشتیبانی در اسرع وقت پیام شما را بررسی و پاسخ خواهد داد.</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="bg-emerald-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl"
        >
          ارسال پیام جدید
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
      <h2 className="font-black text-slate-900 text-base">ارسال پیام به پشتیبانی</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">نام و نام خانوادگی *</label>
          <input name="name" required className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">ایمیل *</label>
          <input name="email" type="email" required dir="ltr" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">شماره تماس (اختیاری)</label>
          <input name="phone" dir="ltr" placeholder="09121234567" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">موضوع پیام *</label>
          <input name="subject" required className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-slate-600 mb-1.5">متن پیام *</label>
        <textarea name="message" required rows={5} className="w-full rounded-xl border border-slate-200 p-3.5 text-sm" />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-50 transition"
      >
        {pending ? "در حال ارسال..." : "ارسال پیام"}
      </button>
    </form>
  );
}
