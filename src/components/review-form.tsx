"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitReview } from "@/app/actions";
import { StarIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export default function ReviewForm({ productId }: { productId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [error, setError] = useState("");

  function handle(formData: FormData) {
    startTransition(async () => {
      const res = await submitReview(formData);
      if (res.error) setError(res.error);
      else {
        setRating(0);
        setError("");
        router.refresh();
      }
    });
  }

  return (
    <form action={handle} className="t-card p-5 sticky top-24">
      <h3 className="font-black t-ink mb-4">ثبت نظر و امتیاز</h3>
      <input type="hidden" name="productId" value={productId} />

      <div className="flex items-center gap-1 mb-4" dir="ltr">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className={`transition ${n <= (hover || rating) ? "text-amber-400" : "t-muted opacity-30"}`}
          >
            <StarIcon className="w-7 h-7 fill-current" />
          </button>
        ))}
        <input type="hidden" name="rating" value={rating} />
        <span className="mr-2 text-xs t-muted">
          {rating > 0 ? `${toFa(rating)} از ${toFa(5)}` : "امتیاز بدهید"}
        </span>
      </div>

      <textarea
        name="comment"
        rows={4}
        placeholder="نظر خود را درباره این محصول بنویسید..."
        className="w-full t-btn border t-border t-surface t-ink p-3 text-sm resize-none focus:outline-none focus:border-[var(--brand)]"
        required
      />
      {error && <div className="text-rose-600 text-xs font-bold mt-2">{error}</div>}
      <button
        type="submit"
        disabled={pending || rating === 0}
        className="mt-3 h-10 px-6 t-btn t-cta-primary text-sm font-bold transition disabled:opacity-50"
      >
        {pending ? "در حال ثبت..." : "ثبت نظر"}
      </button>
      <p className="text-xs t-muted mt-2">نظر شما پس از تأیید مدیریت نمایش داده می‌شود.</p>
    </form>
  );
}
