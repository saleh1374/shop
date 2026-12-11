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
  APPROVED: { label: "تایید شده", cls: "bg-emerald-500/15 text-emerald-700" },
  PENDING: { label: "در انتظار تایید", cls: "bg-amber-500/15 text-amber-700" },
  REJECTED: { label: "رد شده", cls: "bg-rose-500/15 text-rose-700" },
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
          <div key={r.id} className="t-card p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 t-img-frame t-surface-alt overflow-hidden shrink-0 border t-border">
                  {r.product.image ? (
                    <Image src={r.product.image} alt={r.product.name} fill className="object-cover" sizes="48px" />
                  ) : (
                    <BoxIcon className="w-5 h-5 t-muted m-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <Link href={`/products/${r.product.slug}`} className="font-bold text-sm t-ink hover:opacity-75 line-clamp-1">
                    {r.product.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? "fill-amber-400" : "opacity-25"}`} />
                      ))}
                    </div>
                    <span className={`px-2 py-0.5 t-badge text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                    <span className="text-[11px] t-muted">{formatDate(r.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : startEdit(r))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 t-btn border t-border text-xs font-bold t-muted hover:text-[var(--ink)]"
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
                      className="px-2.5 py-1.5 t-btn bg-rose-600 text-white text-xs font-bold"
                    >
                      تأیید حذف
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 t-btn border t-border t-muted text-xs"
                    >
                      لغو
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(r.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 t-btn border border-rose-500/25 text-xs font-bold text-rose-600 hover:bg-rose-500/10"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    حذف
                  </button>
                )}
              </div>
            </div>

            {isEditing ? (
              <div className="t-surface-alt border t-border t-btn p-4 space-y-3">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold t-muted ml-2">امتیاز:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setEditRating(n)} aria-label={`امتیاز ${n}`}>
                      <StarIcon className={`w-5 h-5 ${n <= editRating ? "fill-amber-400 text-amber-400" : "t-muted opacity-40"}`} />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  className="w-full t-btn border t-border t-surface t-ink p-3 text-sm"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => handleSave(r.id)}
                    className="t-brand-bg text-xs font-bold px-4 py-2 t-btn disabled:opacity-50"
                  >
                    {pending ? "در حال ذخیره..." : "ذخیره ویرایش"}
                  </button>
                </div>
              </div>
            ) : (
              r.comment && <p className="text-sm t-ink opacity-90 leading-7">{r.comment}</p>
            )}

            {r.adminReply && (
              <div className="t-accent-soft border t-border t-btn p-3.5 text-xs">
                <div className="font-bold t-brand-text mb-1">پاسخ مدیریت فروشگاه:</div>
                <p className="leading-6 t-ink">{r.adminReply}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
