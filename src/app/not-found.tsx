import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="t-card p-10">
        <div className="text-6xl font-black t-brand-text mb-3">۴۰۴</div>
        <h1 className="text-xl font-black t-ink mb-2">صفحه‌ای که دنبالش بودید پیدا نشد</h1>
        <p className="text-sm t-muted leading-7 mb-6">
          آدرس اشتباه است یا صفحه حذف شده. می‌توانید از صفحه اصلی یا فهرست محصولات ادامه دهید.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="px-7 py-3 t-btn t-cta-primary text-sm font-extrabold transition">
            بازگشت به خانه
          </Link>
          <Link
            href="/products"
            className="px-7 py-3 t-btn border t-border t-surface t-ink text-sm font-bold hover:border-[var(--brand)] transition"
          >
            مشاهده محصولات
          </Link>
        </div>
      </div>
    </div>
  );
}
