"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitProductQuestion } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { formatDate } from "@/lib/format";

export type ProductQuestionView = {
  id: string;
  question: string;
  answer: string | null;
  userName: string;
  createdAt: string;
};

export default function ProductQA({
  productId,
  slug,
  questions,
  isLoggedIn,
}: {
  productId: string;
  slug: string;
  questions: ProductQuestionView[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [question, setQuestion] = useState("");
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await submitProductQuestion(productId, question);
      if (res?.error) toast(res.error, "error");
      else {
        toast("پرسش شما ثبت شد و پس از پاسخگویی منتشر می‌شود", "success");
        setQuestion("");
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-5">
      {isLoggedIn ? (
        <form onSubmit={submit} className="bg-slate-50 rounded-2xl p-4 space-y-3">
          <label className="block text-xs font-bold text-slate-700">پرسش خود را درباره این کالا بپرسید</label>
          <textarea
            rows={2}
            required
            minLength={5}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="مثلاً: آیا این محصول گارانتی رسمی دارد؟"
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
          />
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50">
              {pending ? "در حال ارسال..." : "ثبت پرسش"}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-600">
          برای ثبت پرسش،{" "}
          <Link href={`/account/login?next=${encodeURIComponent(`/products/${slug}`)}`} className="text-indigo-600 font-bold hover:underline">
            وارد حساب کاربری
          </Link>{" "}
          شوید.
        </div>
      )}

      {questions.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-4">هنوز پرسشی برای این محصول ثبت نشده است.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {questions.map((q) => (
            <div key={q.id} className="py-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-bold text-slate-700">{q.userName}</span>
                <span>{formatDate(q.createdAt)}</span>
              </div>
              <p className="text-sm font-bold text-slate-900">❓ {q.question}</p>
              {q.answer && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900 leading-6">
                  <strong>پاسخ فروشگاه:</strong> {q.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
