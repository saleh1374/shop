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
        <form onSubmit={submit} className="t-surface-alt border t-border rounded-2xl p-4 space-y-3">
          <label className="block text-xs font-bold t-ink">پرسش خود را درباره این کالا بپرسید</label>
          <textarea
            rows={2}
            required
            minLength={5}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="مثلاً: آیا این محصول گارانتی رسمی دارد؟"
            className="w-full t-btn border t-border t-surface t-ink p-3 text-sm focus:outline-none focus:border-[var(--brand)]"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pending}
              className="t-brand-bg t-btn text-xs font-bold px-4 py-2 disabled:opacity-50 transition"
            >
              {pending ? "در حال ارسال..." : "ثبت پرسش"}
            </button>
          </div>
        </form>
      ) : (
        <div className="t-surface-alt border t-border rounded-2xl p-4 text-xs t-muted">
          برای ثبت پرسش،{" "}
          <Link href={`/account/login?next=${encodeURIComponent(`/products/${slug}`)}`} className="t-brand-text font-bold hover:underline">
            وارد حساب کاربری
          </Link>{" "}
          شوید.
        </div>
      )}

      {questions.length === 0 ? (
        <p className="text-xs t-muted text-center py-4">هنوز پرسشی برای این محصول ثبت نشده است.</p>
      ) : (
        <div className="divide-y t-border">
          {questions.map((q) => (
            <div key={q.id} className="py-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs t-muted">
                <span className="font-bold t-ink">{q.userName}</span>
                <span>{formatDate(q.createdAt)}</span>
              </div>
              <p className="text-sm font-bold t-ink">❓ {q.question}</p>
              {q.answer && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-xs t-ink leading-6">
                  <strong className="text-emerald-700">پاسخ فروشگاه:</strong> {q.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
