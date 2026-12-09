import Link from "next/link";
import { db } from "@/lib/db";
import { toFa } from "@/lib/format";
import { AdminReviewsList, AdminQuestionsList } from "@/components/admin-reviews-client";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string; rating?: string }>;
}) {
  const sp = await searchParams;
  const tab = sp.tab === "questions" ? "questions" : "reviews";
  const status = sp.status && ["ALL", "PENDING", "APPROVED", "REJECTED"].includes(sp.status) ? sp.status : "PENDING";
  const rating = Number(sp.rating) || 0;

  const [reviews, reviewGroups, questions, pendingQCount] = await Promise.all([
    tab === "reviews"
      ? db.review.findMany({
          where: {
            ...(status !== "ALL" ? { status } : {}),
            ...(rating >= 1 && rating <= 5 ? { rating } : {}),
          },
          include: {
            user: { select: { id: true, name: true } },
            product: { select: { name: true, slug: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        })
      : [],
    db.review.groupBy({ by: ["status"], _count: { _all: true } }),
    tab === "questions"
      ? db.productQuestion.findMany({
          include: {
            user: { select: { name: true } },
            product: { select: { name: true, slug: true } },
          },
          orderBy: [{ status: "asc" }, { createdAt: "desc" }],
          take: 50,
        })
      : [],
    db.productQuestion.count({ where: { status: "PENDING" } }),
  ]);

  const countMap = Object.fromEntries(reviewGroups.map((g) => [g.status, g._count._all]));
  const allReviewsCount = reviewGroups.reduce((s, g) => s + g._count._all, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">مدیریت نظرات و پرسش‌ها</h1>
          <p className="text-xs text-slate-500 mt-0.5">تایید، پاسخ رسمی به دیدگاه‌ها و پاسخگویی به پرسش‌های محصولات</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/reviews"
            className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === "reviews" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600"}`}
          >
            دیدگاه‌ها ({toFa(allReviewsCount)})
          </Link>
          <Link
            href="/admin/reviews?tab=questions"
            className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === "questions" ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600"}`}
          >
            پرسش و پاسخ {pendingQCount > 0 ? `(${toFa(pendingQCount)} جدید)` : ""}
          </Link>
        </div>
      </div>

      {tab === "reviews" ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2 overflow-x-auto">
              {[
                { key: "PENDING", label: "در انتظار تایید", count: countMap.PENDING ?? 0 },
                { key: "APPROVED", label: "تایید شده", count: countMap.APPROVED ?? 0 },
                { key: "REJECTED", label: "رد شده", count: countMap.REJECTED ?? 0 },
                { key: "ALL", label: "همه", count: allReviewsCount },
              ].map((t) => (
                <Link
                  key={t.key}
                  href={`/admin/reviews?status=${t.key}${rating ? `&rating=${rating}` : ""}`}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
                    status === t.key ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {t.label} ({toFa(t.count)})
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">امتیاز:</span>
              {[0, 5, 4, 3, 2, 1].map((r) => (
                <Link
                  key={r}
                  href={`/admin/reviews?status=${status}${r ? `&rating=${r}` : ""}`}
                  className={`px-2.5 py-1.5 rounded-lg font-bold ${
                    rating === r ? "bg-amber-500 text-white" : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {r === 0 ? "همه" : `${toFa(r)}★`}
                </Link>
              ))}
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
              دیدگاهی در این بخش وجود ندارد.
            </div>
          ) : (
            <AdminReviewsList
              reviews={reviews.map((r) => ({
                id: r.id,
                rating: r.rating,
                comment: r.comment,
                status: r.status,
                adminReply: r.adminReply,
                isVerifiedPurchase: r.isVerifiedPurchase,
                createdAt: r.createdAt.toISOString(),
                userName: r.user.name,
                userId: r.user.id,
                productName: r.product.name,
                productSlug: r.product.slug,
              }))}
            />
          )}
        </>
      ) : questions.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          پرسشی ثبت نشده است.
        </div>
      ) : (
        <AdminQuestionsList
          questions={questions.map((q) => ({
            id: q.id,
            question: q.question,
            answer: q.answer,
            status: q.status,
            createdAt: q.createdAt.toISOString(),
            userName: q.user.name,
            productName: q.product.name,
            productSlug: q.product.slug,
          }))}
        />
      )}
    </div>
  );
}
