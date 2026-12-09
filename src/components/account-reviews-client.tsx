"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { updateMyReview, deleteMyReview } from "@/app/actions";
import { useToast } from "@/components/toast-provider";
import { StarIcon, EditIcon, TrashIcon, BoxIcon } from "@/components/icons";
import { formatDate } from "@/lib/format";

type ReviewItem = {
  id: string;
  rating: number;
  comment: string | null;
  status: string;
  adminReply: string | null;
  repliedAt: string | null;
  createdAt: string;
  product: { id: string; name: string; slug: string; image: string | null };
};

const STATUS_META: Record<string, { label: string; cls: string }> = {
  APPROVED: { label: "تایید شده", cls: "bg-emerald-50 text-emerald-700" },
  PENDING: { label: "در انتظار تایید", cls: "bg-amber-50 text-amber-700" },
  REJECTED: { label: "رد شده", cls: "bg-red-50 text-red-700" },
};

export default function AccountReviewsClient({ reviews }: { reviews: ReviewItem[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const startEdit = (r: ReviewItem) => {
    setEditingId(r.id);
    setEditRating(r.rating);
    setEditComment(r.comment ?? "");
  };

  const handleSave = (id: string) => {
    start(async () => {
      const res = await updateMyReview(id, editRating, editComment);
      if (res?.error) {
        toast(res.error, "error");
        return;
      }
      toast("نظر شما ویرایش و برای تایید ارسال شد", "success");
      setEditingId(null);
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    start(async () => {
      const res = await deleteMyReview(id);
      if (res?.error) toast(res.error, "error");
      else toast("نظر حذف شد", "info");
      setConfirmDeleteId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-3">
      {reviews.map((r) => {
        const st = STATUS_META[r.status] ?? STATUS_META.PENDING;
        const isEditing = editingId === r.id;

        return (
          <div key={r.id} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                  {r.product.image ? (
                    <Image src={r.product.image} alt={r.product.name} fill className="object-cover" sizes="48px" />
                  ) : (
                    <BoxIcon className="w-5 h-5 text-slate-400 m-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <Link href={`/products/${r.product.slug}`} className="font-bold text-sm text-slate-900 hover:text-indigo-600 line-clamp-1">
                    {r.product.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? "fill-amber-400" : "text-slate-200"}`} />
                      ))}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                    <span className="text-[11px] text-slate-400">{formatDate(r.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : startEdit(r))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <EditIcon className="w-3.5 h-3.5" />
                  {isEditing ? "انصراف" : "ویرایش"}
                </button>
                {confirmDeleteId === r.id ? (
                  <>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => handleDelete(r.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold"
                    >
                      تأیید حذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                    >
                      لغو
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(r.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-100 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    حذف
                  </button>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-600 ml-2">امتیاز:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setEditRating(n)} aria-label={`امتیاز ${n}`}>
                      <StarIcon className={`w-5 h-5 ${n <= editRating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleSave(r.id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl disabled:opacity-50"
                  >
                    {pending ? "در حال ذخیره..." : "ذخیره ویرایش"}
                  </button>
                </div>
              </div>
            ) : (
              r.comment && <p className="text-sm text-slate-700 leading-7">{r.comment}</p>
            )}

            {r.adminReply && (
              <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-3.5 text-xs text-indigo-950">
                <div className="font-bold text-indigo-700 mb-1">پاسخ مدیریت فروشگاه:</div>
                <p className="leading-6">{r.adminReply}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
