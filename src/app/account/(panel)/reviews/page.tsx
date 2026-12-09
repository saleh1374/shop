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
        <h1 className="text-xl font-black text-slate-900">نظرات و پرسش‌های من</h1>
        <p className="text-xs text-slate-500 mt-0.5">مدیریت دیدگاه‌های ثبت‌شده، پاسخ‌های مدیریت و پرسش‌های محصولات</p>
      </div>

      {/* محصولات خریداری‌شده در انتظار ثبت نظر */}
      {awaitingProducts.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-5 space-y-3">
          <h2 className="font-black text-amber-900 text-sm flex items-center gap-2">
            <StarIcon className="w-4 h-4 fill-amber-500 text-amber-500" />
            کالاهای تحویل‌شده در انتظار نظر شما ({toFa(awaitingProducts.length)})
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {awaitingProducts.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border border-amber-100 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.image && (
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0">
                      <Image src={p.image} alt={p.name} fill className="object-cover" sizes="40px" />
                    </div>
                  )}
                  <span className="text-xs font-bold text-slate-800 truncate">{p.name}</span>
                </div>
                <Link
                  href={`/products/${p.slug}#reviews`}
                  className="bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg shrink-0"
                >
                  ثبت نظر
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* فیلتر وضعیت نظرات */}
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
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              activeStatus === tab.key
                ? "bg-indigo-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {serializedReviews.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
          <CommentIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-700 text-sm">نظری با این وضعیت ثبت نکرده‌اید</div>
        </div>
      ) : (
        <AccountReviewsClient reviews={serializedReviews} />
      )}

      {/* پرسش‌های ثبت‌شده */}
      {questions.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
          <h2 className="font-black text-slate-900 text-base">پرسش‌های من درباره محصولات ({toFa(questions.length)})</h2>
          <div className="divide-y divide-slate-100">
            {questions.map((q) => (
              <div key={q.id} className="py-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <Link href={`/products/${q.product.slug}`} className="font-bold text-indigo-600 hover:underline">
                    {q.product.name}
                  </Link>
                  <span className="text-slate-400">{formatDate(q.createdAt)}</span>
                </div>
                <p className="text-sm font-medium text-slate-800">پرسش: {q.question}</p>
                {q.answer ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900">
                    <strong>پاسخ فروشگاه:</strong> {q.answer}
                  </div>
                ) : (
                  <span className="inline-block text-[11px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-full">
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
