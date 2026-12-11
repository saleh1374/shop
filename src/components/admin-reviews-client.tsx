"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  updateReviewStatus,
  replyToReview,
  bulkUpdateReviews,
  deleteReview,
  answerProductQuestion,
  deleteProductQuestion,
} from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { StarIcon, TrashIcon, CheckIcon } from "@/components/icons";
import { toFa, formatDate } from "@/lib/format";

export type AdminReviewItem = {
  id: string;
  rating: number;
  comment: string | null;
  status: string;
  adminReply: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string;
  userName: string;
  userId: string;
  productName: string;
  productSlug: string;
};

export type AdminQuestionItem = {
  id: string;
  question: string;
  answer: string | null;
  status: string;
  createdAt: string;
  userName: string;
  productName: string;
  productSlug: string;
};

export function AdminReviewsList({ reviews }: { reviews: AdminReviewItem[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = useState<string[]>([]);
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [pending, start] = useTransition();

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleStatus = (id: string, status: string) => {
    start(async () => {
      const res = await updateReviewStatus(id, status);
      if (res?.error) toast(res.error, "error");
      else {
        toast("وضعیت نظر بروزرسانی شد", "success");
        router.refresh();
      }
    });
  };

  const handleReply = (id: string) => {
    start(async () => {
      const res = await replyToReview(id, replyText);
      if (res?.ok) {
        toast("پاسخ مدیریت ثبت و نظر تایید شد", "success");
        setReplyOpenId(null);
        setReplyText("");
        router.refresh();
      }
    });
  };

  const handleBulk = (action: "APPROVED" | "REJECTED" | "DELETE") => {
    start(async () => {
      const res = await bulkUpdateReviews(selected, action);
      if (res?.error) toast(res.error, "error");
      else {
        toast(`عملیات روی ${toFa(selected.length)} نظر انجام شد`, "success");
        setSelected([]);
        router.refresh();
      }
    });
  };

  const handleDelete = (id: string) => {
    start(async () => {
      await deleteReview(id);
      toast("نظر حذف شد", "info");
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      {selected.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black text-indigo-900">{toFa(selected.length)} نظر انتخاب شده</span>
          <div className="flex gap-2">
            <button type="button" disabled={pending} onClick={() => handleBulk("APPROVED")} className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">
              تایید همه
            </button>
            <button type="button" disabled={pending} onClick={() => handleBulk("REJECTED")} className="bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">
              رد همه
            </button>
            <button type="button" disabled={pending} onClick={() => handleBulk("DELETE")} className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">
              حذف همه
            </button>
          </div>
        </div>
      )}

      {reviews.map((r) => (
        <div key={r.id} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selected.includes(r.id)}
                onChange={() => toggle(r.id)}
                className="mt-1 rounded accent-indigo-600"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Link href={`/admin/users/${r.userId}`} className="font-black text-slate-900 hover:text-indigo-600">
                    {r.userName}
                  </Link>
                  {r.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                      <CheckIcon className="w-3 h-3" /> خریدار
                    </span>
                  )}
                  <span className="text-slate-400">برای</span>
                  <Link href={`/products/${r.productSlug}`} target="_blank" className="font-bold text-indigo-600 hover:underline">
                    {r.productName}
                  </Link>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? "fill-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400">{formatDate(r.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {r.status !== "APPROVED" && (
                <button type="button" disabled={pending} onClick={() => handleStatus(r.id, "APPROVED")} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold">
                  تایید
                </button>
              )}
              {r.status !== "REJECTED" && (
                <button type="button" disabled={pending} onClick={() => handleStatus(r.id, "REJECTED")} className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-bold">
                  رد
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReplyOpenId(replyOpenId === r.id ? null : r.id);
                  setReplyText(r.adminReply ?? "");
                }}
                className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 text-[11px] font-bold"
              >
                {r.adminReply ? "ویرایش پاسخ" : "پاسخ"}
              </button>
              <button type="button" disabled={pending} onClick={() => handleDelete(r.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {r.comment && <p className="text-sm text-slate-700 leading-7 pr-7">{r.comment}</p>}

          {r.adminReply && replyOpenId !== r.id && (
            <div className="mr-7 bg-indigo-50 border border-indigo-100 rounded-2xl p-3 text-xs text-indigo-950">
              <strong className="text-indigo-700">پاسخ مدیریت:</strong> {r.adminReply}
            </div>
          )}

          {replyOpenId === r.id && (
            <div className="mr-7 bg-slate-50 rounded-2xl p-3 space-y-2">
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="پاسخ رسمی فروشگاه به این دیدگاه..."
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setReplyOpenId(null)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
                  انصراف
                </button>
                <button type="button" disabled={pending} onClick={() => handleReply(r.id)} className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                  ثبت پاسخ و تایید
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function AdminQuestionsList({ questions }: { questions: AdminQuestionItem[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [answers, setAnswers] = useState<Record<string, string>>(
    Object.fromEntries(questions.map((q) => [q.id, q.answer ?? ""]))
  );
  const [pending, start] = useTransition();

  const submitAnswer = (id: string, status: "APPROVED" | "REJECTED") => {
    start(async () => {
      await answerProductQuestion(id, answers[id] ?? "", status);
      toast(status === "APPROVED" ? "پاسخ ثبت و منتشر شد" : "پرسش رد شد", "success");
      router.refresh();
    });
  };

  const remove = (id: string) => {
    start(async () => {
      await deleteProductQuestion(id);
      toast("پرسش حذف شد", "info");
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      {questions.map((q) => (
        <div key={q.id} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <strong className="text-slate-900">{q.userName}</strong>{" "}
              <span className="text-slate-400">در</span>{" "}
              <Link href={`/products/${q.productSlug}`} target="_blank" className="font-bold text-indigo-600 hover:underline">
                {q.productName}
              </Link>
              <span className="text-slate-400 mr-2">{formatDate(q.createdAt)}</span>
            </div>
            <button type="button" disabled={pending} onClick={() => remove(q.id)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50">
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm font-bold text-slate-800">پرسش: {q.question}</p>
          <textarea
            rows={2}
            value={answers[q.id] ?? ""}
            onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
            placeholder="پاسخ فروشگاه به این پرسش..."
            className="w-full rounded-xl border border-slate-200 p-3 text-xs"
          />
          <div className="flex justify-end gap-2">
            <button type="button" disabled={pending} onClick={() => submitAnswer(q.id, "REJECTED")} className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold">
              رد پرسش
            </button>
            <button type="button" disabled={pending} onClick={() => submitAnswer(q.id, "APPROVED")} className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">
              ثبت پاسخ و انتشار
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
