import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { toFa, formatDate } from "@/lib/format";
import AccountReviewsClient from "@/components/account-reviews-client";
import { CommentIcon, StarIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AccountReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await requireUser("/account/reviews");
  const { status } = await searchParams;
  const activeStatus = status && ["APPROVED", "PENDING", "REJECTED"].includes(status) ? status : "ALL";

  const [reviews, questions, deliveredItems] = await Promise.all([
    db.review.findMany({
      where: { userId: session.id, ...(activeStatus !== "ALL" ? { status: activeStatus } : {}) },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.productQuestion.findMany({
      where: { userId: session.id },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    db.orderItem.findMany({
      where: {
        order: { userId: session.id, status: "DELIVERED" },
        productId: { not: null },
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: { select: { url: true }, orderBy: { sortOrder: "asc" }, take: 1 },
          },
        },
      },
      take: 20,
    }),
  ]);

  const allReviewedIds = new Set(
    (await db.review.findMany({ where: { userId: session.id }, select: { productId: true } })).map((r) => r.productId)
  );
  const awaitingMap = new Map<string, { id: string; name: string; slug: string; image: string | null }>();
  for (const item of deliveredItems) {
    if (item.product && !allReviewedIds.has(item.product.id) && !awaitingMap.has(item.product.id)) {
      awaitingMap.set(item.product.id, {
        id: item.product.id,
        name: item.product.name,
        slug: item.product.slug,
        image: item.product.images[0]?.url ?? null,
      });
    }
  }
  const awaitingProducts = Array.from(awaitingMap.values());

  const serializedReviews = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    status: r.status,
    adminReply: r.adminReply,
    repliedAt: r.repliedAt?.toISOString() ?? null,
    createdAt: r.createdAt.toISOString(),
    product: {
      id: r.product.id,
      name: r.product.name,
      slug: r.product.slug,
      image: r.product.images[0]?.url ?? null,
    },
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="t-section-title t-ink">نظرات و پرسش‌های من</h1>
        <p className="text-xs t-muted mt-0.5">مدیریت دیدگاه‌های ثبت‌شده، پاسخ‌های مدیریت و پرسش‌های محصولات</p>
      </div>

      {awaitingProducts.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 t-btn p-5 space-y-3">
          <h2 className="font-black t-ink text-sm flex items-center gap-2">
            <StarIcon className="w-4 h-4 fill-amber-500 text-amber-500" />
            کالاهای تحویل‌شده در انتظار نظر شما ({toFa(awaitingProducts.length)})
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {awaitingProducts.map((p) => (
              <div key={p.id} className="t-card p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.image && (
                    <div className="relative w-10 h-10 t-img-frame overflow-hidden shrink-0 border t-border">
                      <Image src={p.image} alt={p.name} fill className="object-cover" sizes="40px" />
                    </div>
                  )}
                  <span className="text-xs font-bold t-ink truncate">{p.name}</span>
                </div>
                <Link
                  href={`/products/${p.slug}#reviews`}
                  className="bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold px-3 py-1.5 t-btn shrink-0"
                >
                  ثبت نظر
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "ALL", label: "همه نظرات" },
          { key: "APPROVED", label: "تایید شده" },
          { key: "PENDING", label: "در انتظار تایید" },
          { key: "REJECTED", label: "رد شده" },
        ].map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "ALL" ? "/account/reviews" : `/account/reviews?status=${tab.key}`}
            className={`px-3.5 py-2 t-btn text-xs font-bold whitespace-nowrap transition border ${
              activeStatus === tab.key
                ? "t-brand-bg border-transparent"
                : "t-surface t-border t-muted hover:text-[var(--ink)]"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {serializedReviews.length === 0 ? (
        <div className="t-card p-10 text-center space-y-2">
          <CommentIcon className="w-10 h-10 t-muted opacity-40 mx-auto" />
          <div className="font-bold t-ink text-sm">نظری با این وضعیت ثبت نکرده‌اید</div>
        </div>
      ) : (
        <AccountReviewsClient reviews={serializedReviews} />
      )}

      {questions.length > 0 && (
        <div className="t-card p-5 space-y-3">
          <h2 className="font-black t-ink text-base">پرسش‌های من درباره محصولات ({toFa(questions.length)})</h2>
          <div className="divide-y" style={{ borderColor: "var(--border-color)" }}>
            {questions.map((q) => (
              <div key={q.id} className="py-3.5 space-y-2" style={{ borderColor: "var(--border-color)" }}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Link href={`/products/${q.product.slug}`} className="font-bold t-brand-text hover:underline">
                    {q.product.name}
                  </Link>
                  <span className="t-muted">{formatDate(q.createdAt)}</span>
                </div>
                <p className="text-sm font-medium t-ink">پرسش: {q.question}</p>
                {q.answer ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/25 t-btn p-3 text-xs t-ink">
                    <strong className="text-emerald-700">پاسخ فروشگاه:</strong> {q.answer}
                  </div>
                ) : (
                  <span className="inline-block text-[11px] bg-amber-500/15 text-amber-700 font-bold px-2 py-0.5 t-badge">
                    در انتظار پاسخ
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
